'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { runRpc, toActionError, friendlyMessage, type ActionResult } from '@/lib/errors';

/**
 * The paywall switch and comp codes. All four RPCs are is_platform_admin()-gated in the shared
 * database (BarBets repo, supabase/migrations/20261202100000_admin_billing_console.sql; see
 * "Paywall & billing" in that repo's ARCHITECTURE.md for why off-then-on is safe).
 */

export interface PaywallAdminState {
  paywall_enforced: boolean;
  grandfather_cutoff: string;
  paywall_disabled_at: string | null;
  ever_enabled: boolean;
  free_market_limit: number;
  founder_pack_on_sale: boolean;
  founder_pack_closes_at: string;
  founder_pack_credits: number;
  private_groups: number;
  grandfathered_groups: number;
  paid_groups: number;
  comped_groups: number;
  locked_groups: number;
}

export interface CompCode {
  code: string;
  label: string;
  max_uses: number;
  uses: number;
  expires_at: string | null;
  grants_credits: number | null;
  created_at: string;
}

/** Returns how many groups were stamped grandfathered (0 when turning off). */
export async function setPaywallEnforced(enforced: boolean): Promise<ActionResult<number>> {
  const supabase = await createClient();
  const result = await runRpc<number>(await supabase.rpc('set_paywall_enforced', { p_enforced: enforced }));
  if (!result.error) revalidatePath('/billing');
  return result;
}

export async function createGroupCompCode(input: { label: string; maxUses: number; expiresAt: string | null }): Promise<ActionResult<string>> {
  const supabase = await createClient();
  const result = await runRpc<string>(
    await supabase.rpc('create_group_comp_code', { p_label: input.label, p_max_uses: input.maxUses, p_expires_at: input.expiresAt })
  );
  if (!result.error) revalidatePath('/billing');
  return result;
}

/** Table-returning, so not through runRpc() (which keeps only the first row). */
export async function listCompCodes(): Promise<ActionResult<CompCode[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('list_comp_codes');
  if (error) return { error: friendlyMessage(toActionError(error)) };
  return { data: (data ?? []) as CompCode[] };
}
