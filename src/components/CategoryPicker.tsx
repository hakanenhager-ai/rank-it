'use client';

import { Check, Lock, Unlock } from 'lucide-react';
import { CATEGORIES, FREE_CATEGORY_IDS } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { FREE_CARDS_PER_CATEGORY, hasPremiumUnlocked } from '@/lib/deck';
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
  monochromeTheme?: boolean;
}

export function CategoryPicker({
  language,
  selected,
  unlockedCategories,
  onChangeSelected,
  onRequestUnlock,
  onOpenCustomManager,
  deckCounts,
  monochromeTheme = false,
}: CategoryPickerProps) {
  const hasPremium = hasPremiumUnlocked(unlockedCategories);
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
          <h3 className="theme-font-display text-sm font-bold uppercase tracking-wider opacity-85">
            {t(language, 'chooseCategories')}
          </h3>
          <span
            style={{
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="rounded-full px-2 py-0.5 text-[11px] font-semibold opacity-85"
          >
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
            style={{
              borderColor: 'var(--t-border)',
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-80"
          >
            {t(language, 'selectAllFree')}
          </button>
          <button
            type="button"
            onClick={() => onChangeSelected([])}
            style={{
              borderColor: 'var(--t-border)',
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text-muted)',
            }}
            className="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-80"
          >
            {t(language, 'clearSelection')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
        {CATEGORIES.map((cat) => {
          const isUnlocked =
            (!cat.isPremium && !cat.adultOnly) || unlockedCategories.includes(cat.id);
          const isSelected = selected.includes(cat.id) && isUnlocked;
          const cardCount = deckCounts ? deckCounts[cat.id] : 10;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.id, !isUnlocked)}
              style={{
                borderRadius: 'var(--t-radius-card)',
                borderWidth: 'var(--t-border-width)',
                borderColor: isSelected
                  ? monochromeTheme
                    ? 'var(--t-text)'
                    : 'var(--t-text)'
                  : 'var(--t-border)',
                backgroundColor: isSelected
                  ? 'var(--t-accent-bg)'
                  : 'var(--t-surface-muted)',
                color: isSelected ? 'var(--t-accent-text)' : 'var(--t-text)',
              }}
              className="group relative flex items-center gap-3 overflow-hidden p-3 text-left transition-all duration-200 active:scale-[0.98] sm:items-start sm:p-3.5"
            >
              {/* Icon circle */}
              <div
                className={cn(
                  'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border sm:h-10 sm:w-10',
                  !monochromeTheme && 'cat-icon-box'
                )}
                style={
                  monochromeTheme
                    ? {
                        borderColor: 'var(--t-border)',
                        backgroundColor: 'var(--t-surface)',
                        color: 'var(--t-text)',
                      }
                    : ({ '--cat-accent': cat.accent } as React.CSSProperties)
                }
              >
                <CategoryIcon name={cat.iconName} className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>

              {/* Text */}
              <div className="relative min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="theme-font-display text-sm font-bold leading-snug">
                    {getLocalizedText(cat.label, language)}
                  </span>
                </div>
                <p className="mt-0.5 hidden line-clamp-1 text-xs opacity-65 sm:block">
                  {getLocalizedText(cat.description, language)}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                  <span className="whitespace-nowrap opacity-75">
                    {!cat.isPremium && !hasPremium
                      ? t(language, 'freeCardsOfTotal', {
                          free: Math.min(cardCount, FREE_CARDS_PER_CATEGORY),
                          total: cardCount,
                        })
                      : t(language, 'cardsCount', { count: cardCount })}
                  </span>
                  {!isUnlocked ? (
                    <span
                      style={{
                        backgroundColor: 'var(--t-accent-bg)',
                        color: 'var(--t-accent-text)',
                      }}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-bold"
                    >
                      <Lock className="h-2.5 w-2.5" />
                      Premium
                    </span>
                  ) : cat.isPremium || hasPremium ? (
                    <span
                      style={{
                        backgroundColor: 'var(--t-accent-bg)',
                        color: 'var(--t-accent-text)',
                      }}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5"
                    >
                      <Unlock className="h-2.5 w-2.5" />
                      {t(language, 'unlockedBadge')}
                    </span>
                  ) : (
                    <span
                      style={{ backgroundColor: 'var(--t-surface-elevated)' }}
                      className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 opacity-75"
                    >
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
                      style={{
                        borderColor: 'var(--t-border)',
                        backgroundColor: 'var(--t-surface)',
                        color: 'var(--t-text)',
                      }}
                      className="rounded-full border px-2 py-0.5 transition hover:opacity-80"
                    >
                      {t(language, 'customManageBtn', { count: cardCount })}
                    </span>
                  )}
                </div>
              </div>

              {/* Selection / Lock state indicator */}
              <div className="relative shrink-0 pt-0.5">
                {!isUnlocked ? (
                  <div
                    style={{
                      borderColor: 'var(--t-border)',
                      backgroundColor: 'var(--t-surface-elevated)',
                    }}
                    className="flex h-6 w-6 items-center justify-center rounded-full border"
                  >
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                ) : (
                  <div
                    style={
                      isSelected
                        ? {
                            background: 'var(--t-primary-bg)',
                            color: 'var(--t-primary-text)',
                          }
                        : {
                            borderColor: 'var(--t-border)',
                            backgroundColor: 'var(--t-surface)',
                            color: 'transparent',
                          }
                    }
                    className="flex h-6 w-6 items-center justify-center rounded-full border transition"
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
