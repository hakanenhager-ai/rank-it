'use client';

import { Crown, Sparkles } from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatSplitFlapRows } from '@/lib/splitFlap';
import { Card, Language } from '@/types/game';
import { RankingLayoutVariant } from '@/types/theme';
import { CategoryIcon } from './Icons';

interface PlayingCardProps {
  card: Card;
  language: Language;
  isFaceUp: boolean;
  rankBadge?: number;
  onClick?: () => void;
  className?: string;
  matched?: boolean;
  variant?: 'flip-tall' | 'flip-wide';
  lockedHint?: string;
  layoutVariant?: RankingLayoutVariant;
  rankColors?: [string, string, string, string, string];
  rankTextColors?: [string, string, string, string, string];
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
  layoutVariant = 'midnight',
  rankColors = ['#10b981', '#14b8a6', '#e2e8f0', '#fb923c', '#f43f5e'],
  rankTextColors = ['#ffffff', '#0f172a', '#1e293b', '#0f172a', '#ffffff'],
}: PlayingCardProps) {
  const category = getCategoryById(card.category);
  const categoryLabel = getLocalizedText(category.label, language);
  const cardText = getLocalizedText(card.text, language);
  const rankIdx = rankBadge ? Math.max(0, Math.min(4, rankBadge - 1)) : 0;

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
        {/* CARD BACK */}
        <div
          style={getCardBackStyle(layoutVariant)}
          className={cn(
            'card-face flex flex-col items-center justify-center p-4 shadow-xl transition',
            layoutVariant === 'midnight' &&
              'card-back-pattern rounded-2xl border-2 border-white/15 hover:border-violet-400/50'
          )}
        >
          {layoutVariant === 'midnight' && (
            <div className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-white/15" />
          )}
          <div className="relative flex flex-col items-center gap-1.5 text-center">
            {rankBadge !== undefined && (
              <span
                style={
                  layoutVariant !== 'midnight'
                    ? {
                        backgroundColor: rankColors[rankIdx],
                        color: rankTextColors[rankIdx],
                      }
                    : undefined
                }
                className={cn(
                  'mb-0.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black',
                  layoutVariant === 'midnight' &&
                    (rankBadge === 1
                      ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950'
                      : rankBadge === 5
                        ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white'
                        : 'bg-white/15 text-white')
                )}
              >
                #{rankBadge}
              </span>
            )}
            <div
              style={{ fontFamily: 'var(--t-font-display)' }}
              className="flex items-center gap-1.5 text-sm font-black tracking-[0.18em]"
            >
              {layoutVariant === 'midnight' && <Crown className="h-4 w-4 text-amber-400" />}
              <span>{t(language, 'cardBackTitle')}</span>
              {layoutVariant === 'midnight' && <Sparkles className="h-3.5 w-3.5 text-pink-400" />}
            </div>
            {onClick ? (
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium">
                {t(language, 'cardBackTap')}
              </span>
            ) : lockedHint ? (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium opacity-75">
                {lockedHint}
              </span>
            ) : null}
          </div>
        </div>

        {/* CARD FRONT */}
        {layoutVariant !== 'midnight' ? (
          renderThemedCardFront({
            layoutVariant,
            cardText,
            categoryLabel,
            rankBadge,
            rankColor: rankColors[rankIdx],
            rankTextColor: rankTextColors[rankIdx],
            matched,
          })
        ) : (
          <div
            style={{
              background: `linear-gradient(165deg, color-mix(in srgb, ${category.accent} 26%, #ffffff) 0%, color-mix(in srgb, ${category.accent} 38%, #f8f5ec) 100%)`,
              borderColor: matched
                ? '#10b981'
                : `color-mix(in srgb, ${category.accent} 75%, #cbd5e1)`,
            }}
            className={cn(
              'card-face card-front paper-card relative flex flex-col justify-between overflow-hidden rounded-2xl border-2',
              matched && 'ring-2 ring-emerald-400/60'
            )}
          >
            <div
              className="relative flex w-full items-center justify-center gap-1.5 border-b px-3 py-1 text-[11px] font-extrabold tracking-wide text-slate-900"
              style={{
                backgroundColor: `color-mix(in srgb, ${category.accent} 44%, #ffffff)`,
                borderColor: `color-mix(in srgb, ${category.accent} 55%, transparent)`,
              }}
            >
              <CategoryIcon name={category.iconName} className="h-3 w-3 shrink-0" />
              <span className="truncate whitespace-nowrap">{categoryLabel}</span>
            </div>

            <div className="relative flex flex-1 items-center gap-3 px-4 py-2">
              {rankBadge !== undefined && (
                <span
                  className={cn(
                    'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-black shadow-sm',
                    rankBadge === 1
                      ? 'bg-emerald-500 text-white'
                      : rankBadge === 5
                        ? 'bg-rose-500 text-white'
                        : 'border border-slate-900/15 bg-white/80 text-slate-900'
                  )}
                >
                  #{rankBadge}
                </span>
              )}

              <p
                className={cn(
                  'flex-1 text-center font-extrabold leading-tight text-slate-900',
                  variant === 'flip-tall' ? 'text-xs sm:text-sm md:text-base' : 'text-base sm:text-lg'
                )}
              >
                {cardText}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getCardBackStyle(layoutVariant: RankingLayoutVariant): React.CSSProperties | undefined {
  switch (layoutVariant) {
    case 'pop-blocks':
      return {
        backgroundColor: '#000000',
        color: '#ffffff',
        border: '4px solid #000000',
        boxShadow: '5px 5px 0 #ffd91f',
        borderRadius: '0px',
      };
    case 'paper-reams':
      return {
        backgroundColor: '#00421B',
        color: '#FFFFFF',
        border: '2px solid #00421B',
        borderRadius: '4px',
        boxShadow: '0 4px 10px rgba(0,66,27,0.2)',
      };
    case 'physical-cards':
      return {
        backgroundColor: '#2b241d',
        color: '#fdfbf7',
        border: '1.5px solid #e2dac9',
        borderRadius: '14px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
      };
    case 'modern-clean':
      return {
        backgroundColor: '#0f172a',
        color: '#ffffff',
        border: '1px solid #334155',
        borderRadius: '10px',
      };
    case 'seventies':
      return {
        backgroundColor: '#5b1c12',
        color: '#fffcf5',
        border: '2px solid #2b1810',
        borderRadius: '14px',
        boxShadow: '3px 3px 0 #2b1810',
      };
    case 'arcade':
      return {
        backgroundColor: '#120d26',
        color: '#39ff14',
        border: '3px solid #39ff14',
        borderRadius: '4px',
        boxShadow: '0 0 12px rgba(57,255,20,0.28)',
      };
    case 'departure-board':
      return {
        backgroundColor: '#16161a',
        color: '#fbbf24',
        border: '1.5px solid #2d2d35',
        borderRadius: '6px',
      };
    case 'bauhaus':
      return {
        backgroundColor: '#111111',
        color: '#f4f1ea',
        border: '3px solid #111111',
        borderRadius: '0px',
        boxShadow: '4px 4px 0 #e63946',
      };
    case 'mixtape':
      return {
        backgroundColor: '#2b2723',
        color: '#fdf8ec',
        border: '2px solid #1a1816',
        borderRadius: '8px',
        boxShadow: '3px 3px 0 #e85d04',
      };
    default:
      return undefined;
  }
}

function renderThemedCardFront({
  layoutVariant,
  cardText,
  categoryLabel,
  rankBadge,
  rankColor,
  rankTextColor,
  matched,
}: {
  layoutVariant: RankingLayoutVariant;
  cardText: string;
  categoryLabel: string;
  rankBadge?: number;
  rankColor: string;
  rankTextColor: string;
  matched: boolean;
}) {
  if (layoutVariant === 'pop-blocks') {
    return (
      <div
        style={{
          backgroundColor: rankColor,
          color: rankTextColor,
          border: '4px solid #000000',
          boxShadow: matched ? '6px 6px 0 #000000' : '4px 4px 0 #000000',
          borderRadius: '0px',
          fontFamily: 'var(--t-font-display)',
        }}
        className="card-face card-front flex items-center gap-3 px-4 py-3"
      >
        {rankBadge !== undefined && (
          <span className="w-10 shrink-0 text-4xl font-black leading-none text-black">
            {rankBadge}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-lg font-black leading-tight text-black sm:text-xl">{cardText}</p>
          <p className="mt-0.5 text-xs font-semibold text-black/80">{categoryLabel}</p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'paper-reams') {
    return (
      <div
        style={{
          backgroundColor: rankColor,
          color: rankTextColor,
          border: matched ? '2px solid #2D8E2D' : '1px solid #00421B',
          borderRadius: '3px',
          boxShadow: '0 5px 10px rgba(0,66,27,0.2)',
        }}
        className="card-face card-front flex items-center gap-3 px-4 py-3"
      >
        {rankBadge !== undefined && (
          <span
            style={{ fontFamily: 'var(--t-font-display)' }}
            className="w-8 shrink-0 text-3xl font-bold leading-none"
          >
            {rankBadge}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p
            style={{ fontFamily: 'var(--t-font-display)' }}
            className="text-base font-bold leading-tight sm:text-lg"
          >
            {cardText}
          </p>
          <p className="mt-0.5 text-xs opacity-85">{categoryLabel}</p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'departure-board') {
    const { rows, cols } = formatSplitFlapRows(cardText, 14);
    return (
      <div
        style={{
          backgroundColor: '#16161a',
          color: '#ffffff',
          border: matched ? '2px solid #fbbf24' : '1.5px solid #2d2d35',
          borderRadius: '6px',
        }}
        className="card-face card-front flex items-center gap-3 px-3 py-2.5"
      >
        {rankBadge !== undefined && (
          <span
            style={{ backgroundColor: rankColor, color: rankTextColor }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded font-mono text-sm font-black"
          >
            {rankBadge}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-1">
            {rows.slice(0, 2).map((row, rIdx) => (
              <div
                key={rIdx}
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                className="grid gap-[2px]"
              >
                {row.map((ch, cIdx) => (
                  <span
                    key={cIdx}
                    className="flex h-5 items-center justify-center rounded-[2px] border border-[#2d2d35] bg-[#0c0c0f] font-mono text-[11px] font-bold text-[#fef3c7]"
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-wider text-gray-400">
            {categoryLabel}
          </p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'bauhaus') {
    return (
      <div
        style={{
          backgroundColor: '#ffffff',
          color: '#111111',
          border: '3px solid #111111',
          borderRadius: '0px',
          boxShadow: matched ? '6px 6px 0 #1d3557' : '4px 4px 0 #111111',
        }}
        className="card-face card-front flex overflow-hidden"
      >
        {rankBadge !== undefined && (
          <div
            style={{ backgroundColor: rankColor, color: rankTextColor, borderRight: '3px solid #111111' }}
            className="flex w-12 shrink-0 items-center justify-center text-2xl font-black"
          >
            {rankBadge}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-2">
          <p
            style={{ fontFamily: 'var(--t-font-display)' }}
            className="text-base font-bold leading-tight text-[#111111] sm:text-lg"
          >
            {cardText}
          </p>
          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-600">
            {categoryLabel}
          </p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'arcade') {
    return (
      <div
        style={{
          backgroundColor: '#120d26',
          color: '#ffffff',
          border: `3px solid ${rankColor}`,
          borderRadius: '4px',
          boxShadow: `0 0 12px color-mix(in srgb, ${rankColor} 35%, transparent)`,
        }}
        className="card-face card-front flex items-center gap-3 px-4 py-2.5"
      >
        {rankBadge !== undefined && (
          <span
            style={{ backgroundColor: rankColor, color: rankTextColor }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm font-mono text-sm font-black"
          >
            #{rankBadge}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p
            style={{ fontFamily: 'var(--t-font-display)' }}
            className="text-sm font-bold uppercase leading-snug tracking-wide text-white sm:text-base"
          >
            {cardText}
          </p>
          <p style={{ color: rankColor }} className="mt-0.5 text-[11px] font-bold uppercase">
            {categoryLabel}
          </p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'mixtape') {
    return (
      <div
        style={{
          backgroundColor: '#fdf8ec',
          color: '#1a1816',
          border: '2px solid #2b2723',
          borderRadius: '8px',
          boxShadow: '3px 3px 0 #2b2723',
        }}
        className="card-face card-front flex flex-col justify-between overflow-hidden"
      >
        <div
          style={{ backgroundColor: rankColor, color: rankTextColor }}
          className="flex items-center justify-between border-b-2 border-[#2b2723] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
        >
          <span>{rankBadge !== undefined ? `#${rankBadge}` : ''}</span>
          <span className="truncate">{categoryLabel}</span>
        </div>
        <div className="flex flex-1 items-center px-3.5 py-2">
          <p
            style={{ fontFamily: 'var(--t-font-display)' }}
            className="text-base font-bold leading-tight text-[#1a1816] sm:text-lg"
          >
            {cardText}
          </p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'seventies') {
    return (
      <div
        style={{
          backgroundColor: '#fffcf5',
          color: '#2b1810',
          border: '2px solid #2b1810',
          borderRadius: '14px',
          boxShadow: matched ? '4px 4px 0 #0f7470' : '3px 3px 0 #2b1810',
        }}
        className="card-face card-front flex items-center gap-3 px-4 py-2.5"
      >
        {rankBadge !== undefined && (
          <span
            style={{
              backgroundColor: rankColor,
              color: rankTextColor,
              border: '2px solid #2b1810',
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black"
          >
            #{rankBadge}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p
            style={{ fontFamily: 'var(--t-font-display)' }}
            className="text-base font-bold leading-tight text-[#2b1810] sm:text-lg"
          >
            {cardText}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#7a5b48]">{categoryLabel}</p>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'modern-clean') {
    return (
      <div
        style={{
          backgroundColor: '#ffffff',
          color: '#0f172a',
          border: '1px solid #e2e8f0',
          borderLeft: `5px solid ${rankColor}`,
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
        }}
        className="card-face card-front flex items-center gap-3 px-4 py-2.5"
      >
        {rankBadge !== undefined && (
          <span
            style={{ color: rankColor }}
            className="w-7 shrink-0 text-center text-xl font-black"
          >
            #{rankBadge}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
            {cardText}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">{categoryLabel}</p>
        </div>
      </div>
    );
  }

  // physical-cards (and fallback)
  return (
    <div
      style={{
        backgroundColor: '#fdfbf7',
        color: '#1a1917',
        border: matched ? '2px solid #2d6a4f' : '1.5px solid #e2dac9',
        borderRadius: '14px',
        boxShadow: '0 3px 10px rgba(0,0,0,0.07)',
      }}
      className="card-face card-front flex items-center gap-3 px-4 py-2.5"
    >
      {rankBadge !== undefined && (
        <span
          style={{ backgroundColor: rankColor, color: rankTextColor }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black"
        >
          #{rankBadge}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p
          style={{ fontFamily: 'var(--t-font-display)' }}
          className="text-base font-bold leading-tight text-[#1a1917] sm:text-lg"
        >
          {cardText}
        </p>
        <p className="mt-0.5 font-mono text-[11px] font-medium text-stone-500">{categoryLabel}</p>
      </div>
    </div>
  );
}
