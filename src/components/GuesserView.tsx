'use client';

import { useMemo, useState, useEffect } from 'react';
import { CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { getLocalizedText, t } from '@/i18n';
import { shuffle } from '@/lib/deck';
import { Card, GameRoom, Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { RankingBoard } from './RankingBoard';

interface GuesserViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  theme: ThemeDefinition;
  onSubmitGuess: (ranking: string[]) => void;
}

export function GuesserView({
  room,
  activePlayerId,
  deck,
  language,
  theme,
  onSubmitGuess,
}: GuesserViewProps) {
  const round = room.round;
  if (!round) return null;

  const protagonist = room.players.find((p) => p.id === round.protagonistId);
  const existingGuess = round.guesses[activePlayerId];

  const cardsById = useMemo(() => {
    const map = new Map<string, Card>();
    for (const c of deck) map.set(c.id, c);
    return map;
  }, [deck]);

  // Keep a shuffled local order per (roundNumber, activePlayerId, sorted card set)
  // so locking the protagonist's ranking never resets or reshuffles the guesser's in-progress order!
  const cardSetKey = useMemo(
    () => [...round.cardIds].sort().join(','),
    [round.cardIds]
  );

  const [guessOrder, setGuessOrder] = useState<string[]>(() =>
    shuffle(round.cardIds)
  );

  useEffect(() => {
    setGuessOrder(shuffle(round.cardIds));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.roundNumber, activePlayerId, cardSetKey]);

  const orderedCards = useMemo(() => {
    const source = existingGuess ? existingGuess.ranking : guessOrder;
    return source
      .map((id) => cardsById.get(id))
      .filter((c): c is Card => Boolean(c));
  }, [existingGuess, guessOrder, cardsById]);

  if (existingGuess) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-44 pt-8">
        <div className="glass-panel rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/20 text-emerald-300 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2
            style={{ color: 'var(--t-text)' }}
            className="theme-font-display text-2xl font-black"
          >
            {t(language, 'guessLockedTitle')}
          </h2>
          <p
            style={{ color: 'var(--t-text-muted)' }}
            className="mx-auto mt-2 max-w-md text-sm"
          >
            {t(language, 'guessLockedSub', { name: protagonist?.name ?? '' })}
          </p>

          <div className="mt-6 space-y-2 text-left">
            <p
              style={{ color: 'var(--t-text-muted)' }}
              className="px-1 text-[11px] font-bold uppercase tracking-wider"
            >
              {t(language, 'yourLockedOrder')}
            </p>
            {orderedCards.map((card, i) => (
              <div
                key={card.id}
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-surface-muted)',
                  color: 'var(--t-text)',
                }}
                className="flex items-center gap-3 rounded-2xl border px-3.5 py-2.5"
              >
                <span
                  style={{
                    backgroundColor: 'var(--t-surface-elevated)',
                    color: 'var(--t-text)',
                  }}
                  className="theme-font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black"
                >
                  #{i + 1}
                </span>
                <span className="text-sm font-semibold">
                  {getLocalizedText(card.text, language)}
                </span>
              </div>
            ))}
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
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"
          >
            <Sparkles className="h-3 w-3" />
            {t(language, 'roundBadge', { num: round.roundNumber })}
          </span>
          <span
            style={{
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          >
            {protagonist?.avatarEmoji} {t(language, 'guesserTitle', { name: protagonist?.name ?? '' })}
          </span>
        </div>
      </div>

      <RankingBoard
        cards={orderedCards}
        language={language}
        layoutVariant={theme.layoutVariant}
        rankColors={theme.tokens.rankColors}
        rankTextColors={theme.tokens.rankTextColors}
        onChangeOrder={setGuessOrder}
      />

      <button
        type="button"
        onClick={() => onSubmitGuess(guessOrder)}
        disabled={orderedCards.length !== 5}
        style={{
          background: 'var(--t-primary-bg)',
          color: 'var(--t-primary-text)',
          borderColor: 'var(--t-primary-border)',
          borderWidth: 'var(--t-border-width)',
          borderRadius: 'var(--t-radius-card)',
          boxShadow: theme.layoutVariant === 'pop-blocks' ? '6px 6px 0 #000' : undefined,
        }}
        className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98]"
      >
        <Lock className="h-5 w-5" />
        {t(language, 'submitGuessBtn')}
      </button>
    </div>
  );
}
