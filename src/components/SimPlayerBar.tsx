'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Dices, FlaskConical, UserPlus } from 'lucide-react';
import { t } from '@/i18n';
import { cn } from '@/lib/cn';
import { GameRoom, Language } from '@/types/game';

interface SimPlayerBarProps {
  room: GameRoom;
  activePlayerId: string;
  language: Language;
  onSimulatePlayer: (name?: string) => void;
  onSwitchPlayer: (playerId: string) => void;
  onAutoGuess?: () => void;
  canAutoGuess?: boolean;
}

export function SimPlayerBar({
  room,
  activePlayerId,
  language,
  onSimulatePlayer,
  onSwitchPlayer,
  onAutoGuess,
  canAutoGuess = false,
}: SimPlayerBarProps) {
  const [expanded, setExpanded] = useState(false);
  const [customName, setCustomName] = useState('');

  const activePlayer = room.players.find((p) => p.id === activePlayerId);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onSimulatePlayer(customName.trim() || undefined);
    setCustomName('');
  };

  return (
    <div className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2">
      <div className="overflow-hidden rounded-2xl border border-violet-400/30 bg-[#0d1020]/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* Compact bar header */}
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex min-w-0 items-center gap-2 text-left"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
              <FlaskConical className="h-3.5 w-3.5" />
            </span>
            <span className="truncate text-[11px] font-bold uppercase tracking-wider text-violet-200">
              {t(language, 'simBarTitle')}
            </span>
            {activePlayer && (
              <span className="hidden truncate rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80 sm:inline">
                {t(language, 'simSwitchView')}: {activePlayer.avatarEmoji} {activePlayer.name}
              </span>
            )}
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-white/50" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5 text-white/50" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSimulatePlayer()}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-500/25 px-2.5 py-1 text-[11px] font-bold text-violet-100 transition hover:bg-violet-500/40 active:scale-95"
          >
            <UserPlus className="h-3 w-3" />
            <span className="hidden sm:inline">{t(language, 'simAddPlayer')}</span>
            <span className="sm:hidden">+ Sim</span>
          </button>
        </div>

        {/* Expanded controls */}
        {expanded && (
          <div className="space-y-2.5 border-t border-white/8 px-3 py-2.5">
            {/* Switch active player chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {room.players.map((p) => {
                const isActive = p.id === activePlayerId;
                const isProtagonist = room.round?.protagonistId === p.id;
                const hasGuessed = Boolean(room.round?.guesses[p.id]);

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSwitchPlayer(p.id)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition active:scale-95',
                      isActive
                        ? 'border-white/50 bg-white text-slate-950 shadow'
                        : 'border-white/12 bg-white/6 text-white/80 hover:bg-white/14'
                    )}
                  >
                    <span>{p.avatarEmoji}</span>
                    <span>{p.name}</span>
                    {isProtagonist && (
                      <span
                        className={cn(
                          'rounded px-1 text-[9px] font-black',
                          isActive
                            ? 'bg-amber-400/80 text-slate-950'
                            : 'bg-amber-400/20 text-amber-200'
                        )}
                      >
                        ★
                      </span>
                    )}
                    {!isProtagonist && room.phase === 'waiting_for_guesses' && (
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          hasGuessed ? 'bg-emerald-400' : 'bg-white/30'
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Add custom sim player + Auto guess */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <form onSubmit={handleAdd} className="flex flex-1 items-center gap-1.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={t(language, 'simPlayerNamePlaceholder')}
                  className="h-7 min-w-0 flex-1 rounded-lg border border-white/10 bg-white/6 px-2.5 text-xs text-white placeholder:text-white/35 focus:border-violet-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-7 shrink-0 rounded-lg border border-violet-400/35 bg-violet-500/20 px-2.5 text-[11px] font-bold text-violet-100 transition hover:bg-violet-500/35"
                >
                  +
                </button>
              </form>

              {canAutoGuess && onAutoGuess && (
                <button
                  type="button"
                  onClick={onAutoGuess}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  <Dices className="h-3 w-3" />
                  {t(language, 'simAutoGuess')}
                </button>
              )}
            </div>

            <p className="text-[10px] text-white/40">{t(language, 'simHint')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
