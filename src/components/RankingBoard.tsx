'use client';

import { useState, useRef } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  GripVertical,
  RefreshCw,
} from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatSplitFlapRows } from '@/lib/splitFlap';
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
  'py-2 sm:py-4',
  'py-2 sm:py-3.5',
  'py-1.5 sm:py-3',
  'py-1.5 sm:py-2.5',
  'py-1.5 sm:py-2',
];
const PHYSICAL_ROTATIONS = ['-1.3deg', '1deg', '-0.6deg', '1.4deg', '-1deg'];
const PHYSICAL_ACCENTS = ['#8a5a00', '#b8390e', '#5b3bb0', '#0f6b66', '#16803c'];
const SEVENTIES_WIDTHS = ['w-full', 'w-[95%]', 'w-[90%]', 'w-[85%]', 'w-[80%]'];
const MODERN_TEXT_SIZES = [
  'text-2xl sm:text-3xl',
  'text-xl sm:text-2xl',
  'text-lg sm:text-xl',
  'text-base sm:text-lg',
  'text-sm sm:text-base',
];
const ARCADE_ORDINALS = ['1ST', '2ND', '3RD', '4TH', '5TH'];
const BAUHAUS_HEIGHTS = ['h-[320px]', 'h-[285px]', 'h-[245px]', 'h-[205px]', 'h-[168px]'];
const BAUHAUS_SHAPES = [
  'circle(28px at 50% 50%)',
  'polygon(50% 0, 100% 100%, 0 100%)',
  'ellipse(28px 28px at 50% 100%)',
  'polygon(0 0, 100% 100%, 0 100%)',
  'polygon(25% 25%, 75% 25%, 75% 100%, 25% 100%)',
];
const MIXTAPE_STRIPES = [
  'linear-gradient(#fbfbf7 0 68%, #c4361f 68% 79%, #f3a32b 79% 90%, #c4361f 90%)',
  'linear-gradient(#fbfbf7 0 68%, #1f6aa8 68% 79%, #7cc4e8 79% 90%, #1f6aa8 90%)',
  'linear-gradient(#fbfbf7 0 68%, #6b3fa0 68% 79%, #e58fc4 79% 90%, #6b3fa0 90%)',
  'linear-gradient(#fbfbf7 0 68%, #0e7a5f 68% 79%, #c9d94a 79% 90%, #0e7a5f 90%)',
  'linear-gradient(#fbfbf7 0 68%, #a34a00 68% 79%, #ffd24a 79% 90%, #a34a00 90%)',
];
const MIXTAPE_OFFSETS = ['mr-2', 'ml-2', 'mr-3 ml-0.5', 'ml-3', 'mx-1'];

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
  const pointerStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const movedRef = useRef<boolean>(false);

  const reorder = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || toIdx >= cards.length) return;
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
    e: React.PointerEvent<HTMLElement>,
    idx: number
  ) => {
    if (disabled) return;
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if pointer capture is unsupported
    }
    setDraggingIndex(idx);
    setHoverIndex(idx);
    setSelectedIndex(null);
    pointerStart.current = { x: e.clientX, y: e.clientY };
    movedRef.current = false;
  };

  const handleHandlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (draggingIndex === null) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    if (Math.hypot(dx, dy) > 6) {
      movedRef.current = true;
    }

    let closest = draggingIndex;
    let bestDist = Infinity;

    rowRefs.current.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    });

    if (closest !== hoverIndex) {
      setHoverIndex(closest);
    }
  };

  const handleHandlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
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

  const handleHandlePointerCancel = (e: React.PointerEvent<HTMLElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setDraggingIndex(null);
    setHoverIndex(null);
  };

  const getDragSurfaceProps = (idx: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) =>
      handleHandlePointerDown(e, idx),
    onPointerMove: handleHandlePointerMove,
    onPointerUp: handleHandlePointerUp,
    onPointerCancel: handleHandlePointerCancel,
  });

  const handleCardTap = (idx: number) => {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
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

  // 1. POP BLOCKS
  if (layoutVariant === 'pop-blocks') {
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {renderTopScale()}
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

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => handleCardTap(idx)}
                style={{
                  backgroundColor: rankColors[idx] ?? '#e4e4e4',
                  color: rankTextColors[idx] ?? '#000000',
                  borderBottomWidth: idx < cards.length - 1 ? '4px' : '0px',
                  borderBottomColor: '#000000',
                  fontFamily: 'var(--t-font-display)',
                }}
                className={cn(
                  'flex items-center gap-2.5 px-2.5 sm:px-3.5 transition-transform',
                  POP_BLOCK_PADDING[idx],
                  isDragging && 'opacity-65 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target',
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

                <div className={cn('shrink-0 font-black leading-none text-black', POP_BLOCK_NUM_CLASSES[idx])}>
                  {rank}
                </div>

                <div
                  {...getDragSurfaceProps(idx)}
                  className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                >
                  <p className="text-base font-black leading-tight text-black sm:text-xl">
                    {getLocalizedText(card.text, language)}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-black/80 sm:text-sm">
                    {getLocalizedText(category.label, language)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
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

  // 2. PAPER REAMS (CellMark)
  if (layoutVariant === 'paper-reams') {
    return (
      <div className="space-y-3">
        {renderTopScale()}
        <div className="space-y-1.5 sm:space-y-2.5">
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
                onClick={() => handleCardTap(idx)}
                className={cn(
                  PAPER_REAM_INSETS[idx],
                  'transition-transform',
                  isDragging && 'opacity-70 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target',
                  isSelected && 'ring-2 ring-[#00421B] scale-[1.01]',
                  !disabled && 'cursor-grab active:cursor-grabbing'
                )}
              >
                <div
                  style={{ backgroundColor: bg, color: fg, borderRadius: '3px 3px 0 0' }}
                  className="flex min-h-[54px] items-center gap-2.5 px-2.5 py-1.5 sm:min-h-[68px] sm:gap-3 sm:px-4 sm:py-2.5"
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

                  <div style={{ fontFamily: 'var(--t-font-display)' }} className="w-7 shrink-0 text-2xl font-bold leading-none sm:text-3xl">
                    {rank}
                  </div>

                  <div
                    {...getDragSurfaceProps(idx)}
                    className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                  >
                    <p style={{ fontFamily: 'var(--t-font-display)' }} className="text-base font-bold leading-tight sm:text-lg">
                      {getLocalizedText(card.text, language)}
                    </p>
                    <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                      {getLocalizedText(category.label, language)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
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

  // 3. PHYSICAL CARDS (Overlapping rotated playing cards + poker chip rank numbers)
  if (layoutVariant === 'physical-cards') {
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {renderTopScale()}
        <div className="space-y-2 pl-5 pt-1">
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const rank = idx + 1;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx && draggingIndex !== null && draggingIndex !== idx;
            const isSelected = selectedIndex === idx;
            const cardAccent = PHYSICAL_ACCENTS[idx % PHYSICAL_ACCENTS.length];
            const chipBg = rankColors[idx] ?? '#16803c';

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => handleCardTap(idx)}
                style={{
                  transform: `rotate(${PHYSICAL_ROTATIONS[idx]})`,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                }}
                className={cn(
                  'relative rounded-[14px] bg-white p-1.5 text-[#1c1c1c] transition-transform',
                  isDragging && 'scale-[1.03] opacity-75',
                  isHoverTarget && 'ranking-drop-target',
                  isSelected && 'ring-4 ring-[#ffc83d] scale-[1.02]',
                  !disabled && 'cursor-grab active:cursor-grabbing'
                )}
              >
                {/* Poker chip badge */}
                <div
                  style={{
                    backgroundColor: chipBg,
                    border: '5px dashed #ffffff',
                    boxShadow: '0 3px 6px rgba(0,0,0,0.4)',
                  }}
                  className="absolute -left-5 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-xl font-bold text-white"
                >
                  {rank}
                </div>

                <div
                  style={{ borderColor: cardAccent }}
                  className="flex items-center gap-2 rounded-[9px] border-2 py-1.5 pl-8 pr-2 sm:py-2.5 sm:pl-9"
                >
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                    onPointerMove={handleHandlePointerMove}
                    onPointerUp={handleHandlePointerUp}
                    onPointerCancel={handleHandlePointerUp}
                    className="touch-drag-card flex h-9 w-5 shrink-0 cursor-grab items-center justify-center opacity-45 hover:opacity-100"
                    aria-label="Drag to reorder"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>

                  <div
                    {...getDragSurfaceProps(idx)}
                    className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                  >
                    <p style={{ color: cardAccent }} className="text-xs font-semibold">
                      {getLocalizedText(category.label, language)}
                    </p>
                    <p className="text-base font-bold leading-tight sm:text-lg">
                      {getLocalizedText(card.text, language)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {onRequestSwapCard && (
                      <button
                        type="button"
                        disabled={disabled || swapsRemaining <= 0}
                        onClick={() => onRequestSwapCard(idx)}
                        style={{ color: cardAccent }}
                        className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5 disabled:opacity-30"
                        aria-label={t(language, 'swapCard')}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={disabled || idx === 0}
                        onClick={() => reorder(idx, idx - 1)}
                        className="flex h-6 w-7 items-center justify-center rounded border border-black/20 hover:bg-black/5 disabled:opacity-25"
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={disabled || idx === cards.length - 1}
                        onClick={() => reorder(idx, idx + 1)}
                        className="flex h-6 w-7 items-center justify-center rounded border border-black/20 hover:bg-black/5 disabled:opacity-25"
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

  // 4. MODERN CLEAN (No boxes, hairline dividers, falling text size)
  if (layoutVariant === 'modern-clean') {
    return (
      <div className="space-y-2">
        {renderTopScale()}
        <div className="divide-y divide-[#dfe2e8] border-y border-[#dfe2e8]">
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
                onClick={() => handleCardTap(idx)}
                className={cn(
                  'flex items-center gap-2.5 py-2 transition sm:gap-3 sm:py-3',
                  isDragging && 'opacity-50',
                  isHoverTarget && 'ranking-drop-target',
                  isSelected && 'bg-[#2446e8]/12',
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
                  className="touch-drag-card flex h-10 w-6 shrink-0 cursor-grab items-center justify-center text-[#5a606c]"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-4 w-4" />
                </button>

                <span className="w-6 shrink-0 text-base font-extrabold text-[#2446e8]">
                  {rank}
                </span>

                <div
                  {...getDragSurfaceProps(idx)}
                  className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                >
                  <p className={cn('font-extrabold leading-tight tracking-tight text-[#111318]', MODERN_TEXT_SIZES[idx])}>
                    {getLocalizedText(card.text, language)}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#5a606c]">
                    {getLocalizedText(category.label, language)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  {onRequestSwapCard && (
                    <button
                      type="button"
                      disabled={disabled || swapsRemaining <= 0}
                      onClick={() => onRequestSwapCard(idx)}
                      className="grid h-11 w-11 place-items-center rounded-full bg-[#f1f3f7] text-[#111318] transition hover:bg-[#e3e6ee] disabled:opacity-35"
                      aria-label={t(language, 'swapCard')}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  )}
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => reorder(idx, idx - 1)}
                      className="flex h-6 w-7 items-center justify-center rounded bg-[#f1f3f7] text-[#111318] disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === cards.length - 1}
                      onClick={() => reorder(idx, idx + 1)}
                      className="flex h-6 w-7 items-center justify-center rounded bg-[#f1f3f7] text-[#111318] disabled:opacity-25"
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

  // 5. SEVENTIES (Rounded bands getting shorter per rank)
  if (layoutVariant === 'seventies') {
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {renderTopScale()}
        <div className="space-y-2">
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
                onClick={() => handleCardTap(idx)}
                style={{
                  backgroundColor: rankColors[idx] ?? '#7a2415',
                  color: rankTextColors[idx] ?? '#ffdf9e',
                }}
                className={cn(
                  SEVENTIES_WIDTHS[idx],
                  'flex items-center gap-2.5 rounded-r-full py-1.5 pl-2.5 pr-4 shadow-md transition-transform sm:gap-3 sm:py-2.5 sm:pl-3 sm:pr-5',
                  isDragging && 'opacity-70 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target',
                  isSelected && 'ring-4 ring-[#3b1a10] scale-[1.01]',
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
                  className="touch-drag-card flex h-10 w-5 shrink-0 cursor-grab items-center justify-center opacity-70"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-4 w-4" />
                </button>

                <span style={{ fontFamily: 'var(--t-font-display)' }} className="w-7 shrink-0 text-3xl leading-none">
                  {rank}
                </span>

                <div
                  {...getDragSurfaceProps(idx)}
                  className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                >
                  <p style={{ fontFamily: 'var(--t-font-display)' }} className="text-base leading-tight sm:text-lg">
                    {getLocalizedText(card.text, language)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium opacity-85">
                    {getLocalizedText(category.label, language)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  {onRequestSwapCard && (
                    <button
                      type="button"
                      disabled={disabled || swapsRemaining <= 0}
                      onClick={() => onRequestSwapCard(idx)}
                      className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/15 disabled:opacity-30"
                      aria-label={t(language, 'swapCard')}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  )}
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => reorder(idx, idx - 1)}
                      className="flex h-6 w-7 items-center justify-center rounded-full border border-current/30 disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === cards.length - 1}
                      onClick={() => reorder(idx, idx + 1)}
                      className="flex h-6 w-7 items-center justify-center rounded-full border border-current/30 disabled:opacity-25"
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

  // 6. ARCADE (High-score table + Up/Down/B controls)
  if (layoutVariant === 'arcade') {
    const activeIdx = selectedIndex ?? 0;
    return (
      <div className="space-y-3">
        {renderTopScale()}
        <div className="space-y-1.5 border-2 border-[#3a3d5c] bg-[#0a0a14] p-2">
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const rowColor = rankColors[idx] ?? '#ffe14a';
            const isActiveRow = activeIdx === idx;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx &&
              draggingIndex !== null &&
              draggingIndex !== idx;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (movedRef.current) {
                    movedRef.current = false;
                    return;
                  }
                  if (disabled) return;
                  if (selectedIndex !== null && selectedIndex !== idx) {
                    swapPositions(selectedIndex, idx);
                    setSelectedIndex(null);
                  } else {
                    setSelectedIndex(idx);
                  }
                }}
                style={{
                  borderColor: isActiveRow ? '#5cf2ff' : 'transparent',
                  color: rowColor,
                }}
                className={cn(
                  'flex cursor-pointer items-center gap-2 border-4 px-2 py-1.5 transition sm:gap-2.5 sm:py-2.5',
                  isDragging && 'opacity-65 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target'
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
                  className="touch-drag-card flex h-9 w-5 shrink-0 items-center justify-center text-white/50"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-4 w-4" />
                </button>

                <span className="w-12 shrink-0 text-xs sm:text-sm">
                  {ARCADE_ORDINALS[idx]}
                </span>

                <div
                  {...getDragSurfaceProps(idx)}
                  className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                >
                  <p className="text-xs uppercase leading-relaxed sm:text-sm">
                    {getLocalizedText(card.text, language)}
                  </p>
                  <p className="mt-1 text-[10px] text-[#b4b8d6]">
                    {getLocalizedText(category.label, language)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Arcade D-Pad & B-Swap deck */}
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={disabled || activeIdx === 0}
              onClick={() => {
                reorder(activeIdx, activeIdx - 1);
                setSelectedIndex(Math.max(0, activeIdx - 1));
              }}
              className="grid h-12 w-14 place-items-center bg-[#3a3d5c] text-white disabled:opacity-30"
              aria-label="Move up"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={disabled || activeIdx >= cards.length - 1}
              onClick={() => {
                reorder(activeIdx, activeIdx + 1);
                setSelectedIndex(Math.min(cards.length - 1, activeIdx + 1));
              }}
              className="grid h-12 w-14 place-items-center bg-[#3a3d5c] text-white disabled:opacity-30"
              aria-label="Move down"
            >
              <ArrowDown className="h-5 w-5" />
            </button>
          </div>

          {onRequestSwapCard && (
            <button
              type="button"
              disabled={disabled || swapsRemaining <= 0}
              onClick={() => onRequestSwapCard(activeIdx)}
              style={{ boxShadow: '0 4px 0 #173a99' }}
              className="flex h-12 items-center gap-2 rounded-full bg-[#2f6bff] px-5 text-xs text-white disabled:opacity-35"
            >
              <span>B</span>
              <span>{t(language, 'swapCard')} ({swapsRemaining})</span>
            </button>
          )}
        </div>
        {renderBottomScale()}
      </div>
    );
  }

  // 7. DEPARTURE BOARD (Split-flap letter tiles, select row + Up/Down/Swap)
  if (layoutVariant === 'departure-board') {
    const activeIdx = selectedIndex ?? 0;
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {renderTopScale()}
        <div className="space-y-2 rounded-md bg-[#1b1d20] p-2">
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const isSelected = activeIdx === idx;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx &&
              draggingIndex !== null &&
              draggingIndex !== idx;
            const { rows, cols } = formatSplitFlapRows(getLocalizedText(card.text, language));

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (movedRef.current) {
                    movedRef.current = false;
                    return;
                  }
                  setSelectedIndex(idx);
                }}
                style={{
                  backgroundColor: isSelected ? '#34383e' : 'transparent',
                }}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-md p-2 transition',
                  isDragging && 'opacity-65 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target'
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
                  className="touch-drag-card flex h-10 w-5 shrink-0 items-center justify-center text-white/40"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="h-4 w-4" />
                </button>

                <div className="grid h-14 w-10 shrink-0 place-items-center rounded-[5px] bg-[#ffcf1a] text-3xl font-bold text-[#16181a]">
                  {idx + 1}
                </div>

                <div
                  {...getDragSurfaceProps(idx)}
                  className="touch-drag-card min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                >
                  <div className="mb-1 text-xs font-medium text-[#ffcf1a]">
                    {getLocalizedText(category.label, language)}
                  </div>
                  <div className="space-y-1">
                    {rows.map((chars, rIdx) => (
                      <div
                        key={rIdx}
                        style={{
                          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                        }}
                        className="grid gap-[2px]"
                      >
                        {chars.map((ch, cIdx) => (
                          <span
                            key={cIdx}
                            style={{
                              background: 'linear-gradient(#3b4046 50%, #2b2f34 50%)',
                              fontFamily: '"Roboto Mono", monospace',
                            }}
                            className="h-6 rounded-[3px] text-center text-xs font-semibold leading-6 text-white sm:text-sm"
                          >
                            {ch === ' ' ? '\u00A0' : ch}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Departure board control deck */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={disabled || activeIdx === 0}
            onClick={() => {
              reorder(activeIdx, activeIdx - 1);
              setSelectedIndex(Math.max(0, activeIdx - 1));
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-md bg-[#3a3e44] text-sm font-semibold text-white disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={disabled || activeIdx >= cards.length - 1}
            onClick={() => {
              reorder(activeIdx, activeIdx + 1);
              setSelectedIndex(Math.min(cards.length - 1, activeIdx + 1));
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-md bg-[#3a3e44] text-sm font-semibold text-white disabled:opacity-30"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          {onRequestSwapCard && (
            <button
              type="button"
              disabled={disabled || swapsRemaining <= 0}
              onClick={() => onRequestSwapCard(activeIdx)}
              className="flex h-11 items-center justify-center gap-1.5 rounded-md bg-[#3a3e44] text-sm font-semibold text-white disabled:opacity-30"
            >
              <RefreshCw className="h-4 w-4" />
              <span>({swapsRemaining})</span>
            </button>
          )}
        </div>
        {renderBottomScale()}
      </div>
    );
  }

  // 8. BAUHAUS (5 vertical columns in falling height with geometric tops)
  if (layoutVariant === 'bauhaus') {
    const activeIdx = selectedIndex ?? 0;
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {renderTopScale()}
        <div className="grid grid-cols-5 items-end border-b-[6px] border-[#141414] pt-2">
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const bg = rankColors[idx] ?? '#f3b91b';
            const fg = rankTextColors[idx] ?? '#141414';
            const isSelected = selectedIndex === idx;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx &&
              draggingIndex !== null &&
              draggingIndex !== idx;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => handleCardTap(idx)}
                className={cn(
                  'flex cursor-pointer flex-col transition-transform',
                  isSelected && 'ring-4 ring-[#141414] scale-[1.02]',
                  isDragging && 'opacity-65 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target'
                )}
              >
                <div
                  style={{
                    backgroundColor: bg,
                    clipPath: BAUHAUS_SHAPES[idx],
                  }}
                  className="h-12 sm:h-14"
                />
                <div
                  style={{ backgroundColor: bg, color: fg }}
                  className={cn(
                    BAUHAUS_HEIGHTS[idx],
                    'flex flex-col items-center justify-between px-1 py-2'
                  )}
                >
                  <span className="text-2xl font-bold leading-none sm:text-3xl">
                    {idx + 1}
                  </span>

                  <div
                    {...getDragSurfaceProps(idx)}
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    className="touch-drag-card my-1 flex min-h-0 flex-1 cursor-grab flex-col items-center justify-center overflow-hidden text-center active:cursor-grabbing"
                  >
                    <span className="text-xs font-semibold leading-tight sm:text-sm">
                      {getLocalizedText(card.text, language)}
                    </span>
                    <span className="text-[10px] opacity-80">
                      {getLocalizedText(category.label, language)}
                    </span>
                  </div>

                  {onRequestSwapCard && (
                    <button
                      type="button"
                      disabled={disabled || swapsRemaining <= 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRequestSwapCard(idx);
                      }}
                      className="grid h-9 w-9 shrink-0 place-items-center hover:bg-black/10 disabled:opacity-30"
                      aria-label={t(language, 'swapCard')}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Left / Right reorder buttons for Bauhaus columns */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={disabled || activeIdx === 0}
            onClick={() => {
              reorder(activeIdx, activeIdx - 1);
              setSelectedIndex(Math.max(0, activeIdx - 1));
            }}
            style={{ backgroundColor: '#141414', color: '#ffffff' }}
            className="flex h-11 w-16 items-center justify-center disabled:opacity-25"
            aria-label="Move left"
          >
            <ArrowLeft className="h-5 w-5" style={{ color: '#ffffff' }} />
          </button>
          <button
            type="button"
            disabled={disabled || activeIdx >= cards.length - 1}
            onClick={() => {
              reorder(activeIdx, activeIdx + 1);
              setSelectedIndex(Math.min(cards.length - 1, activeIdx + 1));
            }}
            style={{ backgroundColor: '#141414', color: '#ffffff' }}
            className="flex h-11 w-16 items-center justify-center disabled:opacity-25"
            aria-label="Move right"
          >
            <ArrowRight className="h-5 w-5" style={{ color: '#ffffff' }} />
          </button>
        </div>
        {renderBottomScale()}
      </div>
    );
  }

  // 9. MIXTAPE (Cassettes on a shelf + tape-deck buttons)
  if (layoutVariant === 'mixtape') {
    const activeIdx = selectedIndex ?? 0;
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {renderTopScale()}
        <div className="space-y-1.5 sm:space-y-2.5">
          {cards.map((card, idx) => {
            const category = getCategoryById(card.category);
            const isSelected = selectedIndex === idx;
            const isDragging = draggingIndex === idx;
            const isHoverTarget =
              hoverIndex === idx &&
              draggingIndex !== null &&
              draggingIndex !== idx;
            const rankColor = rankColors[idx] ?? '#c4361f';

            return (
              <div
                key={card.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (movedRef.current) {
                    movedRef.current = false;
                    return;
                  }
                  setSelectedIndex(idx);
                }}
                style={{
                  boxShadow: '0 4px 0 #0d0d0f, 0 8px 12px rgba(20,50,60,0.3)',
                }}
                className={cn(
                  MIXTAPE_OFFSETS[idx],
                  'flex cursor-pointer gap-2 rounded-[9px] bg-[#232327] p-2 transition',
                  isSelected && 'ring-3 ring-[#c4231f]',
                  isDragging && 'opacity-65 scale-[0.98]',
                  isHoverTarget && 'ranking-drop-target'
                )}
              >
                <div
                  {...getDragSurfaceProps(idx)}
                  style={{ background: MIXTAPE_STRIPES[idx] }}
                  className="touch-drag-card flex min-w-0 flex-1 cursor-grab items-center gap-2 rounded-[5px] px-2.5 pb-4 pt-2 active:cursor-grabbing"
                >
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                    onPointerMove={handleHandlePointerMove}
                    onPointerUp={handleHandlePointerUp}
                    onPointerCancel={handleHandlePointerUp}
                    className="touch-drag-card flex h-9 w-5 shrink-0 items-center justify-center text-black/45"
                    aria-label="Drag to reorder"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>

                  <span
                    style={{ fontFamily: 'var(--t-font-display)', color: rankColor }}
                    className="shrink-0 text-2xl leading-none sm:text-3xl"
                  >
                    {idx + 1}
                  </span>

                  <span
                    {...getDragSurfaceProps(idx)}
                    style={{ fontFamily: 'var(--t-font-display)' }}
                    className="touch-drag-card min-w-0 flex-1 cursor-grab text-base leading-tight text-[#1a1a1d] active:cursor-grabbing sm:text-lg"
                  >
                    {getLocalizedText(card.text, language)}
                  </span>
                </div>

                <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-1.5 rounded-[5px] bg-[#3b3b42] px-1.5 py-2 text-center text-[11px] font-semibold text-white">
                  <svg aria-hidden="true" width="58" height="28" viewBox="0 0 70 34">
                    <rect width="70" height="34" rx="17" fill="#111114" />
                    <g fill="none" stroke="#f2f2ee" strokeWidth="5">
                      <circle cx="17" cy="17" r="9" strokeDasharray="6 3.42" />
                      <circle cx="53" cy="17" r="9" strokeDasharray="6 3.42" />
                    </g>
                  </svg>
                  <span className="w-full truncate">
                    {getLocalizedText(category.label, language)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tape-deck control strip */}
        <div className="grid grid-cols-3 gap-2 rounded-lg border-t-2 border-[#f4f5f6] bg-[#d5d7da] p-2">
          <button
            type="button"
            disabled={disabled || activeIdx === 0}
            onClick={() => {
              reorder(activeIdx, activeIdx - 1);
              setSelectedIndex(Math.max(0, activeIdx - 1));
            }}
            style={{ boxShadow: '0 4px 0 #0d0d0f' }}
            className="flex h-12 items-center justify-center rounded-md bg-[#2c2c31] text-white disabled:opacity-35"
            aria-label="Move up"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <button
            type="button"
            disabled={disabled || activeIdx >= cards.length - 1}
            onClick={() => {
              reorder(activeIdx, activeIdx + 1);
              setSelectedIndex(Math.min(cards.length - 1, activeIdx + 1));
            }}
            style={{ boxShadow: '0 4px 0 #0d0d0f' }}
            className="flex h-12 items-center justify-center rounded-md bg-[#2c2c31] text-white disabled:opacity-35"
            aria-label="Move down"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          {onRequestSwapCard && (
            <button
              type="button"
              disabled={disabled || swapsRemaining <= 0}
              onClick={() => onRequestSwapCard(activeIdx)}
              style={{ boxShadow: '0 4px 0 #0d0d0f' }}
              className="flex h-12 items-center justify-center gap-1 rounded-md bg-[#2c2c31] text-xs font-bold text-white disabled:opacity-35"
            >
              <RefreshCw className="h-4 w-4" />
              <span>({swapsRemaining})</span>
            </button>
          )}
        </div>
        {renderBottomScale()}
      </div>
    );
  }

  // 10. MIDNIGHT (Default tactile category-colored paper cards)
  return (
    <div className="space-y-3">
      {renderTopScale()}

      {selectedIndex !== null && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-1.5 text-center text-xs font-semibold text-amber-200">
          {t(language, 'selectedToSwap')}
        </div>
      )}

      <div className="space-y-1.5 sm:space-y-2.5">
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
                isHoverTarget && 'ranking-drop-target',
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

              <div className="relative flex items-center gap-2 px-2.5 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2.5">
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

                <div
                  {...getDragSurfaceProps(idx)}
                  className="touch-drag-card relative min-w-0 flex-1 cursor-grab active:cursor-grabbing"
                >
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
