import { DoorOpen } from "lucide-react"

import { cn } from "~/utils/cn"

import { Button } from "./button"

/**
 * The walk-in's cabinets as picture tabs after the door (Yotaro 2026-11-25,
 * fixed as a design-system part 2026-11-26 so it no longer drifts between
 * screens): each a rounded block with four boards, the one shown dark with a
 * bar under it. A dot at a cabinet's top right marks it: red for a red lane,
 * which always wins, else black; no count. As many tabs as the store has
 * cabinets, no placeholders (Yotaro 2026-11-26). Without
 * `onSelect` the tabs only show where (the red lane's screen), and are not
 * faded.
 */
export function CabinetIconTabs({
  cabinets,
  current,
  errorCabinets,
  label = (cabinet) => String(cabinet),
  markedCabinets,
  onSelect,
}: {
  /** The store's cabinet numbers, left to right as staff face them. One tab each. */
  cabinets: readonly number[]
  current?: number
  /** Cabinets with a red lane: a red dot, over a black one. */
  errorCabinets?: ReadonlySet<number>
  /** The accessible name of a tab. */
  label?: (cabinet: number) => string
  /** Cabinets to point out (e.g. where a drink was put): a black dot. */
  markedCabinets?: ReadonlySet<number>
  onSelect?: (cabinet: number) => void
}) {
  return (
    <div className="flex items-start gap-2.5" role="tablist">
      <DoorOpen
        aria-hidden
        className="mt-2.5 size-8 text-primary"
        strokeWidth={2}
      />
      {cabinets.map((cabinet) => {
        const on = cabinet === current
        const error = errorCabinets?.has(cabinet)
        const marked = error || markedCabinets?.has(cabinet)
        return (
          <Button
            key={cabinet}
            aria-disabled={!onSelect}
            aria-label={label(cabinet)}
            aria-selected={on}
            className="flex flex-col items-center gap-1"
            role="tab"
            size="unstyled"
            type="button"
            variant="unstyled"
            onClick={() => onSelect?.(cabinet)}
          >
            <span
              className={cn(
                // About 3/4 of the 2026-11-25 size, so the red lane fits unscrolled
                // (Yotaro 2026-11-30).
                "relative flex h-13 w-10 flex-col justify-evenly rounded-md px-1.25",
                on ? "bg-[#525252]" : "bg-[#d4d4d4]"
              )}
            >
              {Array.from({ length: 4 }, (_, board) => (
                <span
                  key={board}
                  className={cn(
                    "h-0.5 rounded-full",
                    on ? "bg-white/60" : "bg-white"
                  )}
                />
              ))}
              {marked && (
                <span
                  className={cn(
                    "absolute -top-1.5 -right-1.5 size-4 rounded-full border-2 border-(--background-color-subtle)",
                    error ? "bg-error" : "bg-inverse"
                  )}
                />
              )}
            </span>
            <span
              className={cn(
                "h-1 w-11 rounded-full",
                on ? "bg-inverse" : "bg-transparent"
              )}
            />
          </Button>
        )
      })}
    </div>
  )
}
