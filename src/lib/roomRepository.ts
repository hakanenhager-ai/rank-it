import { GameRoom } from '@/types/game';
import { normalizeRoomCode } from './gameEngine';
import { migrateRoom } from './migration';
import { gameStorage } from './storage';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

export const ROOM_TTL_MS = 48 * 60 * 60 * 1000; // 48 hours
const RECENT_CODES_KEY = 'fow_v1_recent_codes';

interface RecentCodeEntry {
  code: string;
  issuedAt: number;
}

function getRecentIssuedCodes(now = Date.now()): string[] {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(RECENT_CODES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentCodeEntry[];
    if (!Array.isArray(parsed)) return [];
    const fresh = parsed.filter(
      (entry) =>
        entry &&
        typeof entry.code === 'string' &&
        typeof entry.issuedAt === 'number' &&
        now - entry.issuedAt <= ROOM_TTL_MS
    );
    if (fresh.length !== parsed.length) {
      window.localStorage.setItem(RECENT_CODES_KEY, JSON.stringify(fresh));
    }
    return fresh.map((e) => normalizeRoomCode(e.code));
  } catch {
    return [];
  }
}

function recordIssuedCode(code: string, now = Date.now()): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return;
  }
  try {
    const clean = normalizeRoomCode(code);
    if (!clean) return;
    const raw = window.localStorage.getItem(RECENT_CODES_KEY);
    const parsed = raw ? (JSON.parse(raw) as RecentCodeEntry[]) : [];
    const fresh = (Array.isArray(parsed) ? parsed : []).filter(
      (entry) =>
        entry &&
        typeof entry.code === 'string' &&
        typeof entry.issuedAt === 'number' &&
        now - entry.issuedAt <= ROOM_TTL_MS &&
        normalizeRoomCode(entry.code) !== clean
    );
    fresh.push({ code: clean, issuedAt: now });
    window.localStorage.setItem(RECENT_CODES_KEY, JSON.stringify(fresh));
  } catch {
    // ignore storage errors
  }
}

export function isRoomExpired(room: GameRoom, now = Date.now()): boolean {
  const lastActive = room.updatedAt || room.createdAt || 0;
  return lastActive > 0 && now - lastActive > ROOM_TTL_MS;
}

/**
 * Unified async room repository:
 * - Uses Supabase + Realtime when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
 * - Automatically falls back to localStorage when running without Supabase config.
 */
export const roomRepository = {
  isCloudEnabled(): boolean {
    return isSupabaseConfigured;
  },

  async fetchRoom(code: string): Promise<GameRoom | null> {
    const cleanCode = normalizeRoomCode(code);
    if (cleanCode.length !== 4) return null;
    const supabase = getSupabaseClient();

    if (!supabase) {
      const local = gameStorage.getRoom(cleanCode);
      if (local && isRoomExpired(local)) {
        gameStorage.deleteRoom(cleanCode);
        return null;
      }
      return local;
    }

    const { data, error } = await supabase
      .from('rooms')
      .select('data')
      .eq('code', cleanCode)
      .maybeSingle();

    if (error) {
      console.error('Supabase fetchRoom error:', error.message);
      const local = gameStorage.getRoom(cleanCode);
      if (local && isRoomExpired(local)) {
        gameStorage.deleteRoom(cleanCode);
        return null;
      }
      return local;
    }

    const rawRoom = (data?.data as GameRoom | undefined) ?? null;
    const room = rawRoom ? migrateRoom(rawRoom) : null;
    if (room && isRoomExpired(room)) {
      gameStorage.deleteRoom(cleanCode);
      await supabase.from('rooms').delete().eq('code', cleanCode);
      return null;
    }
    if (room) {
      gameStorage.saveRoom(room);
    }
    return room;
  },

  async saveRoom(room: GameRoom): Promise<void> {
    const stamped: GameRoom = { ...room, updatedAt: Date.now() };
    // Always keep local cache updated for instant local tab sync
    gameStorage.saveRoom(stamped);
    recordIssuedCode(stamped.code, stamped.updatedAt);

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase.from('rooms').upsert(
      {
        code: stamped.code,
        data: stamped,
        updated_at: new Date(stamped.updatedAt).toISOString(),
      },
      { onConflict: 'code' }
    );

    if (error) {
      console.error('Supabase saveRoom error:', error.message);
    }
  },

  async pruneExpiredRooms(): Promise<void> {
    const now = Date.now();
    for (const code of gameStorage.listRoomCodes()) {
      const local = gameStorage.getRoom(code);
      if (local && isRoomExpired(local, now)) {
        gameStorage.deleteRoom(code);
      }
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const cutoffIso = new Date(now - ROOM_TTL_MS).toISOString();
    const { error } = await supabase.from('rooms').delete().lt('updated_at', cutoffIso);
    if (error) {
      console.error('Supabase pruneExpiredRooms error:', error.message);
    }
  },

  async listKnownRoomCodes(): Promise<string[]> {
    await this.pruneExpiredRooms();
    const localCodes = gameStorage.listRoomCodes();
    const recentCodes = getRecentIssuedCodes();
    const supabase = getSupabaseClient();
    if (!supabase) return Array.from(new Set([...localCodes, ...recentCodes]));

    const cutoffIso = new Date(Date.now() - ROOM_TTL_MS).toISOString();
    const { data, error } = await supabase
      .from('rooms')
      .select('code')
      .gte('updated_at', cutoffIso)
      .order('updated_at', { ascending: false })
      .limit(1000);

    if (error || !data) return Array.from(new Set([...localCodes, ...recentCodes]));
    return Array.from(
      new Set([...localCodes, ...recentCodes, ...data.map((r) => normalizeRoomCode(String(r.code)))])
    );
  },

  subscribeToRoom(code: string, onRoomUpdate: (room: GameRoom) => void): () => void {
    const cleanCode = code.trim();

    // Local cross-tab listener
    const unsubLocal = gameStorage.subscribe((ev) => {
      if (ev.type === 'room' && ev.roomCode === cleanCode) {
        const local = gameStorage.getRoom(cleanCode);
        if (local) onRoomUpdate(local);
      }
    });

    const supabase = getSupabaseClient();
    if (!supabase) {
      return unsubLocal;
    }

    const channel = supabase
      .channel(`room-sync-${cleanCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rooms',
          filter: `code=eq.${cleanCode}`,
        },
        (payload) => {
          const rawNext = (payload.new as { data?: GameRoom } | null)?.data;
          if (rawNext && rawNext.code === cleanCode) {
            const nextRoom = migrateRoom(rawNext);
            gameStorage.saveRoom(nextRoom);
            onRoomUpdate(nextRoom);
          }
        }
      )
      .subscribe();

    return () => {
      unsubLocal();
      supabase.removeChannel(channel);
    };
  },
};
