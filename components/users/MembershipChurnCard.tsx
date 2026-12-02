import type { MembershipChurn } from '@/lib/actions/users';

export function MembershipChurnCard({ churn }: { churn: MembershipChurn }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-alert-line bg-surface p-[16px]">
          <p className="font-mono tabular-nums text-[28px] leading-none font-extrabold tracking-[-0.02em] text-alert">
            {churn.early_churn_rate === null ? '—' : `${churn.early_churn_rate}%`}
          </p>
          <p className="mt-1.5 text-[11px] font-bold tracking-[0.08em] text-faint uppercase">Early churn</p>
          <p className="mt-1 text-[12px] text-muted">{churn.early_churn} left within 7 days of joining</p>
        </div>
        <div className="rounded-2xl border border-signal-line bg-surface p-[16px]">
          <p className="font-mono tabular-nums text-[28px] leading-none font-extrabold tracking-[-0.02em] text-signal-deep">
            {churn.late_churn_rate === null ? '—' : `${churn.late_churn_rate}%`}
          </p>
          <p className="mt-1.5 text-[11px] font-bold tracking-[0.08em] text-faint uppercase">Late churn</p>
          <p className="mt-1 text-[12px] text-muted">{churn.late_churn} left after 7+ days</p>
        </div>
      </div>
      <p className="text-[12.5px] text-faint">
        {churn.total_joins} joins in this window &middot; {churn.still_here} still active or dormant
      </p>
    </div>
  );
}
