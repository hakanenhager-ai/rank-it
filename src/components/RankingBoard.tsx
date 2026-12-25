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
import { CategoryIcon } from './Icons';

interface RankingBoardProps {
  cards: Card[];
  language: Language;
  onChangeOrder: (nextCardIds: string[]) => void;
  /** If provided, shows a Swap button per card (protagonist only) */
  onRequestSwapCard?: (slotIndex: number) => void;
  swapsRemaining?: number;
  disabled?: boolean;
}

export function RankingBoard({
  cards,
  language,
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

  // Touch-friendly Pointer Drag from the grip handle (portrait vertical list)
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

  // Tap-to-swap convenience for mobile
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
    <div className="space-y-3">
      {/* Top label FIRST */}
      <div className="flex items-center justify-between px-1 text-[11px] font-extrabold uppercase tracking-[0.16em]">
        <span className="flex items-center gap-1.5 text-emerald-300">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          #1 {t(language, 'rankFirst')} — {t(language, 'rankHintFirst')}
        </span>
        {selectedIndex !== null ? (
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30"
          >
            {t(language, 'cancelSwap')}
          </button>
        ) : (
          <span className="hidden text-white/40 sm:inline">
            {t(language, 'tapToSwapHint')}
          </span>
        )}
      </div>

      {/* Selected hint banner on mobile */}
      {selectedIndex !== null && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-1.5 text-center text-xs font-semibold text-amber-200">
          {t(language, 'selectedToSwap')}
        </div>
      )}

      {/* Ranked paper card slots (top -> bottom) */}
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
                background: `linear-gradient(165deg, color-mix(in srgb, ${category.accent} 20%, #ffffff) 0%, color-mix(in srgb, ${category.accent} 30%, #f8f5ec) 100%)`,
                borderColor: isDragging
                  ? '#8b5cf6'
                  : isHoverTarget
                    ? '#ec4899'
                    : isSelected
                      ? '#f59e0b'
                      : `color-mix(in srgb, ${category.accent} 65%, #e2e8f0)`,
              }}
              className={cn(
                'paper-card animate-card-deal group relative flex flex-col overflow-hidden rounded-2xl border-2',
                isDragging && 'paper-card-dragging',
                isHoverTarget && 'translate-y-0.5 ring-4 ring-pink-400/40',
                isSelected && '-rotate-1 scale-[1.015] ring-4 ring-amber-400/45',
                !disabled && 'cursor-grab active:cursor-grabbing'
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
                <span className="truncate whitespace-nowrap">
                  {getLocalizedText(category.label, language)}
                </span>
              </div>

              {/* Card main row */}
              <div className="relative flex items-center gap-2 px-2.5 py-2.5 sm:gap-3 sm:px-3.5 sm:py-3">
                {/* Drag Handle */}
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

                {/* Rank Badge (#1 - #5) */}
                <div
                  className={cn(
                    'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-[family-name:var(--font-display)] font-black shadow-sm sm:h-10 sm:w-10',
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

                {/* Card text */}
                <div className="relative min-w-0 flex-1">
                  <p className="font-[family-name:var(--font-display)] text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
                    {getLocalizedText(card.text, language)}
                  </p>
                </div>

                {/* Right controls: Swap card + Move Up / Down */}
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

      {/* Bottom label WORST */}
      <div className="flex items-center justify-between px-1 text-[11px] font-extrabold uppercase tracking-[0.16em]">
        <span className="flex items-center gap-1.5 text-rose-300">
          <span className="inline-block h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_#fb7185]" />
          #5 {t(language, 'rankWorst')} — {t(language, 'rankHintWorst')}
        </span>
      </div>
    </div>
  );
}
