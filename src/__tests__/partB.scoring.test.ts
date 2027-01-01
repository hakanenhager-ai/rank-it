import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import { DEFAULT_CARDS } from '@/lib/deck';
import {
  addPlayerToRoom,
  canNameWinner,
  confirmCardsInRound,
  createRoom,
  enterRevealPhase,
  generateRoomCode,
  getPartyModeCategories,
  getStandings,
  lockProtagonistRanking,
  normalizeRoomCode,
  removePlayerFromRoom,
  startNewRound,
  submitPlayerGuess,
  swapCardInRound,
} from '@/lib/gameEngine';
import { isRoomExpired, ROOM_TTL_MS } from '@/lib/roomRepository';
import { SUPPORTED_LANGUAGES } from '@/types/game';

function setupRound(playerNames: string[]) {
  const { room: base } = createRoom({
    hostName: playerNames[0],
    selectedCategories: ['food-drink'],
    unlockedByHost: [],
    existingCodes: [],
  });
  let room = base;
  for (let i = 1; i < playerNames.length; i++) {
    room = addPlayerToRoom(room, playerNames[i]).room;
  }
  room = startNewRound(room, DEFAULT_CARDS);
  const answer = [...room.round!.cardIds];
  room = lockProtagonistRanking(room, answer);
  return { room, answer };
}

describe('Part B: Fair Ranker Scoring, Team Tip & Name Label', () => {
  it('gives ranker the same score as the single best guesser (including 5/5 bonus)', () => {
    const { room: r0, answer } = setupRound(['Host', 'Alice', 'Bob']);
    const [host, alice, bob] = r0.players;

    // Alice gets 5/5 = 5 + 3 bonus = 8 pts
    let room = submitPlayerGuess(r0, alice.id, answer);
    // Bob gets 1/5 = 1 pt (swap first 4)
    const bobGuess = [answer[0], answer[2], answer[3], answer[4], answer[1]];
    room = submitPlayerGuess(room, bob.id, bobGuess);

    room = enterRevealPhase(room);
    expect(room.round!.scoreDetails[alice.id].pointsEarned).toBe(8);
    expect(room.round!.scoreDetails[bob.id].pointsEarned).toBe(1);
    expect(room.round!.scoreDetails[host.id].pointsEarned).toBe(8);
    expect(room.round!.scoreDetails[host.id].isRanker).toBe(true);
    expect(room.players.find((p) => p.id === host.id)!.score).toBe(8);
  });

  it('gives ranker the shared best score once when multiple guessers tie', () => {
    const { room: r0, answer } = setupRound(['Host', 'Alice', 'Bob']);
    const [host, alice, bob] = r0.players;

    // Both Alice and Bob get 2/5 = 2 pts
    const twoMatch = [answer[0], answer[1], answer[3], answer[4], answer[2]];
    let room = submitPlayerGuess(r0, alice.id, twoMatch);
    room = submitPlayerGuess(room, bob.id, twoMatch);

    room = enterRevealPhase(room);
    expect(room.round!.scoreDetails[host.id].pointsEarned).toBe(2);
  });

  it('gives ranker 0 when all guessers score 0 or nobody guesses', () => {
    const { room: r0, answer } = setupRound(['Host', 'Alice', 'Bob']);
    const [host, alice, bob] = r0.players;

    // Rotate all 5 so 0 matches
    const zeroMatch = [answer[1], answer[2], answer[3], answer[4], answer[0]];
    let room = submitPlayerGuess(r0, alice.id, zeroMatch);
    room = submitPlayerGuess(room, bob.id, zeroMatch);
    room = enterRevealPhase(room);
    expect(room.round!.scoreDetails[host.id].pointsEarned).toBe(0);

    // No guesses at all
    const { room: rEmpty } = setupRound(['Host', 'Alice', 'Bob']);
    const revealedEmpty = enterRevealPhase(rEmpty);
    expect(revealedEmpty.round!.scoreDetails[revealedEmpty.players[0].id].pointsEarned).toBe(0);
  });

  it('does not award points twice on reconnect / repeated enterRevealPhase calls', () => {
    const { room: r0, answer } = setupRound(['Host', 'Alice', 'Bob']);
    const [host, alice] = r0.players;

    let room = submitPlayerGuess(r0, alice.id, answer);
    room = enterRevealPhase(room);
    const firstScore = room.players.find((p) => p.id === host.id)!.score;

    room = enterRevealPhase(room);
    expect(room.players.find((p) => p.id === host.id)!.score).toBe(firstScore);
  });

  it('awards 0 to ranker with 2 participants, enforces equal turns, and reports ties as shared', () => {
    const { room: r1, answer: a1 } = setupRound(['Team A', 'Team B']);
    const [teamA, teamB] = r1.players;

    let room = submitPlayerGuess(r1, teamB.id, a1); // Team B gets 8
    room = enterRevealPhase(room);

    expect(room.round!.scoreDetails[teamA.id].pointsEarned).toBe(0);
    expect(room.round!.scoreDetails[teamA.id].twoParticipantRule).toBe(true);
    expect(room.round!.scoreDetails[teamB.id].pointsEarned).toBe(8);
    expect(canNameWinner(room)).toBe(false); // Round 1: uneven turns

    // Round 2: Team B is ranker, Team A is guesser and also gets 8
    room = startNewRound(room, DEFAULT_CARDS);
    const a2 = [...room.round!.cardIds];
    room = lockProtagonistRanking(room, a2);
    room = submitPlayerGuess(room, teamA.id, a2);
    room = enterRevealPhase(room);

    expect(canNameWinner(room)).toBe(true); // Round 2: both had 1 turn as guesser
    const standings = getStandings(room.players);
    expect(standings[0].rank).toBe(1);
    expect(standings[1].rank).toBe(1);
    expect(standings[0].isTied).toBe(true);
    expect(standings[1].isTied).toBe(true);
  });

  it('locks participant count at round start even if 3rd player joins mid-round, and updates on next round', () => {
    const { room: r1, answer: a1 } = setupRound(['Host', 'Alice']);
    const [host, alice] = r1.players;

    // 3rd player joins mid-round
    let room = addPlayerToRoom(r1, 'Charlie').room;
    room = submitPlayerGuess(room, alice.id, a1);
    room = enterRevealPhase(room);

    // Round 1 still uses 2-player rule (ranker = 0)
    expect(room.round!.scoreDetails[host.id].pointsEarned).toBe(0);

    // Round 2 now has 3 players at start -> ranker gets best guesser's points
    room = startNewRound(room, DEFAULT_CARDS);
    const a2 = [...room.round!.cardIds];
    room = lockProtagonistRanking(room, a2);
    room = submitPlayerGuess(room, host.id, a2); // host guesses in round 2 -> 8 pts
    room = enterRevealPhase(room);
    expect(room.round!.scoreDetails[room.round!.protagonistId].pointsEarned).toBe(8);
  });

  it('has all required Part B translations in all 5 languages', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(t(lang, 'rankerPointsLabel').length).toBeGreaterThan(0);
      expect(t(lang, 'rankerTwoPlayerLabel').length).toBeGreaterThan(0);
      expect(t(lang, 'rulesTeamTipHeading').length).toBeGreaterThan(0);
      expect(t(lang, 'rulesTeamTipText').length).toBeGreaterThan(0);
      expect(t(lang, 'yourName')).toMatch(/team|lag|equipo|équipe/i);
    }
  });

  it('keeps cards secret until confirmed, blocks swaps after confirm, and allows simultaneous guessing', () => {
    const { room: base } = createRoom({
      hostName: 'Host',
      selectedCategories: ['food-drink'],
      unlockedByHost: [],
      existingCodes: [],
    });
    let room = addPlayerToRoom(base, 'Alice').room;
    const alice = room.players[1];
    room = startNewRound(room, DEFAULT_CARDS);

    expect(room.round!.cardsConfirmed).toBe(false);

    // Swap works before confirmation
    const swapped = swapCardInRound(room, DEFAULT_CARDS, 0, 'random');
    expect(swapped.round!.swapsRemaining).toBe(1);

    // Guess is ignored before confirmation
    const prematureGuess = submitPlayerGuess(swapped, alice.id, swapped.round!.cardIds);
    expect(prematureGuess.round!.guesses[alice.id]).toBeUndefined();

    // Confirm cards -> swaps blocked, simultaneous guessing enabled
    const confirmed = confirmCardsInRound(swapped);
    expect(confirmed.round!.cardsConfirmed).toBe(true);
    expect(swapCardInRound(confirmed, DEFAULT_CARDS, 1, 'random').round!.swapsRemaining).toBe(1);

    const simultaneousGuess = submitPlayerGuess(confirmed, alice.id, confirmed.round!.cardIds);
    expect(simultaneousGuess.round!.guesses[alice.id]).toBeDefined();
  });

  it('marks rooms expired after 48 hours of inactivity', () => {
    const { room } = createRoom({
      hostName: 'Host',
      selectedCategories: ['food-drink'],
      unlockedByHost: [],
      existingCodes: [],
    });
    const base = room.updatedAt;
    expect(isRoomExpired(room, base + ROOM_TTL_MS - 1000)).toBe(false);
    expect(isRoomExpired(room, base + ROOM_TTL_MS + 1000)).toBe(true);
  });

  it('generates 4-char alphanumeric room codes (0-9, A-Z) and avoids existing codes', () => {
    expect(normalizeRoomCode('a7k9')).toBe('A7K9');
    expect(normalizeRoomCode('åäö-1b!2c')).toBe('1B2C');
    const generated = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const code = generateRoomCode(Array.from(generated));
      expect(code).toMatch(/^[A-Z0-9]{4}$/);
      expect(generated.has(code)).toBe(false);
      generated.add(code);
    }
  });

  it('allows host to remove non-host players and protects host', () => {
    const { room: base } = createRoom({
      hostName: 'Host',
      selectedCategories: ['food-drink'],
      unlockedByHost: [],
      existingCodes: [],
    });
    const withAlice = addPlayerToRoom(base, 'Alice').room;
    const withBob = addPlayerToRoom(withAlice, 'Bob').room;
    const [host, alice, bob] = withBob.players;

    // Host cannot be removed
    expect(removePlayerFromRoom(withBob, host.id).players).toHaveLength(3);

    // Non-host player is removed cleanly
    const afterKick = removePlayerFromRoom(withBob, bob.id);
    expect(afterKick.players.map((p) => p.id)).toEqual([host.id, alice.id]);
    expect(afterKick.protagonistOrder).toEqual([host.id, alice.id]);
  });

  it('reconnects an existing player by name instead of creating a duplicate', () => {
    const { room: base } = createRoom({
      hostName: 'Host',
      selectedCategories: ['food-drink'],
      unlockedByHost: [],
      existingCodes: [],
    });
    const withAlice = addPlayerToRoom(base, 'Alice').room;
    const alice = withAlice.players[1];

    const rejoined = addPlayerToRoom(withAlice, '  alice  ', { isSimulated: false });
    expect(rejoined.player.id).toBe(alice.id);
    expect(rejoined.room.players).toHaveLength(2);
  });

  it('progressively escalates Party Mode categories by round and respects unlocked premium', () => {
    const r1Free = getPartyModeCategories(1, []);
    expect(r1Free).toContain('food-drink');
    expect(r1Free).not.toContain('romance-dating');
    expect(r1Free).not.toContain('provocative');
    expect(r1Free).not.toContain('spicy-sex');

    const r3Free = getPartyModeCategories(3, []);
    expect(r3Free).toContain('romance-dating');
    expect(r3Free).toContain('provocative');
    expect(r3Free).not.toContain('spicy-sex');

    const r5Free = getPartyModeCategories(5, []);
    expect(r5Free).toEqual(['romance-dating', 'provocative']);

    const r5Premium = getPartyModeCategories(5, ['spicy-sex'], DEFAULT_CARDS);
    expect(r5Premium).toContain('spicy-sex');
    expect(r5Premium).toContain('romance-dating');
    expect(r5Premium).toContain('provocative');

    const { room: blockedParty } = createRoom({
      hostName: 'Host',
      selectedCategories: [],
      unlockedByHost: [],
      existingCodes: [],
      partyMode: true,
    });
    expect(blockedParty.partyMode).toBe(false);

    const { room } = createRoom({
      hostName: 'Host',
      selectedCategories: [],
      unlockedByHost: ['spicy-sex'],
      existingCodes: [],
      partyMode: true,
    });
    expect(room.partyMode).toBe(true);
    const round1 = startNewRound(room, DEFAULT_CARDS);
    expect(round1.selectedCategories).not.toContain('provocative');
  });
});
