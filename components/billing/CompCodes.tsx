'use client';

import { useState, useTransition } from 'react';
import { createGroupCompCode, type CompCode } from '@/lib/actions/billing';
import { Button } from '@/components/ui/Button';
import { inputClasses, labelClasses } from '@/lib/formStyles';
import { cn } from '@/lib/cn';

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
}

/**
 * Makes a code that unlocks one group per use (credit codes stay SQL-editor only). Codes are a
 * free courtesy for partners and must never be sold: an unlock bought outside in-app purchase
 * breaks App Store and Play policy.
 */
export function CompCodeForm() {
  const [label, setLabel] = useState('');
  const [uses, setUses] = useState('1');
  const [expires, setExpires] = useState('');
  const [made, setMade] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMade(null);
    setCopied(false);
    // A date input gives a calendar day; the code works through the end of that day, Eastern.
    const expiresAt = expires ? new Date(`${expires}T23:59:59-05:00`).toISOString() : null;
    startTransition(async () => {
      const result = await createGroupCompCode({ label: label.trim(), maxUses: Number(uses) || 0, expiresAt });
      if (result.error) return setError(result.error);
      setMade(result.data ?? null);
      setLabel('');
      setUses('1');
      setExpires('');
    });
  }

  async function copy() {
    if (!made) return;
    await navigator.clipboard.writeText(made);
    setCopied(true);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div>
        <label htmlFor="cc-label" className={labelClasses}>
          Who it&apos;s for
        </label>
        <input id="cc-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Rutgers Barstool night" required maxLength={120} className={cn(inputClasses, 'mt-1.5')} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="cc-uses" className={labelClasses}>
            Groups it can unlock
          </label>
          <input id="cc-uses" type="number" min={1} max={1000} value={uses} onChange={(e) => setUses(e.target.value)} required className={cn(inputClasses, 'mt-1.5 font-mono')} />
        </div>
        <div>
          <label htmlFor="cc-exp" className={labelClasses}>
            Expires (optional)
          </label>
          <input id="cc-exp" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className={cn(inputClasses, 'mt-1.5 font-mono')} />
        </div>
      </div>
      {error && <p className="rounded-[14px] border border-alert-line bg-alert-bg px-3.5 py-2.5 text-sm text-alert">{error}</p>}
      {made && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-signal-line bg-signal-wash px-4 py-3">
          <span>
            <span className="block text-[10.5px] font-bold tracking-[0.1em] text-faint uppercase">New code</span>
            <span className="mt-1 block font-mono text-[17px] font-semibold tracking-[0.04em] break-all text-ink select-all">{made}</span>
          </span>
          <Button type="button" variant="outline" size="sm" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      )}
      <Button type="submit" variant="primary" size="lg" disabled={isPending || !label.trim()} className="w-full">
        {isPending ? 'Making the code…' : 'Make a group code'}
      </Button>
      <p className="text-[12px] leading-[1.5] text-faint">Free courtesy only. Never sell or trade a code: that would be an unlock bought outside the app stores.</p>
    </form>
  );
}

export function CompCodesTable({ codes }: { codes: CompCode[] }) {
  if (codes.length === 0) return <p className="text-sm text-faint">No codes yet.</p>;
  const now = Date.now();
  return (
    <div className="-mx-4 overflow-x-auto sm:mx-0">
      <table className="w-full min-w-[560px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-hairline text-[10.5px] font-bold tracking-[0.1em] text-faint uppercase">
            <th className="px-4 py-2.5 font-bold sm:pl-0">Code</th>
            <th className="px-3 py-2.5 font-bold">For</th>
            <th className="px-3 py-2.5 text-right font-bold">Used</th>
            <th className="px-3 py-2.5 font-bold">Expires</th>
            <th className="px-4 py-2.5 font-bold sm:pr-0">Made</th>
          </tr>
        </thead>
        <tbody>
          {codes.map((c) => {
            const expired = c.expires_at != null && new Date(c.expires_at).getTime() < now;
            const usedUp = c.uses >= c.max_uses;
            return (
              <tr key={c.code} className="border-b border-row-rule last:border-b-0">
                <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap text-ink select-all sm:pl-0">{c.code}</td>
                <td className="max-w-[240px] truncate px-3 py-3 text-ink">
                  {c.label}
                  {c.grants_credits != null && <span className="ml-1.5 text-[11.5px] text-faint">(adds {c.grants_credits} credits)</span>}
                </td>
                <td className={cn('px-3 py-3 text-right font-mono whitespace-nowrap tabular-nums', usedUp ? 'text-faint' : 'text-ink')}>
                  {c.uses}/{c.max_uses}
                </td>
                <td className={cn('px-3 py-3 font-mono whitespace-nowrap', expired ? 'text-alert' : 'text-muted')}>
                  {c.expires_at ? formatDay(c.expires_at) : 'Never'}
                </td>
                <td className="px-4 py-3 font-mono whitespace-nowrap text-muted sm:pr-0">{formatDay(c.created_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
