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
  X,
} from 'lucide-react';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { Card, GameRoom, Language } from '@/types/game';

interface ShareQrViewProps {
  room: GameRoom;
  activePlayerId: string;
  deck: Card[];
  language: Language;
  onRevealNow: () => void;
  onSimulatePlayer?: () => void;
  onSwitchToPlayer: (playerId: string) => void;
  onRemovePlayer: (playerId: string) => void;
}

export function ShareQrView({
  room,
  activePlayerId,
  deck,
  language,
  onRevealNow,
  onSimulatePlayer,
  onSwitchToPlayer,
  onRemovePlayer,
}: ShareQrViewProps) {
  const isHost = room.hostId === activePlayerId;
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
        {/* 0. Protagonist's locked ranking preview at the top */}
        {round.protagonistRanking && (
          <div className="glass-panel rounded-3xl p-4 sm:p-5">
            <p
              style={{ color: 'var(--t-text-muted)' }}
              className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider"
            >
              {t(language, 'yourLockedOrder')}
            </p>
            <div className="space-y-1.5">
              {round.protagonistRanking.map((cardId, i) => {
                const card = deck.find((c) => c.id === cardId);
                if (!card) return null;
                return (
                  <div
                    key={cardId}
                    style={{
                      borderColor: 'var(--t-border)',
                      backgroundColor: 'var(--t-surface-muted)',
                      color: 'var(--t-text)',
                    }}
                    className="flex items-center gap-2.5 rounded-2xl border px-3 py-2"
                  >
                    <span
                      style={{
                        backgroundColor: 'var(--t-surface-elevated)',
                        color: 'var(--t-text)',
                      }}
                      className="theme-font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black"
                    >
                      #{i + 1}
                    </span>
                    <span className="text-sm font-semibold">
                      {getLocalizedText(card.text, language)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 1. Live Guess Tracker */}
        <div className="glass-panel rounded-3xl p-4 sm:p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                style={{
                  backgroundColor: 'var(--t-accent-bg)',
                  color: 'var(--t-accent-text)',
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider"
              >
                <Crown className="h-3 w-3" />
                {t(language, 'roundBadge', { num: round.roundNumber })}
              </span>
              <h3
                style={{ color: 'var(--t-text)' }}
                className="theme-font-display text-sm font-bold sm:text-base"
              >
                {t(language, 'guessesProgress', {
                  done: doneCount,
                  total: guessers.length,
                })}
              </h3>
            </div>

            {onSimulatePlayer && (
              <button
                type="button"
                onClick={onSimulatePlayer}
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-surface-muted)',
                  color: 'var(--t-text)',
                }}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition hover:opacity-80"
              >
                <UserPlus className="h-3 w-3" />
                {t(language, 'simAddPlayer')}
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div
            style={{ backgroundColor: 'var(--t-surface-muted)' }}
            className="mb-3 h-2 overflow-hidden rounded-full"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-pink-500 to-emerald-400 transition-all duration-500"
              style={{
                width:
                  guessers.length > 0 ? `${(doneCount / guessers.length) * 100}%` : '0%',
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {room.players.map((p) => {
              const isProt = p.id === round.protagonistId;
              const hasGuessed = Boolean(round.guesses[p.id]);

              return (
                <div
                  key={p.id}
                  onClick={() => onSwitchToPlayer(p.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSwitchToPlayer(p.id);
                    }
                  }}
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface-muted)',
                    color: 'var(--t-text)',
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-2.5 text-left transition hover:opacity-90',
                    hasGuessed && !isProt && 'ring-1 ring-emerald-500/40',
                    isProt && 'ring-1 ring-amber-500/40'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-base">{p.avatarEmoji}</span>
                    <span
                      style={{ color: 'var(--t-text)' }}
                      className="theme-font-display truncate text-xs font-bold sm:text-sm"
                    >
                      {p.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {isProt ? (
                      <span
                        style={{
                          backgroundColor: 'var(--t-accent-bg)',
                          color: 'var(--t-accent-text)',
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                      >
                        <Crown className="h-2.5 w-2.5" />
                        {t(language, 'protagonistStatus')}
                      </span>
                    ) : hasGuessed ? (
                      <span
                        style={{
                          backgroundColor: 'var(--t-accent-bg)',
                          color: 'var(--t-accent-text)',
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                      >
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        {t(language, 'guessedStatus')}
                      </span>
                    ) : (
                      <span
                        style={{
                          backgroundColor: 'var(--t-surface)',
                          color: 'var(--t-text-muted)',
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      >
                        <Clock className="h-2.5 w-2.5 animate-pulse" />
                        {t(language, 'thinkingStatus')}
                      </span>
                    )}

                    {isHost && !p.isHost && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePlayer(p.id);
                        }}
                        style={{
                          borderColor: 'var(--t-border)',
                          backgroundColor: 'var(--t-surface)',
                          color: 'var(--t-text-muted)',
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full border transition hover:text-red-500 active:scale-90"
                        aria-label={t(language, 'removePlayerLabel')}
                        title={t(language, 'removePlayerLabel')}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p style={{ color: 'var(--t-text-muted)' }} className="mt-2.5 text-center text-[11px]">
            {allDone
              ? t(language, 'readyToReveal')
              : t(language, 'switchToGuesserHint')}
          </p>
        </div>

        {/* 2. Reveal Button (muted while waiting, full primary CTA once allDone) */}
        <button
          type="button"
          onClick={() => {
            if (allDone) {
              onRevealNow();
            } else {
              setConfirmRevealOpen(true);
            }
          }}
          style={
            allDone
              ? {
                  background: 'var(--t-primary-bg)',
                  color: 'var(--t-primary-text)',
                  borderColor: 'var(--t-primary-border)',
                  borderWidth: 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                }
              : {
                  background: 'var(--t-surface-muted)',
                  color: 'var(--t-text-muted)',
                  borderColor: 'var(--t-border)',
                  borderWidth: 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                }
          }
          className={cn(
            'theme-font-display flex w-full items-center justify-center gap-2 px-6 py-3.5 text-base font-black transition active:scale-[0.98]',
            allDone ? 'shadow-xl hover:opacity-95' : 'opacity-75 hover:opacity-90'
          )}
        >
          <Sparkles className="h-5 w-5" />
          {t(language, 'revealNowBtn')}
        </button>

        {/* 3. QR Code & Room Code (below for any late joiners) */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-4 text-center sm:p-5 sm:text-left">
          <div>
            <h2
              style={{ color: 'var(--t-text)' }}
              className="theme-font-display text-lg font-black sm:text-xl"
            >
              {t(language, 'qrTitle', { name: protagonist?.name ?? '' })}
            </h2>
            <p style={{ color: 'var(--t-text-muted)' }} className="mt-1 text-xs">
              {t(language, 'qrSubtitle')}
            </p>
          </div>

          <div className="mt-4 flex flex-row items-center justify-center gap-4 sm:justify-start">
            <div className="shrink-0 rounded-2xl bg-white p-2.5 shadow-xl">
              <QRCodeSVG value={shareUrl} size={112} level="M" includeMargin={false} />
            </div>

            <div className="space-y-2 text-left">
              <div>
                <p
                  style={{ color: 'var(--t-text-muted)' }}
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                >
                  {t(language, 'roomCodeLabel')}
                </p>
                <p
                  style={{ color: 'var(--t-text)' }}
                  className="theme-font-display text-3xl font-black tracking-[0.2em] sm:text-4xl"
                >
                  {room.code}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => copyText(room.code, 'code')}
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface-muted)',
                    color: 'var(--t-text)',
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:opacity-80"
                >
                  {copied === 'code' ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied === 'code' ? t(language, 'copied') : t(language, 'copyCode')}
                </button>

                <button
                  type="button"
                  onClick={() => copyText(shareUrl, 'link')}
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface-muted)',
                    color: 'var(--t-text)',
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:opacity-80"
                >
                  {copied === 'link' ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied === 'link' ? t(language, 'copied') : t(language, 'copyLink')}
                </button>

                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface-muted)',
                    color: 'var(--t-text)',
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:opacity-80"
                >
                  <ExternalLink className="h-3 w-3" />
                  {t(language, 'joinDirectBtn')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal if not all players have guessed yet */}
      {confirmRevealOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-3 pt-10 backdrop-blur-md sm:items-center sm:p-4"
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
            className="glass-panel animate-pop-in relative w-full max-w-md p-6 text-center shadow-2xl"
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
