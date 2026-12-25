'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { t } from '@/i18n';
import { cn } from '@/lib/cn';
import { GameRoom, Language } from '@/types/game';

interface ShareQrViewProps {
  room: GameRoom;
  language: Language;
  onRevealNow: () => void;
  onSimulatePlayer: () => void;
  onSwitchToPlayer: (playerId: string) => void;
}

export function ShareQrView({
  room,
  language,
  onRevealNow,
  onSimulatePlayer,
  onSwitchToPlayer,
}: ShareQrViewProps) {
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [confirmRevealOpen, setConfirmRevealOpen] = useState(false);
  const round = room.round;
  if (!round) return null;

  const protagonist = room.players.find((p) => p.id === round.protagonistId);
  const guessers = room.players.filter((p) => p.id !== round.protagonistId);
  const doneCount = guessers.filter((p) => Boolean(round.guesses[p.id])).length;
  const allDone = guessers.length > 0 && doneCount === guessers.length;

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${room.code}`
      : `/?room=${room.code}`;

  const copyText = async (value: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore
    }
    setCopied(type);
    setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-4">
      <div className="space-y-4">
        {/* LEFT COLUMN: QR Code & Room Code */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-4 text-center sm:col-span-6 sm:p-5 sm:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
              <Crown className="h-3 w-3" />
              {t(language, 'roundBadge', { num: round.roundNumber })}
            </span>

            <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-black text-white sm:text-2xl">
              {t(language, 'qrTitle', { name: protagonist?.name ?? '' })}
            </h2>
            <p className="mt-1 text-xs text-white/60">
              {t(language, 'qrSubtitle')}
            </p>
          </div>

          <div className="mt-4 flex flex-row items-center justify-center gap-4 sm:justify-start">
            <div className="shrink-0 rounded-2xl bg-white p-2.5 shadow-2xl shadow-violet-500/20">
              <QRCodeSVG value={shareUrl} size={120} level="M" includeMargin={false} />
            </div>

            <div className="space-y-2 text-left">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                  {t(language, 'roomCodeLabel')}
                </p>
                <p className="font-[family-name:var(--font-display)] text-4xl font-black tracking-[0.2em] text-emerald-300">
                  {room.code}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => copyText(room.code, 'code')}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/8 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/15"
                >
                  {copied === 'code' ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied === 'code' ? t(language, 'copied') : t(language, 'copyCode')}
                </button>

                <button
                  type="button"
                  onClick={() => copyText(shareUrl, 'link')}
                  className="inline-flex items-center gap-1 rounded-xl border border-violet-400/35 bg-violet-500/15 px-2.5 py-1.5 text-[11px] font-bold text-violet-100 transition hover:bg-violet-500/25"
                >
                  {copied === 'link' ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied === 'link' ? t(language, 'copied') : t(language, 'copyLink')}
                </button>

                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-bold text-cyan-100 transition hover:bg-cyan-500/25"
                >
                  <ExternalLink className="h-3 w-3" />
                  {t(language, 'joinDirectBtn')}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Guess Tracker + Reveal CTA */}
        <div className="flex flex-col justify-between gap-3 sm:col-span-6">
          <div className="glass-panel flex-1 rounded-3xl p-4 sm:p-5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white sm:text-base">
                {t(language, 'guessesProgress', {
                  done: doneCount,
                  total: guessers.length,
                })}
              </h3>

              <button
                type="button"
                onClick={onSimulatePlayer}
                className="inline-flex items-center gap-1 rounded-full border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 text-[11px] font-bold text-violet-100 transition hover:bg-violet-500/25"
              >
                <UserPlus className="h-3 w-3" />
                {t(language, 'simAddPlayer')}
              </button>
            </div>

            {/* Progress bar */}
            <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-pink-500 to-emerald-400 transition-all duration-500"
                style={{
                  width:
                    guessers.length > 0 ? `${(doneCount / guessers.length) * 100}%` : '0%',
                }}
              />
            </div>

            <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:max-h-48 sm:grid-cols-2">
              {room.players.map((p) => {
                const isProt = p.id === round.protagonistId;
                const hasGuessed = Boolean(round.guesses[p.id]);

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSwitchToPlayer(p.id)}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-2xl border p-2.5 text-left transition hover:bg-white/10',
                      hasGuessed && !isProt
                        ? 'border-emerald-400/40 bg-emerald-500/10'
                        : isProt
                          ? 'border-amber-400/35 bg-amber-500/10'
                          : 'border-white/10 bg-white/[0.04]'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-base">{p.avatarEmoji}</span>
                      <span className="truncate font-[family-name:var(--font-display)] text-xs font-bold text-white sm:text-sm">
                        {p.name}
                      </span>
                    </div>

                    {isProt ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                        <Crown className="h-2.5 w-2.5" />
                        {t(language, 'protagonistStatus')}
                      </span>
                    ) : hasGuessed ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        {t(language, 'guessedStatus')}
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/60">
                        <Clock className="h-2.5 w-2.5 animate-pulse" />
                        {t(language, 'thinkingStatus')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-center text-[11px] text-white/45">
              {allDone
                ? t(language, 'readyToReveal')
                : t(language, 'switchToGuesserHint')}
            </p>
          </div>

          {/* Reveal Button */}
          <button
            type="button"
            onClick={() => {
              if (allDone) {
                onRevealNow();
              } else {
                setConfirmRevealOpen(true);
              }
            }}
            style={{
              background: 'var(--t-primary-bg)',
              color: 'var(--t-primary-text)',
              borderColor: 'var(--t-primary-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius-card)',
            }}
            className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-3.5 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98]"
          >
            <Sparkles className="h-5 w-5" />
            {t(language, 'revealNowBtn')}
          </button>
        </div>
      </div>

      {/* Confirmation Modal if not all players have guessed yet */}
      {confirmRevealOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-4"
          onClick={() => setConfirmRevealOpen(false)}
        >
          <div
            style={{
              background: 'var(--t-surface)',
              borderColor: 'var(--t-border)',
              borderWidth: 'var(--t-border-width)',
              borderRadius: 'var(--t-radius)',
              color: 'var(--t-text)',
            }}
            className="animate-pop-in relative w-full max-w-md p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
              <AlertTriangle className="h-7 w-7" />
            </div>

            <h3 className="font-[family-name:var(--font-display)] text-xl font-black text-white">
              {t(language, 'confirmRevealTitle')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {guessers.length === 0
                ? t(language, 'confirmRevealNoPlayers')
                : t(language, 'confirmRevealBody', {
                    done: doneCount,
                    total: guessers.length,
                  })}
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setConfirmRevealOpen(false)}
                className="flex-1 rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
              >
                {t(language, 'confirmRevealCancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmRevealOpen(false);
                  onRevealNow();
                }}
                className="flex-1 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 px-4 py-3 text-sm font-black text-white shadow-lg transition hover:brightness-110"
              >
                {t(language, 'confirmRevealProceed')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
