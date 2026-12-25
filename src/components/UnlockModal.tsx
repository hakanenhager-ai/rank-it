'use client';

import { CheckCircle2, Lock, ShieldAlert, Sparkles, Unlock, X } from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { CategoryId, Language } from '@/types/game';
import { CategoryIcon } from './Icons';

interface UnlockModalProps {
  categoryId: CategoryId | null;
  language: Language;
  isUnlocked: boolean;
  onUnlock: (catId: CategoryId) => void;
  onRelock: (catId: CategoryId) => void;
  onClose: () => void;
}

export function UnlockModal({
  categoryId,
  language,
  isUnlocked,
  onUnlock,
  onRelock,
  onClose,
}: UnlockModalProps) {
  if (!categoryId) return null;

  const category = getCategoryById(categoryId);
  const label = getLocalizedText(category.label, language);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-4"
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
        className="glass-panel animate-pop-in relative w-full max-w-md overflow-hidden p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient gradient glow */}
        <div
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b opacity-60',
            category.gradient
          )}
        />

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-white/12 bg-white/6 p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white"
          aria-label={t(language, 'close')}
        >
          <X className="h-4 w-4" />
        </button>

        {/* Icon + title */}
        <div className="relative flex flex-col items-center text-center">
          <div
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 shadow-xl"
            style={{ backgroundColor: category.accentSoft, color: category.accent }}
          >
            <CategoryIcon name={category.iconName} className="h-8 w-8" />
          </div>

          <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white/80">
            {isUnlocked ? (
              <>
                <Unlock className="h-3 w-3 text-emerald-300" />
                {t(language, 'unlockedBadge')}
              </>
            ) : (
              <>
                <Lock className="h-3 w-3 text-rose-300" />
                {t(language, 'unlockTitle')}
              </>
            )}
          </span>

          <h2 className="font-[family-name:var(--font-display)] text-2xl font-black text-white">
            {label}
          </h2>
          <p className="mt-2 text-sm text-white/65">{t(language, 'unlockSubtitle')}</p>
        </div>

        {/* 18+ warning for spicy */}
        {category.adultOnly && (
          <div className="relative mt-4 flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-300" />
            <span>{t(language, 'unlockAdultWarning')}</span>
          </div>
        )}

        {/* Feature list */}
        <div className="relative mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/50">
              {t(language, 'unlockIncludes')}
            </span>
            <span className="rounded-full bg-gradient-to-r from-amber-400/20 to-pink-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
              {t(language, 'unlockPackPrice')}
            </span>
          </div>
          <ul className="space-y-2 text-sm text-white/85">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{t(language, 'unlockFeature1', { name: label })}</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{t(language, 'unlockFeature2')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
              <span>{t(language, 'unlockFeature3')}</span>
            </li>
          </ul>
        </div>

        {/* Mocked Stripe Action Buttons */}
        <div className="relative mt-5 space-y-2.5">
          {!isUnlocked ? (
            <button
              type="button"
              onClick={() => {
                onUnlock(categoryId);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 px-5 py-3.5 font-[family-name:var(--font-display)] text-base font-extrabold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              <Unlock className="h-4 w-4" />
              {t(language, 'unlockTestBtn')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onRelock(categoryId);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-5 py-3 text-sm font-bold text-rose-200 transition hover:bg-rose-500/25 active:scale-[0.98]"
            >
              <Lock className="h-4 w-4" />
              {t(language, 'relockTestBtn')}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            {t(language, 'unlockClose')}
          </button>
        </div>

        <p className="relative mt-3 text-center text-[11px] text-white/40">
          {t(language, 'unlockStripeNote')}
        </p>
      </div>
    </div>
  );
}
