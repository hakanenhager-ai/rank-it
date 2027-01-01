'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { ArrowRight, Crown, Flame, Lock, Play, Sparkles, Users } from 'lucide-react';
import { FREE_CATEGORY_IDS } from '@/data/categories';
import { t } from '@/i18n';
import { cn } from '@/lib/cn';
import { getDeckBreakdown } from '@/lib/deck';
import { normalizeRoomCode } from '@/lib/gameEngine';
import { Card, CategoryId, Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { CategoryPicker } from './CategoryPicker';

interface HomeViewProps {
  language: Language;
  defaultName: string;
  initialJoinCode?: string;
  unlockedCategories: CategoryId[];
  deck: Card[];
  activeTheme: ThemeDefinition;
  onHostRoom: (name: string, categories: CategoryId[], themeId?: string, partyMode?: boolean) => Promise<unknown>;
  onJoinRoom: (code: string, name: string) => Promise<boolean>;
  onRequestUnlock: (catId: CategoryId) => void;
  onOpenCustomManager: () => void;
  onOpenPremium: () => void;
}

export function HomeView({
  language,
  defaultName,
  initialJoinCode = '',
  unlockedCategories,
  deck,
  activeTheme,
  onHostRoom,
  onJoinRoom,
  onRequestUnlock,
  onOpenCustomManager,
  onOpenPremium,
}: HomeViewProps) {
  const [mode, setMode] = useState<'host' | 'join'>(initialJoinCode ? 'join' : 'host');
  const [name, setName] = useState(defaultName);
  const [roomCode, setRoomCode] = useState(initialJoinCode);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(FREE_CATEGORY_IDS);
  const [partyMode, setPartyMode] = useState(false);
  const hasPremium = unlockedCategories.length > 0;
  const effectivePartyMode = hasPremium && partyMode;
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hostNameRef = useRef<HTMLInputElement>(null);
  const joinNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialJoinCode) {
      setMode('join');
      setRoomCode(initialJoinCode);
    }
  }, [initialJoinCode]);

  // Apply theme-specific category defaults (e.g. CellMark disables 18+/Provocative/Romance & enables Office Life)
  useEffect(() => {
    if (
      !activeTheme.defaultDisabledCategories?.length &&
      !activeTheme.defaultEnabledCategories?.length
    ) {
      return;
    }
    setSelectedCategories((prev) => {
      const disabled = new Set(activeTheme.defaultDisabledCategories ?? []);
      const enabled = activeTheme.defaultEnabledCategories ?? [];
      const next = prev.filter((id) => !disabled.has(id));
      for (const id of enabled) {
        if (!next.includes(id)) next.push(id);
      }
      return next.length > 0 ? next : ['food-drink'];
    });
  }, [activeTheme.id, activeTheme.defaultDisabledCategories, activeTheme.defaultEnabledCategories]);

  const deckCounts = useMemo(() => getDeckBreakdown(deck), [deck]);

  const focusNameField = (ref: React.RefObject<HTMLInputElement | null>) => {
    setNameError(true);
    setError(null);
    ref.current?.focus();
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleHostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setNameError(false);
    if (!name.trim()) {
      focusNameField(hostNameRef);
      return;
    }
    const validSelected = selectedCategories.filter(
      (id) => FREE_CATEGORY_IDS.includes(id) || unlockedCategories.includes(id)
    );
    if (!effectivePartyMode && validSelected.length === 0) {
      setError(t(language, 'needCategoryError'));
      return;
    }
    const totalAvailableCards = validSelected.reduce(
      (sum, catId) => sum + (deckCounts[catId] ?? 0),
      0
    );
    if (!effectivePartyMode && totalAvailableCards < 5) {
      setError(t(language, 'needMoreCardsError', { count: totalAvailableCards }));
      return;
    }
    setIsSubmitting(true);
    try {
      await onHostRoom(name.trim(), validSelected, activeTheme.id, effectivePartyMode);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setNameError(false);
    if (!name.trim()) {
      focusNameField(joinNameRef);
      return;
    }
    const cleanCode = normalizeRoomCode(roomCode);
    if (cleanCode.length !== 4) {
      setError(t(language, 'enterCodeError'));
      return;
    }
    setIsSubmitting(true);
    try {
      const ok = await onJoinRoom(cleanCode, name.trim());
      if (!ok) {
        setError(t(language, 'roomNotFoundError', { code: cleanCode }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-16 pt-4">
      {/* Mode Switcher */}
      <div className="glass-panel p-4 sm:p-6">
        <div
          style={{
            borderColor: 'var(--t-border)',
            borderWidth: 'var(--t-border-width)',
            borderRadius: 'var(--t-radius-card)',
            backgroundColor: 'var(--t-surface-muted)',
          }}
          className="mb-5 grid grid-cols-2 gap-1.5 p-1.5"
        >
          <button
            type="button"
            onClick={() => {
              setMode('host');
              setError(null);
              setNameError(false);
            }}
            style={
              mode === 'host'
                ? {
                    background: 'var(--t-primary-bg)',
                    color: 'var(--t-primary-text)',
                    borderRadius: 'var(--t-radius-card)',
                  }
                : { color: 'var(--t-text-muted)' }
            }
            className="flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition sm:text-sm"
          >
            <Crown className="h-4 w-4" />
            {t(language, 'createRoom')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setError(null);
              setNameError(false);
            }}
            style={
              mode === 'join'
                ? {
                    background: 'var(--t-primary-bg)',
                    color: 'var(--t-primary-text)',
                    borderRadius: 'var(--t-radius-card)',
                  }
                : { color: 'var(--t-text-muted)' }
            }
            className="flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition sm:text-sm"
          >
            <Users className="h-4 w-4" />
            {t(language, 'joinRoom')}
          </button>
        </div>

        {mode === 'host' ? (
          <form onSubmit={handleHostSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider opacity-75">
                {t(language, 'yourName')}
              </label>
              <input
                ref={hostNameRef}
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(false);
                }}
                placeholder={t(language, 'yourNamePlaceholder')}
                aria-invalid={nameError}
                style={{
                  borderColor: nameError ? '#ef4444' : 'var(--t-border)',
                  borderWidth: nameError ? '2px' : 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                  color: 'var(--t-text)',
                  boxShadow: nameError ? '0 0 0 3px rgba(239, 68, 68, 0.25)' : undefined,
                }}
                className="w-full px-4 py-3 text-base font-semibold focus:outline-none"
              />
              {nameError && (
                <p className="mt-1.5 text-xs font-bold text-red-500">
                  {t(language, 'enterNameError')}
                </p>
              )}
            </div>

            <div className={cn('transition-opacity', effectivePartyMode && 'pointer-events-none opacity-45')}>
              <CategoryPicker
                language={language}
                selected={selectedCategories}
                unlockedCategories={unlockedCategories}
                onChangeSelected={setSelectedCategories}
                onRequestUnlock={onRequestUnlock}
                onOpenCustomManager={onOpenCustomManager}
                deckCounts={deckCounts}
                monochromeTheme={Boolean(activeTheme.tokens.monochromeCategoryTint)}
              />
            </div>

            {!hasPremium && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="opacity-65">{t(language, 'hostSharesPremium')}</span>
                <button
                  type="button"
                  onClick={onOpenPremium}
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface-muted)',
                    color: 'var(--t-text)',
                  }}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition hover:opacity-80"
                >
                  <Sparkles className="h-3 w-3" />
                  {t(language, 'buyPremiumBtn')}
                </button>
              </div>
            )}

            <button
              type="button"
              role={hasPremium ? 'switch' : undefined}
              aria-checked={hasPremium ? effectivePartyMode : undefined}
              onClick={() => {
                if (!hasPremium) {
                  onOpenPremium();
                  return;
                }
                setPartyMode((prev) => !prev);
              }}
              style={{
                borderColor: effectivePartyMode ? 'var(--t-primary-bg)' : 'var(--t-border)',
                borderWidth: effectivePartyMode ? '2px' : 'var(--t-border-width)',
                borderRadius: 'var(--t-radius-card)',
                backgroundColor: effectivePartyMode ? 'var(--t-accent-bg)' : 'var(--t-surface-elevated)',
                color: 'var(--t-text)',
              }}
              className="flex w-full items-center justify-between gap-3 p-3.5 text-left transition active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  style={{
                    background: effectivePartyMode ? 'var(--t-primary-bg)' : 'var(--t-surface-muted)',
                    color: effectivePartyMode ? 'var(--t-primary-text)' : 'var(--t-text)',
                  }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition"
                >
                  <Flame className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">
                      {t(language, 'partyModeTitle')}
                    </span>
                    <span
                      style={{
                        backgroundColor: effectivePartyMode ? 'var(--t-primary-bg)' : 'var(--t-surface-muted)',
                        color: effectivePartyMode ? 'var(--t-primary-text)' : 'var(--t-text-muted)',
                      }}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider"
                    >
                      {!hasPremium && <Lock className="h-2.5 w-2.5" />}
                      {hasPremium ? t(language, 'partyModeAutoBadge') : 'Premium'}
                    </span>
                  </div>
                  <p
                    style={{ color: 'var(--t-text-muted)' }}
                    className="mt-0.5 text-xs leading-snug"
                  >
                    {t(language, 'partyModeDesc')}
                  </p>
                </div>
              </div>
              {hasPremium ? (
                <div
                  style={{
                    background: effectivePartyMode ? 'var(--t-primary-bg)' : 'var(--t-surface-muted)',
                    borderColor: 'var(--t-border)',
                  }}
                  className="relative h-6 w-11 shrink-0 rounded-full border transition"
                >
                  <span
                    style={{
                      backgroundColor: effectivePartyMode ? 'var(--t-primary-text)' : 'var(--t-text-muted)',
                    }}
                    className={cn(
                      'absolute top-0.5 h-4 w-4 rounded-full transition-transform',
                      effectivePartyMode ? 'translate-x-5' : 'translate-x-0.5'
                    )}
                  />
                </div>
              ) : (
                <Lock className="h-4 w-4 shrink-0 opacity-60" />
              )}
            </button>

            {error && (
              <div
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-accent-bg)',
                  color: 'var(--t-accent-text)',
                  borderRadius: 'var(--t-radius-card)',
                }}
                className="border px-3.5 py-2.5 text-xs font-semibold"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                background: 'var(--t-primary-bg)',
                color: 'var(--t-primary-text)',
                borderColor: 'var(--t-primary-border)',
                borderWidth: 'var(--t-border-width)',
                borderRadius: 'var(--t-radius-card)',
                boxShadow:
                  activeTheme.layoutVariant === 'pop-blocks' ? '6px 6px 0 #000' : undefined,
              }}
              className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <Play className="h-5 w-5 fill-current" />
              {t(language, 'createBtn')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoinSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider opacity-75">
                {t(language, 'yourName')}
              </label>
              <input
                ref={joinNameRef}
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(false);
                }}
                placeholder={t(language, 'yourNamePlaceholder')}
                aria-invalid={nameError}
                style={{
                  borderColor: nameError ? '#ef4444' : 'var(--t-border)',
                  borderWidth: nameError ? '2px' : 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                  color: 'var(--t-text)',
                  boxShadow: nameError ? '0 0 0 3px rgba(239, 68, 68, 0.25)' : undefined,
                }}
                className="w-full px-4 py-3 text-base font-semibold focus:outline-none"
              />
              {nameError && (
                <p className="mt-1.5 text-xs font-bold text-red-500">
                  {t(language, 'enterNameError')}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider opacity-75">
                {t(language, 'roomCodeLabel')}
              </label>
              <input
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                name="room-code-no-autofill"
                maxLength={4}
                value={roomCode}
                onChange={(e) => setRoomCode(normalizeRoomCode(e.target.value))}
                placeholder={t(language, 'roomCodePlaceholder')}
                style={{
                  borderColor: 'var(--t-border)',
                  borderWidth: 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                  color: 'var(--t-text)',
                }}
                className="theme-font-display w-full px-4 py-3.5 text-center text-3xl font-black uppercase tracking-[0.4em] focus:outline-none"
              />
            </div>

            {error && (
              <div
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-accent-bg)',
                  color: 'var(--t-accent-text)',
                  borderRadius: 'var(--t-radius-card)',
                }}
                className="border px-3.5 py-2.5 text-xs font-semibold"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                background: 'var(--t-primary-bg)',
                color: 'var(--t-primary-text)',
                borderColor: 'var(--t-primary-border)',
                borderWidth: 'var(--t-border-width)',
                borderRadius: 'var(--t-radius-card)',
                boxShadow:
                  activeTheme.layoutVariant === 'pop-blocks' ? '6px 6px 0 #000' : undefined,
              }}
              className="theme-font-display flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-black shadow-xl transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              {t(language, 'joinBtn')}
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
