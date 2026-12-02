/** Field styles shared by every admin form, matching the main app's components/ui/Field.tsx:
 *  14px radius, hairline border, a 2px signal border plus the soft focus ring on focus. */
export const inputClasses =
  'w-full rounded-[14px] border border-hairline bg-surface px-3.5 py-[11px] text-[15px] text-ink placeholder:text-disabled-ink focus:border-signal focus:shadow-[0_0_0_4px_rgba(45,85,245,0.08)] focus:outline-none';
export const selectClasses = `${inputClasses} font-semibold`;
export const labelClasses = 'block text-[11px] font-bold tracking-[0.1em] text-faint uppercase';
