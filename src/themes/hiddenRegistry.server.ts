import { ThemeDefinition } from '@/types/theme';

/**
 * Server-only registry for hidden themes.
 * NEVER import this file from any 'use client' component so hidden theme IDs,
 * names, styles, and branding never appear in the public client JS bundle.
 */
export const HIDDEN_THEMES: Record<string, ThemeDefinition> = {
  cellmark: {
    id: 'cellmark',
    visibility: 'hidden',
    name: {
      en: 'CellMark edition',
      sv: 'CellMark edition',
      es: 'CellMark edition',
      fr: 'CellMark edition',
      de: 'CellMark edition',
    },
    subtitle: {
      en: 'CellMark edition',
      sv: 'CellMark edition',
      es: 'CellMark edition',
      fr: 'CellMark edition',
      de: 'CellMark edition',
    },
    layoutVariant: 'paper-reams',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700&family=PT+Serif:wght@400;700&display=swap',
    brandLogoUrl: '/api/themes/asset?id=cellmark',
    brandLogoAlt: 'CellMark',
    defaultDisabledCategories: ['spicy-sex', 'provocative', 'romance-dating'],
    defaultEnabledCategories: ['office-life'],
    previewSwatches: ['#00421b', '#7dbb7d', '#edf5ed'],
    tokens: {
      bg: '#EDF5ED',
      bgGradient: 'none',
      surface: '#FFFFFF',
      surfaceElevated: '#F4FAF4',
      surfaceMuted: '#D3E8D3',
      text: '#00421B',
      textMuted: '#344932',
      border: '#A9D3A9',
      borderWidth: '1px',
      radius: '4px',
      radiusCard: '3px',
      shadow: '0 5px 12px rgba(0, 66, 27, 0.12)',
      primaryBg: '#247A24',
      primaryText: '#FFFFFF',
      primaryBorder: '#00421B',
      accentBg: '#D3E8D3',
      accentText: '#00421B',
      focusRing: '#2D8E2D',
      fontDisplay: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
      fontBody: '"PT Serif", Georgia, serif',
      rankColors: ['#00421B', '#496933', '#7DBB7D', '#A9D3A9', '#D3E8D3'],
      rankTextColors: ['#FFFFFF', '#FFFFFF', '#00421B', '#00421B', '#00421B'],
      monochromeCategoryTint: true,
    },
  },
};

export function getHiddenThemeById(id: string): ThemeDefinition | undefined {
  return HIDDEN_THEMES[id];
}
