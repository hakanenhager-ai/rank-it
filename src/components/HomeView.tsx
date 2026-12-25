'use client';

import { useState, useMemo, useEffect } from 'react';
import { ArrowRight, Crown, Play, Users } from 'lucide-react';
import { FREE_CATEGORY_IDS } from '@/data/categories';
import { t } from '@/i18n';
import { cn } from '@/lib/cn';
import { getDeckBreakdown } from '@/lib/deck';
import { Card, CategoryId, Language } from '@/types/game';
import { ThemeDefinition } from '@/types/theme';
import { CategoryPicker } from './CategoryPicker';
import { ThemeSelector } from './ThemeSelector';

interface HomeViewProps {
  language: Language;
  defaultName: string;
  initialJoinCode?: string;
  unlockedCategories: CategoryId[];
  deck: Card[];
  activeTheme: ThemeDefinition;
  availableThemes: ThemeDefinition[];
  hasUnlockedHiddenThemes: boolean;
  onSelectTheme: (themeId: string) => void;
  onUnlockThemeCode: (
    code: string
  ) => Promise<{ ok: true; theme: ThemeDefinition } | { ok: false; error: string }>;
  onRemoveUnlockedThemes: () => void;
  onHostRoom: (name: string, categories: CategoryId[], themeId?: string) => Promise<unknown>;
  onJoinRoom: (code: string, name: string) => Promise<boolean>;
  onRequestUnlock: (catId: CategoryId) => void;
  onOpenCustomManager: () => void;
}

export function HomeView({
  language,
  defaultName,
  initialJoinCode = '',
  unlockedCategories,
  deck,
  activeTheme,
  availableThemes,
  hasUnlockedHiddenThemes,
  onSelectTheme,
  onUnlockThemeCode,
  onRemoveUnlockedThemes,
  onHostRoom,
  onJoinRoom,
  onRequestUnlock,
  onOpenCustomManager,
}: HomeViewProps) {
  const [mode, setMode] = useState<'host' | 'join'>(initialJoinCode ? 'join' : 'host');
  const [name, setName] = useState(defaultName);
  const [roomCode, setRoomCode] = useState(initialJoinCode);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(FREE_CATEGORY_IDS);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleHostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (!name.trim()) {
      setError(t(language, 'enterNameError'));
      return;
    }
    const validSelected = selectedCategories.filter(
      (id) => FREE_CATEGORY_IDS.includes(id) || unlockedCategories.includes(id)
    );
    if (validSelected.length === 0) {
      setError(t(language, 'needCategoryError'));
      return;
    }
    const totalAvailableCards = validSelected.reduce(
      (sum, catId) => sum + (deckCounts[catId] ?? 0),
      0
    );
    if (totalAvailableCards < 5) {
      setError(t(language, 'needMoreCardsError', { count: totalAvailableCards }));
      return;
    }
    setIsSubmitting(true);
    try {
      await onHostRoom(name.trim(), validSelected, activeTheme.id);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    if (!name.trim()) {
      setError(t(language, 'enterNameError'));
      return;
    }
    const cleanCode = roomCode.replace(/\D/g, '').slice(0, 4);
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
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(language, 'yourNamePlaceholder')}
                style={{
                  borderColor: 'var(--t-border)',
                  borderWidth: 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                  color: 'var(--t-text)',
                }}
                className="w-full px-4 py-3 text-base font-semibold focus:outline-none"
              />
            </div>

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

            <ThemeSelector
              language={language}
              availableThemes={availableThemes}
              activeThemeId={activeTheme.id}
              followHost={true}
              isGuestInRoom={false}
              hasUnlockedHiddenThemes={hasUnlockedHiddenThemes}
              onSelectTheme={onSelectTheme}
              onToggleFollowHost={() => {}}
              onUnlockCode={onUnlockThemeCode}
              onRemoveUnlocked={onRemoveUnlockedThemes}
            />

            <p className="text-center text-xs opacity-60">
              {t(language, 'hostSharesPremium')}
            </p>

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
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(language, 'yourNamePlaceholder')}
                style={{
                  borderColor: 'var(--t-border)',
                  borderWidth: 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                  color: 'var(--t-text)',
                }}
                className="w-full px-4 py-3 text-base font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider opacity-75">
                {t(language, 'roomCodeLabel')}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t(language, 'roomCodePlaceholder')}
                style={{
                  borderColor: 'var(--t-border)',
                  borderWidth: 'var(--t-border-width)',
                  borderRadius: 'var(--t-radius-card)',
                  backgroundColor: 'var(--t-surface-elevated)',
                  color: 'var(--t-text)',
                }}
                className="theme-font-display w-full px-4 py-3.5 text-center text-3xl font-black tracking-[0.4em] focus:outline-none"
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
