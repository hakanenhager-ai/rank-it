import { Language, LocalizedText } from '@/types/game';
import { translations, TranslationKey } from './translations';

export interface LanguageOption {
  code: Language;
  shortLabel: string;
  nativeName: string;
  flag: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'sv', shortLabel: 'SV', nativeName: 'Svenska', flag: '🇸🇪' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', flag: '🇬🇧' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', flag: '🇪🇸' },
];

export function t(
  lang: Language,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const dict = translations[lang] ?? translations.en;
  let template = dict[key] ?? translations.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      template = template.replaceAll(`{${k}}`, String(v));
    }
  }
  return template;
}

export function getLocalizedText(text: LocalizedText, lang: Language): string {
  return text[lang] || text.en || Object.values(text)[0] || '';
}

export type { TranslationKey };
