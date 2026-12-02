'use client';

import { useState, useTransition } from 'react';
import { pickGameOfWeek, type GameOfWeekPick, type GameOfWeekCandidate } from '@/lib/actions/gameOfWeek';
import { ClockIcon, CheckCircleIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

/** Ported from the main app's components/admin/GameOfWeekPicker.tsx (deleted with the in-app
 *  /admin on 2026-12-02). Behavior unchanged; the market link now leaves for the app's own host,
 *  since this site has no market pages. */

const APP_ORIGIN = 'https://app.mybarbets.com';
const LEAGUE_LABEL: Record<GameOfWeekPick['league'], string> = { nfl: 'NFL', cfb: 'CFB' };
const LEAGUES: GameOfWeekPick['league'][] = ['nfl', 'cfb'];

function formatKickoff(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET';
}

function matchupLabel(candidates: GameOfWeekCandidate[], eventId: string | null): string {
  const chosen = candidates.find((c) => c.event_id === eventId);
  return chosen ? `${chosen.home} vs. ${chosen.away}` : 'Unknown matchup';
}

/** The last candidate (latest kickoff) is what sports-weekly-publish auto-picks if nobody does. */
function CandidateRow({ candidate, isFallback, onPick, disabled }: { candidate: GameOfWeekCandidate; isFallback: boolean; onPick: () => void; disabled: boolean }) {
  return (
    <div className="flex items-center gap-3 border-b border-row-rule px-4 py-[13px] last:border-b-0">
      <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-tile text-muted">
        <ClockIcon className="h-[15px] w-[15px]" />
      </span>
      <span className="min-w-0 flex-1">
        <p className="text-[14.5px] leading-[1.3] font-bold text-ink">
          {candidate.home} vs. {candidate.away}
        </p>
        <p className="mt-0.5 font-mono text-[11.5px] text-faint">{formatKickoff(candidate.commence_time)}</p>
        {isFallback && <p className="mt-0.5 text-[10.5px] font-bold text-signal-deep">Latest kickoff · auto-pick fallback</p>}
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={onPick}
        className="shrink-0 rounded-[11px] border border-edge bg-surface px-[13px] py-1.5 text-[12px] font-bold text-ink hover:bg-wash disabled:opacity-50"
      >
        Pick
      </button>
    </div>
  );
}

function Badge({ tone, children }: { tone: 'signal' | 'gain' | 'ink' | 'muted'; children: React.ReactNode }) {
  const cls = { signal: 'bg-signal-tint text-signal-deep', gain: 'bg-gain-bg text-gain', ink: 'bg-ink text-surface', muted: 'bg-rule text-muted' }[tone];
  return <span className={cn('flex items-center gap-1 rounded-full px-2.5 py-[3px] text-[11px] font-bold', cls)}>{children}</span>;
}

function LeagueSection({ pick }: { pick: GameOfWeekPick | undefined }) {
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!pick) return null;

  function submitPick(eventId: string) {
    setError(null);
    startTransition(async () => {
      const result = await pickGameOfWeek(pick!.id, eventId);
      if (result.error) return setError(result.error);
      setChanging(false);
    });
  }

  const showCandidateList = pick.status === 'awaiting_pick' || (pick.status === 'picked' && changing);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="ml-0.5 flex items-center justify-between">
        <span className="text-base font-extrabold text-ink">{LEAGUE_LABEL[pick.league]}</span>
        {pick.status === 'awaiting_pick' && <Badge tone="signal">Awaiting your pick</Badge>}
        {pick.status === 'picked' && (
          <Badge tone="gain">
            <CheckCircleIcon className="h-[11px] w-[11px]" /> Picked
          </Badge>
        )}
        {pick.status === 'published' && <Badge tone="ink">Live</Badge>}
        {pick.status === 'skipped' && <Badge tone="muted">Bye week</Badge>}
      </div>

      {error && <p className="text-sm text-alert">{error}</p>}

      {pick.status === 'skipped' && <p className="rounded-[18px] border border-dashed border-dash px-4 py-6 text-center text-sm text-faint">No games in this week&apos;s window.</p>}

      {(pick.status === 'picked' || pick.status === 'published') && !showCandidateList && (
        <div className="rounded-[18px] border border-hairline bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className={cn('flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px]', pick.status === 'published' ? 'bg-ink text-surface' : 'bg-gain-bg text-gain')}>
              <CheckCircleIcon className="h-[17px] w-[17px]" />
            </span>
            <span className="min-w-0 flex-1">
              <p className="text-base font-bold text-ink">{matchupLabel(pick.candidates, pick.chosen_event_id)}</p>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {pick.status === 'published' ? 'Live in the group now' : pick.chosen_by ? 'Picked, going live Tuesday morning' : 'Auto-picked, going live Tuesday morning'}
              </p>
            </span>
          </div>
          {pick.status === 'published' && pick.market_id && (
            <div className="mt-3 border-t border-row-rule pt-3">
              <a
                href={`${APP_ORIGIN}/groups/${pick.group_id}/markets/${pick.market_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12.5px] font-bold text-signal"
              >
                View market in the app
              </a>
            </div>
          )}
          {pick.status === 'picked' && (
            <div className="mt-3 border-t border-row-rule pt-3">
              <button type="button" onClick={() => setChanging(true)} className="rounded-[11px] border border-edge px-3.5 py-1.5 text-[12.5px] font-bold text-muted hover:bg-wash">
                Change pick
              </button>
            </div>
          )}
        </div>
      )}

      {showCandidateList && (
        <div className="max-h-[320px] overflow-x-hidden overflow-y-auto rounded-[18px] border border-hairline bg-surface">
          {pick.candidates.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-faint">No candidates this week.</p>
          ) : (
            pick.candidates.map((c, i) => (
              <CandidateRow key={c.event_id} candidate={c} isFallback={i === pick.candidates.length - 1} disabled={isPending} onPick={() => submitPick(c.event_id)} />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function PastPicksHistory({ picks }: { picks: GameOfWeekPick[] }) {
  if (picks.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h2 className="ml-0.5 text-[10.5px] font-bold tracking-[0.1em] text-faint uppercase">Past weeks</h2>
      <div className="overflow-hidden rounded-[18px] border border-hairline bg-surface">
        {picks.map((p) => (
          <div key={p.id} className="flex items-center gap-3 border-b border-row-rule px-4 py-[13px] last:border-b-0">
            <span className="w-9 shrink-0 text-[10.5px] font-bold tracking-wide text-faint uppercase">{LEAGUE_LABEL[p.league]}</span>
            <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-ink">{p.status === 'skipped' ? 'Bye week' : matchupLabel(p.candidates, p.chosen_event_id)}</span>
            <span className="shrink-0 font-mono text-[11.5px] text-faint">{p.week_key}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GameOfWeekPicker({ picks }: { picks: GameOfWeekPick[] }) {
  // list_game_of_week_picks returns week_key desc, league: the first row per league is this
  // week's, whatever its status. Everything after is history.
  const current = new Map<GameOfWeekPick['league'], GameOfWeekPick>();
  const history: GameOfWeekPick[] = [];
  for (const p of picks) {
    if (!current.has(p.league)) current.set(p.league, p);
    else history.push(p);
  }

  if (current.size === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-dash px-6 py-10 text-center">
        <p className="font-semibold text-muted">Nothing to pick yet</p>
        <p className="mt-1 text-sm text-faint">Check back Monday morning, once this week&apos;s candidates are in.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        {LEAGUES.map((league) => (
          <LeagueSection key={league} pick={current.get(league)} />
        ))}
      </div>
      <div className="rounded-[14px] bg-tile px-4 py-3">
        <p className="text-[12.5px] leading-[1.5] text-muted">Nobody picks in time? The system auto-selects the latest-kickoff game so the group never goes dark.</p>
      </div>
      <PastPicksHistory picks={history} />
    </div>
  );
}
