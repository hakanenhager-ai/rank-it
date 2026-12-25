import { Card, GameRoom, LocalPreferences } from '@/types/game';
import { migratePreferences, migrateRoom } from './migration';

/**
 * Modular storage interface so localStorage can easily be swapped out
 * for Firebase, Supabase, or a custom REST/WebSocket backend later.
 */
export interface GameStorageAdapter {
  getRoom(code: string): GameRoom | null;
  saveRoom(room: GameRoom): void;
  deleteRoom(code: string): void;
  listRoomCodes(): string[];

  getCustomDeck(): Card[] | null;
  getDeckMode(): 'default' | 'merged' | 'replaced';
  saveDeck(cards: Card[], mode: 'merged' | 'replaced'): void;
  resetDeck(): void;

  getPreferences(): LocalPreferences;
  savePreferences(prefs: LocalPreferences): void;

  getActiveSession(): { roomCode: string; playerId: string } | null;
  saveActiveSession(session: { roomCode: string; playerId: string } | null): void;

  subscribe(callback: (event: StorageChangeEvent) => void): () => void;
}

export type StorageChangeEvent =
  | { type: 'room'; roomCode: string }
  | { type: 'deck' }
  | { type: 'preferences' };

const PREFIX = 'fow_v1_';
const ROOM_PREFIX = `${PREFIX}room_`;
const DECK_KEY = `${PREFIX}custom_deck`;
const DECK_MODE_KEY = `${PREFIX}deck_mode`;
const PREFS_KEY = `${PREFIX}preferences`;
const SESSION_KEY = `${PREFIX}active_session`;

const DEFAULT_PREFS: LocalPreferences = {
  language: 'sv',
  unlockedCategories: [],
  lastPlayerName: '',
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

class LocalStorageGameAdapter implements GameStorageAdapter {
  getRoom(code: string): GameRoom | null {
    if (!isBrowser()) return null;
    const normalized = code.trim();
    const parsed = safeParse<GameRoom>(window.localStorage.getItem(`${ROOM_PREFIX}${normalized}`));
    return parsed ? migrateRoom(parsed) : null;
  }

  saveRoom(room: GameRoom): void {
    if (!isBrowser()) return;
    const updated: GameRoom = { ...room, updatedAt: Date.now() };
    window.localStorage.setItem(`${ROOM_PREFIX}${room.code}`, JSON.stringify(updated));
    this.emitLocal({ type: 'room', roomCode: room.code });
  }

  deleteRoom(code: string): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(`${ROOM_PREFIX}${code.trim()}`);
    this.emitLocal({ type: 'room', roomCode: code.trim() });
  }

  listRoomCodes(): string[] {
    if (!isBrowser()) return [];
    const codes: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(ROOM_PREFIX)) {
        codes.push(key.slice(ROOM_PREFIX.length));
      }
    }
    return codes;
  }

  getCustomDeck(): Card[] | null {
    if (!isBrowser()) return null;
    const parsed = safeParse<Card[]>(window.localStorage.getItem(DECK_KEY));
    return Array.isArray(parsed) ? parsed : null;
  }

  getDeckMode(): 'default' | 'merged' | 'replaced' {
    if (!isBrowser()) return 'default';
    const mode = window.localStorage.getItem(DECK_MODE_KEY);
    if (mode === 'merged' || mode === 'replaced') return mode;
    return 'default';
  }

  saveDeck(cards: Card[], mode: 'merged' | 'replaced'): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(DECK_KEY, JSON.stringify(cards));
    window.localStorage.setItem(DECK_MODE_KEY, mode);
    this.emitLocal({ type: 'deck' });
  }

  resetDeck(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(DECK_KEY);
    window.localStorage.removeItem(DECK_MODE_KEY);
    this.emitLocal({ type: 'deck' });
  }

  getPreferences(): LocalPreferences {
    if (!isBrowser()) return DEFAULT_PREFS;
    const saved = safeParse<Partial<LocalPreferences>>(window.localStorage.getItem(PREFS_KEY));
    return migratePreferences({
      language: saved?.language ?? DEFAULT_PREFS.language,
      unlockedCategories: Array.isArray(saved?.unlockedCategories)
        ? saved!.unlockedCategories
        : [],
      lastPlayerName: saved?.lastPlayerName ?? '',
    });
  }

  savePreferences(prefs: LocalPreferences): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    this.emitLocal({ type: 'preferences' });
  }

  getActiveSession(): { roomCode: string; playerId: string } | null {
    if (!isBrowser()) return null;
    // Use sessionStorage so different browser tabs can act as different players simultaneously!
    try {
      const tabSession = safeParse<{ roomCode: string; playerId: string }>(
        window.sessionStorage.getItem(SESSION_KEY)
      );
      if (tabSession?.roomCode && tabSession?.playerId) {
        return tabSession;
      }
    } catch {
      // ignore sessionStorage failure
    }
    return null;
  }

  saveActiveSession(session: { roomCode: string; playerId: string } | null): void {
    if (!isBrowser()) return;
    try {
      if (session) {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        window.sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }

  private listeners = new Set<(event: StorageChangeEvent) => void>();

  private emitLocal(event: StorageChangeEvent) {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  subscribe(callback: (event: StorageChangeEvent) => void): () => void {
    this.listeners.add(callback);

    const onWindowStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key.startsWith(ROOM_PREFIX)) {
        callback({ type: 'room', roomCode: e.key.slice(ROOM_PREFIX.length) });
      } else if (e.key === DECK_KEY || e.key === DECK_MODE_KEY) {
        callback({ type: 'deck' });
      } else if (e.key === PREFS_KEY) {
        callback({ type: 'preferences' });
      }
    };

    if (isBrowser()) {
      window.addEventListener('storage', onWindowStorage);
    }

    return () => {
      this.listeners.delete(callback);
      if (isBrowser()) {
        window.removeEventListener('storage', onWindowStorage);
      }
    };
  }
}

export const gameStorage: GameStorageAdapter = new LocalStorageGameAdapter();
