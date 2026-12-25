'use client';

import { useState } from 'react';
import { PenLine, Plus, Trash2, X } from 'lucide-react';
import { getLocalizedText, t } from '@/i18n';
import { addCustomExpressionCard, removeCustomExpressionCard } from '@/lib/deck';
import { Card, Language } from '@/types/game';

interface CustomCardsModalProps {
  open: boolean;
  language: Language;
  deck: Card[];
  onDeckChanged: () => void;
  onClose: () => void;
}

export function CustomCardsModal({
  open,
  language,
  deck,
  onDeckChanged,
  onClose,
}: CustomCardsModalProps) {
  const [input, setInput] = useState('');

  if (!open) return null;

  const customCards = deck.filter((c) => c.category === 'custom');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    addCustomExpressionCard(input);
    setInput('');
    onDeckChanged();
  };

  const handleDelete = (id: string) => {
    removeCustomExpressionCard(id);
    onDeckChanged();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-2 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--t-surface)',
          borderColor: 'var(--t-border)',
          borderWidth: 'var(--t-border-width)',
          borderRadius: 'var(--t-radius)',
          color: 'var(--t-text)',
        }}
        className="glass-panel animate-pop-in relative max-h-[88dvh] w-full max-w-lg overflow-y-auto p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
              <PenLine className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-black text-white">
                {t(language, 'customTitle')}
              </h2>
              <p className="text-xs text-white/60 sm:text-sm">
                {t(language, 'customSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 bg-white/6 p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white"
            aria-label={t(language, 'close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Add form */}
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input
            type="text"
            maxLength={120}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(language, 'customInputPlaceholder')}
            className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm font-semibold text-white placeholder:text-white/35 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-95 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{t(language, 'customAddBtn')}</span>
          </button>
        </form>

        {/* Count badge */}
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-200">
            {t(language, 'customCountBadge', { count: customCards.length })}
          </span>
        </div>

        {/* List of custom cards */}
        {customCards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-xs text-white/50">
            {t(language, 'customEmptyHint')}
          </div>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {customCards.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#fcfaf2] px-3.5 py-2.5 text-slate-900 shadow-sm"
              >
                <span className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-sm font-bold">
                  {getLocalizedText(card.text, language)}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(card.id)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-2xl border border-white/12 bg-white/8 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
        >
          {t(language, 'close')}
        </button>
      </div>
    </div>
  );
}
