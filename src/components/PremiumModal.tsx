'use client';

import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Crown, KeyRound, RotateCcw, Sparkles, X } from 'lucide-react';
import { t } from '@/i18n';
import {
  initNativeBilling,
  isNativeMobileApp,
  purchaseNativePremium,
  restoreNativePurchases,
} from '@/lib/billing';
import { Language } from '@/types/game';

interface PremiumModalProps {
  open: boolean;
  language: Language;
  isPremium: boolean;
  onPremiumUnlocked: () => void | Promise<void>;
  onClose: () => void;
}

export function PremiumModal({
  open,
  language,
  isPremium,
  onPremiumUnlocked,
  onClose,
}: PremiumModalProps) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [testCode, setTestCode] = useState('');
  const [isNative, setIsNative] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStatusMsg(null);
    setErrorMsg(null);
    const native = isNativeMobileApp();
    setIsNative(native);
    if (native) {
      void initNativeBilling(() => {
        void onPremiumUnlocked();
      });
    }
  }, [open, onPremiumUnlocked]);

  if (!open) return null;

  const features = [
    t(language, 'premiumFeatureExtraCards'),
    t(language, 'premiumFeatureExtraCats'),
    t(language, 'premiumFeatureCustomWords'),
  ];

  const handleBuy = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await purchaseNativePremium(() => {
        void onPremiumUnlocked();
      });
      if (!res.ok) {
        setErrorMsg(
          res.error === 'store_unavailable' || res.error === 'product_not_found'
            ? t(language, 'premiumWebOnlyNote')
            : res.error || t(language, 'premiumWebOnlyNote')
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await restoreNativePurchases(() => {
        void onPremiumUnlocked();
      });
      if (res.restored) {
        setStatusMsg(t(language, 'premiumRestoredMsg'));
      } else {
        setErrorMsg(t(language, 'premiumNothingToRestore'));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTestCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !testCode.trim()) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/premium/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: testCode.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean };
      if (!res.ok || !data.ok) {
        setErrorMsg(t(language, 'premiumTestCodeError'));
        return;
      }
      await onPremiumUnlocked();
      setTestCode('');
      setStatusMsg(t(language, 'premiumUnlockedTitle'));
    } catch {
      setErrorMsg(t(language, 'premiumTestCodeError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-3 pt-10 backdrop-blur-md sm:items-center sm:p-4"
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
            {isPremium ? t(language, 'premiumUnlockedTitle') : t(language, 'buyPremiumTitle')}
          </h2>
          <p style={{ color: 'var(--t-text-muted)' }} className="mt-1.5 text-sm">
            {isPremium ? t(language, 'premiumUnlockedDesc') : t(language, 'buyPremiumSubtitle')}
          </p>
        </div>

        {isPremium ? (
          <div
            style={{
              borderColor: 'var(--t-border)',
              backgroundColor: 'var(--t-accent-bg)',
              color: 'var(--t-accent-text)',
              borderRadius: 'var(--t-radius-card)',
            }}
            className="mt-5 flex items-center justify-center gap-2 border p-4 text-sm font-bold"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{t(language, 'premiumUnlockedTitle')}</span>
          </div>
        ) : (
          <>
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

            {statusMsg && (
              <p className="mt-3 rounded-xl bg-emerald-500/15 px-3 py-2 text-center text-xs font-bold text-emerald-400">
                {statusMsg}
              </p>
            )}
            {errorMsg && (
              <p className="mt-3 rounded-xl bg-red-500/15 px-3 py-2 text-center text-xs font-bold text-red-400">
                {errorMsg}
              </p>
            )}

            {/* Native Store Purchase + Restore */}
            <div className="mt-5 space-y-2">
              {isNative ? (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleBuy}
                    style={{
                      background: 'var(--t-primary-bg)',
                      color: 'var(--t-primary-text)',
                      borderColor: 'var(--t-primary-border)',
                      borderWidth: 'var(--t-border-width)',
                      borderRadius: 'var(--t-radius-card)',
                    }}
                    className="theme-font-display flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm font-black shadow-lg transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" />
                    {t(language, 'premiumBuyNowBtn')}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRestore}
                    style={{
                      borderColor: 'var(--t-border)',
                      backgroundColor: 'var(--t-surface-muted)',
                      color: 'var(--t-text)',
                      borderRadius: 'var(--t-radius-card)',
                    }}
                    className="flex w-full items-center justify-center gap-1.5 border px-4 py-2.5 text-xs font-bold transition hover:opacity-85 disabled:opacity-60"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t(language, 'premiumRestoreBtn')}
                  </button>
                </>
              ) : (
                <p
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface-muted)',
                    color: 'var(--t-text-muted)',
                    borderRadius: 'var(--t-radius-card)',
                  }}
                  className="border px-3.5 py-2.5 text-center text-xs font-semibold"
                >
                  {t(language, 'premiumWebOnlyNote')}
                </p>
              )}
            </div>

            {/* Test / Promo code toggle for free tester access */}
            <div className="mt-4 border-t border-white/10 pt-3 text-center">
              <button
                type="button"
                onClick={() => setShowCodeInput((v) => !v)}
                style={{ color: 'var(--t-text-muted)' }}
                className="inline-flex items-center gap-1.5 text-xs font-bold underline-offset-2 hover:underline"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {t(language, 'premiumTestCodeToggle')}
              </button>

              {showCodeInput && (
                <form onSubmit={handleTestCodeSubmit} className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={testCode}
                    onChange={(e) => setTestCode(e.target.value)}
                    placeholder={t(language, 'premiumTestCodePlaceholder')}
                    style={{
                      borderColor: 'var(--t-border)',
                      backgroundColor: 'var(--t-surface-elevated)',
                      color: 'var(--t-text)',
                    }}
                    className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy || !testCode.trim()}
                    style={{
                      background: 'var(--t-primary-bg)',
                      color: 'var(--t-primary-text)',
                    }}
                    className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-black transition hover:opacity-90 disabled:opacity-50"
                  >
                    {t(language, 'premiumTestCodeBtn')}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
