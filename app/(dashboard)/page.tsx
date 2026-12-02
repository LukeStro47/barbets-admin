import Link from 'next/link';
import { requireAdmin } from '@/lib/requireAdmin';
import { formatTokens } from '@/lib/formatNumber';
import { formatAgo } from '@/lib/pipelineStatus';
import { Card, CardHeader } from '@/components/ui/Card';
import { AlertTriangleIcon, ClockIcon, ShieldAlertIcon } from '@/components/ui/icons';
import type { ModeratorCandidate, PipelineHealth, PublicGroup } from '@/lib/actions/admin-tools';

interface PlatformStats {
  active_groups: number;
  total_markets: number;
  total_users: number;
}

interface WauMauRow {
  period_start: string;
  wau: number;
  mau: number;
}

interface GroupStats {
  active_private_groups: number;
  total_private_groups: number;
  scheduled_for_deletion: number;
  deleted_last_30d: number;
}

const PIPELINE_LABEL: Record<PipelineHealth['pipeline'], string> = { sports: 'Sports', weather: 'Weather' };
const JOB_LABEL: Record<PipelineHealth['job'], string> = { create: 'Create', resolve: 'Resolve' };

export default async function OverviewPage() {
  const { supabase } = await requireAdmin();

  const [{ data: stats }, { data: wauMau }, { data: groupStats }, { data: pipelineHealth }, { data: publicGroups }] = await Promise.all([
    supabase.rpc('get_platform_admin_stats').single(),
    supabase.rpc('admin_wau_mau', { p_weeks: 1 }),
    supabase.rpc('admin_group_stats').single(),
    supabase.rpc('list_pipeline_health'),
    supabase.rpc('list_public_groups'),
  ]);

  const platformStats = stats as PlatformStats | null;
  const thisWeek = ((wauMau as WauMauRow[] | null) ?? [])[0] ?? null;
  const groups = groupStats as GroupStats | null;
  const failingJobs = ((pipelineHealth as PipelineHealth[] | null) ?? []).filter((j) => j.open_failure_count > 0);

  const groupsToCheck = (publicGroups as PublicGroup[] | null) ?? [];
  const moderatorChecks = await Promise.all(
    groupsToCheck.map((g) => supabase.rpc('list_group_moderator_candidates', { p_group_id: g.id }))
  );
  const unmoderatedGroups = groupsToCheck.filter((_, i) => {
    const candidates = (moderatorChecks[i].data as ModeratorCandidate[] | null) ?? [];
    return !candidates.some((c) => c.role === 'moderator');
  });

  const totalActive = groups?.active_private_groups ?? 0;
  const totalPrivate = groups?.total_private_groups ?? 0;
  const filledTicks = totalPrivate > 0 ? Math.round((totalActive / totalPrivate) * 30) : 0;

  const timestamp = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  const hasAttention = failingJobs.length > 0 || (groups?.scheduled_for_deletion ?? 0) > 0 || unmoderatedGroups.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h1 className="text-[26px] font-extrabold sm:text-[34px] tracking-[-0.03em] text-ink">Overview</h1>
        <span className="text-[12.5px] text-faint">
          as of {timestamp} ET &middot; {dateLabel}
        </span>
      </div>

      <div className="overflow-hidden rounded-[26px] bg-ink px-5 pt-6 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-2.5 pb-5">
          <span className="h-2 w-2 rounded-full bg-signal" />
          <span className="text-[11px] font-bold tracking-[0.16em] text-signal uppercase">Platform, live</span>
        </div>
        <div className="grid grid-cols-2 gap-y-6 pb-[26px] md:grid-cols-4 md:gap-y-0">
          <div className="pr-6">
            <p className="font-mono text-[34px] leading-none tabular-nums sm:text-[48px] font-extrabold tracking-[-0.035em] text-surface">
              {formatTokens(platformStats?.active_groups ?? 0)}
            </p>
            <p className="mt-2 text-[11px] font-bold tracking-[0.14em] text-faint uppercase">Total groups</p>
          </div>
          <div className="pr-4 md:border-l md:border-dashed md:border-[rgba(107,140,255,0.3)] md:px-6">
            <p className="font-mono text-[34px] leading-none tabular-nums sm:text-[48px] font-extrabold tracking-[-0.035em] text-surface">{formatTokens(totalActive)}</p>
            <p className="mt-2 text-[11px] font-bold tracking-[0.14em] text-faint uppercase">Active groups</p>
          </div>
          <div className="pr-4 md:border-l md:border-dashed md:border-[rgba(107,140,255,0.3)] md:px-6">
            <p className="font-mono text-[34px] leading-none tabular-nums sm:text-[48px] font-extrabold tracking-[-0.035em] text-surface">
              {formatTokens(platformStats?.total_markets ?? 0)}
            </p>
            <p className="mt-2 text-[11px] font-bold tracking-[0.14em] text-faint uppercase">Markets</p>
          </div>
          <div className="pr-4 md:border-l md:border-dashed md:border-[rgba(107,140,255,0.3)] md:pl-6 md:pr-0">
            <p className="font-mono text-[34px] leading-none tabular-nums sm:text-[48px] font-extrabold tracking-[-0.035em] text-surface">
              {formatTokens(platformStats?.total_users ?? 0)}
            </p>
            <p className="mt-2 text-[11px] font-bold tracking-[0.14em] text-faint uppercase">Users</p>
          </div>
        </div>
        <div className="relative -mx-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-dashed border-[rgba(107,140,255,0.35)] px-5 py-3.5 sm:-mx-8 sm:px-8">
          <span className="absolute top-[-9px] left-[-9px] h-[18px] w-[18px] rounded-full bg-canvas" />
          <span className="absolute top-[-9px] right-[-9px] h-[18px] w-[18px] rounded-full bg-canvas" />
          <p className="text-[12.5px] text-faint">
            {groups?.scheduled_for_deletion ?? 0} group{groups?.scheduled_for_deletion === 1 ? '' : 's'} scheduled for deletion &middot;{' '}
            {groups?.deleted_last_30d ?? 0} deleted in the last 30 days
          </p>
          <Link href="/admin-tools#groups" className="text-[12.5px] font-bold text-on-ink">
            Review deletions &rarr;
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader className="flex items-center justify-between gap-3">
            <h2 className="text-[11px] font-bold tracking-[0.14em] text-faint uppercase">This week</h2>
            <Link href="/growth" className="text-[13px] font-bold text-signal-deep">
              Full growth dashboard &rarr;
            </Link>
          </CardHeader>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <p className="font-mono tabular-nums text-[38px] leading-none font-extrabold tracking-[-0.03em] text-ink">{formatTokens(thisWeek?.wau ?? 0)}</p>
              <p className="mt-1.5 text-xs font-bold tracking-[0.1em] text-faint uppercase">Weekly active</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-[38px] leading-none font-extrabold tracking-[-0.03em] text-ink">{formatTokens(thisWeek?.mau ?? 0)}</p>
              <p className="mt-1.5 text-xs font-bold tracking-[0.1em] text-faint uppercase">Monthly active</p>
            </div>
          </div>
          <p className="text-[12.5px] leading-[1.55] text-faint">
            Counted from mutation-type activity (joining/creating a group, starting or ending a season, creating a market, placing a
            bet) since this tracking shipped, not a full page-view log, so pure browsing sessions aren&apos;t counted here.
          </p>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-[11px] font-bold tracking-[0.14em] text-faint uppercase">Private group engagement</h2>
          </CardHeader>
          <div className="flex items-baseline gap-2">
            <p className="font-mono tabular-nums text-[38px] leading-none font-extrabold tracking-[-0.03em] text-ink">{formatTokens(totalActive)}</p>
            <p className="text-lg font-bold text-faint">/ {formatTokens(totalPrivate)} active</p>
          </div>
          <div className="flex gap-[3px]">
            {Array.from({ length: 30 }, (_, i) => (
              <span key={i} className={`h-[22px] flex-1 rounded-[3px] ${i < filledTicks ? 'bg-signal' : 'bg-tile'}`} />
            ))}
          </div>
          <p className="text-[12.5px] leading-[1.55] text-faint">
            &quot;Active&quot; means at least one market created and at least one bet placed in the same group in the last 14 days.
            Scoped to private groups only, Sports, Weather, and campus groups are pipeline-driven or directory-joined, not a signal of
            whether a real friend group is still coming back.
          </p>
        </Card>
      </div>

      {hasAttention && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {failingJobs.map((j) => (
            <div key={`${j.pipeline}-${j.job}`} className="flex flex-col gap-2.5 rounded-2xl border border-alert-line bg-surface p-[18px]">
              <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-alert uppercase">
                <AlertTriangleIcon className="h-3.5 w-3.5" />
                Failing
              </span>
              <p className="text-[15px] leading-[1.35] font-bold text-ink">
                {PIPELINE_LABEL[j.pipeline]} {JOB_LABEL[j.job]} job has {j.open_failure_count} stuck failure
                {j.open_failure_count === 1 ? '' : 's'}
              </p>
              <p className="text-[12.5px] text-faint">
                {j.last_run_at ? formatAgo(j.last_run_at) : 'no runs yet'}: {j.last_run_succeeded ?? 0} ok, {j.last_run_failed ?? 0} failed
                {j.last_failure_message ? `, ${j.last_failure_message}` : ''}
              </p>
              <Link href="/admin-tools#pipelines" className="text-[12.5px] font-bold text-signal-deep">
                Open pipelines &rarr;
              </Link>
            </div>
          ))}

          {(groups?.scheduled_for_deletion ?? 0) > 0 && (
            <div className="flex flex-col gap-2.5 rounded-2xl border border-signal-edge bg-surface p-[18px]">
              <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-signal-deep uppercase">
                <ClockIcon className="h-3.5 w-3.5" />
                Expiring
              </span>
              <p className="text-[15px] leading-[1.35] font-bold text-ink">
                {groups?.scheduled_for_deletion} group{groups?.scheduled_for_deletion === 1 ? '' : 's'} scheduled for deletion
              </p>
              <p className="text-[12.5px] text-faint">Deleted for good on schedule unless the owner restores it first.</p>
              <Link href="/admin-tools#groups" className="text-[12.5px] font-bold text-signal-deep">
                Review &rarr;
              </Link>
            </div>
          )}

          {unmoderatedGroups.map((g) => (
            <div key={g.id} className="flex flex-col gap-2.5 rounded-2xl border border-hairline bg-surface p-[18px]">
              <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
                <ShieldAlertIcon className="h-3.5 w-3.5" />
                Unmoderated
              </span>
              <p className="text-[15px] leading-[1.35] font-bold text-ink">{g.name} has no moderator</p>
              <p className="text-[12.5px] text-faint">
                {g.member_count} member{g.member_count === 1 ? '' : 's'}
              </p>
              <Link href="/admin-tools#groups" className="text-[12.5px] font-bold text-signal-deep">
                Assign &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
