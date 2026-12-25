'use client';

import { useState, useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  RefreshCw,
} from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Card, Language } from '@/types/game';
import { RankingLayoutVariant } from '@/types/theme';
import { CategoryIcon } from './Icons';

interface RankingBoardProps {
  cards: Card[];
  language: Language;
  layoutVariant?: RankingLayoutVariant;
  rankColors?: [string, string, string, string, string];
  rankTextColors?: [string, string, string, string, string];
  onChangeOrder: (nextCardIds: string[]) => void;
  onRequestSwapCard?: (slotIndex: number) => void;
  swapsRemaining?: number;
  disabled?: boolean;
}

const PAPER_REAM_STRIPE_HEIGHTS = [28, 21, 15, 10, 5];
const PAPER_REAM_STRIPE_COLORS = ['#00421B', '#496933', '#5FA85F', '#7DBB7D', '#84917A'];
const PAPER_REAM_INSETS = ['mx-0', 'mx-1.5', 'mx-3', 'mx-4', 'mx-5'];
const POP_BLOCK_NUM_CLASSES = [
  'text-5xl sm:text-6xl w-14 sm:w-16',
  'text-4xl sm:text-5xl w-12 sm:w-14',
  'text-3xl sm:text-4xl w-11 sm:w-12',
  'text-2xl sm:text-3xl w-10 sm:w-11',
  'text-xl sm:text-2xl w-9 sm:w-10',
];
const POP_BLOCK_PADDING = [
  'py-5 sm:py-6',
  'py-4 sm:py-5',
  'py-3.5 sm:py-4',
  'py-3 sm:py-3.5',
  'py-2.5 sm:py-3',
];

export function RankingBoard({
  cards,
  language,
  layoutVariant = 'midnight',
  rankColors = ['#10b981', '#14b8a6', '#e2e8f0', '#fb923c', '#f43f5e'],
  rankTextColors = ['#ffffff', '#0f172a', '#1e293b', '#0f172a', '#ffffff'],
  onChangeOrder,
  onRequestSwapCard,
  swapsRemaining = 0,
  disabled = false,
}: RankingBoardProps) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerStartY = useRef<number>(0);
  const movedRef = useRef<boolean>(false);

  const reorder = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const next = [...cards.map((c) => c.id)];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChangeOrder(next);
  };

  const swapPositions = (a: number, b: number) => {
    if (a === b) return;
    const next = [...cards.map((c) => c.id)];
    [next[a], next[b]] = [next[b], next[a]];
    onChangeOrder(next);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    if (disabled) return;
    setDraggingIndex(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === idx) return;
    setHoverIndex(idx);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    const fromIdx = draggingIndex ?? Number(e.dataTransfer.getData('text/plain'));
    if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
      reorder(fromIdx, idx);
    }
    setDraggingIndex(null);
    setHoverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
    setHoverIndex(null);
  };

  const handleHandlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (disabled) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingIndex(idx);
    setHoverIndex(idx);
    setSelectedIndex(null);
    pointerStartY.current = e.clientY;
    movedRef.current = false;
  };

  const handleHandlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingIndex === null) return;
    if (Math.abs(e.clientY - pointerStartY.current) > 6) {
      movedRef.current = true;
    }

    const y = e.clientY;
    let closest = draggingIndex;
    let bestDist = Infinity;

    rowRefs.current.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      const dist = Math.abs(y - mid);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    });

    if (closest !== hoverIndex) {
      setHoverIndex(closest);
    }
  };

  const handleHandlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingIndex === null) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (movedRef.current && hoverIndex !== null && hoverIndex !== draggingIndex) {
      reorder(draggingIndex, hoverIndex);
    }
    setDraggingIndex(null);
    setHoverIndex(null);
  };

  const handleCardTap = (idx: number) => {
    if (disabled || draggingIndex !== null) return;
    if (selectedIndex === null) {
      setSelectedIndex(idx);
    } else if (selectedIndex === idx) {
      setSelectedIndex(null);
    } else {
      swapPositions(selectedIndex, idx);
      setSelectedIndex(null);
    }
  };

  const renderTopScale = () => (
    <div className="flex items-center justify-between px-1 text-[11px] font-extrabold uppercase tracking-[0.14em]">
      <span
        className="flex items-center gap-1.5 whitespace-nowrap"
        style={{
          color: layoutVariant === 'midnight' ? '#6ee7b7' : 'var(--t-text)',
        }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              layoutVariant === 'midnight' ? '#34d399' : rankColors[0],
          }}
        />
        #1 {t(language, 'rankFirst')}
      </span>
      {selectedIndex !== null && (
        <button
          type="button"
          onClick={() => setSelectedIndex(null)}
          style={{
            backgroundColor: 'var(--t-accent-bg)',
            color: 'var(--t-accent-text)',
          }}
          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
        >
          {t(language, 'cancelSwap')}
        </button>
      )}
    </div>
  );

  const renderBottomScale = () => (
    <div className="flex items-center justify-between px-1 text-[11px] font-extrabold uppercase tracking-[0.14em]">
      <span
        className="flex items-center gap-1.5"
        style={{
          color: layoutVariant === 'midnight' ? '#fda4af' : 'var(--t-text-muted)',
        }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              layoutVariant === 'midnight' ? '#fb7185' : rankColors[4],
          }}
        />
        #5 {t(language, 'rankWorst')}
      </span>
    </div>
  );

  // VARIANT 1: POP BLOCKS
  if (layoutVariant === 'pop-blocks') {
    return (
      <div className="space-y-2.5">
        {renderTopScale()}
        {selectedIndex !== null && (
          <div className="border-2 border-black bg-[#ffd91f] px-3 py-1 text-center text-xs font-bold text-black">
            {t(language, 'selectedToSwap')}
          </div>
        )}

        <div
          className="mr-1.5 flex flex-col border-4 border-black bg-white"
          style={{ boxShadow: '7px 7px 0 #000000' }}
        >
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const rank = idx + 1;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx && draggingIndex !== null && draggingIndex !== idx;
            const isSelected = selectedIndex === idx;
            const bg = rankColors[idx] ?? '#e4e4e4';
            const fg = rankTextColors[idx] ?? '#000000';

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                draggable={!disabled}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                onClick={() => handleCardTap(idx)}
                style={{
                  backgroundColor: bg,
                  color: fg,
                  borderBottomWidth: idx < cards.length - 1 ? '4px' : '0px',
                  borderBottomColor: '#000000',
                  fontFamily: 'var(--t-font-display)',
                }}
                className={cn(
                  'flex items-center gap-2.5 px-2.5 sm:px-3.5 transition-transform',
                  POP_BLOCK_PADDING[idx],
                  isDragging && 'opacity-65 scale-[0.98]',
                  isHoverTarget && 'ring-4 ring-inset ring-black',
                  isSelected && 'ring-4 ring-inset ring-black brightness-105',
                  !disabled && 'cursor-grab active:cursor-grabbing'
                )}
              >
                <button
                  type="button"
                  disabled={disabled}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                  onPointerMove={handleHandlePointerMove}
                  onPointerUp={handleHandlePointerUp}
                  onPointerCancel={handleHandlePointerUp}
                  className="touch-drag-card flex h-11 w-6 shrink-0 cursor-grab items-center justify-center text-black/60 hover:text-black active:cursor-grabbing"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-5 w-5" />
                </button>

                <div
                  className={cn(
                    'shrink-0 font-black leading-none text-black',
                    POP_BLOCK_NUM_CLASSES[idx]
                  )}
                >
                  {rank}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-base font-black leading-tight text-black sm:text-xl">
                    {getLocalizedText(card.text, language)}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-black/80 sm:text-sm">
                    {getLocalizedText(category.label, language)}
                  </p>
                </div>

                <div
                  className="flex shrink-0 items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onRequestSwapCard && (
                    <button
                      type="button"
                      disabled={disabled || swapsRemaining <= 0}
                      onClick={() => onRequestSwapCard(idx)}
                      aria-label={t(language, 'swapCard')}
                      className="grid h-11 w-11 place-items-center border-[3px] border-black bg-white text-black transition hover:bg-neutral-100 active:scale-95 disabled:opacity-35"
                    >
                      <RefreshCw className="h-5 w-5" />
                    </button>
                  )}

                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => reorder(idx, idx - 1)}
                      className="flex h-6 w-7 items-center justify-center border-2 border-black bg-white text-black hover:bg-neutral-100 disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === cards.length - 1}
                      onClick={() => reorder(idx, idx + 1)}
                      className="flex h-6 w-7 items-center justify-center border-2 border-black bg-white text-black hover:bg-neutral-100 disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {renderBottomScale()}
      </div>
    );
  }

  // VARIANT 2: PAPER REAMS (CellMark edition)
  if (layoutVariant === 'paper-reams') {
    return (
      <div className="space-y-3">
        {renderTopScale()}
        {selectedIndex !== null && (
          <div className="rounded border border-[#00421B] bg-[#D3E8D3] px-3 py-1 text-center text-xs font-bold text-[#00421B]">
            {t(language, 'selectedToSwap')}
          </div>
        )}

        <div className="space-y-3.5">
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const rank = idx + 1;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx && draggingIndex !== null && draggingIndex !== idx;
            const isSelected = selectedIndex === idx;
            const bg = rankColors[idx] ?? '#D3E8D3';
            const fg = rankTextColors[idx] ?? '#00421B';
            const stripeColor = PAPER_REAM_STRIPE_COLORS[idx] ?? '#84917A';
            const stripeHeight = PAPER_REAM_STRIPE_HEIGHTS[idx] ?? 8;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                draggable={!disabled}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                onClick={() => handleCardTap(idx)}
                className={cn(
                  PAPER_REAM_INSETS[idx],
                  'transition-transform',
                  isDragging && 'opacity-70 scale-[0.98]',
                  isHoverTarget && 'ring-2 ring-[#2D8E2D]',
                  isSelected && 'ring-2 ring-[#00421B] scale-[1.01]',
                  !disabled && 'cursor-grab active:cursor-grabbing'
                )}
              >
                <div
                  style={{
                    backgroundColor: bg,
                    color: fg,
                    borderRadius: '3px 3px 0 0',
                  }}
                  className="flex min-h-[72px] items-center gap-3 px-3 py-2.5 sm:px-4"
                >
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                    onPointerMove={handleHandlePointerMove}
                    onPointerUp={handleHandlePointerUp}
                    onPointerCancel={handleHandlePointerUp}
                    className="touch-drag-card flex h-10 w-6 shrink-0 cursor-grab items-center justify-center opacity-60 hover:opacity-100 active:cursor-grabbing"
                    aria-label="Drag to reorder"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>

                  <div
                    style={{ fontFamily: 'var(--t-font-display)' }}
                    className="w-7 shrink-0 text-2xl font-bold leading-none sm:text-3xl"
                  >
                    {rank}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      style={{ fontFamily: 'var(--t-font-display)' }}
                      className="text-base font-bold leading-tight sm:text-lg"
                    >
                      {getLocalizedText(card.text, language)}
                    </p>
                    <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                      {getLocalizedText(category.label, language)}
                    </p>
                  </div>

                  <div
                    className="flex shrink-0 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {onRequestSwapCard && (
                      <button
                        type="button"
                        disabled={disabled || swapsRemaining <= 0}
                        onClick={() => onRequestSwapCard(idx)}
                        aria-label={t(language, 'swapCard')}
                        className="grid h-10 w-10 place-items-center rounded transition hover:bg-black/10 active:scale-95 disabled:opacity-30"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}

                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={disabled || idx === 0}
                        onClick={() => reorder(idx, idx - 1)}
                        className="flex h-6 w-7 items-center justify-center rounded border border-current/25 hover:bg-black/10 disabled:opacity-25"
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={disabled || idx === cards.length - 1}
                        onClick={() => reorder(idx, idx + 1)}
                        className="flex h-6 w-7 items-center justify-center rounded border border-current/25 hover:bg-black/10 disabled:opacity-25"
                        aria-label="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Paper ream edge stripes */}
                <div
                  aria-hidden="true"
                  style={{
                    height: `${stripeHeight}px`,
                    background: `repeating-linear-gradient(${stripeColor} 0 1px, #ffffff 1px 3px)`,
                    borderBottom: `1px solid ${stripeColor}`,
                    boxShadow: '0 5px 9px rgba(0, 66, 27, 0.22)',
                  }}
                />
              </div>
            );
          })}
        </div>

        {renderBottomScale()}
      </div>
    );
  }

  // VARIANT 3: MIDNIGHT (Current tactile paper cards)
  return (
    <div className="space-y-3">
      {renderTopScale()}

      {selectedIndex !== null && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-1.5 text-center text-xs font-semibold text-amber-200">
          {t(language, 'selectedToSwap')}
        </div>
      )}

      <div className="space-y-2.5">
        {cards.map((card, idx) => {
          const category = getCategoryById(card.category);
          const rank = idx + 1;
          const isDragging = draggingIndex === idx;
          const isHoverTarget =
            hoverIndex === idx && draggingIndex !== null && draggingIndex !== idx;
          const isSelected = selectedIndex === idx;

          return (
            <div
              key={card.id}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              draggable={!disabled}
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              onClick={() => handleCardTap(idx)}
              style={{
                animationDelay: `${idx * 55}ms`,
                background: `linear-gradient(165deg, color-mix(in srgb, ${category.accent} 26%, #ffffff) 0%, color-mix(in srgb, ${category.accent} 38%, #f8f5ec) 100%)`,
                borderColor: isDragging
                  ? '#8b5cf6'
                  : isHoverTarget
                    ? '#ec4899'
                    : isSelected
                      ? '#f59e0b'
                      : `color-mix(in srgb, ${category.accent} 75%, #cbd5e1)`,
              }}
              className={cn(
                'paper-card animate-card-deal group relative flex flex-col overflow-hidden rounded-2xl border-2',
                isDragging && 'paper-card-dragging',
                isHoverTarget && 'translate-y-0.5 ring-4 ring-pink-400/40',
                isSelected && '-rotate-1 scale-[1.015] ring-4 ring-amber-400/45',
                !disabled && 'cursor-grab active:cursor-grabbing'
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
                <span className="truncate whitespace-nowrap">
                  {getLocalizedText(category.label, language)}
                </span>
              </div>

              <div className="relative flex items-center gap-2 px-2.5 py-2.5 sm:gap-3 sm:px-3.5 sm:py-3">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                  onPointerMove={handleHandlePointerMove}
                  onPointerUp={handleHandlePointerUp}
                  onPointerCancel={handleHandlePointerUp}
                  className="touch-drag-card relative flex h-9 w-6 shrink-0 cursor-grab items-center justify-center rounded-lg text-slate-600/60 transition hover:bg-slate-900/10 hover:text-slate-900 active:cursor-grabbing"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>

                <div
                  className={cn(
                    'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-black shadow-sm sm:h-10 sm:w-10',
                    rank === 1
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                      : rank === 5
                        ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white'
                        : rank === 2
                          ? 'border border-teal-600/35 bg-white/75 text-teal-900'
                          : rank === 4
                            ? 'border border-orange-600/35 bg-white/75 text-orange-900'
                            : 'border border-slate-400/40 bg-white/75 text-slate-800'
                  )}
                >
                  <span className="text-base leading-none sm:text-lg">{rank}</span>
                </div>

                <div className="relative min-w-0 flex-1">
                  <p className="text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
                    {getLocalizedText(card.text, language)}
                  </p>
                </div>

                <div
                  className="relative flex shrink-0 items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onRequestSwapCard && (
                    <button
                      type="button"
                      disabled={disabled || swapsRemaining <= 0}
                      onClick={() => onRequestSwapCard(idx)}
                      title={t(language, 'swapCard')}
                      className={cn(
                        'flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-bold transition active:scale-95 sm:h-9',
                        swapsRemaining > 0 && !disabled
                          ? 'border-slate-900/15 bg-white/75 text-slate-800 hover:bg-white'
                          : 'cursor-not-allowed border-slate-900/10 bg-white/35 text-slate-400'
                      )}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t(language, 'swapCard')}</span>
                    </button>
                  )}

                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => reorder(idx, idx - 1)}
                      className="flex h-6 w-7 items-center justify-center rounded-md border border-slate-900/15 bg-white/75 text-slate-800 transition hover:bg-white disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === cards.length - 1}
                      onClick={() => reorder(idx, idx + 1)}
                      className="flex h-6 w-7 items-center justify-center rounded-md border border-slate-900/15 bg-white/75 text-slate-800 transition hover:bg-white disabled:opacity-25"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {renderBottomScale()}
    </div>
  );
}
