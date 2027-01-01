'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Crown,
  Play,
  QrCode,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { getCategoryById } from '@/data/categories';
import { getLocalizedText, t } from '@/i18n';
import { cn } from '@/lib/cn';
import { CategoryId, GameRoom, Language } from '@/types/game';
import { CategoryIcon } from './Icons';

interface LobbyViewProps {
  room: GameRoom;
  activePlayerId: string;
  language: Language;
  onStartRound: () => void;
  onSimulatePlayer?: () => void;
  onRemovePlayer: (playerId: string) => void;
  onRequestUnlock: (catId: CategoryId) => void;
}

export function LobbyView({
  room,
  activePlayerId,
  language,
  onStartRound,
  onSimulatePlayer,
  onRemovePlayer,
}: LobbyViewProps) {
  const [showQr, setShowQr] = useState(true);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const isHost = room.hostId === activePlayerId;
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${room.code}`
      : `/?room=${room.code}`;

  const copyText = async (value: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore fallback
    }
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1600);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-4">
      <div className="space-y-4">
        {/* LEFT COLUMN: Room Code, QR & Active Categories */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-4 sm:col-span-7 sm:p-5">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <Users className="h-3 w-3" />
                  {t(language, 'lobbyTitle')}
                </span>
                <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-black text-white sm:text-2xl">
                  {t(language, 'roomLabel')}{' '}
                  <span className="tracking-[0.14em] text-emerald-300">#{room.code}</span>
                </h2>
                <p className="mt-0.5 text-xs text-white/60">
                  {t(language, 'lobbySubtitle')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-2.5 py-1.5 text-[11px] font-bold text-white/85 transition hover:bg-white/15"
              >
                <QrCode className="h-3.5 w-3.5" />
                {showQr ? t(language, 'hideQr') : t(language, 'showQr')}
              </button>
            </div>

            {/* Share controls + QR */}
            {showQr && (
              <div className="mt-3 flex flex-row items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-3.5">
                <div className="shrink-0 rounded-xl bg-white p-2 shadow-xl">
                  <QRCodeSVG value={shareUrl} size={104} level="M" includeMargin={false} />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/45">
                      {t(language, 'roomCodeLabel')}
                    </p>
                    <p className="font-[family-name:var(--font-display)] text-3xl font-black tracking-[0.22em] text-white sm:text-4xl">
                      {room.code}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(room.code, 'code')}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/8 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/15"
                    >
                      {copiedType === 'code' ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedType === 'code' ? t(language, 'copied') : t(language, 'copyCode')}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText(shareUrl, 'link')}
                      className="inline-flex items-center gap-1 rounded-xl border border-violet-400/35 bg-violet-500/15 px-2.5 py-1.5 text-[11px] font-bold text-violet-100 transition hover:bg-violet-500/25"
                    >
                      {copiedType === 'link' ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedType === 'link' ? t(language, 'copied') : t(language, 'copyLink')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Active categories */}
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
              {t(language, 'activeCategories')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {room.selectedCategories.map((catId) => {
                const cat = getCategoryById(catId);
                return (
                  <span
                    key={catId}
                    style={{ '--cat-accent': cat.accent } as React.CSSProperties}
                    className="cat-badge inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                  >
                    <CategoryIcon name={cat.iconName} className="h-3 w-3" />
                    {getLocalizedText(cat.label, language)}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Players list + Start button */}
        <div className="flex flex-col justify-between gap-3 sm:col-span-5">
          <div className="glass-panel flex-1 rounded-3xl p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white sm:text-base">
                {t(language, 'playersInRoom', { count: room.players.length })}
              </h3>
              {onSimulatePlayer && (
                <button
                  type="button"
                  onClick={onSimulatePlayer}
                  className="inline-flex items-center gap-1 rounded-full border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 text-[11px] font-bold text-violet-100 transition hover:bg-violet-500/25 active:scale-95"
                >
                  <UserPlus className="h-3 w-3" />
                  {t(language, 'simAddPlayer')}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {room.players.map((p) => {
                const isYou = p.id === activePlayerId;
                return (
                  <div
                    key={p.id}
                    className={cn(
                      'flex items-center gap-2 rounded-2xl border p-2.5',
                      isYou
                        ? 'border-white/30 bg-white/10'
                        : 'border-white/10 bg-white/[0.04]'
                    )}
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base shadow-inner"
                      style={{
                        backgroundColor: `${p.avatarColor}33`,
                        border: `1px solid ${p.avatarColor}66`,
                      }}
                    >
                      {p.avatarEmoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-[family-name:var(--font-display)] text-xs font-bold text-white sm:text-sm">
                        {p.name}
                      </p>
                      <div className="flex flex-wrap gap-1 text-[10px] font-bold">
                        {p.isHost && (
                          <span className="inline-flex items-center gap-0.5 text-amber-300">
                            <Crown className="h-2.5 w-2.5" />
                            {t(language, 'hostTag')}
                          </span>
                        )}
                        {isYou && (
                          <span className="text-emerald-300">{t(language, 'youTag')}</span>
                        )}
                        {p.isSimulated && (
                          <span className="text-violet-300">{t(language, 'simulatedTag')}</span>
                        )}
                      </div>
                    </div>
                    {isHost && !p.isHost && (
                      <button
                        type="button"
                        onClick={() => onRemovePlayer(p.id)}
                        style={{
                          borderColor: 'var(--t-border)',
                          backgroundColor: 'var(--t-surface)',
                          color: 'var(--t-text-muted)',
                        }}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition hover:text-red-500 active:scale-90"
                        aria-label={t(language, 'removePlayerLabel')}
                        title={t(language, 'removePlayerLabel')}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-2.5 text-[11px] text-white/45">{t(language, 'addSimPlayerHint')}</p>
          </div>

          {/* Start round CTA */}
          {isHost ? (
            <button
              type="button"
              onClick={onStartRound}
              style={{
                background: 'var(--t-primary-bg)',
                color: 'var(--t-primary-text)',
                borderColor: 'var(--t-primary-border)',
                borderWidth: 'var(--t-border-width)',
                borderRadius: 'var(--t-radius-card)',
              }}
              className="theme-font-display flex w-full items-center justify-center gap-2 px-5 py-3.5 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98]"
            >
              <Play className="h-5 w-5 fill-current" />
              {t(language, 'startRound', { num: 1 })}
            </button>
          ) : (
            <div
              style={{
                borderColor: 'var(--t-border)',
                borderWidth: 'var(--t-border-width)',
                borderRadius: 'var(--t-radius-card)',
                backgroundColor: 'var(--t-surface-muted)',
                color: 'var(--t-text-muted)',
              }}
              className="px-4 py-3.5 text-center text-xs font-semibold sm:text-sm"
            >
              {t(language, 'waitingForHost')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
