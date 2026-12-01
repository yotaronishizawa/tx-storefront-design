import type { SVGProps } from "react"

/**
 * A bottle lying on the floor: a drink that fell over in a lane (not on the
 * floor of the walk-in, which is an obstacle). Drawn on lucide's 24px grid
 * with a 2px stroke so it sits with the other detector icons (2026-10-16).
 */
export function FallenDrinkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* Kept to the upper left: the band and panel put a "!" bottom right. */}
      <path d="M2 17.5h15" />
      <path d="M4 7.5h8l2.5 2H17v3h-2.5l-2.5 2H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5Z" />
      <path d="M6.5 7.5v7M10 7.5v7" />
      <path d="M17 9.25h2.5v3.5H17" />
    </svg>
  )
}
