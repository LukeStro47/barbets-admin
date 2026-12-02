import type { GroupLifecycleState } from '@/lib/actions/groups';
import type { UserEngagementSegment } from '@/lib/actions/users';

/** Semantic color per state, separate from the signal-blue accent — a scannable
 *  good/warning/critical read at a glance, not a decorative palette choice. */
export const GROUP_STATE_LABEL: Record<GroupLifecycleState, string> = {
  new: 'New',
  active: 'Active',
  cooling: 'Cooling',
  stale: 'Stale',
  winding_down: 'Winding down',
  intermission: 'Intermission',
  scheduled_for_deletion: 'Scheduled for deletion',
  dormant: 'Dormant',
};

export const GROUP_STATE_BADGE: Record<GroupLifecycleState, string> = {
  new: 'bg-signal-tint text-signal-deep',
  active: 'bg-gain-bg text-gain',
  cooling: 'bg-signal-tint text-signal-deep',
  stale: 'bg-alert-bg text-alert',
  winding_down: 'bg-rule text-muted',
  intermission: 'bg-rule text-muted',
  scheduled_for_deletion: 'bg-alert-bg text-alert',
  dormant: 'bg-tile text-faint',
};

export const USER_SEGMENT_LABEL: Record<UserEngagementSegment, string> = {
  new: 'New',
  power: 'Power',
  casual: 'Casual',
  at_risk: 'At risk',
  dormant: 'Dormant',
  churned: 'Churned',
};

export const USER_SEGMENT_BADGE: Record<UserEngagementSegment, string> = {
  new: 'bg-signal-tint text-signal-deep',
  power: 'bg-gain-bg text-gain',
  casual: 'bg-rule text-muted',
  at_risk: 'bg-signal-tint text-signal-deep',
  dormant: 'bg-tile text-faint',
  churned: 'bg-alert-bg text-alert',
};
