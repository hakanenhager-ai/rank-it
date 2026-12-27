'use client';

import { useState } from 'react';
import { Check, Palette, Trash2 } from 'lucide-react';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';

const MINIATURE_SAMPLE_WORDS: Record<Language, [string, string, string]> = {
  en: ['Pizza', 'Friday night', 'Rainy Monday'],
  sv: ['Pizza', 'Fredagsmys', 'Regnig måndag'],
  fr: ['Pizza', 'Vendredi soir', 'Lundi pluvieux'],
  de: ['Pizza', 'Freitagabend', 'Regenmontag'],
  es: ['Pizza', 'Viernes noche', 'Lunes lluvioso'],
};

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

      {/* Theme miniature ranking previews (localized to selected language) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {availableThemes.map((theme) => {
          const selected =
            theme.id === activeThemeId && (!isGuestInRoom || !followHost);
          const displayName = getLocalizedText(theme.name, language);
          const sampleWords = MINIATURE_SAMPLE_WORDS[language] ?? MINIATURE_SAMPLE_WORDS.en;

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
                'relative flex flex-col gap-2 p-2 text-left transition active:scale-[0.98]',
                selected && 'ring-2 ring-[var(--t-focus-ring)]'
              )}
            >
              {/* Miniature ranking page */}
              <div
                style={{
                  backgroundColor: theme.tokens.bg,
                  backgroundImage:
                    theme.tokens.bgGradient !== 'none' ? theme.tokens.bgGradient : undefined,
                  borderColor: theme.tokens.border,
                  borderRadius: theme.tokens.radiusCard,
                  fontFamily: theme.tokens.fontDisplay,
                }}
                className="w-full space-y-1 overflow-hidden border p-1.5"
              >
                {sampleWords.map((word, idx) => (
                  <div
                    key={word}
                    style={{
                      backgroundColor: theme.tokens.rankColors[idx] ?? theme.tokens.surface,
                      color: theme.tokens.rankTextColors[idx] ?? theme.tokens.text,
                      borderColor: theme.tokens.border,
                      borderRadius: theme.tokens.radiusCard,
                    }}
                    className="flex items-center gap-1.5 border px-1.5 py-0.5 text-[9px] font-extrabold leading-tight"
                  >
                    <span className="shrink-0 opacity-85">#{idx + 1}</span>
                    <span className="truncate">{word}</span>
                  </div>
                ))}
              </div>

              <div className="flex w-full items-center justify-between gap-1.5 px-0.5">
                <p
                  style={{ color: 'var(--t-text)' }}
                  className="truncate text-xs font-bold"
                >
                  {displayName}
                </p>

                {selected && (
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: 'var(--t-primary-bg)',
                      color: 'var(--t-primary-text)',
                    }}
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
              </div>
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
