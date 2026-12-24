'use client';

import { Check, Lock, Unlock } from 'lucide-react';
import { CATEGORIES, FREE_CATEGORY_IDS } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { CategoryId, Language } from '@/types/game';
import { CategoryIcon } from './Icons';

interface CategoryPickerProps {
  language: Language;
  selected: CategoryId[];
  unlockedCategories: CategoryId[];
  onChangeSelected: (next: CategoryId[]) => void;
  onRequestUnlock: (catId: CategoryId) => void;
  onOpenCustomManager?: () => void;
  deckCounts?: Record<CategoryId, number>;
}

export function CategoryPicker({
  language,
  selected,
  unlockedCategories,
  onChangeSelected,
  onRequestUnlock,
  onOpenCustomManager,
  deckCounts,
}: CategoryPickerProps) {
  const toggleCategory = (catId: CategoryId, isLocked: boolean) => {
    if (isLocked) {
      onRequestUnlock(catId);
      return;
    }
    if (selected.includes(catId)) {
      onChangeSelected(selected.filter((id) => id !== catId));
    } else {
      onChangeSelected([...selected, catId]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-wider text-white/80">
            {t(language, 'chooseCategories')}
          </h3>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/75">
            {t(language, 'selectedCount', { count: selected.length })}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeSelected(
                Array.from(
                  new Set([
                    ...FREE_CATEGORY_IDS,
                    ...unlockedCategories.filter((id) => selected.includes(id)),
                  ])
                )
              )
            }
            className="rounded-full border border-white/12 bg-white/6 px-2.5 py-1 text-[11px] font-semibold text-white/80 transition hover:bg-white/12"
          >
            {t(language, 'selectAllFree')}
          </button>
          <button
            type="button"
            onClick={() => onChangeSelected([])}
            className="rounded-full border border-white/12 bg-white/6 px-2.5 py-1 text-[11px] font-semibold text-white/60 transition hover:bg-white/12 hover:text-white"
          >
            {t(language, 'clearSelection')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const isUnlocked = !cat.isPremium || unlockedCategories.includes(cat.id);
          const isSelected = selected.includes(cat.id) && isUnlocked;
          const cardCount = deckCounts ? deckCounts[cat.id] : 10;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.id, !isUnlocked)}
              className={cn(
                'group relative flex items-start gap-3 overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200 active:scale-[0.98]',
                isSelected
                  ? 'border-white/40 bg-[#1a1f3a] shadow-lg'
                  : isUnlocked
                    ? 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]'
                    : 'border-rose-400/25 bg-[#191224]/80 hover:border-rose-400/50'
              )}
              style={
                isSelected
                  ? {
                      borderColor: cat.border,
                      boxShadow: `0 8px 24px -8px ${cat.accentSoft}`,
                    }
                  : undefined
              }
            >
              <div
                className={cn(
                  'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity',
                  cat.gradient,
                  isSelected ? 'opacity-100' : 'group-hover:opacity-50'
                )}
              />

              {/* Icon circle */}
              <div
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10"
                style={{
                  backgroundColor: cat.accentSoft,
                  color: cat.accent,
                }}
              >
                <CategoryIcon name={cat.iconName} className="h-5 w-5" />
              </div>

              {/* Text */}
              <div className="relative min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-white">
                    {getLocalizedText(cat.label, language)}
                  </span>
                  {cat.isAdult && (
                    <span className="shrink-0 rounded bg-rose-500/30 px-1.5 py-0.5 text-[9px] font-black text-rose-200">
                      {t(language, 'adultBadge')}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-white/55">
                  {getLocalizedText(cat.description, language)}
                </p>
                <div className="mt-1.5 flex items-center gap-2 text-[10px] font-semibold">
                  <span className="text-white/45">{t(language, 'cardsCount', { count: cardCount })}</span>
                  {!isUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-rose-200">
                      <Lock className="h-2.5 w-2.5" />
                      {t(language, 'lockedBadge')}
                    </span>
                  ) : cat.isPremium ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                      <Unlock className="h-2.5 w-2.5" />
                      {t(language, 'unlockedBadge')}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/8 px-2 py-0.5 text-white/55">
                      {t(language, 'freeBadge')}
                    </span>
                  )}

                  {cat.isCustom && isUnlocked && onOpenCustomManager && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCustomManager();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenCustomManager();
                        }
                      }}
                      className="rounded-full border border-indigo-400/45 bg-indigo-500/25 px-2 py-0.5 text-indigo-100 transition hover:bg-indigo-500/40"
                    >
                      {t(language, 'customManageBtn', { count: cardCount })}
                    </span>
                  )}
                </div>
              </div>

              {/* Selection / Lock state indicator */}
              <div className="relative shrink-0 pt-0.5">
                {!isUnlocked ? (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/20 text-rose-200">
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                ) : (
                  <div
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-full border transition',
                      isSelected
                        ? 'border-transparent bg-white text-slate-950'
                        : 'border-white/20 bg-white/5 text-transparent'
                    )}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
