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

        {/* CARD FRONT (Physical Paper Cardstock) */}
        <div
          className={cn(
            'card-face card-front paper-card relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 p-4',
            matched
              ? 'border-emerald-500 ring-2 ring-emerald-400/60'
              : 'border-[#e4dcc8]'
          )}
        >
          {/* Inner playing-card frame */}
          <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-slate-900/8" />

          {/* Subtle category tint ribbon */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
            style={{ backgroundColor: category.accent }}
          />

          {/* Top bar: Category tag & Rank badge */}
          <div className="relative flex items-center justify-between gap-2 pt-0.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide"
              style={{
                backgroundColor: `${category.accent}1f`,
                borderColor: `${category.accent}66`,
                color: '#1e293b',
              }}
            >
              <CategoryIcon name={category.iconName} className="h-3 w-3" />
              {categoryLabel}
            </span>

            {rankBadge !== undefined && (
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black shadow-sm',
                  rankBadge === 1
                    ? 'bg-emerald-500 text-white'
                    : rankBadge === 5
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-800 text-white'
                )}
              >
                #{rankBadge}
              </span>
            )}
          </div>

          {/* Center text */}
          <div className="relative my-auto py-1 text-center">
            <p
              className={cn(
                'font-[family-name:var(--font-display)] font-extrabold leading-snug text-slate-900',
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
