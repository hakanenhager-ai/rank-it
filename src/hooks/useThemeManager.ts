'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  applyThemeTokensToDom,
  clearSavedThemeTokens,
  getSavedFollowHost,
  getSavedThemeId,
  getSavedThemeTokens,
  saveFollowHost,
  saveThemeId,
  saveThemeTokens,
} from '@/lib/themeStorage';
import {
  DEFAULT_THEME_ID,
  getDefaultTheme,
  getPublicThemeById,
  PUBLIC_THEMES,
} from '@/themes/publicRegistry';
import { ThemeDefinition } from '@/types/theme';

export interface ThemeManagerState {
  activeTheme: ThemeDefinition;
  deviceThemeId: string;
  followHost: boolean;
  availableThemes: ThemeDefinition[];
  hasUnlockedHiddenThemes: boolean;
  selectDeviceTheme: (themeId: string) => void;
  setFollowHost: (follow: boolean) => void;
  unlockThemeWithCode: (
    code: string
  ) => Promise<{ ok: true; theme: ThemeDefinition } | { ok: false; error: string }>;
  removeUnlockedThemes: () => void;
}

export function useThemeManager(
  roomCode: string | null,
  roomThemeId: string | undefined,
  isHost: boolean
): ThemeManagerState {
  const [deviceThemeId, setDeviceThemeId] = useState<string>(DEFAULT_THEME_ID);
  const [followHost, setFollowHostState] = useState<boolean>(true);
  const [unlockedHiddenThemes, setUnlockedHiddenThemes] = useState<ThemeDefinition[]>([]);
  const [roomHiddenTheme, setRoomHiddenTheme] = useState<ThemeDefinition | null>(null);
  const [previewRoomThemeId, setPreviewRoomThemeId] = useState<string | null>(null);

  // Hydrate saved theme preference & verify any saved signed tokens on the server
  useEffect(() => {
    setDeviceThemeId(getSavedThemeId());
    setFollowHostState(getSavedFollowHost());

    const tokens = getSavedThemeTokens();
    if (tokens.length === 0) return;

    let cancelled = false;
    const verifyAll = async () => {
      const validThemes: ThemeDefinition[] = [];
      const validTokens: string[] = [];

      for (const token of tokens) {
        try {
          const res = await fetch('/api/themes/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
          });
          if (res.ok) {
            const data = (await res.json()) as { ok: boolean; theme?: ThemeDefinition };
            if (data.ok && data.theme) {
              validThemes.push(data.theme);
              validTokens.push(token);
            }
          }
        } catch {
          // ignore network error
        }
      }

      if (!cancelled) {
        setUnlockedHiddenThemes(validThemes);
        saveThemeTokens(validTokens);
      }
    };

    verifyAll();
    return () => {
      cancelled = true;
    };
  }, []);

  // If joined (or previewing via QR) a room, resolve its theme from server (public themeId or hidden theme)
  useEffect(() => {
    if (!roomCode) {
      setRoomHiddenTheme(null);
      setPreviewRoomThemeId(null);
      return;
    }
    if (roomThemeId && getPublicThemeById(roomThemeId)) {
      setRoomHiddenTheme(null);
      setPreviewRoomThemeId(roomThemeId);
      return;
    }
    if (roomThemeId && unlockedHiddenThemes.some((t) => t.id === roomThemeId)) {
      setRoomHiddenTheme(null);
      setPreviewRoomThemeId(roomThemeId);
      return;
    }

    let cancelled = false;
    fetch(`/api/themes/room-theme?code=${encodeURIComponent(roomCode)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; themeId?: string; theme?: ThemeDefinition } | null) => {
        if (cancelled || !data?.ok) return;
        if (data.theme) {
          setRoomHiddenTheme(data.theme);
          setPreviewRoomThemeId(data.theme.id);
        } else if (data.themeId) {
          setRoomHiddenTheme(null);
          setPreviewRoomThemeId(data.themeId);
        }
      })
      .catch(() => {
        // ignore
      });

    return () => {
      cancelled = true;
    };
  }, [roomCode, roomThemeId, unlockedHiddenThemes]);

  const availableThemes = useMemo(() => {
    return [...PUBLIC_THEMES, ...unlockedHiddenThemes];
  }, [unlockedHiddenThemes]);

  const findTheme = useCallback(
    (id: string | undefined): ThemeDefinition | undefined => {
      if (!id) return undefined;
      return (
        getPublicThemeById(id) ??
        unlockedHiddenThemes.find((t) => t.id === id) ??
        (roomHiddenTheme?.id === id ? roomHiddenTheme : undefined)
      );
    },
    [unlockedHiddenThemes, roomHiddenTheme]
  );

  const activeTheme = useMemo(() => {
    const effectiveRoomThemeId = roomThemeId ?? previewRoomThemeId ?? undefined;
    if (roomCode && !isHost && followHost && effectiveRoomThemeId) {
      return findTheme(effectiveRoomThemeId) ?? getDefaultTheme();
    }
    if (roomCode && isHost && effectiveRoomThemeId) {
      return findTheme(effectiveRoomThemeId) ?? findTheme(deviceThemeId) ?? getDefaultTheme();
    }
    return findTheme(deviceThemeId) ?? getDefaultTheme();
  }, [roomCode, isHost, followHost, roomThemeId, previewRoomThemeId, deviceThemeId, findTheme]);

  // Apply CSS variables & load Google Font only when needed
  useEffect(() => {
    applyThemeTokensToDom(activeTheme.id, activeTheme.tokens);

    if (activeTheme.googleFontsUrl && typeof document !== 'undefined') {
      const linkId = `theme-font-${activeTheme.id}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = activeTheme.googleFontsUrl;
        document.head.appendChild(link);
      }
    }
  }, [activeTheme]);

  const selectDeviceTheme = useCallback((themeId: string) => {
    setDeviceThemeId(themeId);
    saveThemeId(themeId);
  }, []);

  const setFollowHost = useCallback((follow: boolean) => {
    setFollowHostState(follow);
    saveFollowHost(follow);
  }, []);

  const unlockThemeWithCode = useCallback(async (code: string) => {
    try {
      const res = await fetch('/api/themes/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        theme?: ThemeDefinition;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token || !data.theme) {
        return { ok: false as const, error: data.error || 'invalid_code' };
      }

      const nextToken = data.token;
      const unlocked = data.theme;

      setUnlockedHiddenThemes((prev) => {
        const filtered = prev.filter((t) => t.id !== unlocked.id);
        return [...filtered, unlocked];
      });

      const existingTokens = getSavedThemeTokens();
      saveThemeTokens(Array.from(new Set([...existingTokens, nextToken])));
      setDeviceThemeId(unlocked.id);
      saveThemeId(unlocked.id);

      return { ok: true as const, theme: unlocked };
    } catch {
      return { ok: false as const, error: 'network_error' };
    }
  }, []);

  const removeUnlockedThemes = useCallback(() => {
    clearSavedThemeTokens();
    setUnlockedHiddenThemes([]);
    if (!getPublicThemeById(deviceThemeId)) {
      setDeviceThemeId(DEFAULT_THEME_ID);
      saveThemeId(DEFAULT_THEME_ID);
    }
  }, [deviceThemeId]);

  return {
    activeTheme,
    deviceThemeId,
    followHost,
    availableThemes,
    hasUnlockedHiddenThemes: unlockedHiddenThemes.length > 0,
    selectDeviceTheme,
    setFollowHost,
    unlockThemeWithCode,
    removeUnlockedThemes,
  };
}
