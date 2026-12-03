import { cn } from "~/utils/cn"

/**
 * The walk-in's entrance: a person walking into an open door (Yotaro
 * 2026-12-02). Staff read the restock screen outside the walk-in, then go in
 * and look for the cabinet, so the entrance is their landmark. Lucide's
 * DoorOpen alone was not read as a door by Yuki or Federico (2026-11-30), and
 * neither Lucide nor Material Symbols has a person entering a door, so this
 * combines Material Symbols' `directions_walk` and `door_open` (outlined,
 * weight 400). The person is about 85% of the door's height, small enough to
 * walk through it, and stands close to it. The view box is cropped to the
 * door's top and the floor (27 × 18), so the icon's height is the door's:
 * set it to the cabinets' height (Yotaro 2026-12-02). `mirrored` turns the
 * person to walk in from the right.
 */
export function WalkInEntranceIcon({
  className,
  mirrored = false,
}: {
  className?: string
  mirrored?: boolean
}) {
  return (
    <svg
      aria-hidden
      className={cn("shrink-0", mirrored && "-scale-x-100", className)}
      fill="currentColor"
      viewBox="0 3 27 18"
    >
      <path
        d="M7,23L9.8,8.9L8,9.6V13H6V8.3l5.05-2.15Q11.4,6 11.79,5.97t0.74,0.1t0.66,0.35T13.7,7l1,1.6q0.65,1.05 1.76,1.72T19,11v2q-1.75,0-3.13-0.73t-2.35-1.85L12.9,13.5l2.1,2V23H13V16.5l-2.1-1.6L9.1,23H7ZM12.09,4.91Q11.5,4.32 11.5,3.5q0-0.83 0.59-1.41T13.5,1.5t1.41,0.59T15.5,3.5q0,0.82-0.59,1.41T13.5,5.5T12.09,4.91Z"
        transform="translate(-3.8 4.62) scale(0.712)"
      />
      <path
        d="M11,13q0.43,0 0.71-0.29Q12,12.43 12,12t-0.29-0.71T11,11t-0.71,0.29T10,12t0.29,0.71T11,13ZM7,21V19l6-1V6.88Q13,6.5 12.78,6.2T12.2,5.85L7,5V3l5.5,0.9q1.1,0.2 1.8,1.03T15,6.85v12.8L7,21ZM3,21V19H5V5Q5,4.15 5.59,3.57T7,3H17q0.85,0 1.43,0.57T19,5V19h2v2H3Zm4-2H17V5H7V19Z"
        transform="translate(5.5 0)"
      />
    </svg>
  )
}
