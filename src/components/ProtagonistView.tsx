'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Crown, EyeOff, Lock, RefreshCw } from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { Card, CategoryId, GameRoom, Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { CategoryIcon } from './Icons';
import { RankingBoard } from './RankingBoard';
import { SwapCardModal } from './SwapCardModal';

interface ProtagonistViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  theme: ThemeDefinition;
  localOrder: string[];
  onChangeOrder: (nextIds: string[]) => void;
  onSwapCard: (slotIndex: number, targetCategory: CategoryId | 'random') => void;
  onConfirmCards: () => void;
  onLockRanking: (ranking: string[]) => void;
}

export function ProtagonistView({
  room,
  activePlayerId,
  deck,
  language,
  theme,
  localOrder,
  onChangeOrder,
  onSwapCard,
  onConfirmCards,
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
          <span
            style={{
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
          >
            {t(language, 'roundBadge', { num: round.roundNumber })}
          </span>
          <h2
            style={{ color: 'var(--t-text)' }}
            className="theme-font-display mt-3 text-2xl font-black"
          >
            {t(language, 'waitingConfirmTitle', {
              name: protagonist?.name ?? 'Player',
            })}
          </h2>
          <p style={{ color: 'var(--t-text-muted)' }} className="mt-2 text-sm">
            {t(language, 'waitingConfirmSub')}
          </p>

          <div
            style={{ color: 'var(--t-text-muted)' }}
            className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold"
          >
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
    <div className="mx-auto w-full max-w-2xl space-y-3 px-4 pb-28 pt-3">
      {/* Compact top status strip (no box) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5">
          <span
            style={{
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
            }}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wider"
          >
            <Crown className="h-3 w-3" />
            {t(language, 'protagonistRole')} · {protagonist?.name}
          </span>
          <span
            style={{
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="rounded-full px-2.5 py-1 text-[11px] font-bold"
          >
            {t(language, 'roundBadge', { num: round.roundNumber })}
          </span>
        </div>

        {!round.cardsConfirmed && (
          <span
            style={{
              borderColor: 'var(--t-border)',
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold"
          >
            <RefreshCw className="h-3 w-3" />
            {round.swapsRemaining > 0
              ? t(language, 'swapsLeft', { count: round.swapsRemaining })
              : t(language, 'noSwapsLeft')}
          </span>
        )}
      </div>

      {!round.cardsConfirmed ? (
        <>
          <div
            style={{
              borderColor: 'var(--t-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
              backgroundColor: 'var(--t-surface)',
              color: 'var(--t-text)',
            }}
            className="px-3.5 py-2.5 text-xs font-semibold leading-relaxed"
          >
            {t(language, 'confirmCardsHint')}
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            {orderedCards.map((card, idx) => {
              const cat = getCategoryById(card.category);
              return (
                <div
                  key={card.id}
                  style={{
                    borderColor: 'var(--t-border)',
                    borderWidth: 'var(--t-border-width)',
                    borderRadius: 'var(--t-radius-card)',
                    backgroundColor: 'var(--t-surface)',
                    color: 'var(--t-text)',
                    boxShadow: 'var(--t-shadow)',
                  }}
                  className="flex items-center justify-between gap-2.5 px-3 py-2 sm:px-4 sm:py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <span
                      style={{ '--cat-accent': cat.accent } as React.CSSProperties}
                      className="cat-badge mb-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold"
                    >
                      <CategoryIcon name={cat.iconName} className="h-2.5 w-2.5" />
                      {getLocalizedText(cat.label, language)}
                    </span>
                    <p className="theme-font-display text-sm font-bold leading-snug sm:text-base">
                      {getLocalizedText(card.text, language)}
                    </p>
                  </div>

                  {round.swapsRemaining > 0 && (
                    <button
                      type="button"
                      onClick={() => setSwapSlotIndex(idx)}
                      style={{
                        borderColor: 'var(--t-border)',
                        borderWidth: 'var(--t-border-width)',
                        borderRadius: 'var(--t-radius-card)',
                        backgroundColor: 'var(--t-surface-muted)',
                        color: 'var(--t-text)',
                      }}
                      className="inline-flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-xs font-bold transition hover:opacity-80 active:scale-95"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {t(language, 'swapCard')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onConfirmCards}
            disabled={orderedCards.length !== 5}
            style={{
              background: 'var(--t-primary-bg)',
              color: 'var(--t-primary-text)',
              borderColor: 'var(--t-primary-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
              boxShadow: theme.layoutVariant === 'pop-blocks' ? '6px 6px 0 #000' : undefined,
            }}
            className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98] disabled:opacity-40"
          >
            <CheckCircle2 className="h-5 w-5" />
            {t(language, 'confirmCardsBtn')}
          </button>
        </>
      ) : (
        <>
          {/* Drag & drop ranking board (ranking starts once cards are confirmed) */}
          <RankingBoard
            cards={orderedCards}
            language={language}
            layoutVariant={theme.layoutVariant}
            rankColors={theme.tokens.rankColors}
            rankTextColors={theme.tokens.rankTextColors}
            onChangeOrder={onChangeOrder}
          />

          {/* Lock ranking CTA */}
          <button
            type="button"
            onClick={() => onLockRanking(localOrder)}
            disabled={orderedCards.length !== 5}
            style={{
              background: 'var(--t-primary-bg)',
              color: 'var(--t-primary-text)',
              borderColor: 'var(--t-primary-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
              boxShadow: theme.layoutVariant === 'pop-blocks' ? '6px 6px 0 #000' : undefined,
            }}
            className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98] disabled:opacity-40"
          >
            <Lock className="h-5 w-5" />
            {t(language, 'lockRankingBtn')}
          </button>
        </>
      )}

      {/* Swap Card Category Picker Modal */}
      <SwapCardModal
        open={swapSlotIndex !== null}
        language={language}
        selectedCategories={room.selectedCategories}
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
