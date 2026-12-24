'use client';

import { useState, useMemo } from 'react';
import { ArrowRight, Crown, Play, Sparkles, Users } from 'lucide-react';
import { FREE_CATEGORY_IDS } from '@/data/categories';
import { t } from '@/i18n';
import { cn } from '@/lib/cn';
import { getDeckBreakdown } from '@/lib/deck';
import { Card, CategoryId, Language } from '@/types/game';
import { CategoryPicker } from './CategoryPicker';

interface HomeViewProps {
  language: Language;
  defaultName: string;
  initialJoinCode?: string;
  unlockedCategories: CategoryId[];
  deck: Card[];
  onHostRoom: (name: string, categories: CategoryId[]) => Promise<unknown>;
  onJoinRoom: (code: string, name: string) => Promise<boolean>;
  onRequestUnlock: (catId: CategoryId) => void;
  onOpenCustomManager: () => void;
}

export function HomeView({
  language,
  defaultName,
  initialJoinCode = '',
  unlockedCategories,
  deck,
  onHostRoom,
  onJoinRoom,
  onRequestUnlock,
  onOpenCustomManager,
}: HomeViewProps) {
  const [mode, setMode] = useState<'host' | 'join'>(initialJoinCode ? 'join' : 'host');
  const [name, setName] = useState(defaultName);
  const [roomCode, setRoomCode] = useState(initialJoinCode);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(FREE_CATEGORY_IDS);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deckCounts = useMemo(() => getDeckBreakdown(deck), [deck]);

  const handleHostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (!name.trim()) {
      setError(t(language, 'enterNameError'));
      return;
    }
    const validSelected = selectedCategories.filter(
      (id) => FREE_CATEGORY_IDS.includes(id) || unlockedCategories.includes(id)
    );
    if (validSelected.length === 0) {
      setError(t(language, 'needCategoryError'));
      return;
    }
    const totalAvailableCards = validSelected.reduce(
      (sum, catId) => sum + (deckCounts[catId] ?? 0),
      0
    );
    if (totalAvailableCards < 5) {
      setError(t(language, 'needMoreCardsError', { count: totalAvailableCards }));
      return;
    }
    setIsSubmitting(true);
    try {
      await onHostRoom(name.trim(), validSelected);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (!name.trim()) {
      setError(t(language, 'enterNameError'));
      return;
    }
    const cleanCode = roomCode.replace(/\D/g, '').slice(0, 4);
    if (cleanCode.length !== 4) {
      setError(t(language, 'enterCodeError'));
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await onJoinRoom(cleanCode, name.trim());
      if (!ok) {
        setError(t(language, 'roomNotFoundError', { code: cleanCode }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-16 pt-6 sm:pt-10">
      {/* Hero section */}
      <div className="relative text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-violet-200">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          {t(language, 'heroBadge')}
        </div>

        <h1 className="font-[family-name:var(--font-display)] text-4xl font-black tracking-tight text-white sm:text-6xl">
          <span className="bg-gradient-to-r from-amber-200 via-white to-pink-300 bg-clip-text text-transparent">
            Rank
          </span>{' '}
          <span className="bg-gradient-to-r from-pink-400 via-rose-400 to-amber-300 bg-clip-text text-transparent">
            it!
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-white/65 sm:text-base">
          {t(language, 'appTagline')}
        </p>

        {/* Decorative mini tactile paper-card stack preview */}
        <div className="pointer-events-none mx-auto mt-5 flex max-w-xs items-center justify-center gap-2.5">
          <div className="paper-card animate-float-slow -rotate-3 rounded-xl border border-[#e5decb] px-3 py-1.5 text-xs font-black text-emerald-700">
            #1 {t(language, 'rankFirst')}
          </div>
          <div className="paper-card rounded-xl border border-[#e5decb] px-2.5 py-1.5 text-xs font-bold text-slate-600">
            #2 · #3 · #4
          </div>
          <div
            className="paper-card animate-float-slow rotate-3 rounded-xl border border-[#e5decb] px-3 py-1.5 text-xs font-black text-rose-600"
            style={{ animationDelay: '1.2s' }}
          >
            #5 {t(language, 'rankWorst')}
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="glass-panel rounded-3xl p-4 sm:p-6">
        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-black/30 p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('host');
              setError(null);
            }}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm',
              mode === 'host'
                ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-lg'
                : 'text-white/60 hover:text-white'
            )}
          >
            <Crown className="h-4 w-4" />
            {t(language, 'createRoom')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setError(null);
            }}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm',
              mode === 'join'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg'
                : 'text-white/60 hover:text-white'
            )}
          >
            <Users className="h-4 w-4" />
            {t(language, 'joinRoom')}
          </button>
        </div>

        {mode === 'host' ? (
          <form onSubmit={handleHostSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/65">
                {t(language, 'yourName')}
              </label>
              <input
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(language, 'yourNamePlaceholder')}
                className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-base font-semibold text-white placeholder:text-white/30 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              />
            </div>

            <CategoryPicker
              language={language}
              selected={selectedCategories}
              unlockedCategories={unlockedCategories}
              onChangeSelected={setSelectedCategories}
              onRequestUnlock={onRequestUnlock}
              onOpenCustomManager={onOpenCustomManager}
              deckCounts={deckCounts}
            />

            <p className="text-center text-xs text-white/45">
              {t(language, 'hostSharesPremium')}
            </p>

            {error && (
              <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 px-6 py-4 font-[family-name:var(--font-display)] text-base font-black text-white shadow-xl shadow-pink-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              <Play className="h-5 w-5 fill-current" />
              {t(language, 'createBtn')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoinSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/65">
                {t(language, 'yourName')}
              </label>
              <input
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(language, 'yourNamePlaceholder')}
                className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-base font-semibold text-white placeholder:text-white/30 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/65">
                {t(language, 'roomCodeLabel')}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t(language, 'roomCodePlaceholder')}
                className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3.5 text-center font-[family-name:var(--font-display)] text-3xl font-black tracking-[0.4em] text-emerald-300 placeholder:text-white/20 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-4 font-[family-name:var(--font-display)] text-base font-black text-slate-950 shadow-xl shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              {t(language, 'joinBtn')}
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
