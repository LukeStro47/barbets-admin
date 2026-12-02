import { requireAdmin } from '@/lib/requireAdmin';
import { Card, CardHeader, Eyebrow } from '@/components/ui/Card';
import { PaywallSwitchCard } from '@/components/billing/PaywallSwitchCard';
import { CompCodeForm, CompCodesTable } from '@/components/billing/CompCodes';
import { toActionError, friendlyMessage } from '@/lib/errors';
import type { CompCode, PaywallAdminState } from '@/lib/actions/billing';

function formatDay(iso: string) {
  return new Date(new Date(iso).getTime() - 1).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
}

/** Billing: the global paywall switch, the founder pack window, and comp codes. */
export default async function BillingPage() {
  const { supabase } = await requireAdmin();

  const [stateRes, codesRes] = await Promise.all([supabase.rpc('get_paywall_admin_state').maybeSingle(), supabase.rpc('list_comp_codes')]);
  const state = stateRes.data as PaywallAdminState | null;
  const codes = (codesRes.data ?? []) as CompCode[];
  const loadError = stateRes.error ?? codesRes.error;

  return (
    <>
      <div>
        <h1 className="text-[26px] font-extrabold tracking-[-0.03em] text-ink sm:text-[34px]">Billing</h1>
        <p className="mt-1 text-[13.5px] text-muted">The paywall switch, the founder pack, and free group codes.</p>
      </div>

      {loadError && (
        <p className="rounded-[18px] border border-alert-line bg-alert-bg px-4 py-3 text-sm text-alert">
          Couldn&apos;t load billing: {friendlyMessage(toActionError(loadError))}. If it says a function doesn&apos;t exist, the
          20261202100000 migration hasn&apos;t been pushed to this database yet.
        </p>
      )}

      {state && (
        <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardHeader>
              <h2 className="mb-1 text-lg font-bold tracking-[-0.015em] text-ink">Paywall</h2>
              <p className="text-[13.5px] leading-[1.55] text-muted">One switch for every private group. Public groups are never charged.</p>
            </CardHeader>
            <PaywallSwitchCard state={state} />
          </Card>

          <Card>
            <CardHeader>
              <h2 className="mb-1 text-lg font-bold tracking-[-0.015em] text-ink">Founder pack</h2>
              <p className="text-[13.5px] leading-[1.55] text-muted">Sold in the app only. Price lives in App Store Connect and the Play Console.</p>
            </CardHeader>
            <dl className="flex flex-col">
              <div className="flex items-baseline justify-between border-b border-row-rule py-2.5">
                <dt className="text-[13px] text-muted">Status</dt>
                <dd className={state.founder_pack_on_sale ? 'text-[13.5px] font-bold text-gain' : 'text-[13.5px] font-bold text-muted'}>
                  {state.founder_pack_on_sale ? 'On sale' : 'Closed'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-b border-row-rule py-2.5">
                <dt className="text-[13px] text-muted">Unlocks per pack</dt>
                <dd className="font-mono text-[14px] font-semibold text-ink tabular-nums">{state.founder_pack_credits}</dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[13px] text-muted">Last day to buy</dt>
                <dd className="font-mono text-[13.5px] font-medium text-ink">{formatDay(state.founder_pack_closes_at)}</dd>
              </div>
            </dl>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader>
            <h2 className="mb-1 text-lg font-bold tracking-[-0.015em] text-ink">Make a comp code</h2>
            <p className="text-[13.5px] leading-[1.55] text-muted">
              Anyone in a group enters it on the unlock screen. Each use unlocks one group for good.
            </p>
          </CardHeader>
          <CompCodeForm />
        </Card>

        <Card>
          <CardHeader className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold tracking-[-0.015em] text-ink">Codes</h2>
            <Eyebrow>
              <span className="font-mono">{codes.length}</span> total
            </Eyebrow>
          </CardHeader>
          <CompCodesTable codes={codes} />
        </Card>
      </div>
    </>
  );
}
