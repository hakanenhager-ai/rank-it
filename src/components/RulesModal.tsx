'use client';

import { Crown, HelpCircle, RotateCw, Sparkles, Trophy, Users, X } from 'lucide-react';
import { t } from '@/i18n';
import { Language } from '@/types/game';

interface RulesModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export function RulesModal({ open, language, onClose }: RulesModalProps) {
  if (!open) return null;

  const steps = [
    {
      icon: Crown,
      color: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
      title: t(language, 'rulesStep1Title'),
      desc: t(language, 'rulesStep1Desc'),
    },
    {
      icon: Users,
      color: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
      title: t(language, 'rulesStep2Title'),
      desc: t(language, 'rulesStep2Desc'),
    },
    {
      icon: Trophy,
      color: 'text-pink-300 bg-pink-500/15 border-pink-400/30',
      title: t(language, 'rulesStep3Title'),
      desc: t(language, 'rulesStep3Desc'),
    },
    {
      icon: RotateCw,
      color: 'text-violet-300 bg-violet-500/15 border-violet-400/30',
      title: t(language, 'rulesStep4Title'),
      desc: t(language, 'rulesStep4Desc'),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-4"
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
        className="glass-panel animate-pop-in relative max-h-[88dvh] w-full max-w-md overflow-y-auto p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-black text-white">
                {t(language, 'rulesTitle')}
              </h2>
              <p className="flex items-center gap-1 text-xs text-white/55">
                <Sparkles className="h-3 w-3 text-amber-300" />
                {t(language, 'appName')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 bg-white/6 p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white"
            aria-label={t(language, 'close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-3.5"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${step.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/65">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Team play tip */}
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <Users className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-emerald-200">
                {t(language, 'rulesTeamTipHeading')}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-100/80">
                {t(language, 'rulesTeamTipText')}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'var(--t-primary-bg)',
            color: 'var(--t-primary-text)',
            borderColor: 'var(--t-primary-border)',
            borderWidth: 'var(--t-border-width)',
            borderRadius: 'var(--t-radius-card)',
          }}
          className="mt-5 w-full px-4 py-3 text-sm font-bold shadow-lg transition hover:opacity-95"
        >
          {t(language, 'close')}
        </button>
      </div>
    </div>
  );
}
