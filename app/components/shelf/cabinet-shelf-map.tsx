import type { Sku } from "~/api/opm/schemas"
import { ProductThumb } from "~/components/product/product-thumb"
import { Button } from "~/core"
import {
  getCellDisplaySkuIds,
  getRowLabel,
  type LayoutCabinet,
  type LayoutCell,
} from "~/model/shelf"
import { getSkuHeightRatio } from "~/model/sku"
import { cn } from "~/utils/cn"

/** Height of a row squeezed to a band; fits an 18px row number. */
const THIN = 24

const byColumn = (cells: LayoutCell[]) =>
  [...cells].sort((left, right) => left.column - right.column)

/**
 * How a lane is marked on the map.
 * - `error`: the red lane (red fill and lines). Always wins.
 * - `other-error`: another red lane in the row (red fill and lines).
 * - `candidate`: a lane to choose (grey fill, grey lines; the restock undo).
 * - `chosen`: the chosen lane (darker fill, black lines).
 */
export type ShelfMapLaneMark = "error" | "other-error" | "candidate" | "chosen"

/**
 * One cabinet of the stock shelf across the width, as a fisheye (Yotaro
 * 2026-11-20, fixed as a design-system part 2026-11-26 so the red lane and
 * the restock undo draw it the same): the open rows drawn with their drinks
 * in a fixed 128px (160px until Yotaro 2026-11-30), the other rows squeezed to 24px bands, the row numbers
 * in a black post at the left. Each drink is drawn at its size against the
 * tallest in its row. The `beamCellId` lane is `data-beam-source`, where a
 * line to the lane drawing below starts.
 */
/**
 * A marked lane is its fill and its two side lines, solid (Yotaro
 * 2026-11-26): no outline and no blinking. The red lane differs from the
 * others only in those two colours.
 */
// A lane a drink went into takes Home's restock card colour, not grey
// (Yotaro 2026-12-03): grey read as a lane out of use, and the colour ties the
// lanes to the restock and to the lane drawing below. The one looked at differs
// by its dark side lines.
const LANE_FILL: Record<ShelfMapLaneMark, string> = {
  candidate: "bg-home-restock",
  chosen: "bg-home-restock",
  error: "bg-error-subtle",
  "other-error": "bg-error-subtle",
}
const LINE: Record<ShelfMapLaneMark, string> = {
  candidate: "border-[#737373]",
  chosen: "border-[#171717]",
  error: "border-error",
  "other-error": "border-error",
}
const RANK: ShelfMapLaneMark[] = ["error", "other-error", "chosen", "candidate"]

/**
 * The line between two lanes: dashed grey between plain lanes, solid in the
 * colour of a marked lane beside it (the stronger mark wins).
 */
function LaneDivider({ marks }: { marks: (ShelfMapLaneMark | undefined)[] }) {
  const mark = RANK.find((item) => marks.includes(item))
  return (
    <span
      aria-hidden
      className={cn(
        "w-0 shrink-0 self-stretch border-l-2",
        mark ? cn("border-solid", LINE[mark]) : "border-dashed border-[#c4c4c4]"
      )}
    />
  )
}

// Lines and the row post in the strong border grey, not black: the map's
// frame stood out more than the drinks (Yotaro 2026-12-03). Corners as the
// lane drawing's (rounded-xl).
export function CabinetShelfMap({
  bandMarks = false,
  beamCellId,
  cabinet,
  canPick,
  drinkOf,
  markOf,
  onPick,
  openRows,
  skuById,
}: {
  /**
   * Marked lanes in a closed row show on its band, at their place, and can be
   * picked there (a drink put in several rows, Yotaro 2026-12-03): only the
   * row looked at opens, so the map keeps its height.
   */
  bandMarks?: boolean
  /** The lane the line to the lane drawing starts from. */
  beamCellId?: string
  cabinet: LayoutCabinet
  /** Which lanes `onPick` takes; by default `candidate` and `chosen`. */
  canPick?: (cell: LayoutCell) => boolean
  /** The drink a lane shows, when not its own front drink (the red lane's wanted drink). */
  drinkOf?: (cell: LayoutCell) => string | undefined
  markOf?: (cell: LayoutCell) => ShelfMapLaneMark | undefined
  /** Makes the map's lanes buttons. */
  onPick?: (cellId: string) => void
  /** Rows drawn with drinks; the others are bands. */
  openRows: ReadonlySet<number>
  skuById: Map<string, Sku>
}) {
  const shownSku = (cell: LayoutCell) =>
    drinkOf?.(cell) ?? getCellDisplaySkuIds(cell, skuById)[0]
  return (
    <div className="flex w-full shrink-0">
      <div className="flex shrink-0 flex-col rounded-l-xl bg-(--border-color-strong) py-1">
        {cabinet.rows.map((row, index) => {
          const on = openRows.has(row.row)
          return (
            <span
              key={row.row}
              className={cn(
                "flex w-7 items-center justify-center font-bold",
                index > 0 && "border-t-3 border-strong",
                on
                  ? "h-32 shrink-0 text-[22px] text-white"
                  : "text-lg leading-none text-white/70"
              )}
              style={on ? undefined : { height: THIN }}
            >
              {getRowLabel(row, "stock")}
            </span>
          )
        })}
      </div>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-r-xl border-4 border-l-0 border-strong bg-subtle">
        {cabinet.rows.map((row, index) => {
          const on = openRows.has(row.row)
          const rowSkus = on
            ? row.cells.map((cell) => skuById.get(shownSku(cell) ?? ""))
            : []
          return (
            <div
              key={row.row}
              className={cn(
                "flex",
                index > 0 && "border-t-3 border-strong",
                on
                  ? "h-32 shrink-0"
                  : bandMarks
                    ? "bg-[#fafafa]"
                    : "bg-[#fafafa] py-0.5"
              )}
              style={on ? undefined : { height: THIN }}
            >
              {/* A closed row keeps its lanes' dotted lines, and a marked lane
                  its fill, as in an open row (Yotaro 2026-12-03, from Figma):
                  where the drink is reads the same open or not. */}
              {!on &&
                bandMarks &&
                byColumn(row.cells).flatMap((cell, column, cells) => {
                  const mark = markOf?.(cell)
                  const marked = mark === "candidate" || mark === "chosen"
                  return [
                    column > 0 && (
                      <LaneDivider
                        key={`divider-${cell.id}`}
                        marks={[markOf?.(cells[column - 1]), mark]}
                      />
                    ),
                    marked && onPick ? (
                      <Button
                        key={cell.id}
                        aria-label={cell.id}
                        className={cn(
                          "flex-1 rounded-none border-0",
                          LANE_FILL[mark]
                        )}
                        size="unstyled"
                        type="button"
                        variant="unstyled"
                        onClick={() => onPick(cell.id)}
                      />
                    ) : (
                      <span key={cell.id} className="flex-1" />
                    ),
                  ]
                })}
              {on &&
                byColumn(row.cells).flatMap((cell, column, cells) => [
                  column > 0 && (
                    <LaneDivider
                      key={`divider-${cell.id}`}
                      marks={[markOf?.(cells[column - 1]), markOf?.(cell)]}
                    />
                  ),
                  <MapLane
                    key={cell.id}
                    beam={cell.id === beamCellId}
                    cell={cell}
                    pickable={
                      canPick
                        ? canPick(cell)
                        : ["candidate", "chosen"].includes(markOf?.(cell) ?? "")
                    }
                    mark={markOf?.(cell)}
                    rowSkus={rowSkus}
                    skuById={skuById}
                    skuId={shownSku(cell)}
                    onPick={onPick}
                  />,
                ])}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MapLane({
  beam,
  cell,
  mark,
  onPick,
  pickable,
  rowSkus,
  skuById,
  skuId,
}: {
  beam: boolean
  cell: LayoutCell
  mark?: ShelfMapLaneMark
  onPick?: (cellId: string) => void
  pickable: boolean
  rowSkus: (Sku | undefined)[]
  skuById: Map<string, Sku>
  skuId?: string
}) {
  // A lane out of use is drawn as any other (Yotaro 2026-12-03): neither
  // screen using the map is about it, and its drinks, if any, are still on
  // the real shelf staff find their way by. Grey is only for a marked lane.
  const className = cn(
    "flex min-w-0 flex-1 items-end justify-center px-0.5",
    mark && LANE_FILL[mark]
  )
  const picture = skuId && (
    <ProductThumb
      equalArea
      className="max-w-full object-bottom mix-blend-multiply"
      sku={skuById.get(skuId)}
      style={{
        height: `${90 * getSkuHeightRatio(skuById.get(skuId), rowSkus)}%`,
      }}
    />
  )
  if (!onPick) {
    return (
      <div className={className} data-beam-source={beam ? "" : undefined}>
        {picture}
      </div>
    )
  }
  return (
    <Button
      aria-disabled={!pickable}
      // No border: a button's 1px border would draw its drink 2px shorter
      // than the same lane shown only (Yotaro 2026-11-26).
      className={cn(className, "rounded-none border-0")}
      data-beam-source={beam ? "" : undefined}
      size="unstyled"
      type="button"
      variant="unstyled"
      onClick={() => pickable && onPick(cell.id)}
    >
      {picture}
    </Button>
  )
}
