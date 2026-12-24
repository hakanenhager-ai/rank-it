'use client';

import { useMemo, useState, useEffect } from 'react';
import { CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { getLocalizedText, t } from '@/i18n';
import { shuffle } from '@/lib/deck';
import { Card, GameRoom, Language } from '@/types/game';
import { RankingBoard } from './RankingBoard';

interface GuesserViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  onSubmitGuess: (ranking: string[]) => void;
}

export function GuesserView({
  room,
  activePlayerId,
  deck,
  language,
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

  // Keep a shuffled local order per (roundNumber, activePlayerId) so guessers don't see protagonist's answer order!
  const [guessOrder, setGuessOrder] = useState<string[]>(() =>
    shuffle(round.cardIds)
  );

  useEffect(() => {
    setGuessOrder(shuffle(round.cardIds));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.roundNumber, activePlayerId, round.cardIds.join(',')]);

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
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-black text-white">
            {t(language, 'guessLockedTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/65">
            {t(language, 'guessLockedSub', { name: protagonist?.name ?? '' })}
          </p>

          <div className="mt-6 space-y-2 text-left">
            <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-white/45">
              {t(language, 'yourLockedOrder')}
            </p>
            {orderedCards.map((card, i) => (
              <div
                key={card.id}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 font-[family-name:var(--font-display)] text-xs font-black text-white">
                  #{i + 1}
                </span>
                <span className="text-sm font-semibold text-white/90">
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
    <div className="mx-auto w-full max-w-5xl space-y-3 px-4 pb-20 pt-3">
      <div className="glass-panel rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-200">
            <Sparkles className="h-3 w-3" />
            {t(language, 'roundBadge', { num: round.roundNumber })}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80">
            {protagonist?.avatarEmoji} {protagonist?.name}
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-base font-black text-white sm:text-xl">
            {t(language, 'guesserTitle', { name: protagonist?.name ?? '' })}
          </h2>
        </div>

        <p className="mt-0.5 text-xs text-white/60">
          {t(language, 'guesserSubtitle', { name: protagonist?.name ?? '' })}
        </p>
      </div>

      <RankingBoard
        cards={orderedCards}
        language={language}
        onChangeOrder={setGuessOrder}
      />

      <button
        type="button"
        onClick={() => onSubmitGuess(guessOrder)}
        disabled={orderedCards.length !== 5}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-6 py-3.5 font-[family-name:var(--font-display)] text-sm font-black text-slate-950 shadow-xl shadow-emerald-500/25 transition hover:brightness-105 active:scale-[0.98] sm:text-base"
      >
        <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
        {t(language, 'submitGuessBtn')}
      </button>
    </div>
  );
}
