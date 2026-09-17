/** Text nav pills (Scan, Library, Sign in). */
export const NAV_TEXT_PILL =
  "inline-flex h-7 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium text-white transition";

/** Compact ⋮ menu trigger — same height, narrower width. */
export const NAV_ICON_PILL =
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full p-0 text-white transition";

export function navControlState(active: boolean): string {
  return active ? "bg-slate-900" : "bg-slate-700 hover:bg-slate-800";
}
