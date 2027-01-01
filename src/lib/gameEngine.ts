import {
  Card,
  CARDS_PER_ROUND,
  CategoryId,
  GameRoom,
  GameRound,
  MAX_SWAPS_PER_ROUND,
  PERFECT_MATCH_BONUS,
  Player,
  POINTS_PER_MATCH,
  RoundScoreDetail,
} from '@/types/game';
import { drawCards, filterAllowedCategories, shuffle } from './deck';

const AVATAR_COLORS = [
  '#fb7185', // rose
  '#38bdf8', // sky
  '#a78bfa', // violet
  '#34d399', // emerald
  '#fb923c', // orange
  '#facc15', // yellow
  '#2dd4bf', // teal
  '#f472b6', // pink
];

const AVATAR_EMOJIS = ['😎', '🦊', '🔥', '🎉', '🦄', '🐼', '⚡', '🎲', '🌟', '🐙', '🍕', '🎭'];

const SIMULATED_NAMES = [
  'Maja',
  'Leo',
  'Nora',
  'Elias',
  'Freja',
  'Sam',
  'Alma',
  'Lucas',
  'Vera',
  'Hugo',
  'Clara',
  'Theo',
];

export function generateId(prefix = 'p'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}

export const ROOM_CODE_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
}

export function generateRoomCode(existingCodes: string[] = []): string {
  const existing = new Set(existingCodes.map((c) => normalizeRoomCode(c)));
  const randomCode = () => {
    let out = '';
    for (let j = 0; j < 4; j++) {
      out += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
    }
    return out;
  };
  for (let i = 0; i < 200; i++) {
    const code = randomCode();
    if (!existing.has(code)) return code;
  }
  return randomCode();
}

export function createPlayer(
  name: string,
  options: { isHost?: boolean; isSimulated?: boolean; existingCount?: number } = {}
): Player {
  const idx = options.existingCount ?? Math.floor(Math.random() * AVATAR_COLORS.length);
  return {
    id: generateId('pl'),
    name: name.trim(),
    avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
    avatarEmoji: AVATAR_EMOJIS[idx % AVATAR_EMOJIS.length],
    score: 0,
    isHost: Boolean(options.isHost),
    isSimulated: Boolean(options.isSimulated),
    joinedAt: Date.now(),
  };
}

export function pickSimulatedName(existingNames: string[]): string {
  const lower = new Set(existingNames.map((n) => n.toLowerCase()));
  const available = SIMULATED_NAMES.filter((n) => !lower.has(n.toLowerCase()));
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }
  return `Player ${existingNames.length + 1}`;
}

const PARTY_LIGHT_CATEGORIES: CategoryId[] = [
  'food-drink',
  'tv-shows',
  'entertainment',
  'sports-leisure',
  'everyday-life',
  'travel',
  'celebrities',
  'office-life',
];

const PARTY_WARMING_CATEGORIES: CategoryId[] = [
  'everyday-life',
  'celebrities',
  'office-life',
  'romance-dating',
  'provocative',
];

const PARTY_HOT_CATEGORIES: CategoryId[] = [
  'romance-dating',
  'provocative',
];

export function getPartyModeCategories(
  roundNumber: number,
  unlockedByHost: CategoryId[],
  deck?: Card[]
): CategoryId[] {
  let pool: CategoryId[];
  if (roundNumber <= 2) {
    pool = [...PARTY_LIGHT_CATEGORIES];
  } else if (roundNumber <= 4) {
    pool = [...PARTY_WARMING_CATEGORIES];
  } else {
    pool = [...PARTY_HOT_CATEGORIES];
    if (unlockedByHost.includes('spicy-sex')) {
      pool.push('spicy-sex');
    }
    if (
      unlockedByHost.includes('custom') &&
      deck?.some((c) => c.category === 'custom')
    ) {
      pool.push('custom');
    }
  }
  const safe = filterAllowedCategories(pool, unlockedByHost);
  return safe.length > 0 ? safe : ['food-drink'];
}

export function createRoom(params: {
  hostName: string;
  selectedCategories: CategoryId[];
  unlockedByHost: CategoryId[];
  existingCodes: string[];
  themeId?: string;
  partyMode?: boolean;
}): { room: GameRoom; hostPlayer: Player } {
  const code = generateRoomCode(params.existingCodes);
  const hostPlayer = createPlayer(params.hostName, { isHost: true, existingCount: 0 });
  const now = Date.now();

  const allowPartyMode = Boolean(params.partyMode) && params.unlockedByHost.length > 0;
  const safeCategories = allowPartyMode
    ? getPartyModeCategories(1, params.unlockedByHost)
    : filterAllowedCategories(params.selectedCategories, params.unlockedByHost);

  const room: GameRoom = {
    code,
    createdAt: now,
    updatedAt: now,
    hostId: hostPlayer.id,
    themeId: params.themeId || 'midnight',
    selectedCategories: safeCategories.length > 0 ? safeCategories : ['food-drink'],
    partyMode: allowPartyMode,
    unlockedByHost: [...params.unlockedByHost],
    players: [hostPlayer],
    protagonistOrder: [hostPlayer.id],
    currentProtagonistIndex: 0,
    phase: 'lobby',
    round: null,
    usedCardIds: [],
  };

  return { room, hostPlayer };
}

export function addPlayerToRoom(
  room: GameRoom,
  playerName: string,
  options: { isSimulated?: boolean } = {}
): { room: GameRoom; player: Player } {
  const cleanLower = playerName.trim().toLowerCase();
  if (!options.isSimulated && cleanLower) {
    const existingPlayer = room.players.find(
      (p) => p.name.trim().toLowerCase() === cleanLower
    );
    if (existingPlayer) {
      return { room, player: existingPlayer };
    }
  }

  const player = createPlayer(playerName, {
    isHost: false,
    isSimulated: options.isSimulated,
    existingCount: room.players.length,
  });

  const nextRoom: GameRoom = {
    ...room,
    players: [...room.players, player],
    protagonistOrder: [...room.protagonistOrder, player.id],
    updatedAt: Date.now(),
  };

  return { room: nextRoom, player };
}

export function removePlayerFromRoom(
  room: GameRoom,
  targetPlayerId: string
): GameRoom {
  if (targetPlayerId === room.hostId) return room;
  if (!room.players.some((p) => p.id === targetPlayerId)) return room;

  const nextPlayers = room.players.filter((p) => p.id !== targetPlayerId);
  const nextOrder = room.protagonistOrder.filter((id) => id !== targetPlayerId);
  const safeOrder = nextOrder.length > 0 ? nextOrder : nextPlayers.map((p) => p.id);
  const nextProtIdx =
    safeOrder.length > 0 ? room.currentProtagonistIndex % safeOrder.length : 0;

  if (!room.round) {
    return {
      ...room,
      players: nextPlayers,
      protagonistOrder: safeOrder,
      currentProtagonistIndex: nextProtIdx,
      updatedAt: Date.now(),
    };
  }

  // If the removed player was the active protagonist, reset cleanly to lobby
  if (room.round.protagonistId === targetPlayerId) {
    return {
      ...room,
      players: nextPlayers,
      protagonistOrder: safeOrder,
      currentProtagonistIndex: nextProtIdx,
      phase: 'lobby',
      round: null,
      updatedAt: Date.now(),
    };
  }

  const nextGuesses = { ...room.round.guesses };
  delete nextGuesses[targetPlayerId];
  const nextScoreDetails = { ...room.round.scoreDetails };
  delete nextScoreDetails[targetPlayerId];

  return {
    ...room,
    players: nextPlayers,
    protagonistOrder: safeOrder,
    currentProtagonistIndex: nextProtIdx,
    round: {
      ...room.round,
      guesses: nextGuesses,
      scoreDetails: nextScoreDetails,
    },
    updatedAt: Date.now(),
  };
}

export function startNewRound(room: GameRoom, deck: Card[]): GameRoom {
  const order = room.protagonistOrder.filter((id) => room.players.some((p) => p.id === id));
  const safeOrder = order.length > 0 ? order : room.players.map((p) => p.id);

  const isFirstRound = room.round === null;
  const nextRoundNumber = isFirstRound ? 1 : room.round!.roundNumber + 1;
  const nextIndex = isFirstRound
    ? 0
    : (room.currentProtagonistIndex + 1) % safeOrder.length;

  const protagonistId = safeOrder[nextIndex];
  const safeCategories = room.partyMode
    ? getPartyModeCategories(nextRoundNumber, room.unlockedByHost, deck)
    : filterAllowedCategories(room.selectedCategories, room.unlockedByHost);
  const drawn = drawCards(
    deck,
    safeCategories.length > 0 ? safeCategories : ['food-drink'],
    CARDS_PER_ROUND,
    room.usedCardIds,
    room.unlockedByHost
  );
  const drawnIds = drawn.map((c) => c.id);

  const nextRound: GameRound = {
    roundNumber: nextRoundNumber,
    protagonistId,
    participantCountAtStart: room.players.length,
    cardIds: drawnIds,
    usedCardIdsInRound: [...drawnIds],
    swapsRemaining: MAX_SWAPS_PER_ROUND,
    cardsConfirmed: false,
    protagonistRanking: null,
    guesses: {},
    revealedSlots: [],
    scoresAwarded: false,
    scoreDetails: {},
  };

  return {
    ...room,
    selectedCategories: room.partyMode ? safeCategories : room.selectedCategories,
    protagonistOrder: safeOrder,
    currentProtagonistIndex: nextIndex,
    phase: 'protagonist_ranking',
    round: nextRound,
    usedCardIds: [...room.usedCardIds, ...drawnIds],
    updatedAt: Date.now(),
  };
}

export function swapCardInRound(
  room: GameRoom,
  deck: Card[],
  slotIndex: number,
  targetCategory: CategoryId | 'random' = 'random'
): GameRoom {
  if (!room.round || room.phase !== 'protagonist_ranking') return room;
  if (room.round.cardsConfirmed) return room;
  if (room.round.swapsRemaining <= 0) return room;
  if (slotIndex < 0 || slotIndex >= room.round.cardIds.length) return room;

  const exclude = Array.from(
    new Set([...room.usedCardIds, ...room.round.usedCardIdsInRound, ...room.round.cardIds])
  );
  const rawPool =
    targetCategory &&
    targetCategory !== 'random' &&
    room.selectedCategories.includes(targetCategory)
      ? [targetCategory]
      : room.selectedCategories;

  const poolCategories = filterAllowedCategories(rawPool, room.unlockedByHost);
  if (poolCategories.length === 0) return room;

  const replacementPool = drawCards(
    deck,
    poolCategories,
    1,
    exclude,
    room.unlockedByHost
  );
  const replacement = replacementPool[0];
  if (!replacement || room.round.cardIds.includes(replacement.id)) return room;

  const nextCardIds = [...room.round.cardIds];
  nextCardIds[slotIndex] = replacement.id;

  return {
    ...room,
    round: {
      ...room.round,
      cardIds: nextCardIds,
      usedCardIdsInRound: [...room.round.usedCardIdsInRound, replacement.id],
      swapsRemaining: room.round.swapsRemaining - 1,
    },
    usedCardIds: [...room.usedCardIds, replacement.id],
    updatedAt: Date.now(),
  };
}

export function confirmCardsInRound(room: GameRoom): GameRoom {
  if (!room.round || room.phase !== 'protagonist_ranking') return room;
  if (room.round.cardsConfirmed) return room;

  return {
    ...room,
    round: {
      ...room.round,
      cardsConfirmed: true,
    },
    updatedAt: Date.now(),
  };
}

export function lockProtagonistRanking(room: GameRoom, ranking: string[]): GameRoom {
  if (!room.round || room.phase !== 'protagonist_ranking') return room;
  if (ranking.length !== CARDS_PER_ROUND) return room;

  return {
    ...room,
    phase: 'waiting_for_guesses',
    round: {
      ...room.round,
      cardsConfirmed: true,
      protagonistRanking: [...ranking],
    },
    updatedAt: Date.now(),
  };
}

export function submitPlayerGuess(room: GameRoom, playerId: string, ranking: string[]): GameRoom {
  const canGuessNow =
    room.phase === 'waiting_for_guesses' ||
    (room.phase === 'protagonist_ranking' && Boolean(room.round?.cardsConfirmed));
  if (!room.round || !canGuessNow) return room;
  if (playerId === room.round.protagonistId) return room;
  if (ranking.length !== CARDS_PER_ROUND) return room;

  return {
    ...room,
    round: {
      ...room.round,
      guesses: {
        ...room.round.guesses,
        [playerId]: {
          playerId,
          ranking: [...ranking],
          submittedAt: Date.now(),
        },
      },
    },
    updatedAt: Date.now(),
  };
}

export function calculateRoundScores(room: GameRoom): {
  players: Player[];
  scoreDetails: Record<string, RoundScoreDetail>;
} {
  const round = room.round;
  if (!round || !round.protagonistRanking) {
    return { players: room.players, scoreDetails: {} };
  }

  const answer = round.protagonistRanking;
  const scoreDetails: Record<string, RoundScoreDetail> = {};
  const participantCount = round.participantCountAtStart ?? room.players.length;
  const twoParticipantRound = participantCount === 2;

  let bestGuesserScore = 0;

  // First pass: calculate guesser scores
  for (const player of room.players) {
    if (player.id === round.protagonistId) continue;
    const guess = round.guesses[player.id];
    if (!guess) continue;

    const matchedIndices: number[] = [];
    for (let i = 0; i < answer.length; i++) {
      if (guess.ranking[i] === answer[i]) {
        matchedIndices.push(i);
      }
    }

    const correctPositions = matchedIndices.length;
    const perfectBonus = correctPositions === CARDS_PER_ROUND ? PERFECT_MATCH_BONUS : 0;
    const pointsEarned = correctPositions * POINTS_PER_MATCH + perfectBonus;

    if (pointsEarned > bestGuesserScore) {
      bestGuesserScore = pointsEarned;
    }

    scoreDetails[player.id] = {
      playerId: player.id,
      correctPositions,
      perfectBonus,
      pointsEarned,
      matchedIndices,
      isRanker: false,
      twoParticipantRule: twoParticipantRound,
    };
  }

  // Ranker (protagonist) score: same as best guesser with 3+ players, 0 with exactly 2 players
  const rankerPoints = twoParticipantRound ? 0 : bestGuesserScore;
  scoreDetails[round.protagonistId] = {
    playerId: round.protagonistId,
    correctPositions: 0,
    perfectBonus: 0,
    pointsEarned: rankerPoints,
    matchedIndices: [],
    isRanker: true,
    twoParticipantRule: twoParticipantRound,
  };

  const updatedPlayers = room.players.map((player) => {
    const detail = scoreDetails[player.id];
    if (!detail) return player;
    return {
      ...player,
      score: player.score + detail.pointsEarned,
    };
  });

  return { players: updatedPlayers, scoreDetails };
}

export function getStandings(players: Player[]): Array<{
  player: Player;
  rank: number;
  isTied: boolean;
}> {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  if (sorted.length === 0) return [];

  const scoreCounts = new Map<number, number>();
  for (const p of sorted) {
    scoreCounts.set(p.score, (scoreCounts.get(p.score) ?? 0) + 1);
  }

  let currentRank = 1;
  return sorted.map((player, idx) => {
    if (idx > 0 && player.score < sorted[idx - 1].score) {
      currentRank = idx + 1;
    }
    return {
      player,
      rank: currentRank,
      isTied: (scoreCounts.get(player.score) ?? 0) > 1,
    };
  });
}

export function canNameWinner(room: GameRoom): boolean {
  if (!room.round) return false;
  if (room.players.length === 2) {
    // With 2 participants, both must have had the same number of turns as guesser
    return room.round.roundNumber % 2 === 0;
  }
  return true;
}

export function enterRevealPhase(room: GameRoom): GameRoom {
  if (!room.round || !room.round.protagonistRanking) return room;

  if (room.round.scoresAwarded) {
    return {
      ...room,
      phase: 'reveal',
      updatedAt: Date.now(),
    };
  }

  const { players, scoreDetails } = calculateRoundScores(room);

  return {
    ...room,
    players,
    phase: 'reveal',
    round: {
      ...room.round,
      scoresAwarded: true,
      scoreDetails,
      revealedSlots: [],
    },
    updatedAt: Date.now(),
  };
}

export function revealSlot(room: GameRoom, slotIndex: number): GameRoom {
  if (!room.round || room.phase !== 'reveal') return room;
  if (room.round.revealedSlots.includes(slotIndex)) return room;

  return {
    ...room,
    round: {
      ...room.round,
      revealedSlots: [...room.round.revealedSlots, slotIndex].sort((a, b) => a - b),
    },
    updatedAt: Date.now(),
  };
}

export function revealAllSlots(room: GameRoom): GameRoom {
  if (!room.round || room.phase !== 'reveal') return room;

  return {
    ...room,
    round: {
      ...room.round,
      revealedSlots: [0, 1, 2, 3, 4],
    },
    updatedAt: Date.now(),
  };
}

export function getNextProtagonistName(room: GameRoom): string {
  const order = room.protagonistOrder.filter((id) => room.players.some((p) => p.id === id));
  if (order.length === 0) return '';
  const nextIdx = (room.currentProtagonistIndex + 1) % order.length;
  const nextPlayer = room.players.find((p) => p.id === order[nextIdx]);
  return nextPlayer?.name ?? '';
}

export function getShuffledGuessCards(cardIds: string[], playerId: string): string[] {
  // Deterministic-feeling fresh shuffle so guessers don't accidentally see the protagonist's answer order!
  if (!playerId) return shuffle(cardIds);
  return shuffle(cardIds);
}
