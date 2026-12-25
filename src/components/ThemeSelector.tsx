'use client';

import { useState } from 'react';
import { Check, Palette, Trash2 } from 'lucide-react';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';

interface ThemeSelectorProps {
  language: Language;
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
}

export function ThemeSelector({
  language,
  availableThemes,
  activeThemeId,
  followHost,
  isGuestInRoom,
  hasUnlockedHiddenThemes,
  onSelectTheme,
  onToggleFollowHost,
  onUnlockCode,
  onRemoveUnlocked,
}: ThemeSelectorProps) {
  const [codeInput, setCodeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const submitCode = async () => {
    if (!codeInput.trim() || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await onUnlockCode(codeInput);
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: t(language, 'themeCodeSuccess', {
            name: getLocalizedText(res.theme.name, language),
          }),
        });
        setCodeInput('');
      } else {
        setFeedback({
          type: 'error',
          message:
            res.error === 'rate_limited'
              ? t(language, 'themeCodeRateLimited')
              : t(language, 'themeCodeError'),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 opacity-80" />
          <h3 className="theme-font-display text-sm font-bold uppercase tracking-wider opacity-85">
            {t(language, 'themeLabel')}
          </h3>
        </div>

        {isGuestInRoom && (
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={followHost}
              onChange={(e) => onToggleFollowHost(e.target.checked)}
              className="h-4 w-4 accent-current"
            />
            <span>{t(language, 'followHostLabel')}</span>
          </label>
        )}
      </div>

      {/* Theme preview cards */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {availableThemes.map((theme) => {
          const selected =
            theme.id === activeThemeId && (!isGuestInRoom || !followHost);
          const displayName = getLocalizedText(theme.name, language);

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              style={{
                borderColor: selected ? 'var(--t-text)' : 'var(--t-border)',
                borderWidth: 'var(--t-border-width)',
                borderRadius: 'var(--t-radius-card)',
                backgroundColor: 'var(--t-surface-muted)',
              }}
              className={cn(
                'relative flex items-center justify-between gap-2 p-2.5 text-left transition active:scale-[0.98]',
                selected && 'ring-2 ring-[var(--t-focus-ring)]'
              )}
            >
              <div className="min-w-0">
                <div className="mb-1.5 flex items-center gap-1">
                  {theme.previewSwatches.map((hex, i) => (
                    <span
                      key={i}
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <p className="truncate text-xs font-bold">{displayName}</p>
              </div>

              {selected && (
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: 'var(--t-primary-bg)',
                    color: 'var(--t-primary-text)',
                  }}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Neutral code field (div instead of form so it never nests inside HomeView's form) */}
      <div className="space-y-1.5 pt-1">
        <label className="block text-xs font-semibold opacity-75">
          {t(language, 'themeCodePrompt')}
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value);
              if (feedback) setFeedback(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void submitCode();
              }
            }}
            placeholder={t(language, 'themeCodePlaceholder')}
            style={{
              borderColor: 'var(--t-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
              backgroundColor: 'var(--t-surface-elevated)',
              color: 'var(--t-text)',
            }}
            className="min-w-0 flex-1 px-3 py-2 text-xs font-semibold focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void submitCode()}
            disabled={!codeInput.trim() || submitting}
            style={{
              background: 'var(--t-primary-bg)',
              color: 'var(--t-primary-text)',
              borderColor: 'var(--t-primary-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
            }}
            className="shrink-0 px-3.5 py-2 text-xs font-bold transition hover:opacity-90 disabled:opacity-40"
          >
            {t(language, 'themeCodeApply')}
          </button>
        </div>

        {feedback && (
          <p
            className={cn(
              'text-xs font-semibold',
              feedback.type === 'success' ? 'opacity-95' : 'opacity-80'
            )}
          >
            {feedback.message}
          </p>
        )}
      </div>

      {hasUnlockedHiddenThemes && (
        <button
          type="button"
          onClick={() => {
            onRemoveUnlocked();
            setFeedback({
              type: 'success',
              message: t(language, 'removeUnlockedThemesDone'),
            });
          }}
          style={{
            borderColor: 'var(--t-border)',
            borderWidth: 'var(--t-border-width)',
            borderRadius: 'var(--t-radius-card)',
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold opacity-80 transition hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t(language, 'removeUnlockedThemes')}
        </button>
      )}
    </div>
  );
}
