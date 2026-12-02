'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/lib/actions/auth';
import { BrandTile } from '@/components/ui/BrandMark';
import { BarChartIcon, CalendarIcon, CloseIcon, GroupsIcon, SettingsIcon, SignOutIcon, TargetIcon, TicketIcon, UsersIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import type { PipelineStatus } from '@/lib/pipelineStatus';

const LINKS = [
  { href: '/', label: 'Overview', Icon: TargetIcon },
  { href: '/growth', label: 'Growth', Icon: BarChartIcon },
  { href: '/groups', label: 'Groups', Icon: GroupsIcon },
  { href: '/users', label: 'Users', Icon: UsersIcon },
  { href: '/billing', label: 'Billing', Icon: TicketIcon },
  { href: '/game-of-the-week', label: 'Game of the Week', Icon: CalendarIcon },
  { href: '/admin-tools', label: 'Admin tools', Icon: SettingsIcon },
];

const DOT_CLASS: Record<PipelineStatus, string> = {
  off: 'bg-dash',
  failing: 'bg-alert',
  stale: 'bg-faint',
  healthy: 'bg-gain',
  unknown: 'bg-dash',
};

const PIPELINE_NAME: Record<'sports' | 'weather', string> = { sports: 'Sports', weather: 'Weather' };

export interface SidebarPipeline {
  pipeline: 'sports' | 'weather';
  status: PipelineStatus;
  meta: string;
}

function Lockup() {
  return (
    <span className="flex items-center gap-2.5">
      <BrandTile size={30} />
      <span className="flex flex-col leading-[1.1]">
        <span className="text-[16px] font-extrabold tracking-[-0.035em] text-ink">barbets</span>
        <span className="text-[10px] font-bold tracking-[0.16em] text-faint uppercase">Admin</span>
      </span>
    </span>
  );
}

/** Nav list, pipelines and account, shared by the desktop column and the phone drawer. */
function SidebarBody({ email, pipelines, pathname }: { email: string; pipelines: SidebarPipeline[]; pathname: string }) {
  return (
    <>
      <nav className="flex-1 space-y-0.5 px-3">
        {LINKS.map(({ href, label, Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[14.5px] transition-colors',
                active ? 'bg-signal-wash font-bold text-signal' : 'font-semibold text-muted hover:bg-wash hover:text-ink'
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mx-3 mb-3 rounded-[18px] border border-hairline bg-wash p-3.5">
        <p className="mb-2.5 text-[10px] font-bold tracking-[0.14em] text-faint uppercase">Pipelines</p>
        {pipelines.map((p) => (
          <div key={p.pipeline} className="flex items-center gap-2 py-[3px]">
            <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${DOT_CLASS[p.status]}`} />
            <span className="flex-1 text-[13px] font-semibold text-ink">{PIPELINE_NAME[p.pipeline]}</span>
            <span className={cn('font-mono text-[11px]', p.status === 'failing' ? 'text-alert' : 'text-faint')}>{p.meta}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 border-t border-hairline px-[22px] py-4">
        <p className="truncate text-xs font-semibold text-muted">{email}</p>
        <form action={signOut}>
          <button type="submit" className="flex items-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink">
            <SignOutIcon className="h-3.5 w-3.5" />
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}

/**
 * Desktop (lg and up): a fixed left column. Below lg: a top bar with a menu button that opens the
 * same contents as a drawer, so every page is reachable on a phone. Client component so it can
 * read the current path for the active-link highlight and close the drawer on navigation.
 */
export function AdminSidebar({ email, pipelines }: { email: string; pipelines: SidebarPipeline[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <aside className="hidden h-full w-[248px] shrink-0 flex-col overflow-y-auto border-r border-hairline bg-surface lg:flex">
        <div className="px-[22px] pt-[26px] pb-6">
          <Lockup />
        </div>
        <SidebarBody email={email} pipelines={pipelines} pathname={pathname} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-hairline bg-surface px-4 py-3 lg:hidden">
        <Lockup />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-hairline bg-tile text-ink"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col overflow-y-auto border-r border-hairline bg-surface">
            <div className="flex items-center justify-between px-[22px] pt-5 pb-5">
              <Lockup />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-hairline bg-tile text-ink"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <SidebarBody email={email} pipelines={pipelines} pathname={pathname} />
          </aside>
        </div>
      )}
    </>
  );
}
