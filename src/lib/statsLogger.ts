import { GameRoom } from '@/types/game';
import { getSupabaseClient } from './supabaseClient';

function getRoomKey(room: GameRoom): string {
  return `${room.code}_${room.createdAt}`;
}

function getRealPlayerCount(room: GameRoom): number {
  const realCount = room.players.filter((p) => !p.isSimulated).length;
  return Math.max(1, realCount);
}

/**
 * Anonymous, fire-and-forget telemetry to Supabase (`room_stats` & `category_usage_logs`).
 * Never blocks gameplay or throws if the stats tables haven't been created yet.
 */
export const statsLogger = {
  async syncRoomStats(room: GameRoom): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      const { error } = await supabase.rpc('upsert_room_stats', {
        p_room_key: getRoomKey(room),
        p_room_code: room.code,
        p_theme_id: room.themeId || 'midnight',
        p_player_count: getRealPlayerCount(room),
        p_rounds_played: room.round?.roundNumber ?? 0,
        p_selected_categories: room.selectedCategories,
        p_created_at: new Date(room.createdAt).toISOString(),
        p_last_active_at: new Date(room.updatedAt || Date.now()).toISOString(),
      });
      if (error) {
        // Fallback if RPC has not been applied in Supabase yet
        await supabase.from('room_stats').upsert(
          {
            room_key: getRoomKey(room),
            room_code: room.code,
            theme_id: room.themeId || 'midnight',
            player_count: getRealPlayerCount(room),
            rounds_played: room.round?.roundNumber ?? 0,
            selected_categories: room.selectedCategories,
            created_at: new Date(room.createdAt).toISOString(),
            last_active_at: new Date(room.updatedAt || Date.now()).toISOString(),
          },
          { onConflict: 'room_key' }
        );
      }
    } catch {
      // ignore telemetry errors so gameplay is never affected
    }
  },

  async logRoundStarted(room: GameRoom): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase || !room.round) return;

    const roomKey = getRoomKey(room);
    const roundNumber = room.round.roundNumber;
    const nowIso = new Date().toISOString();

    try {
      await this.syncRoomStats(room);

      const rows = room.selectedCategories.map((categoryId) => ({
        room_key: roomKey,
        category_id: categoryId,
        round_number: roundNumber,
        used_at: nowIso,
      }));

      if (rows.length > 0) {
        await supabase
          .from('category_usage_logs')
          .upsert(rows, {
            onConflict: 'room_key,round_number,category_id',
            ignoreDuplicates: true,
          });
      }
    } catch {
      // ignore telemetry errors so gameplay is never affected
    }
  },
};
