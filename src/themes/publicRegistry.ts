import { ThemeDefinition } from '@/types/theme';

export const DEFAULT_THEME_ID = 'midnight';

export const PUBLIC_THEMES: ThemeDefinition[] = [
  {
    id: 'midnight',
    visibility: 'public',
    name: {
      en: 'Midnight',
      sv: 'Midnight',
      es: 'Midnight',
      fr: 'Midnight',
      de: 'Midnight',
    },
    layoutVariant: 'midnight',
    previewSwatches: ['#07080f', '#ff5c7c', '#8b5cf6'],
    tokens: {
      bg: '#07080f',
      bgGradient:
        'radial-gradient(ellipse 65% 45% at 15% -5%, rgba(139, 92, 246, 0.28), transparent 60%), radial-gradient(ellipse 55% 40% at 88% 8%, rgba(255, 92, 124, 0.22), transparent 60%), radial-gradient(ellipse 50% 45% at 50% 105%, rgba(45, 212, 191, 0.14), transparent 60%)',
      surface: 'rgba(17, 20, 38, 0.82)',
      surfaceElevated: '#191d33',
      surfaceMuted: 'rgba(255, 255, 255, 0.06)',
      text: '#f4f6fb',
      textMuted: 'rgba(244, 246, 251, 0.65)',
      border: 'rgba(255, 255, 255, 0.12)',
      borderWidth: '1px',
      radius: '1.25rem',
      radiusCard: '1rem',
      shadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
      primaryBg: 'linear-gradient(90deg, #ec4899, #f43f5e, #fbbf24)',
      primaryText: '#ffffff',
      primaryBorder: 'transparent',
      accentBg: 'rgba(139, 92, 246, 0.2)',
      accentText: '#ddd6fe',
      focusRing: 'rgba(139, 92, 246, 0.45)',
      fontDisplay: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontBody: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      rankColors: ['#10b981', '#14b8a6', '#e2e8f0', '#fb923c', '#f43f5e'],
      rankTextColors: ['#ffffff', '#0f172a', '#1e293b', '#0f172a', '#ffffff'],
    },
  },
  {
    id: 'pop-blocks',
    visibility: 'public',
    name: {
      en: 'Pop blocks',
      sv: 'Pop blocks',
      es: 'Pop blocks',
      fr: 'Pop blocks',
      de: 'Pop blocks',
    },
    layoutVariant: 'pop-blocks',
    uppercaseTitle: true,
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;900&display=swap',
    previewSwatches: ['#ff7ac3', '#ffd91f', '#53c8ff'],
    tokens: {
      bg: '#ffffff',
      bgGradient: 'none',
      surface: '#ffffff',
      surfaceElevated: '#f5f5f5',
      surfaceMuted: '#efefef',
      text: '#000000',
      textMuted: '#262626',
      border: '#000000',
      borderWidth: '3px',
      radius: '0px',
      radiusCard: '0px',
      shadow: '6px 6px 0 #000000',
      primaryBg: '#000000',
      primaryText: '#ffffff',
      primaryBorder: '#000000',
      accentBg: '#ffd91f',
      accentText: '#000000',
      focusRing: '#000000',
      fontDisplay: '"Archivo", ui-sans-serif, system-ui, sans-serif',
      fontBody: '"Archivo", ui-sans-serif, system-ui, sans-serif',
      rankColors: ['#ff7ac3', '#ffd91f', '#53c8ff', '#7be36b', '#e4e4e4'],
      rankTextColors: ['#000000', '#000000', '#000000', '#000000', '#000000'],
    },
  },
];

export function getPublicThemeById(id: string): ThemeDefinition | undefined {
  return PUBLIC_THEMES.find((t) => t.id === id);
}

export function getDefaultTheme(): ThemeDefinition {
  return PUBLIC_THEMES[0];
}
