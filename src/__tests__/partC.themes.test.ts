import { describe, expect, it } from 'vitest';
import {
  checkRateLimit,
  matchThemeCode,
  parseThemeCodes,
  resetRateLimitsForTest,
  signThemeToken,
  verifyThemeToken,
} from '@/lib/themeSecurity.server';
import { formatSplitFlapRows } from '@/lib/splitFlap';
import { getHiddenThemeById } from '@/themes/hiddenRegistry.server';
import {
  getDefaultTheme,
  getPublicThemeById,
  PUBLIC_THEMES,
} from '@/themes/publicRegistry';

describe('Part C: Theme Registry, Server Code Verification & Rate Limit', () => {
  it('excludes hidden themes from public registry, includes all 9 public themes, and falls back to midnight', () => {
    expect(PUBLIC_THEMES.every((t) => t.visibility === 'public')).toBe(true);
    const expectedIds = [
      'physical-cards',
      'modern-clean',
      'seventies',
      'arcade',
      'pop-blocks',
      'departure-board',
      'bauhaus',
      'mixtape',
      'midnight',
    ];
    for (const id of expectedIds) {
      expect(getPublicThemeById(id)).toBeDefined();
    }
    expect(PUBLIC_THEMES).toHaveLength(9);
    expect(getPublicThemeById('cellmark')).toBeUndefined();
    expect(getPublicThemeById('unknown-theme')).toBeUndefined();
    expect(getDefaultTheme().id).toBe('midnight');
  });

  it('formats long and accented words cleanly for Departure Board without truncation', () => {
    const de = formatSplitFlapRows('Verschwörungstheorien');
    expect(de.cols).toBeGreaterThanOrEqual(20);
    expect(de.rows.flat().join('').replace(/\s+/g, '')).toBe('VERSCHWÖRUNGSTHEORIEN');

    const fr = formatSplitFlapRows("Portables interdits à l'école");
    const frJoined = fr.rows.map((r) => r.join('').trim()).filter(Boolean).join(' ');
    expect(frJoined).toBe("PORTABLES INTERDITS À L'ÉCOLE");
  });

  it('keeps hidden themes in server-only registry with monochrome green tokens', () => {
    const cm = getHiddenThemeById('cellmark');
    expect(cm).toBeDefined();
    expect(cm!.visibility).toBe('hidden');
    expect(cm!.tokens.monochromeCategoryTint).toBe(true);
    expect(cm!.defaultDisabledCategories).toEqual([
      'spicy-sex',
      'provocative',
      'romance-dating',
    ]);
    expect(cm!.defaultEnabledCategories).toEqual(['office-life']);
  });

  it('verifies theme codes case-insensitively with trimming, and rejects wrong codes', () => {
    const map = parseThemeCodes('{"cellmark":"GreenPaper2026"}');
    expect(matchThemeCode('  greenpaper2026  ', map)).toBe('cellmark');
    expect(matchThemeCode('GREENPAPER2026', map)).toBe('cellmark');
    expect(matchThemeCode('wrong-code', map)).toBeNull();
    expect(matchThemeCode('', map)).toBeNull();
  });

  it('signs and verifies HMAC tokens and rejects tampered tokens', () => {
    const token = signThemeToken('cellmark');
    expect(verifyThemeToken(token)).toEqual({ themeId: 'cellmark' });
    expect(verifyThemeToken(`${token}tamper`)).toBeNull();
    expect(verifyThemeToken('invalid.token')).toBeNull();
  });

  it('rate limits theme unlock attempts to 5 per minute per client', () => {
    resetRateLimitsForTest();
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit('1.2.3.4', 5, 60_000, now + i * 100).allowed).toBe(true);
    }
    const blocked = checkRateLimit('1.2.3.4', 5, 60_000, now + 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Different IP is still allowed
    expect(checkRateLimit('5.6.7.8', 5, 60_000, now + 1000).allowed).toBe(true);
  });
});
