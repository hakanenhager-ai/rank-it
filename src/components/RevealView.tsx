'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Eye,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { t } from '@/i18n';
import { cn } from '@/lib/cn';
import { canNameWinner, getNextProtagonistName, getStandings } from '@/lib/gameEngine';
import {
  Card,
  GameRoom,
  Language,
  PERFECT_MATCH_BONUS,
} from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { PlayingCard } from './PlayingCard';

interface RevealViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  theme: ThemeDefinition;
  onFlipSlot: (slotIndex: number) => void;
  onFlipAll: () => void;
  onNextRound: () => void;
  onOpenPremium?: () => void;
}

export function RevealView({
  room,
  activePlayerId,
  deck,
  language,
  theme,
  onFlipSlot,
  onFlipAll,
  onNextRound,
  onOpenPremium,
}: RevealViewProps) {
  const round = room.round;
  if (!round || !round.protagonistRanking) return null;

  const protagonist = room.players.find((p) => p.id === round.protagonistId);
  const canReveal = round.protagonistId === activePlayerId;
  const nextProtagonistName = getNextProtagonistName(room);
  const allRevealed = round.revealedSlots.length >= 5;

  const cardsById = useMemo(() => {
    const map = new Map<string, Card>();
    for (const c of deck) map.set(c.id, c);
    return map;
  }, [deck]);

  const activeGuess = round.guesses[activePlayerId];

  // Trickle points out live as each card slot is flipped face-up (never before!)
  const { livePlayers, liveDetails } = useMemo(() => {
    const answer = round.protagonistRanking ?? [];
    const revealed = round.revealedSlots;
    const participantCount = round.participantCountAtStart ?? room.players.length;
    const twoParticipantRound = participantCount === 2;

    const details: Record<
      string,
      {
        matchedSoFar: number;
        pointsSoFar: number;
        perfectBonusSoFar: number;
        isRanker: boolean;
        twoParticipantRule: boolean;
      }
    > = {};

    let bestGuesserPts = 0;

    for (const p of room.players) {
      if (p.id === round.protagonistId) continue;
      const guess = round.guesses[p.id];
      if (!guess) continue;

      let matchedSoFar = 0;
      for (const slotIdx of revealed) {
        if (guess.ranking[slotIdx] === answer[slotIdx]) {
          matchedSoFar++;
        }
      }
      const perfectBonusSoFar =
        allRevealed && matchedSoFar === 5 ? PERFECT_MATCH_BONUS : 0;
      const pointsSoFar = matchedSoFar + perfectBonusSoFar;
      if (pointsSoFar > bestGuesserPts) {
        bestGuesserPts = pointsSoFar;
      }
      details[p.id] = {
        matchedSoFar,
        pointsSoFar,
        perfectBonusSoFar,
        isRanker: false,
        twoParticipantRule: twoParticipantRound,
      };
    }

    details[round.protagonistId] = {
      matchedSoFar: 0,
      pointsSoFar: twoParticipantRound ? 0 : bestGuesserPts,
      perfectBonusSoFar: 0,
      isRanker: true,
      twoParticipantRule: twoParticipantRound,
    };

    const updatedPlayers = room.players.map((p) => {
      const awardedPts = round.scoresAwarded
        ? (round.scoreDetails[p.id]?.pointsEarned ?? 0)
        : 0;
      const baseScore = Math.max(0, p.score - awardedPts);
      const earnedSoFar = details[p.id]?.pointsSoFar ?? 0;
      return {
        ...p,
        score: baseScore + earnedSoFar,
      };
    });

    return { livePlayers: updatedPlayers, liveDetails: details };
  }, [room.players, round, allRevealed]);

  const standings = useMemo(() => getStandings(livePlayers), [livePlayers]);
  const evenTurnsReached = canNameWinner(room);

  const handleFlipNext = () => {
    // Dramatic reveal: flip #5 -> #4 -> #3 -> #2 -> #1? Or #1 -> #5. Let's reveal sequentially 1..5!
    for (let i = 0; i < 5; i++) {
      if (!round.revealedSlots.includes(i)) {
        onFlipSlot(i);
        return;
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-28 pt-4">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {t(language, 'revealTitle')}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/75">
              {t(language, 'roundBadge', { num: round.roundNumber })}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {allRevealed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t(language, 'allRevealed')}
              </span>
            ) : canReveal ? (
              <>
                <button
                  type="button"
                  onClick={handleFlipNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110 active:scale-95"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {t(language, 'revealNextCard')}
                </button>
                <button
                  type="button"
                  onClick={onFlipAll}
                  className="rounded-xl border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-bold text-white/85 transition hover:bg-white/15 active:scale-95"
                >
                  {t(language, 'revealAllCards')}
                </button>
              </>
            ) : (
              <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-semibold text-white/60">
                {t(language, 'waitingHostReveal', { name: protagonist?.name ?? '' })}
              </span>
            )}
          </div>
        </div>

        <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-black text-white sm:text-2xl">
          {protagonist?.avatarEmoji}{' '}
          {t(language, 'revealSubtitle', { name: protagonist?.name ?? '' })}
        </h2>
        <p className="mt-1 text-xs text-white/55">
          {canReveal ? t(language, 'revealOrderNote') : t(language, 'waitingHostReveal', { name: protagonist?.name ?? '' })}
        </p>
      </div>

      {/* 5 3D Flip Cards (Portrait stacked) */}
      <div className="space-y-3">
        {round.protagonistRanking.map((cardId, idx) => {
          const card = cardsById.get(cardId);
          if (!card) return null;

          const isRevealed = round.revealedSlots.includes(idx);
          const guessPosIdx = activeGuess
            ? activeGuess.ranking.indexOf(cardId)
            : -1;
          const activePlayerMatched = isRevealed && guessPosIdx === idx;

          const matchingPlayers = isRevealed
            ? room.players.filter((p) => {
                if (p.id === round.protagonistId) return false;
                return round.guesses[p.id]?.ranking[idx] === cardId;
              })
            : [];

          return (
            <div key={cardId} className="space-y-1.5">
              <PlayingCard
                card={card}
                language={language}
                isFaceUp={isRevealed}
                rankBadge={idx + 1}
                matched={activePlayerMatched}
                onClick={canReveal ? () => onFlipSlot(idx) : undefined}
                lockedHint={!canReveal ? t(language, 'waitingHostReveal', { name: protagonist?.name ?? '' }) : undefined}
                variant="flip-wide"
                layoutVariant={theme.layoutVariant}
                rankColors={theme.tokens.rankColors}
                rankTextColors={theme.tokens.rankTextColors}
              />

              {/* Per-card reveal feedback strip */}
              {isRevealed && (
                <div className="animate-pop-in flex items-start justify-between gap-2 px-2 text-xs">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                    {matchingPlayers.length > 0 ? (
                      matchingPlayers.map((mp) => (
                        <span
                          key={mp.id}
                          style={{
                            borderColor: 'var(--t-border)',
                            backgroundColor: 'var(--t-accent-bg)',
                            color: 'var(--t-accent-text)',
                          }}
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-bold"
                        >
                          <span>{mp.avatarEmoji}</span>
                          <span>{mp.name}</span>
                          <span className="opacity-90">
                            {t(language, 'pointsAwarded', { pts: 1 })}
                          </span>
                        </span>
                      ))
                    ) : (
                      <span style={{ color: 'var(--t-text-muted)' }}>—</span>
                    )}
                  </div>

                  {activeGuess && (
                    <span
                      style={{
                        color: activePlayerMatched
                          ? 'var(--t-text)'
                          : 'var(--t-text-muted)',
                      }}
                      className="ml-auto shrink-0 text-right font-bold"
                    >
                      {activePlayerMatched
                        ? t(language, 'correctMatch')
                        : t(language, 'yourGuessWas', { pos: guessPosIdx + 1 })}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Round Results & Scoreboard (shown clearly when all 5 cards flipped, or preview) */}
      <div
        className={cn(
          'glass-panel space-y-5 rounded-3xl p-5 transition-opacity duration-500',
          allRevealed ? 'opacity-100' : 'opacity-65'
        )}
      >
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-black text-white">
            <Trophy className="h-5 w-5 text-amber-400" />
            {t(language, 'scoreboard')}
          </h3>
          {!allRevealed && (
            <span className="text-[11px] font-semibold text-white/45">
              ({round.revealedSlots.length}/5)
            </span>
          )}
        </div>

        {Object.keys(round.guesses).length === 0 && (
          <p className="text-xs text-white/50">{t(language, 'nobodyGuessed')}</p>
        )}

        <div className="space-y-2">
          {standings.map(({ player, rank, isTied }) => {
            const detail = liveDetails[player.id];
            const isProt = player.id === round.protagonistId;
            const isLeader = rank === 1 && player.score > 0 && evenTurnsReached;
            const hasAnyFlipped = round.revealedSlots.length > 0;

            return (
              <div
                key={player.id}
                className={cn(
                  'flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3',
                  isLeader
                    ? 'border-amber-400/40 bg-amber-500/10'
                    : 'border-white/10 bg-white/[0.04]'
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black',
                      isLeader
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-white/75'
                    )}
                  >
                    {rank}
                  </span>
                  <span className="shrink-0 text-xl">{player.avatarEmoji}</span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        {player.name}
                      </span>
                      {isProt && (
                        <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      )}
                      {isTied && player.score > 0 && (
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/75">
                          {t(language, 'sharedTieLabel')}
                        </span>
                      )}
                    </div>
                    {hasAnyFlipped && detail && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          style={{ color: 'var(--t-text)' }}
                          className="font-bold"
                        >
                          {t(language, 'roundPts', { pts: detail.pointsSoFar })}
                        </span>
                        {detail.isRanker ? (
                          <span
                            style={{ color: 'var(--t-text-muted)' }}
                            className="font-semibold"
                          >
                            ·{' '}
                            {detail.twoParticipantRule
                              ? t(language, 'rankerTwoPlayerLabel')
                              : t(language, 'rankerPointsLabel')}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--t-text-muted)' }}>
                            ({detail.matchedSoFar}/{round.revealedSlots.length})
                          </span>
                        )}
                        {detail.perfectBonusSoFar > 0 && (
                          <span
                            style={{
                              backgroundColor: 'var(--t-accent-bg)',
                              color: 'var(--t-accent-text)',
                            }}
                            className="rounded-full px-2 py-0.5 text-[10px] font-black"
                          >
                            {t(language, 'perfectBonusBanner', {
                              bonus: PERFECT_MATCH_BONUS,
                            })}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  style={{ color: 'var(--t-text)' }}
                  className="theme-font-display shrink-0 text-lg font-black"
                >
                  {t(language, 'totalScore', { score: player.score })}
                </span>
              </div>
            );
          })}
        </div>

        {!evenTurnsReached && allRevealed && (
          <div
            style={{
              borderColor: 'var(--t-border)',
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
            }}
            className="rounded-2xl border px-3.5 py-2.5 text-center text-xs font-semibold"
          >
            {t(language, 'twoPlayerEvenTurnsHint')}
          </div>
        )}

        {room.partyMode &&
          !room.unlockedByHost.includes('spicy-sex') &&
          round.roundNumber >= 4 &&
          onOpenPremium && (
            <div
              style={{
                borderColor: 'var(--t-border)',
                backgroundColor: 'var(--t-accent-bg)',
                color: 'var(--t-accent-text)',
                borderRadius: 'var(--t-radius-card)',
              }}
              className="flex flex-col items-center justify-between gap-3 border p-4 text-center sm:flex-row sm:text-left"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-black">{t(language, 'partyModeUpsellTitle')}</p>
                <p className="text-xs opacity-85">{t(language, 'partyModeUpsellDesc')}</p>
              </div>
              <button
                type="button"
                onClick={onOpenPremium}
                style={{
                  background: 'var(--t-primary-bg)',
                  color: 'var(--t-primary-text)',
                  borderColor: 'var(--t-primary-border)',
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black shadow transition hover:opacity-90 active:scale-[0.98]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t(language, 'partyModeUpsellBtn')}
              </button>
            </div>
          )}

        {/* Next round CTA — rotates protagonist automatically! */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onNextRound}
            style={{
              background: 'var(--t-primary-bg)',
              color: 'var(--t-primary-text)',
              borderColor: 'var(--t-primary-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
            }}
            className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98]"
          >
            <span>{t(language, 'nextRoundBtn', { nextName: nextProtagonistName })}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
          <p className="text-center text-xs text-white/45">
            {t(language, 'nextRoundHint')}
          </p>
        </div>
      </div>
    </div>
  );
}
