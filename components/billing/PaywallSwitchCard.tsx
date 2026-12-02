'use client';

import { useState, useTransition } from 'react';
import { setPaywallEnforced, type PaywallAdminState } from '@/lib/actions/billing';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { inputClasses } from '@/lib/formStyles';
import { cn } from '@/lib/cn';

const CONFIRM_WORD = 'PAYWALL';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET';
}

function Figure({ label, value, tone }: { label: string; value: number; tone?: 'alert' }) {
  return (
    <div className="min-w-0 rounded-[18px] border border-hairline bg-wash px-4 py-3">
      <p className={cn('font-mono text-[22px] leading-none font-semibold tabular-nums', tone === 'alert' && value > 0 ? 'text-alert' : 'text-ink')}>{value}</p>
      <p className="mt-1.5 text-[10.5px] font-bold tracking-[0.1em] text-faint uppercase">{label}</p>
    </div>
  );
}

/**
 * The global paywall switch. Turning it on is the one hard-to-undo action in this console (it
 * stamps groups grandfathered for good), so it asks for a typed word, not just a click. Turning it
 * off is a plain confirm: it's the emergency lever.
 */
export function PaywallSwitchCard({ state }: { state: PaywallAdminState }) {
  const [confirming, setConfirming] = useState<null | boolean>(null);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const on = state.paywall_enforced;

  function apply() {
    if (confirming === null) return;
    const next = confirming;
    setError(null);
    startTransition(async () => {
      const result = await setPaywallEnforced(next);
      if (result.error) {
        setError(result.error);
      } else {
        setNotice(next ? `Paywall on. ${result.data} group${result.data === 1 ? '' : 's'} grandfathered.` : 'Paywall off. Every group is free until you turn it back on.');
      }
      setConfirming(null);
      setTyped('');
    });
  }

  const onExplainer = !state.ever_enabled
    ? 'Every group that exists right now stays free for good. Groups created after this get 2 free markets, then need an unlock.'
    : `Groups created since it was switched off${state.paywall_disabled_at ? ` (${formatDate(state.paywall_disabled_at)})` : ''} stay free for good. Groups made while it was on before are still locked, as they were.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={cn('h-2.5 w-2.5 rounded-full', on ? 'bg-gain' : 'bg-dash')} />
          <span className="text-[17px] font-extrabold tracking-[-0.015em] text-ink">{on ? 'Paywall is on' : 'Paywall is off'}</span>
        </div>
        <Button type="button" variant={on ? 'outline' : 'accent'} onClick={() => setConfirming(!on)} disabled={isPending}>
          {on ? 'Turn off' : 'Turn on paywall'}
        </Button>
      </div>

      <p className="text-[13.5px] leading-[1.55] text-muted">
        {on
          ? `Groups created before ${formatDate(state.grandfather_cutoff)} are free for good. Newer private groups get ${state.free_market_limit} free markets, then need a $1.99 unlock, a credit, or a comp code.`
          : state.ever_enabled
            ? `Switched off${state.paywall_disabled_at ? ` ${formatDate(state.paywall_disabled_at)}` : ''}. Every group can make unlimited markets and use seasons right now.`
            : 'Never switched on. Every group can make unlimited markets and use seasons right now.'}
      </p>

      {notice && <p className="rounded-[14px] border border-gain-line bg-gain-bg px-3.5 py-2.5 text-sm font-semibold text-gain">{notice}</p>}
      {error && <p className="rounded-[14px] border border-alert-line bg-alert-bg px-3.5 py-2.5 text-sm text-alert">{error}</p>}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Figure label="Grandfathered" value={state.grandfathered_groups} />
        <Figure label="Paid" value={state.paid_groups} />
        <Figure label="Comped" value={state.comped_groups} />
        <Figure label="Locked now" value={state.locked_groups} tone="alert" />
      </div>
      <p className="text-[12px] text-faint">
        Out of <span className="font-mono text-muted">{state.private_groups}</span> private groups. &quot;Locked now&quot; is groups with no unlock that the
        paywall currently applies to.
      </p>

      {confirming !== null && (
        <Modal onClose={() => (isPending ? null : setConfirming(null))}>
          <p className="font-display text-lg font-extrabold tracking-[-0.015em] text-ink">{confirming ? 'Turn the paywall on?' : 'Turn the paywall off?'}</p>
          <p className="text-sm leading-[1.55] text-muted">
            {confirming
              ? onExplainer
              : 'Every group, locked or not, can make unlimited markets and turn on seasons until you switch it back on. Nobody loses an unlock they paid for.'}
          </p>
          {confirming && (
            <label className="block">
              <span className="text-[12.5px] text-muted">
                Type <span className="font-mono font-semibold text-ink">{CONFIRM_WORD}</span> to confirm
              </span>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus autoCapitalize="characters" className={cn(inputClasses, 'mt-1.5 font-mono')} />
            </label>
          )}
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setConfirming(null)} disabled={isPending}>
              Cancel
            </Button>
            <Button
              type="button"
              variant={confirming ? 'accent' : 'danger'}
              className="flex-1"
              disabled={isPending || (confirming && typed.trim().toUpperCase() !== CONFIRM_WORD)}
              onClick={apply}
            >
              {isPending ? 'Working…' : confirming ? 'Turn on' : 'Turn off'}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
