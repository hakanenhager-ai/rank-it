import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  FREE_CATEGORY_IDS,
  isAdultCategory,
} from '@/data/categories';
import { DEFAULT_CARDS, drawCards, FREE_CARDS_PER_CATEGORY, getPlayableCards } from '@/lib/deck';
import { createRoom, startNewRound, swapCardInRound } from '@/lib/gameEngine';
import { migrateCategoryList, migratePreferences, migrateRoom } from '@/lib/migration';
import { GameRoom, SUPPORTED_LANGUAGES } from '@/types/game';

describe('Part A: Content, Categories & 18+ Lock', () => {
  it('has 11 built-in categories with 100 cards each (1,100 unique IDs) in all 5 languages', () => {
    const builtInCategories = CATEGORIES.filter((c) => !c.isCustom);
    expect(builtInCategories).toHaveLength(11);

    for (const cat of CATEGORIES) {
      for (const lang of SUPPORTED_LANGUAGES) {
        expect(cat.label[lang]?.trim().length).toBeGreaterThan(0);
        expect(cat.description[lang]?.trim().length).toBeGreaterThan(0);
      }
    }

    expect(DEFAULT_CARDS).toHaveLength(1100);
    const ids = new Set(DEFAULT_CARDS.map((c) => c.id));
    expect(ids.size).toBe(1100);

    for (const cat of builtInCategories) {
      const catCards = DEFAULT_CARDS.filter((c) => c.category === cat.id);
      expect(catCards).toHaveLength(100);
      for (const card of catCards) {
        for (const lang of SUPPORTED_LANGUAGES) {
          expect(card.text[lang]?.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('places Custom Expressions directly before Spicy & Sex (18+), and Spicy & Sex last', () => {
    const last = CATEGORIES[CATEGORIES.length - 1];
    const secondLast = CATEGORIES[CATEGORIES.length - 2];

    expect(last.id).toBe('spicy-sex');
    expect(last.adultOnly).toBe(true);
    expect(secondLast.id).toBe('custom');
  });

  it('All Free selects categories 1-10 including Travel and Office Life, never 18+', () => {
    expect(FREE_CATEGORY_IDS).toHaveLength(10);
    expect(FREE_CATEGORY_IDS).toContain('travel');
    expect(FREE_CATEGORY_IDS).toContain('office-life');
    expect(FREE_CATEGORY_IDS).not.toContain('spicy-sex');
    expect(FREE_CATEGORY_IDS).not.toContain('custom');
  });

  it('refuses to deal 18+ cards across 200 hands when spicy-sex is not unlocked', () => {
    for (let i = 0; i < 200; i++) {
      const hand = drawCards(
        DEFAULT_CARDS,
        [...FREE_CATEGORY_IDS, 'spicy-sex'],
        5,
        [],
        [] // not unlocked!
      );
      expect(hand).toHaveLength(5);
      for (const card of hand) {
        expect(isAdultCategory(card.category)).toBe(false);
      }
    }
  });

  it('refuses to swap into 18+ cards when spicy-sex is not unlocked in room', () => {
    const { room } = createRoom({
      hostName: 'Host',
      selectedCategories: ['food-drink', 'spicy-sex'],
      unlockedByHost: [],
      existingCodes: [],
    });
    expect(room.selectedCategories).not.toContain('spicy-sex');

    const started = startNewRound(room, DEFAULT_CARDS);
    const swapped = swapCardInRound(started, DEFAULT_CARDS, 0, 'spicy-sex');
    // Must not swap into an 18+ card
    for (const cid of swapped.round!.cardIds) {
      const card = DEFAULT_CARDS.find((c) => c.id === cid)!;
      expect(isAdultCategory(card.category)).toBe(false);
    }
  });

  it('treats ambiguous numeric legacy ID 9 as locked and migrates legacy keys safely', () => {
    const migratedOld9 = migrateCategoryList([1, 9, '9']);
    expect(migratedOld9).toEqual(['food-drink']);
    expect(migratedOld9).not.toContain('travel');
    expect(migratedOld9).not.toContain('spicy-sex');

    const migratedPrefs = migratePreferences({
      language: 'sv',
      unlockedCategories: ['9' as unknown as never],
      lastPlayerName: 'Alex',
    });
    expect(migratedPrefs.unlockedCategories).toEqual([]);

    const legacyRoom: GameRoom = {
      code: '1234',
      createdAt: 1,
      updatedAt: 1,
      hostId: 'p1',
      selectedCategories: ['food' as never, '9' as never, 'spicy' as never],
      unlockedByHost: ['9' as never],
      players: [],
      protagonistOrder: [],
      currentProtagonistIndex: 0,
      phase: 'lobby',
      round: null,
      usedCardIds: [],
    };
    const migrated = migrateRoom(legacyRoom);
    expect(migrated.unlockedByHost).toEqual([]);
    expect(migrated.selectedCategories).toEqual(['food-drink']);
  });

  it('limits free players to 15 cards per standard category (85 locked) and unlocks all 100 for Premium', () => {
    const freePool = getPlayableCards(DEFAULT_CARDS, []);
    const foodFree = freePool.filter((c) => c.category === 'food-drink');
    expect(foodFree).toHaveLength(FREE_CARDS_PER_CATEGORY);
    expect(freePool.some((c) => c.category === 'spicy-sex')).toBe(false);

    const premiumPool = getPlayableCards(DEFAULT_CARDS, ['spicy-sex', 'custom']);
    const foodPremium = premiumPool.filter((c) => c.category === 'food-drink');
    expect(foodPremium).toHaveLength(100);
    expect(premiumPool.filter((c) => c.category === 'spicy-sex')).toHaveLength(100);
  });
});
