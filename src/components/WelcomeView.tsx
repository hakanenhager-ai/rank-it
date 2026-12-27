'use client';

import { ArrowRight, Crown, Sparkles } from 'lucide-react';
import { t } from '@/i18n';
import { Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { ThemeSelector } from './ThemeSelector';

interface WelcomeViewProps {
  language: Language;
  activeTheme: ThemeDefinition;
  availableThemes: ThemeDefinition[];
  hasUnlockedHiddenThemes: boolean;
  onSelectTheme: (themeId: string) => void;
  onUnlockThemeCode: (
    code: string
  ) => Promise<{ ok: true; theme: ThemeDefinition } | { ok: false; error: string }>;
  onRemoveUnlockedThemes: () => void;
  onContinue: () => void;
  onOpenPremium: () => void;
}

export function WelcomeView({
  language,
  activeTheme,
  availableThemes,
  hasUnlockedHiddenThemes,
  onSelectTheme,
  onUnlockThemeCode,
  onRemoveUnlockedThemes,
  onContinue,
  onOpenPremium,
}: WelcomeViewProps) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 pb-16 pt-6">
      <div className="glass-panel p-5 sm:p-7">
        {/* Hero */}
        <div className="mb-6 text-center">
          <div
            style={{
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
            }}
            className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider"
          >
            <Crown className="h-3.5 w-3.5" />
            Rank-it!
          </div>
          <h1
            style={{ color: 'var(--t-text)' }}
            className="theme-font-display text-3xl font-black tracking-tight sm:text-4xl"
          >
            {t(language, 'welcomeTitle')}
          </h1>
          <p
            style={{ color: 'var(--t-text-muted)' }}
            className="mx-auto mt-2 max-w-lg text-sm leading-relaxed"
          >
            {t(language, 'welcomeSubtitle')}
          </p>
        </div>

        {/* Graphical miniature theme selector */}
        <ThemeSelector
          language={language}
          availableThemes={availableThemes}
          activeThemeId={activeTheme.id}
          followHost={true}
          isGuestInRoom={false}
          hasUnlockedHiddenThemes={hasUnlockedHiddenThemes}
          onSelectTheme={onSelectTheme}
          onToggleFollowHost={() => {}}
          onUnlockCode={onUnlockThemeCode}
          onRemoveUnlocked={onRemoveUnlockedThemes}
        />

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onContinue}
            style={{
              background: 'var(--t-primary-bg)',
              color: 'var(--t-primary-text)',
              borderColor: 'var(--t-primary-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
              boxShadow:
                activeTheme.layoutVariant === 'pop-blocks' ? '6px 6px 0 #000' : undefined,
            }}
            className="theme-font-display flex flex-1 items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98]"
          >
            {t(language, 'continueToGameBtn')}
            <ArrowRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onOpenPremium}
            style={{
              borderColor: 'var(--t-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="theme-font-display inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-bold transition hover:opacity-85 active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" />
            {t(language, 'buyPremiumBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
