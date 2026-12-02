import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'accent' | 'outline' | 'danger';
type Size = 'sm' | 'md' | 'lg' | 'xl';

/** Mirrors the main app's components/ui/Button.tsx (DESIGN.md "Ledger"): 14px radius, never a
 *  pill, and the one CTA glow only on `accent`. */
const variantClasses: Record<Variant, string> = {
  primary: 'bg-ink text-surface hover:opacity-90 disabled:bg-disabled-bg disabled:text-disabled-ink',
  accent:
    'bg-signal text-surface shadow-[0_10px_20px_-10px_rgba(45,85,245,0.7)] hover:bg-signal-deep disabled:bg-disabled-bg disabled:text-disabled-ink disabled:shadow-none',
  outline: 'border border-edge bg-surface text-ink hover:bg-wash disabled:text-disabled-ink',
  danger: 'bg-alert text-surface hover:opacity-90 disabled:bg-alert-bg disabled:text-disabled-ink',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-[13px] font-semibold rounded-[11px]',
  md: 'px-4 py-2.5 text-sm font-semibold rounded-[14px]',
  /** The full-width form submit buttons on Admin tools and Billing. */
  lg: 'px-6 py-3.5 text-[15px] font-bold rounded-[14px]',
  /** The one CTA on a full-bleed screen (login). */
  xl: 'px-6 py-4 text-[17px] font-bold rounded-[14px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      className={cn('whitespace-nowrap transition-colors disabled:cursor-not-allowed', variantClasses[variant], sizeClasses[size], className)}
      {...props}
    />
  );
}
