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
        style={{
          borderColor: 'var(--t-border)',
          borderWidth: 'var(--t-border-width)',
          backgroundColor: 'var(--t-surface-muted)',
          color: 'var(--t-text)',
        }}
        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:opacity-85 active:scale-95"
        aria-label="Select language"
      >
        <span className="text-sm leading-none">{current.flag}</span>
        <span>{current.shortLabel}</span>
        {!compact && <Globe className="hidden h-3 w-3 opacity-60 sm:inline" />}
        <ChevronDown
          className={cn(
            'h-3 w-3 opacity-70 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          style={{
            borderColor: 'var(--t-border)',
            borderWidth: 'var(--t-border-width)',
            backgroundColor: 'var(--t-surface-elevated)',
            color: 'var(--t-text)',
            borderRadius: 'var(--t-radius-card)',
            boxShadow: 'var(--t-shadow)',
          }}
          className="animate-pop-in absolute right-0 mt-2 w-44 overflow-hidden p-1.5 backdrop-blur-xl"
        >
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
                style={
                  active
                    ? {
                        backgroundColor: 'var(--t-accent-bg)',
                        color: 'var(--t-accent-text)',
                      }
                    : { color: 'var(--t-text)' }
                }
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:opacity-85',
                  active && 'font-semibold'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-base leading-none">{opt.flag}</span>
                  <span>{opt.nativeName}</span>
                </span>
                <span className="text-[11px] font-bold tracking-wider opacity-60">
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
