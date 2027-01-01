'use client';

import { Cloud, CloudOff, Crown, HelpCircle, LogOut, Settings2 } from 'lucide-react';
import { t } from '@/i18n';
import { Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { LanguageSwitcher } from './LanguageSwitcher';
import { RankItLogo } from './RankItLogo';

interface HeaderProps {
  language: Language;
  theme: ThemeDefinition;
  onLanguageChange: (lang: Language) => void;
  onOpenAdmin: () => void;
  onOpenRules: () => void;
  roomCode?: string;
  isCloudEnabled?: boolean;
  isPremium?: boolean;
  onLeaveRoom?: () => void;
}

export function Header({
  language,
  theme,
  onLanguageChange,
  onOpenAdmin,
  onOpenRules,
  roomCode,
  isCloudEnabled = false,
  isPremium = false,
  onLeaveRoom,
}: HeaderProps) {
  const isMidnight = theme.layoutVariant === 'midnight';
  const hasBrandLogo = Boolean(theme.brandLogoUrl);

  return (
    <header
      style={{
        backgroundColor: hasBrandLogo
          ? '#ffffff'
          : isMidnight
            ? 'rgba(7, 8, 15, 0.82)'
            : 'var(--t-surface)',
        borderBottomWidth: 'var(--t-border-width)',
        borderBottomColor: 'var(--t-border)',
        color: hasBrandLogo ? '#00421B' : 'var(--t-text)',
      }}
      className="sticky top-0 z-40 backdrop-blur-xl"
    >
      {theme.layoutVariant === 'seventies' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 240 120"
            className="absolute -top-2 right-12 h-24 w-48 opacity-20"
          >
            <path d="M 10 120 A 110 110 0 0 1 230 120" fill="none" stroke="#7a2415" strokeWidth="14" />
            <path d="M 24 120 A 96 96 0 0 1 216 120" fill="none" stroke="#c93f17" strokeWidth="14" />
            <path d="M 38 120 A 82 82 0 0 1 202 120" fill="none" stroke="#ee7d1b" strokeWidth="14" />
            <path d="M 52 120 A 68 68 0 0 1 188 120" fill="none" stroke="#f7b02c" strokeWidth="14" />
            <path d="M 66 120 A 54 54 0 0 1 174 120" fill="none" stroke="#0f7470" strokeWidth="14" />
          </svg>
        </div>
      )}
      <div className="relative mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2.5">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          {hasBrandLogo ? (
            <div className="flex flex-col items-start gap-0.5 bg-white py-0.5 pr-2">
              <div className="flex items-center gap-1.5">
                {/* Unmodified logo on white background with clear space */}
                <img
                  src={theme.brandLogoUrl}
                  alt={theme.brandLogoAlt || 'Brand'}
                  className="h-6 w-auto object-contain sm:h-7"
                />
                {isPremium && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-800">
                    <Crown className="h-2.5 w-2.5" />
                    <span className="hidden xs:inline sm:inline">Premium</span>
                  </span>
                )}
              </div>
              {roomCode && (
                <span
                  style={{ color: 'var(--t-text-muted)' }}
                  className="text-[10px] font-bold leading-none tracking-wider"
                >
                  {t(language, 'roomLabel')} #{roomCode}
                </span>
              )}
            </div>
          ) : (
            <div className="flex min-w-0 flex-col items-start">
              <div className="flex items-center gap-1.5">
                <RankItLogo variant="compact" uppercase={theme.uppercaseTitle} />
                {isPremium && (
                  <span
                    style={{
                      backgroundColor: 'var(--t-accent-bg)',
                      color: 'var(--t-accent-text)',
                      borderColor: 'var(--t-border)',
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-wider"
                  >
                    <Crown className="h-2.5 w-2.5" />
                    <span className="hidden sm:inline">Premium</span>
                  </span>
                )}
              </div>
              {roomCode && (
                <p
                  style={{
                    color: isMidnight ? '#6ee7b7' : 'var(--t-text-muted)',
                  }}
                  className="text-[11px] font-bold leading-none tracking-wider"
                >
                  {t(language, 'roomLabel')}: #{roomCode}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span
            title={isCloudEnabled ? 'Supabase Realtime active' : 'Local storage mode'}
            style={{
              borderColor: 'var(--t-border)',
              borderWidth: '1px',
              backgroundColor: 'var(--t-surface-muted)',
              color: isMidnight
                ? isCloudEnabled
                  ? '#a7f3d0'
                  : 'rgba(255,255,255,0.5)'
                : 'var(--t-text)',
            }}
            className="hidden items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold sm:inline-flex"
          >
            {isCloudEnabled ? (
              <Cloud className="h-3 w-3" />
            ) : (
              <CloudOff className="h-3 w-3" />
            )}
            {isCloudEnabled ? 'Cloud' : 'Local'}
          </span>

          <LanguageSwitcher language={language} onChange={onLanguageChange} compact />

          <button
            type="button"
            onClick={onOpenAdmin}
            title={t(language, 'settings')}
            style={{
              borderColor: 'var(--t-border)',
              borderWidth: 'var(--t-border-width)',
              backgroundColor: 'var(--t-surface-muted)',
              color: 'var(--t-text)',
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full transition hover:opacity-80 active:scale-95"
            aria-label={t(language, 'settings')}
          >
            <Settings2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            title={t(language, 'rulesTitle')}
            style={{
              borderColor: 'var(--t-border)',
              borderWidth: 'var(--t-border-width)',
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full transition hover:opacity-80 active:scale-95"
            aria-label={t(language, 'rulesTitle')}
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {roomCode && onLeaveRoom && (
            <button
              type="button"
              onClick={onLeaveRoom}
              title={t(language, 'leaveRoom')}
              style={{
                borderColor: 'var(--t-border)',
                borderWidth: 'var(--t-border-width)',
                backgroundColor: isMidnight
                  ? 'rgba(244, 63, 94, 0.14)'
                  : 'var(--t-surface-muted)',
                color: isMidnight ? '#fda4af' : 'var(--t-text)',
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:opacity-80 active:scale-95"
              aria-label={t(language, 'leaveRoom')}
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
