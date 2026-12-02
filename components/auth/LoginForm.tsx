'use client';

import { useActionState } from 'react';
import { signIn } from '@/lib/actions/auth';
import { Button } from '@/components/ui/Button';
import { TurnstileField } from '@/components/auth/TurnstileField';

const inputClasses =
  'w-full rounded-[14px] border border-hairline bg-surface px-4 py-3.5 text-base text-ink focus:border-2 focus:border-signal focus:shadow-[0_0_0_4px_rgba(45,85,245,0.08)] focus:outline-none';
const labelClasses = 'block text-[11px] font-bold tracking-[0.12em] text-faint uppercase';

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(signIn, null);

  return (
    <form action={formAction} className="flex flex-col gap-3.5">
      {state?.error && <p className="rounded-[14px] border border-alert-line bg-alert-bg px-3.5 py-2.5 text-sm text-alert">{state.error}</p>}
      <div className="flex flex-col gap-1.5">
        <label className={labelClasses}>Email</label>
        <input type="email" name="email" required autoComplete="email" className={inputClasses} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className={labelClasses}>Password</label>
        <input type="password" name="password" required autoComplete="current-password" className={inputClasses} />
      </div>
      <TurnstileField resetKey={state} />
      <Button type="submit" variant="accent" size="xl" disabled={isPending} className="mt-1.5 w-full">
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
