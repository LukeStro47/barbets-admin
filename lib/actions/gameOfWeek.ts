'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { runRpc, type ActionResult } from '@/lib/errors';

/** Ported from the main app's lib/actions/admin.ts when its in-app /admin was deleted
 *  (2026-12-02). Same RPCs; see 20260906101000_game_of_week_picks.sql in the BarBets repo. */

export interface GameOfWeekCandidate {
  event_id: string;
  home: string;
  away: string;
  commence_time: string;
}

export interface GameOfWeekPick {
  id: string;
  league: 'nfl' | 'cfb';
  week_key: string;
  group_id: string;
  candidates: GameOfWeekCandidate[];
  chosen_event_id: string | null;
  chosen_by: string | null;
  status: 'awaiting_pick' | 'picked' | 'published' | 'skipped';
  market_id: string | null;
  created_at: string;
  picked_at: string | null;
  published_at: string | null;
}

/** Records this week's chosen game for one league. Doesn't create the market itself:
 *  sports-weekly-publish does that Tuesday morning, so re-picking is safe until then. */
export async function pickGameOfWeek(pickId: string, eventId: string): Promise<ActionResult<GameOfWeekPick>> {
  const supabase = await createClient();
  const result = await runRpc<GameOfWeekPick>(await supabase.rpc('pick_game_of_week', { p_pick_id: pickId, p_event_id: eventId }));
  if (result.error) return result;
  revalidatePath('/game-of-the-week');
  return result;
}
