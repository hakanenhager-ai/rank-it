import { ThemeTokens } from '@/types/theme';

const THEME_ID_KEY = 'fow_v1_theme_id';
const FOLLOW_HOST_KEY = 'fow_v1_follow_host';
const THEME_TOKENS_KEY = 'fow_v1_theme_tokens';
const THEME_VARS_CACHE_KEY = 'fow_v1_theme_vars';
const THEME_ONBOARDED_KEY = 'fow_v1_theme_onboarded';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getSavedThemeId(): string {
  if (!isBrowser()) return 'midnight';
  try {
    return window.localStorage.getItem(THEME_ID_KEY) || 'midnight';
  } catch {
    return 'midnight';
  }
}

export function saveThemeId(themeId: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(THEME_ID_KEY, themeId);
    window.localStorage.setItem(THEME_ONBOARDED_KEY, 'true');
  } catch {
    // ignore storage errors
  }
}

export function hasCompletedThemeOnboarding(): boolean {
  if (!isBrowser()) return true;
  try {
    return (
      window.localStorage.getItem(THEME_ONBOARDED_KEY) === 'true' ||
      Boolean(window.localStorage.getItem(THEME_ID_KEY))
    );
  } catch {
    return false;
  }
}

export function markThemeOnboardingDone(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(THEME_ONBOARDED_KEY, 'true');
  } catch {
    // ignore
  }
}

export function getSavedFollowHost(): boolean {
  if (!isBrowser()) return true;
  try {
    const raw = window.localStorage.getItem(FOLLOW_HOST_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveFollowHost(follow: boolean): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(FOLLOW_HOST_KEY, String(follow));
  } catch {
    // ignore
  }
}

export function getSavedThemeTokens(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(THEME_TOKENS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveThemeTokens(tokens: string[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(THEME_TOKENS_KEY, JSON.stringify(tokens));
  } catch {
    // ignore
  }
}

export function clearSavedThemeTokens(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(THEME_TOKENS_KEY);
  } catch {
    // ignore
  }
}

export function tokensToCssVarMap(tokens: ThemeTokens): Record<string, string> {
  return {
    '--t-bg': tokens.bg,
    '--t-bg-gradient': tokens.bgGradient,
    '--t-surface': tokens.surface,
    '--t-surface-elevated': tokens.surfaceElevated,
    '--t-surface-muted': tokens.surfaceMuted,
    '--t-text': tokens.text,
    '--t-text-muted': tokens.textMuted,
    '--t-border': tokens.border,
    '--t-border-width': tokens.borderWidth,
    '--t-radius': tokens.radius,
    '--t-radius-card': tokens.radiusCard,
    '--t-shadow': tokens.shadow,
    '--t-primary-bg': tokens.primaryBg,
    '--t-primary-text': tokens.primaryText,
    '--t-primary-border': tokens.primaryBorder,
    '--t-accent-bg': tokens.accentBg,
    '--t-accent-text': tokens.accentText,
    '--t-focus-ring': tokens.focusRing,
    '--t-font-display': tokens.fontDisplay,
    '--t-font-body': tokens.fontBody,
  };
}

export function applyThemeTokensToDom(themeId: string, tokens: ThemeTokens): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', themeId);
  const vars = tokensToCssVarMap(tokens);
  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
  try {
    window.localStorage.setItem(THEME_VARS_CACHE_KEY, JSON.stringify(vars));
  } catch {
    // ignore
  }
}
