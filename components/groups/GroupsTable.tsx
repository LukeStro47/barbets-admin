import Link from 'next/link';
import type { GroupLifecycleRow } from '@/lib/actions/groups';
import { GROUP_STATE_BADGE, GROUP_STATE_LABEL } from '@/lib/lifecycleLabels';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function GroupsTable({ rows }: { rows: GroupLifecycleRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-faint">No private groups yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="border-b border-hairline text-[11px] font-bold tracking-[0.1em] text-faint uppercase">
            <th className="py-2 pr-3">Group</th>
            <th className="px-3 py-2">State</th>
            <th className="px-3 py-2 text-right">Members</th>
            <th className="px-3 py-2 text-right">Created</th>
            <th className="py-2 pl-3 text-right">Deletion</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.group_id} className="border-b border-row-rule last:border-0">
              <td className="py-2.5 pr-3">
                <Link href={`/groups/${r.group_id}`} className="font-bold text-ink hover:text-signal-deep">
                  {r.group_name}
                </Link>
              </td>
              <td className="px-3 py-2.5">
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.06em] uppercase ${GROUP_STATE_BADGE[r.lifecycle_state]}`}>
                  {GROUP_STATE_LABEL[r.lifecycle_state]}
                </span>
              </td>
              <td className="px-3 py-2.5 text-right text-muted">{r.member_count}</td>
              <td className="px-3 py-2.5 text-right text-muted">{formatDate(r.created_at)}</td>
              <td className="py-2.5 pl-3 text-right text-alert">{r.deletion_scheduled_at ? formatDate(r.deletion_scheduled_at) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
