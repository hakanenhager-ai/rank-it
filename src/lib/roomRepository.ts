import { GameRoom } from '@/types/game';
import { migrateRoom } from './migration';
import { gameStorage } from './storage';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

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
    const cleanCode = code.trim();
    const supabase = getSupabaseClient();

    if (!supabase) {
      return gameStorage.getRoom(cleanCode);
    }

    const { data, error } = await supabase
      .from('rooms')
      .select('data')
      .eq('code', cleanCode)
      .maybeSingle();

    if (error) {
      console.error('Supabase fetchRoom error:', error.message);
      return gameStorage.getRoom(cleanCode);
    }

    const rawRoom = (data?.data as GameRoom | undefined) ?? null;
    const room = rawRoom ? migrateRoom(rawRoom) : null;
    if (room) {
      gameStorage.saveRoom(room);
    }
    return room;
  },

  async saveRoom(room: GameRoom): Promise<void> {
    const stamped: GameRoom = { ...room, updatedAt: Date.now() };
    // Always keep local cache updated for instant local tab sync
    gameStorage.saveRoom(stamped);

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

  async listKnownRoomCodes(): Promise<string[]> {
    const localCodes = gameStorage.listRoomCodes();
    const supabase = getSupabaseClient();
    if (!supabase) return localCodes;

    const { data, error } = await supabase
      .from('rooms')
      .select('code')
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error || !data) return localCodes;
    return Array.from(new Set([...localCodes, ...data.map((r) => String(r.code))]));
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
