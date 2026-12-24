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
import { getNextProtagonistName } from '@/lib/gameEngine';
import {
  Card,
  GameRoom,
  Language,
  PERFECT_MATCH_BONUS,
} from '@/types/game';
import { PlayingCard } from './PlayingCard';

interface RevealViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  onFlipSlot: (slotIndex: number) => void;
  onFlipAll: () => void;
  onNextRound: () => void;
}

export function RevealView({
  room,
  activePlayerId,
  deck,
  language,
  onFlipSlot,
  onFlipAll,
  onNextRound,
}: RevealViewProps) {
  const round = room.round;
  if (!round || !round.protagonistRanking) return null;

  const protagonist = room.players.find((p) => p.id === round.protagonistId);
  const nextProtagonistName = getNextProtagonistName(room);
  const allRevealed = round.revealedSlots.length >= 5;

  const cardsById = useMemo(() => {
    const map = new Map<string, Card>();
    for (const c of deck) map.set(c.id, c);
    return map;
  }, [deck]);

  const activeGuess = round.guesses[activePlayerId];
  const sortedPlayers = useMemo(() => {
    return [...room.players].sort((a, b) => b.score - a.score);
  }, [room.players]);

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
    <div className="mx-auto w-full max-w-5xl space-y-4 px-4 pb-24 pt-3">
      {/* Compact Header */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
              <Sparkles className="h-3 w-3" />
              {t(language, 'revealTitle')}
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/75">
              {t(language, 'roundBadge', { num: round.roundNumber })}
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-base font-black text-white sm:text-xl">
              {protagonist?.avatarEmoji} {t(language, 'revealSubtitle', { name: protagonist?.name ?? '' })}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-white/55">{t(language, 'revealOrderNote')}</p>
        </div>

        <div className="flex items-center gap-1.5">
          {!allRevealed ? (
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
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t(language, 'allRevealed')}
            </span>
          )}
        </div>
      </div>

      {/* 5 3D Flip Cards Left-to-Right */}
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[600px] grid-cols-5 gap-2 sm:min-w-0 sm:gap-3">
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
              <div key={cardId} className="flex flex-col space-y-1.5">
                <PlayingCard
                  card={card}
                  language={language}
                  isFaceUp={isRevealed}
                  rankBadge={idx + 1}
                  matched={activePlayerMatched}
                  onClick={() => onFlipSlot(idx)}
                  variant="flip-tall"
                  className="h-48 sm:h-56 md:h-64"
                />

                {/* Per-card reveal feedback strip */}
                {isRevealed && (
                  <div className="animate-pop-in flex flex-col items-center gap-1 text-center text-[11px]">
                    <div className="flex flex-wrap justify-center gap-1">
                      {matchingPlayers.length > 0 ? (
                        matchingPlayers.map((mp) => (
                          <span
                            key={mp.id}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-200"
                          >
                            <span>{mp.avatarEmoji}</span>
                            <span className="max-w-[60px] truncate">{mp.name}</span>
                            <span className="text-emerald-300">+1</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-white/35">—</span>
                      )}
                    </div>

                    {activeGuess && (
                      <span
                        className={cn(
                          'text-[10px] font-bold',
                          activePlayerMatched ? 'text-emerald-300' : 'text-white/45'
                        )}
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
          {sortedPlayers.map((player, rankIdx) => {
            const detail = round.scoreDetails[player.id];
            const isProt = player.id === round.protagonistId;
            const isLeader = rankIdx === 0 && player.score > 0;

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
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black',
                      rankIdx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-white/75'
                    )}
                  >
                    {rankIdx + 1}
                  </span>
                  <span className="text-xl">{player.avatarEmoji}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        {player.name}
                      </span>
                      {isProt && (
                        <Crown className="h-3.5 w-3.5 text-amber-300" />
                      )}
                    </div>
                    {allRevealed && detail && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-semibold text-emerald-300">
                          {t(language, 'roundPts', { pts: detail.pointsEarned })}
                        </span>
                        <span className="text-white/45">
                          ({detail.correctPositions}/5)
                        </span>
                        {detail.perfectBonus > 0 && (
                          <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-200">
                            {t(language, 'perfectBonusBanner', {
                              bonus: PERFECT_MATCH_BONUS,
                            })}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <span className="font-[family-name:var(--font-display)] text-lg font-black text-white">
                  {t(language, 'totalScore', { score: player.score })}
                </span>
              </div>
            );
          })}
        </div>

        {/* Next round CTA — rotates protagonist automatically! */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onNextRound}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-6 py-4 font-[family-name:var(--font-display)] text-base font-black text-slate-950 shadow-xl shadow-emerald-500/25 transition hover:brightness-105 active:scale-[0.98]"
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
