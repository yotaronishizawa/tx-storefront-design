import { cn } from "~/utils/cn"

/**
 * Roll curtain, drawn on lucide's 24px grid and stroke so it sits beside
 * lucide icons, filling the grid: no up/down arrow, so the curtain itself
 * reads larger (Yotaro 2026-12-01). Lucide has no roll curtain (Blinds reads
 * as slatted blinds).
 */
export function CurtainIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", className)}
    >
      <rect x="2" y="2" width="20" height="4" rx="2" />
      <path d="M4.5 6v14h15V6" />
      {/* The hem bar and its pull: a blind, not a bin. */}
      <path d="M4.5 16.5h15M12 20v2" />
    </svg>
  )
}
