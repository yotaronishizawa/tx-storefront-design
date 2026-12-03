import { Fragment } from "react"

import { cn } from "~/utils/cn"

import { Button } from "./button"
import { WalkInEntranceIcon } from "./walk-in-entrance-icon"

/**
 * The walk-in's cabinets as picture tabs after its entrance (Yotaro 2026-11-25,
 * fixed as a design-system part 2026-11-26 so it no longer drifts between
 * screens): each a rounded block with four boards, the one shown dark with a
 * bar under it. A dot at a cabinet's top right marks it: red for a red lane,
 * which always wins, else black; no count. As many tabs as the store has
 * cabinets, no placeholders (Yotaro 2026-11-26). Without
 * `onSelect` the tabs only show where (the red lane's screen), and are not
 * faded. One floor line runs under the entrance and the cabinets, so they
 * read as one walk-in (Yotaro 2026-12-02), choosable or not; no bar under the
 * shown cabinet, which is dark (Yotaro 2026-12-03).
 * A red line from the cabinet down to its map was tried the same day and
 * dropped: with the floor, it was not needed.
 * The entrance is a person walking into a door, as tall as the cabinets
 * (Yotaro 2026-12-02; the door alone was not read as one), where the store's
 * walk-in door is: `entranceAt` cabinets from the left. At the right end the
 * person walks in from the right.
 */
export function CabinetIconTabs({
  cabinets,
  current,
  entranceAt = 0,
  errorCabinets,
  label = (cabinet) => String(cabinet),
  markedCabinets,
  onSelect,
}: {
  /** The store's cabinet numbers, left to right as staff face them. One tab each. */
  cabinets: readonly number[]
  current?: number
  /**
   * Where the walk-in's door is, as the number of cabinets left of it: 0 at
   * the left end, `cabinets.length` at the right end. The store's setting.
   */
  entranceAt?: number
  /** Cabinets with a red lane: a red dot, over a black one. */
  errorCabinets?: ReadonlySet<number>
  /** The accessible name of a tab. */
  label?: (cabinet: number) => string
  /** Cabinets to point out (e.g. where a drink was put): a black dot. */
  markedCabinets?: ReadonlySet<number>
  onSelect?: (cabinet: number) => void
}) {
  const entrance = Math.min(
    Math.max(0, Math.round(entranceAt)),
    cabinets.length
  )
  // As tall as a cabinet tile (h-13); 1px down, as the tab's border puts the tile.
  // The same gray as a cabinet not shown (Yotaro 2026-12-02), so only the
  // shown cabinet is dark.
  const entranceIcon = (
    <WalkInEntranceIcon
      className="mt-px h-13 w-[78px] text-[#d4d4d4]"
      mirrored={entrance > 0 && entrance === cabinets.length}
    />
  )
  return (
    <div
      className="relative flex items-start gap-2.5 text-primary"
      role="tablist"
    >
      {/* The walk-in's floor, just under the cabinets (not over them) and the
          door, in their gray: only the shown cabinet is dark (Yotaro
          2026-12-02). 4.5px (Yotaro 2026-12-03, between 3px and 6px, the door icon's own floor, as 3px gray seemed hard to
          see. Choosable tabs have it too, and no bar: the dark cabinet says
          which is shown (Yotaro 2026-12-03). */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-[53px] h-[4.5px] bg-[#d4d4d4]"
      />
      {cabinets.map((cabinet, index) => {
        const on = cabinet === current
        const error = errorCabinets?.has(cabinet)
        const marked = error || markedCabinets?.has(cabinet)
        return (
          <Fragment key={cabinet}>
            {index === entrance && entranceIcon}
            <Button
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
                  "relative flex h-13 w-10 flex-col justify-evenly rounded-sm px-1.25",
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
              {/* Room under the tile for the floor (the bar's old place). */}
              <span className="h-1 w-11" />
            </Button>
          </Fragment>
        )
      })}
      {entrance === cabinets.length && entranceIcon}
    </div>
  )
}
