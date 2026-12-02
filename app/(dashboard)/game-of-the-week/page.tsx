import { requireAdmin } from '@/lib/requireAdmin';
import { GameOfWeekPicker } from '@/components/game-of-the-week/GameOfWeekPicker';
import { toActionError, friendlyMessage } from '@/lib/errors';
import type { GameOfWeekPick } from '@/lib/actions/gameOfWeek';

export default async function GameOfWeekPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc('list_game_of_week_picks');

  return (
    <>
      <div>
        <h1 className="text-[26px] font-extrabold tracking-[-0.03em] text-ink sm:text-[34px]">Game of the Week</h1>
        <p className="mt-1 text-[13.5px] text-muted">Pick this week&apos;s marquee matchup for each league. Both go live Tuesday morning.</p>
      </div>
      {error ? (
        <p className="rounded-[18px] border border-alert-line bg-alert-bg px-4 py-3 text-sm text-alert">{friendlyMessage(toActionError(error))}</p>
      ) : (
        <GameOfWeekPicker picks={(data ?? []) as GameOfWeekPick[]} />
      )}
    </>
  );
}
