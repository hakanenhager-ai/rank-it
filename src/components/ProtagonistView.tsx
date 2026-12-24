'use client';

import { useMemo, useState } from 'react';
import { Crown, EyeOff, Lock, RefreshCw } from 'lucide-react';
import { t } from '@/i18n';
import { Card, CategoryId, GameRoom, Language } from '@/types/game';
import { RankingBoard } from './RankingBoard';
import { SwapCardModal } from './SwapCardModal';

interface ProtagonistViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  localOrder: string[];
  onChangeOrder: (nextIds: string[]) => void;
  onSwapCard: (slotIndex: number, targetCategory: CategoryId | 'random') => void;
  onLockRanking: (ranking: string[]) => void;
}

export function ProtagonistView({
  room,
  activePlayerId,
  deck,
  language,
  localOrder,
  onChangeOrder,
  onSwapCard,
  onLockRanking,
}: ProtagonistViewProps) {
  const [swapSlotIndex, setSwapSlotIndex] = useState<number | null>(null);

  const round = room.round;
  if (!round) return null;

  const protagonist = room.players.find((p) => p.id === round.protagonistId);
  const isProtagonist = activePlayerId === round.protagonistId;

  const cardsById = useMemo(() => {
    const map = new Map<string, Card>();
    for (const c of deck) map.set(c.id, c);
    return map;
  }, [deck]);

  const orderedCards = useMemo(() => {
    return localOrder
      .map((id) => cardsById.get(id))
      .filter((c): c is Card => Boolean(c));
  }, [localOrder, cardsById]);

  if (!isProtagonist) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 pb-32 pt-12">
        <div className="glass-panel rounded-3xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-400/35 bg-amber-500/15 text-4xl shadow-xl">
            {protagonist?.avatarEmoji ?? '🎭'}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-200">
            {t(language, 'roundBadge', { num: round.roundNumber })}
          </span>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-black text-white">
            {t(language, 'waitingForProtagonist', {
              name: protagonist?.name ?? 'Player',
            })}
          </h2>
          <p className="mt-2 text-sm text-white/60">
            {t(language, 'waitingProtagonistSub')}
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-white/45">
            <EyeOff className="h-4 w-4" />
            <span>
              {t(language, 'protagonistRole')}: {protagonist?.name}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pb-28 pt-4">
      {/* Header card */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-amber-200">
              <Crown className="h-3.5 w-3.5" />
              {t(language, 'protagonistRole')}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/75">
              {t(language, 'roundBadge', { num: round.roundNumber })}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              round.swapsRemaining > 0
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                : 'border-white/10 bg-white/5 text-white/40'
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {round.swapsRemaining > 0
              ? t(language, 'swapsLeft', { count: round.swapsRemaining })
              : t(language, 'noSwapsLeft')}
          </span>
        </div>

        <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-xl font-black text-white sm:text-2xl">
          {t(language, 'protagonistBanner', { name: protagonist?.name ?? '' })}
        </h2>
        <p className="mt-1 text-xs text-white/65 sm:text-sm">
          {t(language, 'protagonistInstructions')}
        </p>
      </div>

      {/* Drag & drop ranking board */}
      <RankingBoard
        cards={orderedCards}
        language={language}
        onChangeOrder={onChangeOrder}
        onRequestSwapCard={(idx) => setSwapSlotIndex(idx)}
        swapsRemaining={round.swapsRemaining}
      />

      {/* Lock ranking CTA */}
      <button
        type="button"
        onClick={() => onLockRanking(localOrder)}
        disabled={orderedCards.length !== 5}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 px-6 py-4 font-[family-name:var(--font-display)] text-base font-black text-white shadow-xl shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-40"
      >
        <Lock className="h-5 w-5" />
        {t(language, 'lockRankingBtn')}
      </button>

      {/* Swap Card Category Picker Modal */}
      <SwapCardModal
        open={swapSlotIndex !== null}
        language={language}
        unlockedByHost={room.unlockedByHost}
        deck={deck}
        onSelect={(category) => {
          if (swapSlotIndex !== null) {
            onSwapCard(swapSlotIndex, category);
            setSwapSlotIndex(null);
          }
        }}
        onClose={() => setSwapSlotIndex(null)}
      />
    </div>
  );
}
