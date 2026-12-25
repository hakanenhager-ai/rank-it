import { CategoryId, LocalizedText } from './game';

export type ThemeVisibility = 'public' | 'hidden';

export type RankingLayoutVariant =
  | 'midnight'
  | 'physical-cards'
  | 'modern-clean'
  | 'seventies'
  | 'arcade'
  | 'pop-blocks'
  | 'departure-board'
  | 'bauhaus'
  | 'mixtape'
  | 'paper-reams';

export interface ThemeTokens {
  bg: string;
  bgGradient: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  borderWidth: string;
  radius: string;
  radiusCard: string;
  shadow: string;
  primaryBg: string;
  primaryText: string;
  primaryBorder: string;
  accentBg: string;
  accentText: string;
  focusRing: string;
  fontDisplay: string;
  fontBody: string;
  /** 5 rank colors from #1 to #5 */
  rankColors: [string, string, string, string, string];
  rankTextColors: [string, string, string, string, string];
  /** Optional override so monochrome/green themes don't leak pink/orange category colors */
  monochromeCategoryTint?: boolean;
}

export interface ThemeDefinition {
  id: string;
  visibility: ThemeVisibility;
  name: LocalizedText;
  subtitle?: LocalizedText;
  layoutVariant: RankingLayoutVariant;
  uppercaseTitle?: boolean;
  googleFontsUrl?: string;
  brandLogoUrl?: string;
  brandLogoAlt?: string;
  /** Optional category defaults applied when host activates this theme */
  defaultDisabledCategories?: CategoryId[];
  defaultEnabledCategories?: CategoryId[];
  tokens: ThemeTokens;
  previewSwatches: [string, string, string];
}
