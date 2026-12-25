'use client';

import { useState, useRef } from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  RotateCcw,
  Upload,
  X,
  AlertCircle,
} from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import {
  DEFAULT_CARDS,
  getActiveDeck,
  getDeckBreakdown,
  validateAndParseDeckJson,
} from '@/lib/deck';
import { gameStorage } from '@/lib/storage';
import { Card, Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { CategoryIcon } from './Icons';
import { ThemeSelector } from './ThemeSelector';

interface AdminImportModalProps {
  open: boolean;
  language: Language;
  currentDeck: Card[];
  customDeckCount: number;
  deckMode: 'default' | 'merged' | 'replaced';
  onDeckChanged: () => void;
  onClose: () => void;
  themeSection?: {
    availableThemes: ThemeDefinition[];
    activeThemeId: string;
    followHost: boolean;
    isGuestInRoom: boolean;
    hasUnlockedHiddenThemes: boolean;
    onSelectTheme: (themeId: string) => void;
    onToggleFollowHost: (follow: boolean) => void;
    onUnlockCode: (
      code: string
    ) => Promise<{ ok: true; theme: ThemeDefinition } | { ok: false; error: string }>;
    onRemoveUnlocked: () => void;
  };
}

export function AdminImportModal({
  open,
  language,
  currentDeck,
  customDeckCount,
  deckMode,
  onDeckChanged,
  onClose,
  themeSection,
}: AdminImportModalProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [importMode, setImportMode] = useState<'merged' | 'replaced'>('merged');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const breakdown = getDeckBreakdown(currentDeck);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setJsonInput(content);
      setFeedback(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImport = () => {
    const result = validateAndParseDeckJson(jsonInput);
    if (result.error || !result.cards) {
      setFeedback({
        type: 'error',
        message: `${t(language, 'adminErrorPrefix')} ${result.error ?? 'Unknown error'}`,
      });
      return;
    }

    if (importMode === 'merged') {
      const existingCustom = gameStorage.getCustomDeck() ?? [];
      const customMap = new Map<string, Card>();
      // If previously replaced, preserve those custom cards; otherwise only store custom overrides/additions
      if (deckMode === 'replaced') {
        for (const c of existingCustom) customMap.set(c.id, c);
      } else {
        for (const c of existingCustom) customMap.set(c.id, c);
      }
      for (const c of result.cards) customMap.set(c.id, c);
      gameStorage.saveDeck(
        Array.from(customMap.values()),
        deckMode === 'replaced' ? 'replaced' : 'merged'
      );
    } else {
      gameStorage.saveDeck(result.cards, 'replaced');
    }

    const refreshed = getActiveDeck();
    onDeckChanged();
    setFeedback({
      type: 'success',
      message: t(language, 'adminImportSuccess', {
        count: result.cards.length,
        total: refreshed.cards.length,
      }),
    });
    setJsonInput('');
  };

  const handleReset = () => {
    gameStorage.resetDeck();
    onDeckChanged();
    setFeedback({
      type: 'success',
      message: t(language, 'adminResetSuccess'),
    });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(currentDeck, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `first-or-worst-cards-${currentDeck.length}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fillExampleJson = () => {
    const sample = [
      {
        id: 'food-custom-1',
        category: 'food-drink',
        text: {
          en: 'Crispy Swedish waffles with jam',
          sv: 'Frasiga våfflor med sylt och grädde',
          fr: 'Gaufres croustillantes à la confiture',
          de: 'Knusprige Waffeln mit Marmelade',
          es: 'Gofres crujientes con mermelada',
        },
      },
    ];
    setJsonInput(JSON.stringify(sample, null, 2));
    setFeedback(null);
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
        className="glass-panel animate-pop-in relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Theme Selector Section */}
        {themeSection && (
          <div
            style={{ borderColor: 'var(--t-border)' }}
            className="mb-5 border-b pb-5"
          >
            <ThemeSelector
              language={language}
              availableThemes={themeSection.availableThemes}
              activeThemeId={themeSection.activeThemeId}
              followHost={themeSection.followHost}
              isGuestInRoom={themeSection.isGuestInRoom}
              hasUnlockedHiddenThemes={themeSection.hasUnlockedHiddenThemes}
              onSelectTheme={themeSection.onSelectTheme}
              onToggleFollowHost={themeSection.onToggleFollowHost}
              onUnlockCode={themeSection.onUnlockCode}
              onRemoveUnlocked={themeSection.onRemoveUnlocked}
            />
          </div>
        )}
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
              <FileJson className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-black text-white">
                {t(language, 'adminTitle')}
              </h2>
              <p className="text-xs text-white/60 sm:text-sm">
                {t(language, 'adminSubtitle')}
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

        {/* Stats & Category Breakdown */}
        <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white/85">
              {t(language, 'adminStats', {
                total: currentDeck.length,
                custom: customDeckCount,
              })}
            </span>
            <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
              Mode: {deckMode}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-white/6 bg-white/[0.03] px-2.5 py-1.5 text-[11px]"
              >
                <span className="flex min-w-0 items-center gap-1.5 text-white/75">
                  <CategoryIcon name={cat.iconName} className="h-3 w-3 shrink-0" />
                  <span className="truncate">{getLocalizedText(cat.label, language)}</span>
                </span>
                <span className="ml-1 font-bold text-white">{breakdown[cat.id]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mode toggle */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white/55">
            {t(language, 'adminModeLabel')}
          </span>
          <div className="flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setImportMode('merged')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-bold transition',
                importMode === 'merged'
                  ? 'bg-violet-500 text-white shadow'
                  : 'text-white/60 hover:text-white'
              )}
            >
              {t(language, 'adminModeAppend')}
            </button>
            <button
              type="button"
              onClick={() => setImportMode('replaced')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-bold transition',
                importMode === 'replaced'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-white/60 hover:text-white'
              )}
            >
              {t(language, 'adminModeReplace')}
            </button>
          </div>
        </div>

        {/* Upload / Example row */}
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <Upload className="h-3.5 w-3.5" />
            {t(language, 'adminUploadFile')}
          </button>

          <button
            type="button"
            onClick={fillExampleJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            + Example JSON
          </button>
        </div>

        {/* Textarea */}
        <textarea
          value={jsonInput}
          onChange={(e) => {
            setJsonInput(e.target.value);
            if (feedback) setFeedback(null);
          }}
          rows={7}
          placeholder={t(language, 'adminPastePlaceholder')}
          style={{
            backgroundColor: 'var(--t-surface-elevated)',
            color: 'var(--t-text)',
            borderColor: 'var(--t-border)',
          }}
          className="w-full rounded-2xl border p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[var(--t-focus-ring)]"
        />

        <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-white/40">
          {t(language, 'adminSchemaHint')}
        </p>

        {/* Feedback */}
        {feedback && (
          <div
            className={cn(
              'mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold',
              feedback.type === 'success'
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
            )}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/12"
            >
              <Download className="h-3.5 w-3.5" />
              {t(language, 'adminExportBtn')}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={deckMode === 'default' && currentDeck.length === DEFAULT_CARDS.length}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-35"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t(language, 'adminResetBtn')}
            </button>
          </div>

          <button
            type="button"
            onClick={handleImport}
            disabled={!jsonInput.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 disabled:opacity-40"
          >
            <Upload className="h-4 w-4" />
            {t(language, 'adminImportBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
