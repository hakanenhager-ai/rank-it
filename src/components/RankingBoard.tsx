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
              style={{ animationDelay: `${idx * 55}ms` }}
              className={cn(
                'paper-card animate-card-deal group relative flex items-center gap-2.5 overflow-hidden rounded-2xl border-2 p-3 sm:gap-3 sm:p-3.5',
                isDragging && 'paper-card-dragging border-violet-500',
                isHoverTarget &&
                  'translate-y-0.5 border-pink-500 ring-4 ring-pink-400/40',
                isSelected &&
                  '-rotate-1 scale-[1.015] border-amber-500 ring-4 ring-amber-400/45',
                !isDragging &&
                  !isHoverTarget &&
                  !isSelected &&
                  'border-[#e5decb]',
                !disabled && 'cursor-grab active:cursor-grabbing'
              )}
            >
              {/* Inner playing-card frame & left category accent bar */}
              <div className="pointer-events-none absolute inset-1 rounded-xl border border-slate-900/6" />
              <div
                className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
                style={{ backgroundColor: category.accent }}
              />

              {/* Drag Handle */}
              <button
                type="button"
                disabled={disabled}
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => handleHandlePointerDown(e, idx)}
                onPointerMove={handleHandlePointerMove}
                onPointerUp={handleHandlePointerUp}
                onPointerCancel={handleHandlePointerUp}
                className="touch-drag-card relative ml-1 flex h-10 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-900/8 hover:text-slate-700 active:cursor-grabbing"
                aria-label="Drag to reorder"
              >
                <GripVertical className="h-5 w-5" />
              </button>

              {/* Rank Badge (#1 - #5) */}
              <div
                className={cn(
                  'relative flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl font-[family-name:var(--font-display)] font-black shadow-sm',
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
                <span className="text-lg leading-none">{rank}</span>
              </div>

              {/* Card content */}
              <div className="relative min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-800"
                    style={{
                      backgroundColor: `${category.accent}22`,
                      borderColor: `${category.accent}66`,
                    }}
                  >
                    <CategoryIcon name={category.iconName} className="h-2.5 w-2.5" />
                    {getLocalizedText(category.label, language)}
                  </span>
                </div>
                <p className="font-[family-name:var(--font-display)] text-sm font-extrabold leading-snug text-slate-900 sm:text-base">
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
                      'flex h-9 items-center gap-1 rounded-xl border px-2 text-xs font-bold transition active:scale-95',
                      swapsRemaining > 0 && !disabled
                        ? 'border-amber-500/45 bg-amber-500/15 text-amber-800 hover:bg-amber-500/25'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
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
                    className="flex h-6 w-7 items-center justify-center rounded-md border border-slate-300/80 bg-white/85 text-slate-700 transition hover:bg-slate-200 hover:text-slate-950 disabled:opacity-25"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={disabled || idx === cards.length - 1}
                    onClick={() => reorder(idx, idx + 1)}
                    className="flex h-6 w-7 items-center justify-center rounded-md border border-slate-300/80 bg-white/85 text-slate-700 transition hover:bg-slate-200 hover:text-slate-950 disabled:opacity-25"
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
