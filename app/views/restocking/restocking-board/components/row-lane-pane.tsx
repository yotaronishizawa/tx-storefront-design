import { useRef, useState } from "react"

import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { CabinetShelfMap } from "~/components/shelf/cabinet-shelf-map"
import { LaneBeam, LaneSideView } from "~/components/shelf/lane-side-view"
import { getStudyEntranceAt } from "~/config/restock-study"
import { CabinetIconTabs } from "~/core"
import {
  findCell,
  getStockLocationSkuIds,
  type LayoutCabinet,
  type LayoutCell,
} from "~/model/shelf"

import { StackThumb } from "./restocked-stack"

/**
 * A row of the record, chosen on the left (Yotaro 2026-12-03): the lanes its
 * drink went into, or was taken out of, drawn as the red lane is, in black.
 * Only to look at: undoing was dropped on 2026-11-27, choosing a row was not.
 * The same row chosen again closes it, back to the list.
 *
 * The cabinets show as tabs after the entrance, a black dot on each cabinet
 * the row reaches; the cabinet's map draws those lanes' rows open, the lane
 * looked at chosen and the others marked, and any of them can be picked. Below
 * it, the lane picked as it stands now, front at the left, joined by a line.
 */
export function RowLanePane({
  cabinets,
  count,
  kind,
  laneIds,
  skuById,
  skuId,
}: {
  cabinets: LayoutCabinet[]
  count: number
  kind: "put" | "remove"
  /** The lanes the row reaches, in the order the drinks went. */
  laneIds: string[]
  skuById: Map<string, Sku>
  skuId: string
}) {
  const { t } = useTranslation("app")
  const sectionRef = useRef<HTMLElement>(null)
  const cells = laneIds
    .map((id) => findCell(cabinets, id))
    .filter((cell): cell is LayoutCell => Boolean(cell))
  const [focusId, setFocusId] = useState(cells[0]?.id ?? "")
  const focus = cells.find((cell) => cell.id === focusId) ?? cells[0]
  const [shownCabinet, setShownCabinet] = useState(focus?.cabinet)
  const cabinet =
    cabinets.find((item) => item.cabinet === shownCabinet) ??
    cabinets.find((item) => item.cabinet === focus?.cabinet) ??
    cabinets[0]
  const reached = new Set(cells.map((cell) => cell.cabinet))
  // Only the row of the lane looked at opens; the row's other lanes show on
  // their bands, so the map keeps its height (Yotaro 2026-12-03).
  const openRows = new Set(
    focus && focus.cabinet === cabinet?.cabinet ? [focus.row] : []
  )
  const focusShown = focus && focus.cabinet === cabinet?.cabinet
  const wanted =
    focusShown && focus.location ? getStockLocationSkuIds(focus.location) : []

  return (
    <section
      ref={sectionRef}
      // Laid out as the red lane's pane, its heading on the same line.
      className="relative -mt-6 flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2 overflow-y-auto"
    >
      <div className="flex shrink-0 items-center gap-4">
        <StackThumb error={false} sku={skuById.get(skuId)} />
        <p className="text-2xl/tight font-bold text-primary">
          {t(kind === "put" ? "restockRowPutTitle" : "restockRowRemoveTitle", {
            count,
          })}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-center gap-3">
        <div className="relative z-10 flex w-full shrink-0 flex-col gap-3">
          {/* As wide as its tabs, so the floor ends with the last cabinet. */}
          <div className="self-start">
            <CabinetIconTabs
              cabinets={cabinets.map((item) => item.cabinet)}
              current={cabinet?.cabinet}
              entranceAt={getStudyEntranceAt(cabinets.length)}
              label={(number) => t("restockRowCabinet", { number })}
              markedCabinets={reached}
              onSelect={(number) => {
                setShownCabinet(number)
                // The row's first lane in that cabinet, so the lane drawing
                // follows the cabinet (Yotaro 2026-12-03).
                const first = cells.find((cell) => cell.cabinet === number)
                if (first) setFocusId(first.id)
              }}
            />
          </div>
          {cabinet && (
            <CabinetShelfMap
              bandMarks
              beamCellId={focusShown ? focus.id : undefined}
              cabinet={cabinet}
              markOf={(cell) =>
                cell.id === focus?.id
                  ? "chosen"
                  : laneIds.includes(cell.id)
                    ? "candidate"
                    : undefined
              }
              openRows={openRows}
              skuById={skuById}
              onPick={setFocusId}
            />
          )}
        </div>
        {wanted.length > 0 && (
          <LaneSideView skuById={skuById} tone="restock" wanted={wanted} />
        )}
      </div>
      {focusShown && wanted.length > 0 && (
        <LaneBeam
          color="var(--background-color-inverse)"
          container={sectionRef}
          laneKey={focus.id}
        />
      )}
    </section>
  )
}
