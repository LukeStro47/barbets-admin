import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Hairline, not shadow (DESIGN.md rule 2). Padding steps down on a phone. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex min-w-0 flex-col gap-4 rounded-[24px] border border-hairline bg-surface p-4 sm:p-6', className)} {...props} />;
}

/** The title + description block every card on the dashboard opens with, `border-b` hairline
 *  included. Split from `Card` itself since a couple of cards (the growth charts) put a
 *  right-aligned figure in that header row instead of a plain title. */
export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('border-b border-row-rule pb-3.5', className)} {...props} />;
}

/** The small uppercase label above a section or a figure. */
export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-[10.5px] font-bold tracking-[0.1em] text-faint uppercase', className)} {...props} />;
}
