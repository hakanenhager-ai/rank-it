'use client';

import { Dices, RefreshCw, X } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Card, CategoryId, Language } from '@/types/game';
import { CategoryIcon } from './Icons';

interface SwapCardModalProps {
  open: boolean;
  language: Language;
  selectedCategories: CategoryId[];
  unlockedByHost: CategoryId[];
  deck: Card[];
  onSelect: (category: CategoryId | 'random') => void;
  onClose: () => void;
}

export function SwapCardModal({
  open,
  language,
  selectedCategories,
  unlockedByHost,
  deck,
  onSelect,
  onClose,
}: SwapCardModalProps) {
  if (!open) return null;

  const availableCategories = CATEGORIES.filter((cat) => {
    if (!selectedCategories.includes(cat.id)) return false;
    const isUnlocked = (!cat.isPremium && !cat.adultOnly) || unlockedByHost.includes(cat.id);
    if (!isUnlocked) return false;
    return deck.some((c) => c.category === cat.id);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-3 pt-10 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--t-surface)',
          borderColor: 'var(--t-border)',
          borderWidth: 'var(--t-border-width)',
          borderRadius: 'var(--t-radius)',
          color: 'var(--t-text)',
        }}
        className="glass-panel animate-pop-in relative max-h-[85dvh] w-full max-w-md overflow-y-auto p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-black text-white">
                {t(language, 'swapModalTitle')}
              </h2>
              <p className="text-xs text-white/60">
                {t(language, 'swapModalSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 bg-white/6 p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white"
            aria-label={t(language, 'close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* First Choice: Random Card button */}
        <button
          type="button"
          onClick={() => onSelect('random')}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 px-5 py-3.5 font-[family-name:var(--font-display)] text-base font-black text-white shadow-xl shadow-pink-500/20 transition hover:brightness-110 active:scale-[0.98]"
        >
          <Dices className="h-5 w-5" />
          {t(language, 'swapRandomBtn')}
        </button>

        {/* Category grid */}
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-white/50">
            {t(language, 'swapChooseCategory')}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {availableCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelect(cat.id)}
                className={cn(
                  'flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-left transition hover:border-white/30 hover:bg-white/12 active:scale-[0.97]'
                )}
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10"
                  style={{ backgroundColor: cat.accentSoft, color: cat.accent }}
                >
                  <CategoryIcon name={cat.iconName} className="h-4 w-4" />
                </div>
                <span className="font-[family-name:var(--font-display)] text-xs font-bold text-white sm:text-sm">
                  {getLocalizedText(cat.label, language)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
