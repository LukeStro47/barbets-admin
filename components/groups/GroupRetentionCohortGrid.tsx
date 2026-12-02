import type { GroupCohortRow } from '@/lib/actions/groups';

function formatCohort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Same sequential ramp and layout as the user retention grid (components/growth/RetentionCohortGrid.tsx),
 *  one level up: cohort = group creation week instead of signup week, "active" = any market or
 *  bet event that week instead of any lifecycle_events row. */
const RAMP = ['#86b6ef', '#6da7ec', '#5598e7', '#3987e5', '#2a78d6', '#256abf', '#1c5cab', '#184f95', '#104281', '#0d366b'];

function rampColor(pct: number): string {
  const idx = Math.min(RAMP.length - 1, Math.floor((pct / 100) * RAMP.length));
  return RAMP[Math.max(0, idx)];
}

function textColorFor(pct: number): string {
  return pct < 20 ? '#0c1018' : '#ffffff';
}

export function GroupRetentionCohortGrid({ rows }: { rows: GroupCohortRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-faint">No cohort data yet.</p>;
  }

  const cohortWeeks = [...new Set(rows.map((r) => r.cohort_week))].sort((a, b) => b.localeCompare(a));
  const maxOffset = Math.max(...rows.map((r) => r.weeks_since_creation));
  const byCell = new Map(rows.map((r) => [`${r.cohort_week}:${r.weeks_since_creation}`, r]));
  const sizeByCohort = new Map(rows.map((r) => [r.cohort_week, r.cohort_size]));

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-xs">
        <thead>
          <tr>
            <th className="sticky left-0 bg-surface px-1 text-left font-semibold text-muted">Cohort</th>
            <th className="px-1 text-left font-semibold text-muted">Size</th>
            {Array.from({ length: maxOffset + 1 }, (_, i) => (
              <th key={i} className="px-1 text-center font-semibold text-muted">
                W{i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohortWeeks.map((week) => (
            <tr key={week}>
              <td className="sticky left-0 whitespace-nowrap bg-surface px-1 font-semibold text-ink">{formatCohort(week)}</td>
              <td className="px-1 text-muted">{sizeByCohort.get(week)}</td>
              {Array.from({ length: maxOffset + 1 }, (_, offset) => {
                const cell = byCell.get(`${week}:${offset}`);
                if (!cell) return <td key={offset} className="rounded-[5px] bg-wash px-1 py-[7px] text-center text-dash">—</td>;
                const pct = cell.cohort_size > 0 ? Math.round((cell.active_groups / cell.cohort_size) * 100) : 0;
                return (
                  <td
                    key={offset}
                    className="rounded-[5px] px-1 py-[7px] text-center font-bold"
                    style={{ backgroundColor: rampColor(pct), color: textColorFor(pct) }}
                    title={`${cell.active_groups} of ${cell.cohort_size} active`}
                  >
                    {pct}%
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
