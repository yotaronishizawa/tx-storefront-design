import { useRef, type ReactNode } from "react"

import { ArrowLeft, DoorOpen } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { LaneBeam, LaneSideView } from "~/components/shelf/lane-side-view"
import { Button } from "~/core"
import {
  getStockLocationSkuIds,
  type LaneErrorSummary,
  type LayoutCabinet,
  type LayoutCell,
  type RestockGuideView,
} from "~/model/shelf"
import { cn } from "~/utils/cn"

import { FixShelfScene } from "./fix-shelf-scene"
import { FixRecovery, GuideFixCard } from "./guide-fix-card"
import { GuideLaneZoom } from "./guide-lane-zoom"
import { GuideShelfFront } from "./guide-shelf-front"
import { LaneErrorBanner } from "./lane-error-banner"
import { ZoomLeaderLines } from "./zoom-leader-lines"

/** A red lane to put right, shown where the guide shows a lane to fill. */
export type GuideFix = {
  cell: LayoutCell
  /** Red lanes left, this one included. */
  left: number
  /** The red lanes after this one. */
  otherCellIds: string[]
  summary: LaneErrorSummary
  /**
   * The drink the row on the left shows for this lane: the lane's contents
   * show it too, so the two never disagree (Yotaro 2026-11-19).
   */
  skuId?: string
  /**
   * Put as the picture and still red: the recovery steps, which weigh it
   * again and only then hand it to the operations centre.
   */
  onRecover: () => void
}

/**
 * The restock study's screen for the iPad carried into the walk-in: read from
 * a step or two away, at the standby screen's sizes, beside the shelf front.
 * With `fix`, the same screen shows a red lane to put right instead: the same
 * cabinet row, shelf front and zoom, in red, with what to do in place of the
 * scanned drink.
 */
export function RestockGuideScreen({
  backLabel,
  cabinets,
  embedded = false,
  errorCountByCabinet,
  fix,
  fixLead,
  mapAside,
  guide,
  lastPlacement,
  scannedDrink,
  skuById,
  stacked = false,
  onFixErrors,
  onShowList,
  onShowGuide,
}: {
  /** In place of the back button's own words, where it leads elsewhere. */
  backLabel?: string
  /** Every stock cabinet, left to right as staff face them. */
  cabinets: LayoutCabinet[]
  /**
   * Inside the restocking board's pane (5174, Yotaro 2026-11-16): the board
   * keeps its own buttons, so no way back here and no row of cabinets.
   */
  embedded?: boolean
  /** Red lanes, by cabinet. */
  errorCountByCabinet: ReadonlyMap<number, number>
  fix?: GuideFix
  /** In place of the fix's alert mark: the picture of the row it is about. */
  fixLead?: ReactNode
  /** Beside the small walk-in map, at its right. */
  mapAside?: ReactNode
  /** Missing while fixing from the list, before any scan. */
  guide?: RestockGuideView
  /** The lane a drink last went in; a new `key` is a new drink. */
  lastPlacement?: { cellId: string; key: string }
  /** The scanned drink, as a small heading at the top right. */
  scannedDrink: ReactNode
  skuById: Map<string, Sku>
  /**
   * One column: the shelf front small on top, the zoom under it, tied by
   * leader lines going down, then what to do (5174's right side beside the
   * list of drinks put in, Yotaro 2026-11-17).
   */
  stacked?: boolean
  /** To the red lanes. */
  onFixErrors: () => void
  /** Back to the list of drinks, to see what comes next. */
  onShowList: () => void
  /** While fixing, set when a drink was being guided: back to its lane. */
  onShowGuide?: () => void
}) {
  const { t } = useTranslation(["app", "common"])
  const target = guide?.target
  const place = fix
    ? { cabinet: fix.cell.cabinet, cellId: fix.cell.id, row: fix.cell.row }
    : target
  const cabinet =
    cabinets.find((item) => item.cabinet === place?.cabinet) ?? cabinets[0]
  const sectionRef = useRef<HTMLElement>(null)
  const overview = cabinets.length > 1 && !embedded
  const errorCount = [...errorCountByCabinet.values()].reduce(
    (total, count) => total + count,
    0
  )
  // The same red-lane banner on both sides; while fixing it has no button.
  const top = fix ? (
    <LaneErrorBanner compact={embedded} count={fix.left} />
  ) : (
    errorCount > 0 && <LaneErrorBanner count={errorCount} onFix={onFixErrors} />
  )

  // 5174's right side (Yotaro 2026-11-19): what to do across the width, then
  // where the lane is, then what goes in it across the full width. The shelf front is the cabinet
  // as it stands, drinks and all, since the drinks around the lane are what
  // staff find it by; a band runs from its row down to the lane's contents,
  // one picture per drink, front at the left.
  if (stacked && fix) {
    const fixSkuIds = fix.cell.location
      ? getStockLocationSkuIds(fix.cell.location)
      : []
    // The lane as recorded, front first, as many as recorded; a drink that
    // has to come out (too wide or tall for the lane) is left off, even the
    // one just scanned (Yotaro 2026-11-24). The drawing keeps eight places,
    // so a short record leaves the back empty.
    const wanted = fixSkuIds.filter(
      (skuId) => !fix.summary.wrongSkuIds.has(skuId)
    )
    return (
      <section
        ref={sectionRef}
        // Scrolls rather than overlap when the screen is too short for the
        // map and the lane drawing at their least (Yotaro 2026-11-24). Pulled
        // up 24px so the heading's baseline sits on the left's "補充の記録"
        // (Yotaro 2026-11-30). 24px between the heading and the drawings,
        // 16px inside the drawings and above the recovery link (Yotaro 2026-12-04).
        className="relative -mt-6 flex min-h-0 w-full min-w-0 flex-1 flex-col gap-6 overflow-y-auto"
      >
        <GuideFixCard
          flush
          headOnly
          lead={fixLead}
          skuById={skuById}
          skuIds={fixSkuIds}
          summary={fix.summary}
          onRecover={fix.onRecover}
        />
        {/* Where the lane is, then what goes in it (Yotaro 2026-11-19;
            the shelf drawing 2026-11-20): the walk-in small, the red lane's
            cabinet with only its row drawn large, and below it the lane
            seen from the side, joined by a red line. */}
        {/* As tall as the map and the lane drawing draw, so neither covers
            the other or the recovery link; a short screen scrolls instead
            (Yotaro 2026-11-30). */}
        <div className="flex shrink-0 flex-col items-center gap-4">
          {/* The map is as tall as it draws (its open row is a fixed 160px
              since 2026-11-26), so on a short screen the pane scrolls instead
              of the lane drawing covering the map's lower rows (Yotaro
              2026-11-30). */}
          <div className="relative z-10 flex w-full shrink-0">
            <FixShelfScene
              aside={mapAside}
              cabinets={cabinets}
              current={cabinet?.cabinet}
              otherFixCellIds={fix.otherCellIds}
              skuById={skuById}
              targetCellId={place?.cellId}
              targetRow={place?.row}
              targetSkuId={wanted[0]}
            />
          </div>
          {wanted.length > 0 && (
            <LaneSideView skuById={skuById} wanted={wanted} />
          )}
        </div>
        {/* 16px under the lane drawing, not the 24px between the other
            parts (Yotaro 2026-12-04). */}
        <div className="-mt-2 shrink-0">
          <FixRecovery onRecover={fix.onRecover} />
        </div>
        {place && wanted.length > 0 && (
          <LaneBeam container={sectionRef} laneKey={place.cellId} />
        )}
      </section>
    )
  }

  return (
    <section
      ref={sectionRef}
      className={cn(
        "relative min-h-0 w-full min-w-0 flex-1 p-2",
        stacked
          ? "flex flex-col gap-6 overflow-y-auto"
          : "grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-x-10 gap-y-4 overflow-hidden"
      )}
    >
      {/* The top row: the way back, where screens keep it (the top left;
          fixing on the way through a drink goes back to that drink's lane,
          otherwise to the list), and beside it, across the rest of the
          width, the red lanes left. The row keeps the banner's height when
          there is none, so nothing below moves as lanes turn red or clear. */}
      <div
        className={cn(
          "col-span-2 flex items-center gap-4",
          !embedded && "min-h-23"
        )}
      >
        {!embedded && (
          <Button
            icon={<ArrowLeft />}
            size="lg"
            type="button"
            variant="secondary"
            onClick={onShowGuide ?? onShowList}
          >
            {backLabel ??
              (onShowGuide
                ? t("restockEntryShowGuide")
                : t("restockEntryBack"))}
          </Button>
        )}
        <div className="min-w-0 flex-1">{top}</div>
        {!fix && <div className="max-w-[45%] min-w-0">{scannedDrink}</div>}
      </div>
      <div
        className={cn(
          "flex min-h-0 flex-col items-center gap-3",
          stacked ? "h-36 shrink-0" : "h-full"
        )}
      >
        {overview && (
          <ShelfOverview
            cabinets={cabinets}
            current={cabinet?.cabinet}
            errorCountByCabinet={errorCountByCabinet}
          />
        )}
        {/* A definite height, so the 608 × 898 width follows from it; with
            the overview, its 6rem row and the gap come off. */}
        <div
          className={cn(
            "aspect-608/898 min-h-0",
            overview ? "h-[calc(100%-6.75rem)]" : "h-full"
          )}
        >
          {cabinet && (
            <GuideShelfFront
              cabinet={cabinet}
              fix={Boolean(fix)}
              flash={fix ? undefined : lastPlacement}
              nextCellIds={fix ? [] : guide?.nextCellIds}
              otherFixCellIds={fix?.otherCellIds}
              skuById={skuById}
              targetCellId={place?.cellId}
              targetRow={place?.row}
            />
          )}
        </div>
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-col gap-4",
          !stacked && "overflow-hidden pr-2"
        )}
      >
        {/* Guiding, the zoom takes the whole column: where the drink goes is
            what has to read from across the walk-in. Fixing, the card of
            what to do sits under it. */}
        <div
          className={cn(
            "flex min-h-0 max-w-full flex-col gap-8 self-stretch",
            !fix && "flex-1"
          )}
        >
          {place && cabinet && (
            <GuideLaneZoom
              cabinet={cabinet}
              fix={Boolean(fix)}
              skuById={skuById}
              tall={!fix}
              targetCellId={place.cellId}
            />
          )}
          {fix && (
            <GuideFixCard
              skuById={skuById}
              skuIds={
                fix.cell.location
                  ? getStockLocationSkuIds(fix.cell.location)
                  : []
              }
              summary={fix.summary}
              onRecover={fix.onRecover}
            />
          )}
        </div>
        {!place && (
          <p className="text-display-lg/tight font-bold text-primary">
            {t("restockGuideNone")}
          </p>
        )}
      </div>
      {place && (
        <ZoomLeaderLines
          container={sectionRef}
          direction={stacked ? "down" : "right"}
          laneKey={place.cellId}
        />
      )}
    </section>
  )
}

/**
 * Which cabinet: every cabinet in a row as staff face them, touching as the
 * real ones do, each drawn as a small shelf (its boards, no lanes). No names:
 * the row itself says which is which. The one shown is framed dark, and a
 * cabinet with red lanes carries their count at its top right.
 */
function ShelfOverview({
  cabinets,
  compact = false,
  current,
  errorCountByCabinet,
}: {
  cabinets: LayoutCabinet[]
  /**
   * 5174's right side (Yotaro 2026-11-17): small, no red counts, and always
   * three, as a walk-in holds up to three; missing ones are drawn empty.
   */
  compact?: boolean
  current?: number
  errorCountByCabinet: ReadonlyMap<number, number>
}) {
  const shown: (LayoutCabinet | undefined)[] = compact
    ? [...cabinets, undefined, undefined, undefined].slice(
        0,
        Math.max(3, cabinets.length)
      )
    : cabinets
  if (compact) {
    // The door and the cabinets on one floor line. Each cabinet is drawn as
    // a rack: two uprights running down past the bottom board as feet, and
    // its boards across; a box with lines in it read as a notebook (Yotaro
    // 2026-11-19). No numbers: which end the door is says which is which,
    // as which end staff count from changes what a number means.
    const boards = (cabinets[0]?.rows.length ?? 5) + 1
    return (
      <div aria-hidden className="inline-flex shrink-0 flex-col">
        <div className="flex items-end gap-1.5 px-1.5">
          <DoorOpen
            className="mr-3 h-14 w-10 text-secondary"
            strokeWidth={1.75}
          />
          {shown.map((item, index) => {
            const isCurrent = item !== undefined && item.cabinet === current
            return (
              <svg
                key={item?.cabinet ?? `empty-${index}`}
                className={cn(
                  "h-14 w-10",
                  isCurrent ? "text-primary" : "text-disabled"
                )}
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth={isCurrent ? 3 : 2.5}
                viewBox="0 0 38 56"
              >
                <path d="M3 2v52M35 2v52" />
                {Array.from({ length: boards }, (_, board) => (
                  <path
                    key={board}
                    d={`M3 ${3 + (board * 45) / (boards - 1)}h32`}
                  />
                ))}
              </svg>
            )
          })}
        </div>
        <span className="h-0.75 rounded-full bg-(--text-color-disabled)" />
      </div>
    )
  }
  return (
    <div aria-hidden className="flex h-24 shrink-0 pt-4">
      {shown.map((item, index) => {
        const isCurrent = item !== undefined && item.cabinet === current
        const count = item ? (errorCountByCabinet.get(item.cabinet) ?? 0) : 0
        const rows = item?.rows ?? cabinets[0]?.rows ?? []
        return (
          <span
            key={item?.cabinet ?? `empty-${index}`}
            className={cn(
              "relative flex aspect-608/898 h-full flex-col justify-evenly",
              compact ? "border-2 px-1" : "border-3 px-1.5",
              index > 0 && "-ml-0.75",
              isCurrent
                ? "z-10 border-(--background-color-inverse) bg-app"
                : "border-(--text-color-disabled) bg-default"
            )}
          >
            {rows.slice(1).map((row) => (
              <span
                key={row.row}
                className={cn(
                  "h-0.5",
                  isCurrent ? "bg-inverse" : "bg-(--text-color-disabled)"
                )}
              />
            ))}
            {count > 0 && (
              <span className="absolute -top-4 -right-0.75 z-20 flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-(--background-color-subtle) bg-error px-2 text-lg font-bold text-inverse">
                {count}
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}
