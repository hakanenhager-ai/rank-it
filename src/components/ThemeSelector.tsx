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
              {/* Graphical miniature ranking page */}
              <ThemeMiniature theme={theme} words={sampleWords} />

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

function ThemeMiniature({
  theme,
  words,
}: {
  theme: ThemeDefinition;
  words: [string, string, string];
}) {
  const v = theme.layoutVariant;
  const rc = theme.tokens.rankColors;
  const rtc = theme.tokens.rankTextColors;

  const baseStyle: React.CSSProperties = {
    backgroundColor: theme.tokens.bg,
    backgroundImage:
      theme.tokens.bgGradient !== 'none' ? theme.tokens.bgGradient : undefined,
    borderColor: theme.tokens.border,
    borderRadius: theme.tokens.radiusCard,
    fontFamily: theme.tokens.fontDisplay,
  };

  if (v === 'bauhaus') {
    const shapes = [
      'polygon(50% 0%, 100% 100%, 0% 100%)',
      'circle(48% at 50% 50%)',
      'inset(0)',
    ];
    const heights = ['h-11', 'h-9', 'h-7'];
    return (
      <div
        style={baseStyle}
        className="relative flex h-[76px] w-full items-end gap-1 overflow-hidden border border-b-[3px] border-b-[#141414] px-2 pt-2"
      >
        {words.map((w, idx) => (
          <div key={w} className="flex flex-1 flex-col items-stretch">
            <div
              style={{ backgroundColor: rc[idx], clipPath: shapes[idx] }}
              className="mx-auto mb-0.5 h-3 w-4"
            />
            <div
              style={{ backgroundColor: rc[idx], color: rtc[idx] }}
              className={cn(heights[idx], 'flex flex-col items-center justify-center px-0.5 text-[7px] font-black leading-none')}
            >
              <span>{idx + 1}</span>
              <span className="mt-0.5 max-w-full truncate text-[6px] opacity-90">{w}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'seventies') {
    const widths = ['w-full', 'w-[90%]', 'w-[80%]'];
    return (
      <div
        style={baseStyle}
        className="relative flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 120 60"
          className="pointer-events-none absolute -right-1 -top-1 h-10 w-16 opacity-35"
        >
          <path d="M 10 60 A 50 50 0 0 1 110 60" fill="none" stroke="#7a2415" strokeWidth="7" />
          <path d="M 20 60 A 40 40 0 0 1 100 60" fill="none" stroke="#ee7d1b" strokeWidth="7" />
          <path d="M 30 60 A 30 30 0 0 1 90 60" fill="none" stroke="#0f7470" strokeWidth="7" />
        </svg>
        {words.map((w, idx) => (
          <div
            key={w}
            style={{ backgroundColor: rc[idx], color: rtc[idx] }}
            className={cn(
              widths[idx],
              'relative flex items-center gap-1 rounded-r-full border border-[#3b1a10] px-1.5 py-0.5 text-[8px] font-extrabold leading-tight'
            )}
          >
            <span className="shrink-0">{idx + 1}</span>
            <span className="truncate">{w}</span>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'mixtape') {
    return (
      <div
        style={baseStyle}
        className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
      >
        {words.map((w, idx) => (
          <div
            key={w}
            className="flex items-center justify-between gap-1 rounded-[4px] bg-[#232327] p-0.5 pr-1"
          >
            <div
              style={{ backgroundColor: rc[idx], color: rtc[idx] }}
              className="flex min-w-0 flex-1 items-center gap-1 rounded-[2px] px-1.5 py-0.5 text-[8px] font-extrabold leading-tight"
            >
              <span className="shrink-0">{idx + 1}</span>
              <span className="truncate">{w}</span>
            </div>
            <svg aria-hidden="true" width="18" height="9" viewBox="0 0 36 18" className="shrink-0">
              <rect width="36" height="18" rx="9" fill="#111114" />
              <circle cx="10" cy="9" r="4" fill="#d9d6cc" />
              <circle cx="26" cy="9" r="4" fill="#d9d6cc" />
            </svg>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'departure-board') {
    return (
      <div
        style={{ backgroundColor: '#1b1d20', borderColor: '#2d2d35', borderRadius: theme.tokens.radiusCard }}
        className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
      >
        {words.map((w, idx) => (
          <div key={w} className="flex items-center gap-1">
            <span className="flex h-4 w-3.5 shrink-0 items-center justify-center rounded-[2px] bg-[#ffcf1a] font-mono text-[8px] font-black text-[#16181a]">
              {idx + 1}
            </span>
            <div className="flex min-w-0 flex-1 gap-[1px] overflow-hidden">
              {w
                .toUpperCase()
                .slice(0, 9)
                .split('')
                .map((ch, cIdx) => (
                  <span
                    key={cIdx}
                    className="flex h-4 w-2.5 shrink-0 items-center justify-center rounded-[1px] bg-[#0c0c0f] font-mono text-[7px] font-bold text-[#fef3c7]"
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'arcade') {
    const ord = ['1ST', '2ND', '3RD'];
    return (
      <div
        style={{ backgroundColor: '#0a0a14', borderColor: '#3a3d5c', borderRadius: theme.tokens.radiusCard }}
        className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border-2 p-1.5"
      >
        {words.map((w, idx) => (
          <div
            key={w}
            style={{
              color: rc[idx],
              borderColor: idx === 0 ? '#5cf2ff' : 'transparent',
            }}
            className="flex items-center gap-1.5 border px-1 py-0.5 font-mono text-[8px] font-black uppercase leading-tight"
          >
            <span className="shrink-0">{ord[idx]}</span>
            <span className="truncate">{w}</span>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'pop-blocks') {
    return (
      <div
        style={baseStyle}
        className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
      >
        {words.map((w, idx) => (
          <div
            key={w}
            style={{
              backgroundColor: rc[idx],
              color: rtc[idx],
              boxShadow: '2px 2px 0 #000',
            }}
            className="flex items-center gap-1 border-[1.5px] border-black px-1.5 py-0.5 text-[8px] font-black uppercase leading-tight"
          >
            <span className="shrink-0">{idx + 1}</span>
            <span className="truncate">{w}</span>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'physical-cards') {
    const rots = ['-rotate-1', 'rotate-1', '-rotate-1'];
    const dots = ['#8a5a00', '#b8390e', '#5b3bb0'];
    return (
      <div
        style={baseStyle}
        className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
      >
        {words.map((w, idx) => (
          <div
            key={w}
            className={cn(
              rots[idx],
              'flex items-center gap-1.5 rounded-[5px] border border-[#e0d8c8] bg-[#fffdf9] px-1.5 py-0.5 text-[8px] font-extrabold text-[#1c1c1c] shadow-sm'
            )}
          >
            <span
              style={{ backgroundColor: dots[idx] }}
              className="h-1.5 w-1.5 shrink-0 rounded-full"
            />
            <span className="truncate">{w}</span>
          </div>
        ))}
      </div>
    );
  }

  if (v === 'modern-clean') {
    return (
      <div
        style={baseStyle}
        className="flex h-[76px] w-full flex-col justify-center overflow-hidden border p-1.5"
      >
        <div className="divide-y divide-[#e6e8ec] rounded-md border border-[#e6e8ec] bg-white">
          {words.map((w, idx) => (
            <div
              key={w}
              className="flex items-center gap-1.5 px-1.5 py-1 text-[8px] font-bold text-[#111318]"
            >
              <span style={{ color: rc[idx] }} className="shrink-0 font-black">
                {idx + 1}
              </span>
              <span className="truncate">{w}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (v === 'paper-reams') {
    return (
      <div
        style={baseStyle}
        className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
      >
        {words.map((w, idx) => (
          <div
            key={w}
            style={{
              backgroundColor: rc[idx],
              color: rtc[idx],
              boxShadow: '0 2px 0 rgba(0,66,27,0.2)',
            }}
            className="flex items-center gap-1.5 rounded-[2px] border border-[#00421B] px-1.5 py-0.5 text-[8px] font-bold leading-tight"
          >
            <span className="shrink-0">{idx + 1}</span>
            <span className="truncate">{w}</span>
          </div>
        ))}
      </div>
    );
  }

  // midnight (tactile cream cards on dark gradient)
  return (
    <div
      style={baseStyle}
      className="flex h-[76px] w-full flex-col justify-center gap-1 overflow-hidden border p-1.5"
    >
      {words.map((w, idx) => (
        <div
          key={w}
          className="flex items-center gap-1.5 rounded-md border border-pink-400/50 bg-[#fbf8ef] px-1.5 py-0.5 text-[8px] font-extrabold text-slate-900 shadow-sm"
        >
          <span
            style={{ backgroundColor: rc[idx], color: rtc[idx] }}
            className="flex h-3 w-3 shrink-0 items-center justify-center rounded text-[7px] font-black"
          >
            {idx + 1}
          </span>
          <span className="truncate">{w}</span>
        </div>
      ))}
    </div>
  );
}
