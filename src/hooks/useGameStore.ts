'use client';

import { useCallback, useEffect, useState } from 'react';
import { getActiveDeck, shuffle } from '@/lib/deck';
import {
  addPlayerToRoom,
  confirmCardsInRound,
  createRoom,
  enterRevealPhase,
  lockProtagonistRanking,
  pickSimulatedName,
  removePlayerFromRoom,
  revealAllSlots,
  revealSlot,
  startNewRound,
  submitPlayerGuess,
  swapCardInRound,
} from '@/lib/gameEngine';
import { roomRepository } from '@/lib/roomRepository';
import { statsLogger } from '@/lib/statsLogger';
import { gameStorage } from '@/lib/storage';
import { Card, CategoryId, GameRoom, Language, LocalPreferences } from '@/types/game';

export interface GameStoreState {
  ready: boolean;
  isCloudEnabled: boolean;
  preferences: LocalPreferences;
  deck: Card[];
  customDeckCount: number;
  deckMode: 'default' | 'merged' | 'replaced';
  room: GameRoom | null;
  activePlayerId: string | null;
  setLanguage: (lang: Language) => void;
  toggleUnlockedCategory: (catId: CategoryId, unlock?: boolean) => Promise<void>;
  refreshDeck: () => void;
  hostRoom: (name: string, categories: CategoryId[], themeId?: string, partyMode?: boolean) => Promise<GameRoom>;
  joinRoom: (code: string, name: string) => Promise<{ ok: true; room: GameRoom } | { ok: false }>;
  leaveRoom: () => void;
  updateRoomCategories: (categories: CategoryId[]) => Promise<void>;
  updateRoomTheme: (themeId: string) => Promise<void>;
  simulateNewPlayer: (customName?: string) => Promise<void>;
  removePlayer: (targetPlayerId: string) => Promise<void>;
  switchActivePlayer: (playerId: string) => void;
  startRound: () => Promise<void>;
  swapCard: (slotIndex: number, targetCategory?: CategoryId | 'random') => Promise<void>;
  confirmCards: () => Promise<void>;
  lockRanking: (ranking: string[]) => Promise<void>;
  submitGuess: (ranking: string[]) => Promise<void>;
  submitRandomGuessForActivePlayer: () => Promise<void>;
  startReveal: () => Promise<void>;
  flipSlot: (slotIndex: number) => Promise<void>;
  flipAllSlots: () => Promise<void>;
}

export function useGameStore(): GameStoreState {
  const [ready, setReady] = useState(false);
  const [preferences, setPreferences] = useState<LocalPreferences>({
    language: 'en',
    unlockedCategories: [],
    lastPlayerName: '',
  });
  const [deckState, setDeckState] = useState<{
    cards: Card[];
    customCount: number;
    mode: 'default' | 'merged' | 'replaced';
  }>(() => ({ cards: [], customCount: 0, mode: 'default' }));
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);

  const loadDeck = useCallback(() => {
    setDeckState(getActiveDeck());
  }, []);

  // Hydrate client state & restore active session from Supabase / localStorage
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const prefs = gameStorage.getPreferences();
      if (!cancelled) setPreferences(prefs);
      loadDeck();

      const session = gameStorage.getActiveSession();
      if (session?.roomCode) {
        const existing = await roomRepository.fetchRoom(session.roomCode);
        if (!cancelled) {
          if (existing && existing.players.some((p) => p.id === session.playerId)) {
            setRoom(existing);
            setActivePlayerId(session.playerId);
          } else {
            gameStorage.saveActiveSession(null);
          }
        }
      }

      if (!cancelled) setReady(true);
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [loadDeck]);

  // Listen to local deck & preferences changes
  useEffect(() => {
    return gameStorage.subscribe((event) => {
      if (event.type === 'deck') {
        loadDeck();
      } else if (event.type === 'preferences') {
        setPreferences(gameStorage.getPreferences());
      }
    });
  }, [loadDeck]);

  // Subscribe to live room updates (Supabase Realtime + localStorage cross-tab + polling fallback)
  const roomCode = room?.code ?? null;
  useEffect(() => {
    if (!roomCode) return;
    const unsubscribe = roomRepository.subscribeToRoom(roomCode, (updatedRoom) => {
      setRoom((prev) => {
        if (!prev || updatedRoom.updatedAt >= prev.updatedAt) {
          return updatedRoom;
        }
        return prev;
      });
    });

    const syncLatest = async () => {
      try {
        const latest = await roomRepository.fetchRoom(roomCode);
        if (latest) {
          setRoom((prev) =>
            !prev || latest.updatedAt > prev.updatedAt ? latest : prev
          );
        }
      } catch {
        // ignore transient poll errors
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncLatest();
      }
    }, 2500);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncLatest();
      }
    };

    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener('focus', onFocusOrVisible);

    return () => {
      unsubscribe();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener('focus', onFocusOrVisible);
    };
  }, [roomCode]);

  const setLanguage = useCallback((lang: Language) => {
    const next: LocalPreferences = {
      ...gameStorage.getPreferences(),
      language: lang,
    };
    gameStorage.savePreferences(next);
    setPreferences(next);
  }, []);

  const toggleUnlockedCategory = useCallback(async (catId: CategoryId, unlock?: boolean) => {
    const current = gameStorage.getPreferences();
    const has = current.unlockedCategories.includes(catId);
    const shouldUnlock = unlock !== undefined ? unlock : !has;
    const nextUnlocked = shouldUnlock
      ? Array.from(new Set([...current.unlockedCategories, catId]))
      : current.unlockedCategories.filter((id) => id !== catId);

    const nextPrefs: LocalPreferences = {
      ...current,
      unlockedCategories: nextUnlocked,
    };
    gameStorage.savePreferences(nextPrefs);
    setPreferences(nextPrefs);

    // If current tab is the host inside a room, share the unlocked packs with the whole room!
    const session = gameStorage.getActiveSession();
    if (session?.roomCode) {
      const existingRoom = await roomRepository.fetchRoom(session.roomCode);
      if (existingRoom && existingRoom.hostId === session.playerId) {
        const nextCategories = shouldUnlock
          ? existingRoom.selectedCategories
          : existingRoom.selectedCategories.filter((id) => id !== catId);
        const updatedRoom: GameRoom = {
          ...existingRoom,
          unlockedByHost: nextUnlocked,
          selectedCategories: nextCategories.length > 0 ? nextCategories : ['food-drink'],
          updatedAt: Date.now(),
        };
        setRoom(updatedRoom);
        await roomRepository.saveRoom(updatedRoom);
      }
    }
  }, []);

  const hostRoom = useCallback(async (name: string, categories: CategoryId[], themeId?: string, partyMode?: boolean) => {
    const prefs = gameStorage.getPreferences();
    const nextPrefs: LocalPreferences = { ...prefs, lastPlayerName: name.trim() };
    gameStorage.savePreferences(nextPrefs);
    setPreferences(nextPrefs);

    const existingCodes = await roomRepository.listKnownRoomCodes();
    const { room: newRoom, hostPlayer } = createRoom({
      hostName: name,
      selectedCategories: categories,
      unlockedByHost: prefs.unlockedCategories,
      existingCodes,
      themeId,
      partyMode,
    });
    gameStorage.saveActiveSession({ roomCode: newRoom.code, playerId: hostPlayer.id });
    setRoom(newRoom);
    setActivePlayerId(hostPlayer.id);
    await roomRepository.saveRoom(newRoom);
    void statsLogger.syncRoomStats(newRoom);
    return newRoom;
  }, []);

  const joinRoom = useCallback(async (code: string, name: string) => {
    const normalized = code.trim();
    const existing = await roomRepository.fetchRoom(normalized);
    if (!existing) {
      return { ok: false as const };
    }
    const prefs = gameStorage.getPreferences();
    const nextPrefs: LocalPreferences = { ...prefs, lastPlayerName: name.trim() };
    gameStorage.savePreferences(nextPrefs);
    setPreferences(nextPrefs);

    const { room: updated, player } = addPlayerToRoom(existing, name, { isSimulated: false });
    gameStorage.saveActiveSession({ roomCode: updated.code, playerId: player.id });
    setRoom(updated);
    setActivePlayerId(player.id);
    if (updated !== existing) {
      await roomRepository.saveRoom(updated);
      void statsLogger.syncRoomStats(updated);
    }
    return { ok: true as const, room: updated };
  }, []);

  const leaveRoom = useCallback(() => {
    gameStorage.saveActiveSession(null);
    setRoom(null);
    setActivePlayerId(null);
    if (typeof window !== 'undefined' && window.location.search.includes('room=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // If the active player was removed from the room by the host, return cleanly to home
  useEffect(() => {
    if (ready && room && activePlayerId && !room.players.some((p) => p.id === activePlayerId)) {
      leaveRoom();
    }
  }, [ready, room, activePlayerId, leaveRoom]);

  const updateRoomCategories = useCallback(
    async (categories: CategoryId[]) => {
      if (!room || categories.length === 0) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const updated: GameRoom = {
        ...latest,
        selectedCategories: categories,
        updatedAt: Date.now(),
      };
      setRoom(updated);
      await roomRepository.saveRoom(updated);
      void statsLogger.syncRoomStats(updated);
    },
    [room]
  );

  const updateRoomTheme = useCallback(
    async (themeId: string) => {
      if (!room) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const updated: GameRoom = {
        ...latest,
        themeId,
        updatedAt: Date.now(),
      };
      setRoom(updated);
      await roomRepository.saveRoom(updated);
    },
    [room]
  );

  const simulateNewPlayer = useCallback(
    async (customName?: string) => {
      if (!room) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const name =
        customName?.trim() || pickSimulatedName(latest.players.map((p) => p.name));
      const { room: updated } = addPlayerToRoom(latest, name, { isSimulated: true });
      setRoom(updated);
      await roomRepository.saveRoom(updated);
    },
    [room]
  );

  const switchActivePlayer = useCallback(
    (playerId: string) => {
      if (!room) return;
      if (!room.players.some((p) => p.id === playerId)) return;
      setActivePlayerId(playerId);
      gameStorage.saveActiveSession({ roomCode: room.code, playerId });
    },
    [room]
  );

  const removePlayer = useCallback(
    async (targetPlayerId: string) => {
      if (!room || !activePlayerId || room.hostId !== activePlayerId) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const updated = removePlayerFromRoom(latest, targetPlayerId);
      setRoom(updated);
      await roomRepository.saveRoom(updated);
      void statsLogger.syncRoomStats(updated);
    },
    [room, activePlayerId]
  );

  const startRound = useCallback(async () => {
    if (!room) return;
    const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
    const activeDeck = getActiveDeck().cards;
    const updated = startNewRound(latest, activeDeck);
    setRoom(updated);
    await roomRepository.saveRoom(updated);
    void statsLogger.logRoundStarted(updated);
  }, [room]);

  const swapCard = useCallback(
    async (slotIndex: number, targetCategory: CategoryId | 'random' = 'random') => {
      if (!room) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const activeDeck = getActiveDeck().cards;
      const updated = swapCardInRound(latest, activeDeck, slotIndex, targetCategory);
      setRoom(updated);
      await roomRepository.saveRoom(updated);
    },
    [room]
  );

  const lockRanking = useCallback(
    async (ranking: string[]) => {
      if (!room) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const updated = lockProtagonistRanking(latest, ranking);
      setRoom(updated);
      await roomRepository.saveRoom(updated);
    },
    [room]
  );

  const submitGuess = useCallback(
    async (ranking: string[]) => {
      if (!room || !activePlayerId) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const updated = submitPlayerGuess(latest, activePlayerId, ranking);
      setRoom(updated);
      await roomRepository.saveRoom(updated);
    },
    [room, activePlayerId]
  );

  const submitRandomGuessForActivePlayer = useCallback(async () => {
    if (!room || !activePlayerId || !room.round) return;
    const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
    if (!latest.round) return;
    const randomRanking = shuffle(latest.round.cardIds);
    const updated = submitPlayerGuess(latest, activePlayerId, randomRanking);
    setRoom(updated);
    await roomRepository.saveRoom(updated);
  }, [room, activePlayerId]);

  const confirmCards = useCallback(async () => {
    if (!room) return;
    const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
    const updated = confirmCardsInRound(latest);
    setRoom(updated);
    await roomRepository.saveRoom(updated);
  }, [room]);

  const startReveal = useCallback(async () => {
    if (!room) return;
    const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
    const updated = enterRevealPhase(latest);
    setRoom(updated);
    await roomRepository.saveRoom(updated);
  }, [room]);

  const flipSlot = useCallback(
    async (slotIndex: number) => {
      if (!room) return;
      const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
      const updated = revealSlot(latest, slotIndex);
      setRoom(updated);
      await roomRepository.saveRoom(updated);
    },
    [room]
  );

  const flipAllSlots = useCallback(async () => {
    if (!room) return;
    const latest = (await roomRepository.fetchRoom(room.code)) ?? room;
    const updated = revealAllSlots(latest);
    setRoom(updated);
    await roomRepository.saveRoom(updated);
  }, [room]);

  return {
    ready,
    isCloudEnabled: roomRepository.isCloudEnabled(),
    preferences,
    deck: deckState.cards,
    customDeckCount: deckState.customCount,
    deckMode: deckState.mode,
    room,
    activePlayerId,
    setLanguage,
    toggleUnlockedCategory,
    refreshDeck: loadDeck,
    hostRoom,
    joinRoom,
    leaveRoom,
    updateRoomCategories,
    updateRoomTheme,
    simulateNewPlayer,
    removePlayer,
    switchActivePlayer,
    startRound,
    swapCard,
    confirmCards,
    lockRanking,
    submitGuess,
    submitRandomGuessForActivePlayer,
    startReveal,
    flipSlot,
    flipAllSlots,
  };
}
