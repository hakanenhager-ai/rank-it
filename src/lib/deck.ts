import defaultCardsJson from '@/data/cards.json';
import { CATEGORIES, isAdultCategory } from '@/data/categories';
import { Card, CategoryId, Language, LocalizedText, SUPPORTED_LANGUAGES } from '@/types/game';
import { migrateCategoryId } from './migration';
import { gameStorage } from './storage';

const VALID_CATEGORIES = new Set<CategoryId>(CATEGORIES.map((c) => c.id));

export const DEFAULT_CARDS: Card[] = defaultCardsJson as Card[];

export function getActiveDeck(): {
  cards: Card[];
  customCount: number;
  mode: 'default' | 'merged' | 'replaced';
} {
  const mode = gameStorage.getDeckMode();
  const customDeck = gameStorage.getCustomDeck();

  if (mode === 'replaced' && customDeck && customDeck.length > 0) {
    return {
      cards: customDeck,
      customCount: customDeck.length,
      mode: 'replaced',
    };
  }

  if (mode === 'merged' && customDeck && customDeck.length > 0) {
    const map = new Map<string, Card>();
    for (const card of DEFAULT_CARDS) {
      map.set(card.id, card);
    }
    for (const card of customDeck) {
      map.set(card.id, card);
    }
    return {
      cards: Array.from(map.values()),
      customCount: customDeck.length,
      mode: 'merged',
    };
  }

  return {
    cards: DEFAULT_CARDS,
    customCount: 0,
    mode: 'default',
  };
}

export function getCardById(cards: Card[], id: string): Card | undefined {
  return cards.find((c) => c.id === id);
}

export function getDeckBreakdown(cards: Card[]): Record<CategoryId, number> {
  const counts: Record<CategoryId, number> = {
    'food-drink': 0,
    'tv-shows': 0,
    entertainment: 0,
    celebrities: 0,
    'sports-leisure': 0,
    'everyday-life': 0,
    'romance-dating': 0,
    provocative: 0,
    travel: 0,
    'office-life': 0,
    custom: 0,
    'spicy-sex': 0,
  };
  for (const card of cards) {
    if (counts[card.category] !== undefined) {
      counts[card.category] += 1;
    }
  }
  return counts;
}

export function validateAndParseDeckJson(rawInput: string): {
  cards?: Card[];
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { error: 'JSON input is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    return {
      error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON syntax.',
    };
  }

  const rawArray = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { cards?: unknown[] }).cards)
      ? (parsed as { cards: unknown[] }).cards
      : null;

  if (!rawArray) {
    return {
      error: 'Expected a JSON array of cards [...] or an object { "cards": [...] }.',
    };
  }

  if (rawArray.length === 0) {
    return { error: 'Card array is empty.' };
  }

  const validated: Card[] = [];

  for (let i = 0; i < rawArray.length; i++) {
    const item = rawArray[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') {
      return { error: `Card at index ${i} must be an object.` };
    }

    const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : null;
    if (!id) {
      return { error: `Card at index ${i} is missing a valid string "id".` };
    }

    const category = migrateCategoryId(item.category);
    if (!category || !VALID_CATEGORIES.has(category)) {
      return {
        error: `Card "${id}" has invalid category "${String(item.category)}". Allowed: ${Array.from(VALID_CATEGORIES).join(', ')}.`,
      };
    }

    const rawText = item.text as Record<string, unknown> | undefined;
    if (!rawText || typeof rawText !== 'object') {
      return { error: `Card "${id}" is missing a "text" translations object.` };
    }

    const baseEn =
      typeof rawText.en === 'string' && rawText.en.trim()
        ? rawText.en.trim()
        : typeof rawText.sv === 'string' && rawText.sv.trim()
          ? rawText.sv.trim()
          : Object.values(rawText).find((v): v is string => typeof v === 'string' && v.trim().length > 0);

    if (!baseEn) {
      return { error: `Card "${id}" must contain at least one non-empty translation string.` };
    }

    const text = {} as LocalizedText;
    for (const lang of SUPPORTED_LANGUAGES as Language[]) {
      const val = rawText[lang];
      text[lang] = typeof val === 'string' && val.trim() ? val.trim() : baseEn;
    }

    validated.push({ id, category, text });
  }

  return { cards: validated };
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterAllowedCategories(
  categories: CategoryId[],
  unlockedByHost: CategoryId[] = []
): CategoryId[] {
  const unlocked = new Set(unlockedByHost);
  return categories.filter((catId) => !isAdultCategory(catId) || unlocked.has(catId));
}

export const FREE_CARDS_PER_CATEGORY = 15;

export function hasPremiumUnlocked(unlockedByHost: CategoryId[] = []): boolean {
  return unlockedByHost.includes('spicy-sex') || unlockedByHost.includes('custom');
}

export function getPlayableCards(
  deck: Card[],
  unlockedByHost: CategoryId[] = []
): Card[] {
  const isPremium = hasPremiumUnlocked(unlockedByHost);
  if (isPremium) {
    return deck.filter(
      (c) => !isAdultCategory(c.category) || unlockedByHost.includes(c.category)
    );
  }

  const perCategoryCount = new Map<CategoryId, number>();
  const playable: Card[] = [];
  for (const card of deck) {
    if (isAdultCategory(card.category) || card.category === 'custom') continue;
    const count = perCategoryCount.get(card.category) ?? 0;
    if (count < FREE_CARDS_PER_CATEGORY) {
      playable.push(card);
      perCategoryCount.set(card.category, count + 1);
    }
  }
  return playable;
}

export function drawCards(
  deck: Card[],
  categories: CategoryId[],
  count: number,
  excludeIds: string[] = [],
  unlockedByHost: CategoryId[] = []
): Card[] {
  const safeCategories = filterAllowedCategories(categories, unlockedByHost);
  const allowedCategories = new Set(safeCategories);
  const exclude = new Set(excludeIds);

  const playable = getPlayableCards(deck, unlockedByHost);
  const inCategory = playable.filter((c) => allowedCategories.has(c.category));
  let candidates = inCategory.filter((c) => !exclude.has(c.id));

  // If the pool runs out of unused cards, recycle from the selected categories
  if (candidates.length < count) {
    const remaining = shuffle(inCategory.filter((c) => !candidates.some((x) => x.id === c.id)));
    candidates = [...shuffle(candidates), ...remaining];
  } else {
    candidates = shuffle(candidates);
  }

  return candidates.slice(0, count);
}

export function addCustomExpressionCard(rawText: string): Card | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const text = {} as LocalizedText;
  for (const lang of SUPPORTED_LANGUAGES as Language[]) {
    text[lang] = trimmed;
  }

  const newCard: Card = {
    id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    category: 'custom',
    text,
  };

  const mode = gameStorage.getDeckMode();
  const existing = gameStorage.getCustomDeck() ?? [];
  gameStorage.saveDeck([...existing, newCard], mode === 'replaced' ? 'replaced' : 'merged');
  return newCard;
}

export function removeCustomExpressionCard(cardId: string): void {
  const mode = gameStorage.getDeckMode();
  const existing = gameStorage.getCustomDeck() ?? [];
  const filtered = existing.filter((c) => c.id !== cardId);
  if (filtered.length === 0 && mode === 'merged') {
    gameStorage.resetDeck();
  } else {
    gameStorage.saveDeck(filtered, mode === 'replaced' ? 'replaced' : 'merged');
  }
}
