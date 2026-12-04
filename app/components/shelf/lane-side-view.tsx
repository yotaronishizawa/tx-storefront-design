import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"

import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import {
  getEqualAreaScale,
  ProductThumb,
} from "~/components/product/product-thumb"
import { getSkuHeightRatio } from "~/model/sku"
import { cn } from "~/utils/cn"

/** The divider plate seen from the side, in a 712 × 48 box: long and flat at
 * the back, sloping down to the front like a trapezoid. */
const PLATE =
  "M4 48 L708 48 Q712 48 712 44 L712 4 Q712 0 708 0 L169 0 Q163 0 158 2 L4 28 Q0 29.5 0 33 L0 44 Q0 48 4 48 Z"
/** The plate's three holes, as a real plate has (Yotaro 2026-11-19). */
const HOLES: [number, number][] = [
  [230, 330],
  [400, 500],
  [570, 670],
]

/**
 * A red lane's contents as staff are to put them, drawn as the lane seen from
 * the side (Yotaro 2026-11-19): the drinks standing in the order they stand,
 * the front at the left, on a silver divider plate and a black floor, as the
 * real lane is, so it reads as the lane and which end is the front. The plate
 * covers about the bottom third of each drink. The plate is not red, as the
 * real one is not; the red is the pale panel around the contents and its
 * border, where the line from the shelf front ends (`data-beam-target`).
 */
export function LaneSideView({
  renderDrink,
  skuById,
  tone = "error",
  wanted,
}: {
  /** Wraps each drink, e.g. to make it choosable; gets the drawn picture. */
  renderDrink?: (skuId: string, index: number, picture: ReactNode) => ReactNode
  skuById: Map<string, Sku>
  /**
   * "neutral" for the same lane drawing outside a red lane (the restock
   * undo, Yotaro 2026-11-25: the same UI as the red lane's, in black).
   */
  tone?: "error" | "neutral" | "restock"
  /** Front first, as the lane is filled. */
  wanted: string[]
}) {
  const { t } = useTranslation("app")
  // Every drink the same size (Yotaro 2026-11-26), by the shared rule.
  const ratio = (skuId: string) =>
    getSkuHeightRatio(skuById.get(skuId), skuById.values())
  // The plate covers a third of a can, the lowest a drink is drawn (a can's
  // picture is about 0.54 as wide as tall; drawn by equal area).
  const shortest = getEqualAreaScale(0.54)
  // A long lane (12 cans and more) does not fit at the drawn size; then every
  // drink is drawn smaller by the same factor so all of them show, instead of
  // the last ones being cut off (Yotaro 2026-11-30).
  const rowRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(1)
  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) {
      return
    }
    const measure = () => {
      const items = [...row.children] as HTMLElement[]
      // Measured while the pane is being laid out (no width yet), the factor
      // fell to nearly 0 and the drinks and slope vanished for good: drawn
      // that small, they measured 0 and the factor never grew back (Yotaro
      // 2026-12-04). So a row with no width is not measured, and drinks that
      // measure 0 start again at full size.
      if (items.length === 0 || row.clientWidth === 0) {
        return
      }
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0
      const gaps = gap * (items.length - 1)
      const drawn = items.reduce((sum, item) => sum + item.offsetWidth, 0)
      if (drawn === 0) {
        setFit(1)
        return
      }
      setFit((current) => {
        const natural = drawn / current
        const next = Math.max(
          0.2,
          Math.min(1, (row.clientWidth - gaps) / natural)
        )
        return Math.abs(next - current) < 0.01 ? current : next
      })
    }
    const resizes = new ResizeObserver(measure)
    resizes.observe(row)
    for (const item of row.children) {
      resizes.observe(item)
    }
    measure()
    return () => resizes.disconnect()
  }, [wanted])
  // Yotaro 2026-11-24 (`Group 26087690.svg`): how many, large at the left,
  // then 手前, the lane, 奥 in one row. The count is how an extra or a
  // missing drink of the same kind shows.
  return (
    <div
      data-beam-target
      className={cn(
        "relative z-10 flex h-40 w-full shrink-0 items-stretch gap-4 rounded-xl border-3 px-4 pt-3.25 pb-1.25",
        tone === "error"
          ? "border-error bg-error-subtle"
          : tone === "restock"
            ? // The lanes' colour on the map above, tying the two (Yotaro 2026-12-03).
              "border-[#171717] bg-home-restock"
            : "border-[#171717] bg-default"
      )}
    >
      {/* The count in a cell of its own at the box's left edge, a shade
          darker than the box (5% black over it, so it suits every tone):
          set apart by space, it no longer floats beside the lane (Yotaro
          2026-12-03). Drawn behind the text, so the lane keeps its length. */}
      <span className="relative flex shrink-0 items-center text-[34px] leading-none font-bold whitespace-nowrap text-primary tabular-nums before:absolute before:-top-3.25 before:-right-3 before:-bottom-1.25 before:-left-4 before:-z-10 before:rounded-l-[13px] before:bg-black/5">
        {t("restockFixLaneCount", { count: wanted.length })}
      </span>
      <span className="flex shrink-0 items-end pb-2 text-lg/tight font-bold text-secondary">
        {t("restockFixFront")}
      </span>
      <div className="relative flex min-w-0 flex-1">
        {/* Packed to the front with no gaps: the shelf leans to the front,
            so drinks always slide up against each other (Yotaro 2026-11-24;
            the eight equal places of 2026-11-25 undid this and are gone). */}
        <div
          ref={rowRef}
          className="flex h-full min-w-0 flex-1 items-end gap-2 overflow-hidden pb-3"
        >
          {wanted.map((skuId, index) => {
            const picture = (
              <ProductThumb
                // The same drink can stand twice; its place tells them apart.
                key={`${index}-${skuId}`}
                equalArea
                className="w-auto max-w-none object-bottom mix-blend-multiply"
                sku={skuById.get(skuId)}
                style={{ height: `${100 * ratio(skuId) * fit}%` }}
              />
            )
            return (
              <div
                key={`${index}-${skuId}`}
                className="flex h-full shrink-0 items-end"
              >
                {renderDrink ? renderDrink(skuId, index, picture) : picture}
              </div>
            )
          })}
        </div>
        <svg
          aria-hidden
          // The plate covers a third of the drinks (Yotaro 2026-11-24): they
          // stand 12px up, the plate from 8px.
          className="absolute bottom-2 left-0 z-3 w-full overflow-visible"
          style={{
            height: `calc((100% - 12px) * ${shortest * fit} / 3 + 4px)`,
          }}
          preserveAspectRatio="none"
          viewBox="0 0 712 48"
        >
          <mask id="fix-lane-holes">
            <rect fill="#fff" height="110" width="740" x="-10" y="-10" />
            {HOLES.map(([x0, x1]) => (
              <polygon
                key={x0}
                fill="#000"
                points={`${x0 + 6},18 ${x1 + 6},18 ${x1},28 ${x0},28`}
                stroke="#000"
                strokeLinejoin="round"
                strokeWidth={10}
              />
            ))}
          </mask>
          <path
            d={PLATE}
            fill="#d3d6da"
            mask="url(#fix-lane-holes)"
            stroke="#9ba1a7"
            strokeLinejoin="round"
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 z-3 h-2 rounded-b-sm bg-inverse"
        />
      </div>
      <span className="flex shrink-0 items-end pb-2 text-lg/tight font-bold text-secondary">
        {t("restockFixBack")}
      </span>
    </div>
  )
}

type Box = { bottom: number; left: number; right: number; top: number }

/**
 * A red line from the red lane on the shelf front straight down to the panel
 * with the lane's contents, with a dot where it leaves the lane (Yotaro
 * 2026-11-19). Both ends are found by `data-beam-source` and
 * `data-beam-target` inside `container`, which must be positioned.
 */
export function LaneBeam({
  color = "var(--color-error)",
  container,
  laneKey,
}: {
  /** Black for the restock undo (Yotaro 2026-11-25). */
  color?: string
  container: RefObject<HTMLElement | null>
  laneKey: string
}) {
  const [ends, setEnds] = useState<{ source: Box; target: Box } | null>(null)

  useEffect(() => {
    const root = container.current
    if (!root) {
      return
    }
    const observed = new Set<Element>()
    const measure = () => {
      const source = root.querySelector<HTMLElement>("[data-beam-source]")
      const target = root.querySelector<HTMLElement>("[data-beam-target]")
      if (!source || !target) {
        setEnds(null)
        return
      }
      for (const element of [source, target]) {
        if (!observed.has(element)) {
          observed.add(element)
          resizes.observe(element)
        }
      }
      const origin = root.getBoundingClientRect()
      const box = (element: HTMLElement): Box => {
        const rect = element.getBoundingClientRect()
        return {
          bottom: rect.bottom - origin.top,
          left: rect.left - origin.left,
          right: rect.right - origin.left,
          top: rect.top - origin.top,
        }
      }
      setEnds({ source: box(source), target: box(target) })
    }
    const resizes = new ResizeObserver(measure)
    resizes.observe(root)
    const changes = new MutationObserver(measure)
    changes.observe(root, { childList: true, subtree: true })
    return () => {
      resizes.disconnect()
      changes.disconnect()
    }
  }, [container, laneKey])

  if (!ends) {
    return null
  }
  const { source, target } = ends
  const x = (source.left + source.right) / 2
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible"
    >
      <line
        stroke={color}
        strokeWidth={3}
        x1={x}
        x2={x}
        y1={source.bottom}
        y2={target.top}
      />
      <circle cx={x} cy={source.bottom} fill={color} r={4} />
    </svg>
  )
}
