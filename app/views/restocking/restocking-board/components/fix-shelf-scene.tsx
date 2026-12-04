import type { ReactNode } from "react"

import type { Sku } from "~/api/opm/schemas"
import { CabinetShelfMap } from "~/components/shelf/cabinet-shelf-map"
import { getStudyEntranceAt } from "~/config/restock-study"
import { CabinetIconTabs } from "~/core"
import type { LayoutCabinet } from "~/model/shelf"

/**
 * 5174's red lane (Yotaro 2026-11-20, `_row-study` 2-b1): the real stock
 * shelf holds 16 lanes a row (12 in row 1), too many to draw a whole
 * cabinet with drinks a lane can be found by. So, top to bottom:
 *  - the walk-in small, at the left: the door and up to three cabinets,
 *    the red lane's cabinet outlined black, its row filled black, the lane
 *    red. It says which cabinet.
 *  - that cabinet across the width as a fisheye: the red lane's row drawn
 *    with its drinks, the other rows squeezed to bands. The row numbers sit
 *    in a black post on its left. It says which row and which lane.
 * The red lane is `data-beam-source`, where the line to its contents starts.
 */
export function FixShelfScene({
  aside,
  cabinets,
  current,
  otherFixCellIds,
  skuById,
  targetCellId,
  targetRow,
  targetSkuId,
}: {
  /** Beside the small map, at its right (the robot's button, Yotaro 2026-11-24). */
  aside?: ReactNode
  cabinets: LayoutCabinet[]
  current?: number
  otherFixCellIds: string[]
  skuById: Map<string, Sku>
  targetCellId?: string
  targetRow?: number
  /** The drink the red lane shows: the front one of its contents. */
  targetSkuId?: string
}) {
  const target = cabinets.find((item) => item.cabinet === current)

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-4">
      <div className="flex shrink-0 items-end justify-between gap-4">
        <div aria-hidden>
          {/* The same cabinet tabs as the restock undo (Yotaro
              2026-11-25), here only showing which cabinet: the red
              lane's carries a red dot. */}
          <CabinetIconTabs
            cabinets={cabinets.map((item) => item.cabinet)}
            current={target?.cabinet}
            entranceAt={getStudyEntranceAt(cabinets.length)}
            errorCabinets={target ? new Set([target.cabinet]) : undefined}
          />
        </div>
        {aside}
      </div>
      {target && (
        <div aria-hidden>
          <CabinetShelfMap
            beamCellId={targetCellId}
            cabinet={target}
            drinkOf={(cell) =>
              cell.id === targetCellId ? targetSkuId : undefined
            }
            markOf={(cell) =>
              cell.id === targetCellId
                ? "error"
                : otherFixCellIds.includes(cell.id)
                  ? "other-error"
                  : undefined
            }
            openRows={new Set(targetRow === undefined ? [] : [targetRow])}
            skuById={skuById}
          />
        </div>
      )}
    </div>
  )
}
