export type Language = 'en' | 'sv' | 'fr' | 'de' | 'es';

export type CategoryId =
  | 'food-drink'
  | 'tv-shows'
  | 'entertainment'
  | 'celebrities'
  | 'sports-leisure'
  | 'everyday-life'
  | 'romance-dating'
  | 'provocative'
  | 'travel'
  | 'office-life'
  | 'custom'
  | 'spicy-sex';

export type LocalizedText = Record<Language, string>;

export interface Card {
  id: string;
  category: CategoryId;
  text: LocalizedText;
}

export interface CategoryDefinition {
  id: CategoryId;
  isPremium: boolean;
  adultOnly?: boolean;
  isCustom?: boolean;
  iconName:
    | 'Utensils'
    | 'Tv'
    | 'Sparkles'
    | 'Star'
    | 'Trophy'
    | 'Coffee'
    | 'Heart'
    | 'Flame'
    | 'Zap'
    | 'Plane'
    | 'Briefcase'
    | 'PenLine';
  accent: string;
  accentSoft: string;
  border: string;
  badgeClass: string;
  gradient: string;
  label: LocalizedText;
  description: LocalizedText;
}

export interface Player {
  id: string;
  name: string;
  avatarColor: string;
  avatarEmoji: string;
  score: number;
  isHost: boolean;
  joinedAt: number;
  isSimulated?: boolean;
}

export type GamePhase =
  | 'lobby'
  | 'protagonist_ranking'
  | 'waiting_for_guesses'
  | 'reveal';

export interface RoundGuess {
  playerId: string;
  ranking: string[]; // ordered array of 5 card IDs: index 0 = #1 First, index 4 = #5 Worst
  submittedAt: number;
}

export interface RoundScoreDetail {
  playerId: string;
  correctPositions: number;
  perfectBonus: number;
  pointsEarned: number;
  matchedIndices: number[]; // indices 0..4 that matched protagonist ranking
  isRanker?: boolean;
  twoParticipantRule?: boolean;
}

export interface GameRound {
  roundNumber: number;
  protagonistId: string;
  participantCountAtStart?: number;
  cardIds: string[]; // current 5 active card IDs
  usedCardIdsInRound: string[]; // prevents re-drawing swapped cards in same round
  swapsRemaining: number; // max 2 swaps per round
  cardsConfirmed?: boolean; // true once protagonist confirms the 5 cards & starts ranking
  protagonistRanking: string[] | null; // locked ranking of 5 card IDs
  guesses: Record<string, RoundGuess>; // keyed by playerId
  revealedSlots: number[]; // indices 0..4 flipped face-up during reveal
  scoresAwarded: boolean;
  scoreDetails: Record<string, RoundScoreDetail>;
}

export interface GameRoom {
  code: string; // 4-digit room code e.g. "4821"
  createdAt: number;
  updatedAt: number;
  hostId: string;
  themeId?: string;
  selectedCategories: CategoryId[];
  partyMode?: boolean;
  unlockedByHost: CategoryId[]; // Host's unlocked premium packs shared with whole room
  players: Player[];
  protagonistOrder: string[]; // player IDs in rotation order
  currentProtagonistIndex: number;
  phase: GamePhase;
  round: GameRound | null;
  usedCardIds: string[]; // tracks used cards across rounds in this room
}

export interface LocalPreferences {
  language: Language;
  unlockedCategories: CategoryId[];
  lastPlayerName: string;
}

export interface DeckImportPayload {
  cards: Card[];
}

export const SUPPORTED_LANGUAGES: Language[] = ['en', 'sv', 'fr', 'de', 'es'];

export const MAX_SWAPS_PER_ROUND = 2;
export const CARDS_PER_ROUND = 5;
export const PERFECT_MATCH_BONUS = 3;
export const POINTS_PER_MATCH = 1;
