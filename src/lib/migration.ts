import { CATEGORIES, isAdultCategory } from '@/data/categories';
import { CategoryId, GameRoom, LocalPreferences } from '@/types/game';

const VALID_CATEGORY_SET = new Set<CategoryId>(CATEGORIES.map((c) => c.id));

const LEGACY_KEY_MAP: Record<string, CategoryId> = {
  food: 'food-drink',
  'food-drink': 'food-drink',
  tv: 'tv-shows',
  'tv-shows': 'tv-shows',
  entertainment: 'entertainment',
  celebrities: 'celebrities',
  sports: 'sports-leisure',
  'sports-leisure': 'sports-leisure',
  everyday: 'everyday-life',
  'everyday-life': 'everyday-life',
  romance: 'romance-dating',
  'romance-dating': 'romance-dating',
  provocative: 'provocative',
  travel: 'travel',
  'office-life': 'office-life',
  custom: 'custom',
  spicy: 'spicy-sex',
  'spicy-sex': 'spicy-sex',
};

// Numeric IDs 1-8 had identical meanings across versions;
// 9, 10, 11 changed meaning (old 9 was Spicy, new 9 is Travel, new 11 is Spicy) so they are ambiguous and treated as locked/dropped.
const UNAMBIGUOUS_NUMERIC_MAP: Record<string, CategoryId> = {
  '1': 'food-drink',
  '2': 'tv-shows',
  '3': 'entertainment',
  '4': 'celebrities',
  '5': 'sports-leisure',
  '6': 'everyday-life',
  '7': 'romance-dating',
  '8': 'provocative',
};

export function migrateCategoryId(raw: unknown): CategoryId | null {
  if (typeof raw === 'number') {
    return UNAMBIGUOUS_NUMERIC_MAP[String(raw)] ?? null;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (UNAMBIGUOUS_NUMERIC_MAP[trimmed]) {
    return UNAMBIGUOUS_NUMERIC_MAP[trimmed];
  }
  const mapped = LEGACY_KEY_MAP[trimmed];
  if (mapped && VALID_CATEGORY_SET.has(mapped)) {
    return mapped;
  }
  return null;
}

export function migrateCategoryList(raw: unknown): CategoryId[] {
  if (!Array.isArray(raw)) return [];
  const result: CategoryId[] = [];
  const seen = new Set<CategoryId>();
  for (const item of raw) {
    const migrated = migrateCategoryId(item);
    if (migrated && !seen.has(migrated)) {
      seen.add(migrated);
      result.push(migrated);
    }
  }
  return result;
}

export function migratePreferences(prefs: LocalPreferences): LocalPreferences {
  return {
    ...prefs,
    unlockedCategories: migrateCategoryList(prefs.unlockedCategories),
  };
}

export function migrateRoom(room: GameRoom): GameRoom {
  const unlockedByHost = migrateCategoryList(room.unlockedByHost);
  const rawSelected = migrateCategoryList(room.selectedCategories);

  // Never allow adultOnly categories to stay selected unless unlocked by host
  const selectedCategories = rawSelected.filter(
    (id) => !isAdultCategory(id) || unlockedByHost.includes(id)
  );

  return {
    ...room,
    unlockedByHost,
    selectedCategories:
      selectedCategories.length > 0 ? selectedCategories : ['food-drink'],
  };
}
