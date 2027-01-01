'use client';

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { useThemeManager } from '@/hooks/useThemeManager';
import { hasPremiumUnlocked } from '@/lib/deck';
import { normalizeRoomCode } from '@/lib/gameEngine';
import { hasCompletedThemeOnboarding, markThemeOnboardingDone } from '@/lib/themeStorage';
import { CategoryId } from '@/types/game';
import { AdminImportModal } from './AdminImportModal';
import { CustomCardsModal } from './CustomCardsModal';
import { GuesserView } from './GuesserView';
import { Header } from './Header';
import { HomeView } from './HomeView';
import { LobbyView } from './LobbyView';
import { PremiumModal } from './PremiumModal';
import { ProtagonistView } from './ProtagonistView';
import { RevealView } from './RevealView';
import { RulesModal } from './RulesModal';
import { ShareQrView } from './ShareQrView';
import { SimPlayerBar } from './SimPlayerBar';
import { UnlockModal } from './UnlockModal';
import { WelcomeView } from './WelcomeView';

export function GameApp() {
  const store = useGameStore();
  const showLocalSim = process.env.NODE_ENV !== 'production';
  const isPremium = hasPremiumUnlocked(store.preferences.unlockedCategories);
  const [adminOpen, setAdminOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [unlockModalCat, setUnlockModalCat] = useState<CategoryId | null>(null);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [initialJoinCode, setInitialJoinCode] = useState('');
  const [protagonistOrder, setProtagonistOrder] = useState<string[]>([]);

  // Read ?room=XXXX from URL for QR-code joining & check first-time theme onboarding
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setInitialJoinCode(normalizeRoomCode(roomParam));
      return;
    }
    if (!hasCompletedThemeOnboarding()) {
      setShowWelcome(true);
    }
  }, []);

  // Keep protagonist's local ranking order synced when cards are drawn or swapped
  const round = store.room?.round;
  const roundCardsKey = round?.cardIds.join(',') ?? '';
  const roundNumber = round?.roundNumber ?? 0;
  const lastRoundNumRef = useRef<number>(0);

  useEffect(() => {
    if (!round) {
      lastRoundNumRef.current = 0;
      setProtagonistOrder([]);
      return;
    }
    if (lastRoundNumRef.current !== round.roundNumber) {
      lastRoundNumRef.current = round.roundNumber;
      setProtagonistOrder([...round.cardIds]);
      return;
    }
    setProtagonistOrder((prev) => {
      if (prev.length === 0) return [...round.cardIds];
      const prevSet = new Set(prev);
      const nextSet = new Set(round.cardIds);
      // If same set of cards, preserve user's custom drag order
      if (prev.length === round.cardIds.length && round.cardIds.every((id) => prevSet.has(id))) {
        return prev;
      }
      // If a card was swapped out, replace it in-place so the player doesn't lose their ranking!
      const replaced = prev.map((id) => {
        if (nextSet.has(id)) return id;
        const replacement = round.cardIds.find((cid) => !prev.includes(cid));
        return replacement ?? id;
      });
      if (replaced.length === round.cardIds.length && new Set(replaced).size === round.cardIds.length) {
        return replaced;
      }
      return [...round.cardIds];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundNumber, roundCardsKey]);

  const { room, activePlayerId, preferences } = store;
  const language = preferences.language;
  const isHost = Boolean(room && activePlayerId && room.hostId === activePlayerId);
  const effectiveThemeRoomCode =
    room?.code ?? (initialJoinCode.length === 4 ? initialJoinCode : null);
  const themeMgr = useThemeManager(effectiveThemeRoomCode, room?.themeId, isHost);

  if (!store.ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/15 border-t-pink-500" />
      </div>
    );
  }

  const handleSelectTheme = (themeId: string) => {
    themeMgr.selectDeviceTheme(themeId);
    if (room && isHost) {
      store.updateRoomTheme(themeId);
    } else if (room && !isHost) {
      themeMgr.setFollowHost(false);
    }
  };

  const handleUnlockThemeCode = async (code: string) => {
    const res = await themeMgr.unlockThemeWithCode(code);
    if (res.ok && room && isHost) {
      await store.updateRoomTheme(res.theme.id);
    }
    return res;
  };
  const isProtagonist =
    Boolean(room?.round) && activePlayerId === room?.round?.protagonistId;

  const canAutoGuess =
    Boolean(room) &&
    (room?.phase === 'waiting_for_guesses' ||
      (room?.phase === 'protagonist_ranking' && Boolean(room?.round?.cardsConfirmed))) &&
    Boolean(activePlayerId) &&
    !isProtagonist &&
    !room?.round?.guesses[activePlayerId ?? ''];

  const handleJoinRoom = async (code: string, name: string) => {
    const res = await store.joinRoom(code, name);
    return res.ok;
  };

  const handleSwapCard = (slotIndex: number, targetCategory: CategoryId | 'random' = 'random') => {
    if (!room?.round) return;
    const cardId = protagonistOrder[slotIndex];
    const roomIndex = room.round.cardIds.indexOf(cardId);
    if (roomIndex !== -1) {
      store.swapCard(roomIndex, targetCategory);
    }
  };

  return (
    <div className="min-h-dvh">
      <Header
        language={language}
        theme={themeMgr.activeTheme}
        onLanguageChange={store.setLanguage}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenRules={() => setRulesOpen(true)}
        roomCode={room?.code}
        isCloudEnabled={store.isCloudEnabled}
        isPremium={isPremium}
        onLeaveRoom={room ? store.leaveRoom : undefined}
      />

      <main>
        {!room || !activePlayerId ? (
          showWelcome && !initialJoinCode ? (
            <WelcomeView
              language={language}
              activeTheme={themeMgr.activeTheme}
              availableThemes={themeMgr.availableThemes}
              hasUnlockedHiddenThemes={themeMgr.hasUnlockedHiddenThemes}
              isPremium={isPremium}
              onSelectTheme={handleSelectTheme}
              onUnlockThemeCode={handleUnlockThemeCode}
              onRemoveUnlockedThemes={themeMgr.removeUnlockedThemes}
              onContinue={() => {
                markThemeOnboardingDone();
                setShowWelcome(false);
              }}
              onOpenPremium={() => setPremiumOpen(true)}
            />
          ) : (
            <HomeView
              language={language}
              defaultName={preferences.lastPlayerName}
              initialJoinCode={initialJoinCode}
              unlockedCategories={preferences.unlockedCategories}
              deck={store.deck}
              activeTheme={themeMgr.activeTheme}
              onHostRoom={store.hostRoom}
              onJoinRoom={handleJoinRoom}
              onRequestUnlock={() => setPremiumOpen(true)}
              onOpenCustomManager={() => setCustomModalOpen(true)}
              onOpenPremium={() => setPremiumOpen(true)}
            />
          )
        ) : room.phase === 'lobby' ? (
          <LobbyView
            room={room}
            activePlayerId={activePlayerId}
            language={language}
            onStartRound={store.startRound}
            onSimulatePlayer={showLocalSim ? () => store.simulateNewPlayer() : undefined}
            onRemovePlayer={store.removePlayer}
            onRequestUnlock={() => setPremiumOpen(true)}
          />
        ) : room.phase === 'protagonist_ranking' ? (
          !isProtagonist && room.round?.cardsConfirmed ? (
            <GuesserView
              room={room}
              activePlayerId={activePlayerId}
              deck={store.deck}
              language={language}
              theme={themeMgr.activeTheme}
              onSubmitGuess={store.submitGuess}
            />
          ) : (
            <ProtagonistView
              room={room}
              activePlayerId={activePlayerId}
              deck={store.deck}
              language={language}
              theme={themeMgr.activeTheme}
              localOrder={protagonistOrder}
              onChangeOrder={setProtagonistOrder}
              onSwapCard={handleSwapCard}
              onConfirmCards={store.confirmCards}
              onLockRanking={store.lockRanking}
            />
          )
        ) : room.phase === 'waiting_for_guesses' ? (
          isProtagonist ? (
            <ShareQrView
              room={room}
              activePlayerId={activePlayerId}
              deck={store.deck}
              language={language}
              onRevealNow={store.startReveal}
              onSimulatePlayer={showLocalSim ? () => store.simulateNewPlayer() : undefined}
              onSwitchToPlayer={store.switchActivePlayer}
              onRemovePlayer={store.removePlayer}
            />
          ) : (
            <GuesserView
              room={room}
              activePlayerId={activePlayerId}
              deck={store.deck}
              language={language}
              theme={themeMgr.activeTheme}
              onSubmitGuess={store.submitGuess}
            />
          )
        ) : (
          <RevealView
            room={room}
            activePlayerId={activePlayerId}
            deck={store.deck}
            language={language}
            theme={themeMgr.activeTheme}
            onFlipSlot={store.flipSlot}
            onFlipAll={store.flipAllSlots}
            onNextRound={store.startRound}
          />
        )}
      </main>

      {/* Local Multiplayer Simulator Bar (dev only, hidden in production) */}
      {showLocalSim && room && activePlayerId && (
        <SimPlayerBar
          room={room}
          activePlayerId={activePlayerId}
          language={language}
          onSimulatePlayer={store.simulateNewPlayer}
          onSwitchPlayer={store.switchActivePlayer}
          onAutoGuess={store.submitRandomGuessForActivePlayer}
          canAutoGuess={canAutoGuess}
        />
      )}

      {/* Freemium Unlock Modal */}
      <UnlockModal
        categoryId={unlockModalCat}
        language={language}
        isUnlocked={
          unlockModalCat
            ? preferences.unlockedCategories.includes(unlockModalCat)
            : false
        }
        onUnlock={(catId) => store.toggleUnlockedCategory(catId, true)}
        onRelock={(catId) => store.toggleUnlockedCategory(catId, false)}
        onClose={() => setUnlockModalCat(null)}
      />

      {/* Discrete Admin / JSON Card Import & Theme Settings Modal */}
      <AdminImportModal
        open={adminOpen}
        language={language}
        currentDeck={store.deck}
        customDeckCount={store.customDeckCount}
        deckMode={store.deckMode}
        onDeckChanged={store.refreshDeck}
        onClose={() => setAdminOpen(false)}
        themeSection={{
          availableThemes: themeMgr.availableThemes,
          activeThemeId: themeMgr.activeTheme.id,
          followHost: themeMgr.followHost,
          isGuestInRoom: Boolean(room && !isHost),
          hasUnlockedHiddenThemes: themeMgr.hasUnlockedHiddenThemes,
          onSelectTheme: handleSelectTheme,
          onToggleFollowHost: themeMgr.setFollowHost,
          onUnlockCode: handleUnlockThemeCode,
          onRemoveUnlocked: themeMgr.removeUnlockedThemes,
        }}
      />

      {/* Custom Expressions ("Egna uttryck") Modal */}
      <CustomCardsModal
        open={customModalOpen}
        language={language}
        deck={store.deck}
        onDeckChanged={store.refreshDeck}
        onClose={() => setCustomModalOpen(false)}
      />

      {/* Rules / How to Play Modal */}
      <RulesModal
        open={rulesOpen}
        language={language}
        onClose={() => setRulesOpen(false)}
      />

      {/* Prepared Buy Premium Modal (200 SEK / 20 USD / 20 EUR) */}
      <PremiumModal
        open={premiumOpen}
        language={language}
        isPremium={hasPremiumUnlocked(preferences.unlockedCategories)}
        onPremiumUnlocked={async () => {
          await store.toggleUnlockedCategory('spicy-sex', true);
          await store.toggleUnlockedCategory('custom', true);
        }}
        onClose={() => setPremiumOpen(false)}
      />
    </div>
  );
}
