'use client';

import { Check, Crown, Lock, Sparkles, X } from 'lucide-react';
import { t } from '@/i18n';
import { Language } from '@/types/game';

interface PremiumModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export function PremiumModal({ open, language, onClose }: PremiumModalProps) {
  if (!open) return null;

  const features = [
    t(language, 'premiumFeatureExtraCards'),
    t(language, 'premiumFeatureExtraCats'),
    t(language, 'premiumFeatureCustomWords'),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-3 pt-10 backdrop-blur-md sm:items-center sm:p-4"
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
        className="glass-panel animate-pop-in relative w-full max-w-md overflow-hidden p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            borderColor: 'var(--t-border)',
            backgroundColor: 'var(--t-surface-muted)',
            color: 'var(--t-text)',
          }}
          className="absolute right-4 top-4 rounded-full border p-1.5 transition hover:opacity-80"
          aria-label={t(language, 'close')}
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div
            style={{
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
              borderColor: 'var(--t-border)',
            }}
            className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border shadow-lg"
          >
            <Crown className="h-7 w-7" />
          </div>
          <h2
            style={{ color: 'var(--t-text)' }}
            className="theme-font-display text-2xl font-black"
          >
            {t(language, 'buyPremiumTitle')}
          </h2>
          <p style={{ color: 'var(--t-text-muted)' }} className="mt-1.5 text-sm">
            {t(language, 'buyPremiumSubtitle')}
          </p>
        </div>

        {/* Pricing */}
        <div
          style={{
            borderColor: 'var(--t-border)',
            backgroundColor: 'var(--t-surface-muted)',
            borderRadius: 'var(--t-radius-card)',
          }}
          className="mt-5 border p-4 text-center"
        >
          <p
            style={{ color: 'var(--t-text-muted)' }}
            className="text-[11px] font-bold uppercase tracking-wider"
          >
            {t(language, 'premiumPriceLabel')}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {['200 SEK', '20 USD', '20 EUR'].map((price) => (
              <span
                key={price}
                style={{
                  backgroundColor: 'var(--t-surface-elevated)',
                  borderColor: 'var(--t-border)',
                  color: 'var(--t-text)',
                }}
                className="theme-font-display rounded-xl border px-3 py-1.5 text-base font-black"
              >
                {price}
              </span>
            ))}
          </div>
        </div>

        {/* Features */}
        <ul className="mt-4 space-y-2.5 text-sm">
          {features.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                style={{
                  backgroundColor: 'var(--t-accent-bg)',
                  color: 'var(--t-accent-text)',
                }}
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
              <span style={{ color: 'var(--t-text)' }} className="font-semibold">
                {item}
              </span>
            </li>
          ))}
        </ul>

        <p
          style={{ color: 'var(--t-text-muted)' }}
          className="mt-4 text-center text-xs leading-relaxed"
        >
          {t(language, 'premiumHostNote')}
        </p>

        {/* Coming soon CTA (no payment methods active yet) */}
        <button
          type="button"
          disabled
          style={{
            borderColor: 'var(--t-border)',
            borderWidth: 'var(--t-border-width)',
            borderRadius: 'var(--t-radius-card)',
            backgroundColor: 'var(--t-surface-muted)',
            color: 'var(--t-text-muted)',
          }}
          className="theme-font-display mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold opacity-80"
        >
          <Lock className="h-4 w-4" />
          <Sparkles className="h-4 w-4" />
          {t(language, 'premiumComingSoonBtn')}
        </button>
      </div>
    </div>
  );
}
