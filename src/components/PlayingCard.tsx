'use client';

import { Crown, Sparkles } from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Card, Language } from '@/types/game';
import { CategoryIcon } from './Icons';

interface PlayingCardProps {
  card: Card;
  language: Language;
  /** When true, shows the card front; when false, shows the geometric card back */
  isFaceUp: boolean;
  /** Optional rank number (1-5) shown prominently on reveal/front */
  rankBadge?: number;
  /** Optional click handler (e.g. flip on reveal) */
  onClick?: () => void;
  /** Extra classes for height/sizing */
  className?: string;
  /** Highlight border when matched */
  matched?: boolean;
  /** Optional compact horizontal style vs tall flip card */
  variant?: 'flip-tall' | 'flip-wide';
  /** Optional message shown on card back when user cannot flip */
  lockedHint?: string;
}

export function PlayingCard({
  card,
  language,
  isFaceUp,
  rankBadge,
  onClick,
  className,
  matched = false,
  variant = 'flip-wide',
  lockedHint,
}: PlayingCardProps) {
  const category = getCategoryById(card.category);
  const categoryLabel = getLocalizedText(category.label, language);
  const cardText = getLocalizedText(card.text, language);

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        'card-perspective select-none',
        variant === 'flip-tall' ? 'h-56 w-full' : 'h-32 w-full sm:h-28',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className={cn('card-inner', isFaceUp && 'is-flipped')}>
        {/* CARD BACK (Geometric patterned party card back) */}
        <div
          className={cn(
            'card-face card-back-pattern flex flex-col items-center justify-center rounded-2xl border-2 border-white/15 p-4 shadow-xl transition hover:border-violet-400/50',
            onClick && 'hover:shadow-violet-500/20'
          )}
        >
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-white/15" />
          <div className="relative flex flex-col items-center gap-1.5 text-center">
            {rankBadge !== undefined && (
              <span
                className={cn(
                  'mb-0.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black',
                  rankBadge === 1
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950'
                    : rankBadge === 5
                      ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white'
                      : 'bg-white/15 text-white'
                )}
              >
                #{rankBadge}
              </span>
            )}
            <div className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-sm font-black tracking-[0.18em] text-white/95">
              <Crown className="h-4 w-4 text-amber-400" />
              <span>{t(language, 'cardBackTitle')}</span>
              <Sparkles className="h-3.5 w-3.5 text-pink-400" />
            </div>
            {onClick ? (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/75 backdrop-blur-sm">
                {t(language, 'cardBackTap')}
              </span>
            ) : lockedHint ? (
              <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-white/55 backdrop-blur-sm">
                {lockedHint}
              </span>
            ) : null}
          </div>
        </div>

        {/* CARD FRONT (Category-Colored Paper Cardstock) */}
        <div
          style={{
            background: `linear-gradient(165deg, color-mix(in srgb, ${category.accent} 20%, #ffffff) 0%, color-mix(in srgb, ${category.accent} 32%, #f8f5ec) 100%)`,
            borderColor: matched
              ? '#10b981'
              : `color-mix(in srgb, ${category.accent} 65%, #e2e8f0)`,
          }}
          className={cn(
            'card-face card-front paper-card relative flex flex-col justify-between overflow-hidden rounded-2xl border-2',
            matched && 'ring-2 ring-emerald-400/60'
          )}
        >
          {/* Top-edge centered category strip (single line) */}
          <div
            className="relative flex w-full items-center justify-center gap-1.5 border-b px-3 py-1 text-[11px] font-extrabold tracking-wide text-slate-900"
            style={{
              backgroundColor: `color-mix(in srgb, ${category.accent} 34%, #ffffff)`,
              borderColor: `color-mix(in srgb, ${category.accent} 45%, transparent)`,
            }}
          >
            <CategoryIcon name={category.iconName} className="h-3 w-3 shrink-0" />
            <span className="truncate whitespace-nowrap">{categoryLabel}</span>
          </div>

          {/* Card body with rank badge & centered text */}
          <div className="relative flex flex-1 items-center gap-3 px-4 py-2">
            {rankBadge !== undefined && (
              <span
                className={cn(
                  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-[family-name:var(--font-display)] text-base font-black shadow-sm',
                  rankBadge === 1
                    ? 'bg-emerald-500 text-white'
                    : rankBadge === 5
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/80 text-slate-900 border border-slate-900/15'
                )}
              >
                #{rankBadge}
              </span>
            )}

            <p
              className={cn(
                'flex-1 text-center font-[family-name:var(--font-display)] font-extrabold leading-tight text-slate-900',
                variant === 'flip-tall' ? 'text-xs sm:text-sm md:text-base' : 'text-base sm:text-lg'
              )}
            >
              {cardText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
