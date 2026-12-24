'use client';

import { useState, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripHorizontal,
  RefreshCw,
} from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Card, Language } from '@/types/game';
import { CategoryIcon } from './Icons';

interface RankingBoardProps {
  cards: Card[];
  language: Language;
  onChangeOrder: (nextCardIds: string[]) => void;
  /** If provided, shows a Swap button per card (protagonist only) */
  onSwapCard?: (slotIndex: number) => void;
  swapsRemaining?: number;
  disabled?: boolean;
}

export function RankingBoard({
  cards,
  language,
  onChangeOrder,
  onSwapCard,
  swapsRemaining = 0,
  disabled = false,
}: RankingBoardProps) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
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

  // HTML5 Drag fallback (desktop mouse)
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

  // Touch-friendly 2D Pointer Drag (works great for left-to-right cards in landscape)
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
    pointerStart.current = { x: e.clientX, y: e.clientY };
    movedRef.current = false;
  };

  const handleHandlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingIndex === null) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    if (Math.hypot(dx, dy) > 6) {
      movedRef.current = true;
    }

    let closest = draggingIndex;
    let bestDist = Infinity;

    cardRefs.current.forEach((el, i) => {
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

  // Tap-to-swap convenience for touchscreens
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

  return (
    <div className="space-y-2.5">
      {/* Left -> Right scale bar: #1 FIRST ... #5 WORST */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-emerald-300">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          #1 {t(language, 'rankFirst')}
        </span>

        <div className="mx-2 hidden h-1 flex-1 rounded-full bg-gradient-to-r from-emerald-400/70 via-white/20 to-rose-500/70 sm:block" />

        {selectedIndex !== null ? (
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30"
          >
            {t(language, 'cancelSwap')}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-rose-300">
            #5 {t(language, 'rankWorst')}
            <span className="inline-block h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_#fb7185]" />
          </span>
        )}
      </div>

      {/* Selected hint banner */}
      {selectedIndex !== null && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-1 text-center text-xs font-semibold text-amber-200">
          {t(language, 'selectedToSwap')}
        </div>
      )}

      {/* Left-to-Right 5 Playing Cards Row */}
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[600px] grid-cols-5 gap-2 sm:min-w-0 sm:gap-3">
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
                  cardRefs.current[idx] = el;
                }}
                draggable={!disabled}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                onClick={() => handleCardTap(idx)}
                style={{ animationDelay: `${idx * 55}ms` }}
                className={cn(
                  'paper-card animate-card-deal group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border-2 p-2.5 sm:min-h-[235px] md:min-h-[265px] md:p-3.5',
                  isDragging && 'paper-card-dragging border-violet-500',
                  isHoverTarget &&
                    '-translate-y-1.5 border-pink-500 ring-4 ring-pink-400/45',
                  isSelected &&
                    '-translate-y-1 -rotate-1 scale-[1.02] border-amber-500 ring-4 ring-amber-400/50',
                  !isDragging &&
                    !isHoverTarget &&
                    !isSelected &&
                    'border-[#e5decb]',
                  !disabled && 'cursor-grab active:cursor-grabbing'
                )}
              >
                {/* Inner playing-card frame & top category color bar */}
                <div className="pointer-events-none absolute inset-1 rounded-xl border border-slate-900/6" />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
                  style={{ backgroundColor: category.accent }}
                />

                {/* Card Top: Rank badge + Drag handle */}
                <div className="relative flex items-center justify-between gap-1 pt-0.5">
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-[family-name:var(--font-display)] text-sm font-black shadow-sm sm:h-8 sm:w-8',
                      rank === 1
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                        : rank === 5
                          ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white'
                          : rank === 2
                            ? 'border border-teal-500/40 bg-teal-500/15 text-teal-800'
                            : rank === 4
                              ? 'border border-orange-500/40 bg-orange-500/15 text-orange-800'
                              : 'border border-slate-300 bg-slate-200/75 text-slate-700'
                    )}
                  >
                    #{rank}
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                    onPointerMove={handleHandlePointerMove}
                    onPointerUp={handleHandlePointerUp}
                    onPointerCancel={handleHandlePointerUp}
                    className="touch-drag-card flex h-7 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-900/8 hover:text-slate-700 active:cursor-grabbing"
                    aria-label="Drag to reorder"
                  >
                    <GripHorizontal className="h-4 w-4" />
                  </button>
                </div>

                {/* Card Center: Category Pill + Card Text */}
                <div className="relative my-auto flex flex-col items-center py-2 text-center">
                  <span
                    className="mb-2 inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wide text-slate-800 sm:text-[10px]"
                    style={{
                      backgroundColor: `${category.accent}22`,
                      borderColor: `${category.accent}66`,
                    }}
                  >
                    <CategoryIcon name={category.iconName} className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{getLocalizedText(category.label, language)}</span>
                  </span>

                  <p className="font-[family-name:var(--font-display)] text-xs font-extrabold leading-snug text-slate-900 sm:text-sm md:text-[15px]">
                    {getLocalizedText(card.text, language)}
                  </p>
                </div>

                {/* Card Bottom: Left / Right arrows + Swap button */}
                <div
                  className="relative flex flex-col gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onSwapCard && (
                    <button
                      type="button"
                      disabled={disabled || swapsRemaining <= 0}
                      onClick={() => onSwapCard(idx)}
                      title={t(language, 'swapCard')}
                      className={cn(
                        'flex h-6 w-full items-center justify-center gap-1 rounded-lg border text-[10px] font-bold transition active:scale-95',
                        swapsRemaining > 0 && !disabled
                          ? 'border-amber-500/45 bg-amber-500/15 text-amber-800 hover:bg-amber-500/25'
                          : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                      )}
                    >
                      <RefreshCw className="h-2.5 w-2.5" />
                      <span>{t(language, 'swapCard')}</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => reorder(idx, idx - 1)}
                      className="flex h-6 items-center justify-center rounded-md border border-slate-300/80 bg-white/85 text-slate-700 transition hover:bg-slate-200 hover:text-slate-950 disabled:opacity-25"
                      aria-label="Move left"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === cards.length - 1}
                      onClick={() => reorder(idx, idx + 1)}
                      className="flex h-6 items-center justify-center rounded-md border border-slate-300/80 bg-white/85 text-slate-700 transition hover:bg-slate-200 hover:text-slate-950 disabled:opacity-25"
                      aria-label="Move right"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
