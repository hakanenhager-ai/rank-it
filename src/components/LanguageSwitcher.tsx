'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '@/i18n';
import { Language } from '@/types/game';
import { cn } from '@/lib/cn';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  compact?: boolean;
}

export function LanguageSwitcher({
  language,
  onChange,
  compact = false,
}: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative z-40">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-semibold text-white/90 transition hover:border-white/25 hover:bg-white/12 active:scale-95"
        aria-label="Select language"
      >
        <span className="text-sm leading-none">{current.flag}</span>
        <span>{current.shortLabel}</span>
        {!compact && <Globe className="hidden h-3 w-3 text-white/50 sm:inline" />}
        <ChevronDown
          className={cn(
            'h-3 w-3 text-white/60 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div className="animate-pop-in absolute right-0 mt-2 w-44 overflow-hidden rounded-2xl border border-white/12 bg-[#14172b]/95 p-1.5 shadow-2xl backdrop-blur-xl">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onChange(opt.code);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition',
                  active
                    ? 'bg-gradient-to-r from-violet-500/30 to-pink-500/25 font-semibold text-white'
                    : 'text-white/75 hover:bg-white/8 hover:text-white'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-base leading-none">{opt.flag}</span>
                  <span>{opt.nativeName}</span>
                </span>
                <span className="text-[11px] font-bold tracking-wider text-white/45">
                  {opt.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
