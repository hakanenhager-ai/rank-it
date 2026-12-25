'use client';

import { Cloud, CloudOff, Crown, HelpCircle, LogOut, Settings2 } from 'lucide-react';
import { t } from '@/i18n';
import { Language } from '@/types/game';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenAdmin: () => void;
  onOpenRules: () => void;
  roomCode?: string;
  isCloudEnabled?: boolean;
  onLeaveRoom?: () => void;
}

export function Header({
  language,
  onLanguageChange,
  onOpenAdmin,
  onOpenRules,
  roomCode,
  isCloudEnabled = false,
  onLeaveRoom,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-[#07080f]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2.5">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 via-violet-500 to-amber-400 shadow-lg shadow-pink-500/20">
            <Crown className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-[family-name:var(--font-display)] text-sm font-black tracking-tight text-white sm:text-base">
              {t(language, 'appName')}
            </p>
            {roomCode && (
              <p className="text-[11px] font-bold tracking-wider text-emerald-300">
                {t(language, 'roomLabel')}: #{roomCode}
              </p>
            )}
          </div>
        </div>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span
            title={isCloudEnabled ? 'Supabase Realtime active' : 'Local storage mode'}
            className={`hidden items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold sm:inline-flex ${
              isCloudEnabled
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/5 text-white/45'
            }`}
          >
            {isCloudEnabled ? <Cloud className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
            {isCloudEnabled ? 'Cloud' : 'Local'}
          </span>

          <LanguageSwitcher language={language} onChange={onLanguageChange} compact />

          <button
            type="button"
            onClick={onOpenAdmin}
            title={t(language, 'importCards')}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/6 text-white/70 transition hover:border-white/25 hover:bg-white/12 hover:text-white active:scale-95"
            aria-label={t(language, 'importCards')}
          >
            <Settings2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            title={t(language, 'rulesTitle')}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-400/25 bg-cyan-500/10 text-cyan-200 transition hover:border-cyan-400/45 hover:bg-cyan-500/20 active:scale-95"
            aria-label={t(language, 'rulesTitle')}
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {roomCode && onLeaveRoom && (
            <button
              type="button"
              onClick={onLeaveRoom}
              title={t(language, 'leaveRoom')}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-400/25 bg-rose-500/10 text-rose-300 transition hover:bg-rose-500/20 active:scale-95"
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
