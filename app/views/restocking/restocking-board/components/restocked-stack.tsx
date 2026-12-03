import { useEffect, useLayoutEffect, useRef } from "react"

import { Check, ChevronRight, CircleHelp, TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { ProductThumb } from "~/components/product/product-thumb"
import { getSkuHeightRatio } from "~/model/sku"
import { cn } from "~/utils/cn"

import type {
  RestockLogCurrent,
  RestockLogEvent,
} from "../utils/use-restock-log"

const EASE = "cubic-bezier(.3,.7,.3,1)"
const POP = "cubic-bezier(.3,1.6,.5,1)"

/** The row the right side shows: grey with a black bar at its left edge. */
const selectedRow =
  "bg-subtle shadow-[inset_5px_0_0_var(--background-color-inverse)]"
/**
 * The red lane's row while the right shows it: the same bar at the left as a
 * chosen row, in red, so the right always answers to the row chosen on the
 * left (Yotaro 2026-11-27, 1 of 5 in `_right-pane-study/switch.html`).
 */
const selectedErrorRow =
  "bg-error-subtle shadow-[inset_5px_0_0_var(--color-error)]"

/**
 * A row that opens its lanes on the right carries a chevron at its right
 * end, as a row with more behind it does on an iPad (Yotaro 2026-11-25, 1 of
 * 3 in `_undo-study/rows.html`).
 */
function RowChevron() {
  return (
    <ChevronRight
      aria-hidden
      // Lighter than the text, so it reads as "more behind" and not as part
      // of the count (Yotaro 2026-11-26).
      className="-mr-1 size-6 shrink-0 text-disabled"
      strokeWidth={2.75}
    />
  )
}

/**
 * The left of the 5174 restocking screen (Yotaro 2026-11-20): a record of
 * what happened this visit, so staff coming back out can tell what went in
 * and when a lane went red. Not a list of what to do: the red lane to fix is
 * on the right.
 *  - Top: the drink scanned last, large. "スキャン中" until a bottle goes
 *    in, then only the count, popping at each bottle.
 *  - Below, newest first, one row an event: picture and N/M or −N. Words
 *    only where the shape says nothing (取り出し, エラー), and no time
 *    (Yotaro 2026-11-27). At the next scan the top's picture flies into the
 *    head of it (option C, `_log-study/motion3.html`).
 *  - A red lane's row is pale red with a red ⚠ while open; fixed, the same
 *    row turns grey with a green ✓. No row is added for the fix, none removed.
 */
export function RestockedStack({
  current,
  events,
  footer,
  planOf,
  tool,
  selectedId,
  skuById,
  onSelectRow,
}: {
  current?: RestockLogCurrent
  /** Newest first. */
  events: RestockLogEvent[]
  /** The finish button, at the panel's foot. */
  footer?: React.ReactNode
  /** A tool always at hand (the robot's up/down), above the finish button. */
  tool?: React.ReactNode
  /**
   * The bottles of a drink the visit was asked for (Yotaro 2026-11-26): a
   * row of bottles put in shows N/M instead of +N.
   */
  planOf?: (skuId: string) => number | undefined
  /** The row the right side shows (Yotaro 2026-11-27). */
  selectedId?: string
  skuById: Map<string, Sku>
  /**
   * Choosing a row shows its lanes on the right, and choosing it again
   * closes them (Yotaro 2026-12-03). Rows with no lane, and red lanes fixed,
   * cannot be chosen.
   */
  onSelectRow?: (id: string) => void
}) {
  const { t } = useTranslation("app")
  const panelRef = useRef<HTMLElement>(null)
  const topImageRect = useRef<{ id: string; rect: DOMRect } | undefined>(
    undefined
  )

  // Option C: the scan before flies from the top into the head of the record.
  useLayoutEffect(() => {
    const panel = panelRef.current
    const before = topImageRect.current
    const topImage = panel?.querySelector<HTMLElement>("[data-log-top] img")
    topImageRect.current =
      current && topImage
        ? { id: current.id, rect: topImage.getBoundingClientRect() }
        : undefined
    if (!panel || !before || before.id === current?.id) {
      return
    }
    const row = panel.querySelector<HTMLElement>(
      `[data-log-id="${CSS.escape(before.id)}"]`
    )
    const landing = row?.querySelector<HTMLElement>("img")
    if (!row || !landing) {
      return
    }
    const height = row.offsetHeight
    row.animate([{ height: "0px" }, { height: `${height}px` }], {
      duration: 450,
      easing: EASE,
    })
    const to = landing.getBoundingClientRect()
    const box = panel.getBoundingClientRect()
    const fly = landing.cloneNode() as HTMLElement
    Object.assign(fly.style, {
      position: "absolute",
      zIndex: "5",
      pointerEvents: "none",
      objectFit: "contain",
      margin: "0",
    })
    panel.append(fly)
    landing.style.opacity = "0"
    const from = before.rect
    fly
      .animate(
        [
          {
            left: `${from.left - box.left}px`,
            top: `${from.top - box.top}px`,
            width: `${from.width}px`,
            height: `${from.height}px`,
          },
          {
            left: `${to.left - box.left}px`,
            top: `${to.top - box.top}px`,
            width: `${to.width}px`,
            height: `${to.height}px`,
          },
        ],
        { duration: 450, easing: EASE }
      )
      .finished.catch(() => undefined)
      .finally(() => {
        fly.remove()
        landing.style.opacity = ""
      })
    panel.querySelector<HTMLElement>("[data-log-top]")?.animate(
      [
        { opacity: 0, transform: "translateY(-20px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 450, delay: 250, fill: "backwards", easing: "ease-out" }
    )
  }, [current])

  const empty = !current && events.length === 0
  // Every drink the same size (Yotaro 2026-11-26), by the shared rule.
  const ratio = (sku?: Sku) => getSkuHeightRatio(sku, skuById.values())

  return (
    // A panel fixed to the screen's left edge, as a till's cart is, so the
    // record reads apart from what to do now (Yotaro 2026-11-18). The page's
    // padding is cancelled so it runs to the left and bottom edges.
    <section
      ref={panelRef}
      className="relative -my-4 -ml-4 flex min-h-0 flex-col overflow-hidden border-r-2 border-default bg-default"
    >
      <h2 className="px-4 pt-6 pb-3 text-xl font-bold text-primary">
        {t("restockStackTitle")}
      </h2>
      {empty ? (
        <p className="px-4 text-lg text-secondary">{t("restockStackEmpty")}</p>
      ) : (
        <div className="flex min-h-0 flex-col overflow-y-auto">
          {current && (
            <TopRow
              current={current}
              selected={current.id === selectedId}
              onSelect={
                onSelectRow &&
                Object.values(current.lanes ?? {}).some((count) => count > 0)
                  ? () => onSelectRow(current.id)
                  : undefined
              }
              plan={planOf?.(current.skuId)}
              ratio={ratio(skuById.get(current.skuId))}
              sku={skuById.get(current.skuId)}
            />
          )}
          <ol className="flex flex-col">
            {events.map((event) => (
              <LogRow
                key={event.id}
                event={event}
                selected={event.id === selectedId}
                onSelect={
                  onSelectRow && isChoosable(event)
                    ? () => onSelectRow(event.id)
                    : undefined
                }
                plan={event.kind === "put" ? planOf?.(event.skuId) : undefined}
                ratio={ratio(skuById.get(event.skuId))}
                sku={skuById.get(event.skuId)}
              />
            ))}
          </ol>
        </div>
      )}
      {/* Fixed to the foot, over the record (Yotaro 2026-11-27, B in
          `_right-pane-study/tool-section.html`): a grey part holding the
          tool, a white part holding the finish button, so the two read as
          different things without a line or a word between them. */}
      {(footer || tool) && (
        <div className="relative mt-auto shrink-0 bg-default shadow-sticky">
          {tool && <div className="bg-subtle p-3">{tool}</div>}
          {footer && <div className="grid gap-3 p-3 *:w-full">{footer}</div>}
        </div>
      )}
    </section>
  )
}

function TopRow({
  current,
  plan,
  ratio,
  selected,
  sku,
  onSelect,
}: {
  current: RestockLogCurrent
  plan?: number
  ratio: number
  selected: boolean
  sku?: Sku
  onSelect?: () => void
}) {
  const { t } = useTranslation("app")
  const scanning = current.count === 0
  const countRef = useRef<HTMLParagraphElement>(null)
  const shown = useRef(current.count)

  // The count pops at each bottle.
  useEffect(() => {
    if (current.count > shown.current) {
      countRef.current?.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.45)", offset: 0.4 },
          { transform: "scale(1)" },
        ],
        { duration: 450, easing: POP }
      )
    }
    shown.current = current.count
  }, [current.count])

  return (
    // The picture and beside it the count only (Yotaro 2026-11-27: no label,
    // no time; words only where the shape says nothing). While scanning there
    // is no count yet, so "スキャン中" says it.
    <div
      data-log-top=""
      className={cn(
        "flex flex-wrap items-center gap-2 border-b-2 border-default px-3 pt-2 pb-4 text-left",
        selected && selectedRow
      )}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
    >
      <div className="flex h-28 w-14 shrink-0 items-end justify-center">
        <ProductThumb
          className="w-14 object-bottom"
          sku={sku}
          equalArea
          style={{ height: `${ratio * 100}%` }}
        />
      </div>
      {/* The drink at the left edge, the count at the right, as in the rows
          below (Yotaro 2026-11-30). */}
      <div className="ml-auto flex min-w-0 flex-col items-end">
        {!scanning && (
          <p
            ref={countRef}
            className="origin-right text-[34px] leading-none font-bold text-primary tabular-nums"
          >
            <PutCount count={current.count} plan={plan} />
          </p>
        )}
        {scanning && (
          <span className="text-lg font-bold whitespace-nowrap text-secondary">
            {t("restockStackScanning")}
          </span>
        )}
      </div>
      {onSelect && (
        <span className="ml-auto">
          <RowChevron />
        </span>
      )}
      {/* A drink not on the recommendations, as Federico's scanned-drink
          card says it: the same words on the same grey, on a line of its own
          under the picture (Yotaro 2026-11-29). */}
      {/* Hidden for now: the normal path first (Yotaro 2026-11-30). */}
      {SHOW_OFF_LIST_LABEL && plan === undefined && (
        <span className="basis-full rounded-sm bg-subtle px-2 py-1 text-lg/tight font-bold text-secondary">
          {t("scannedDrinkNotRecommended")}
        </span>
      )}
    </div>
  )
}

function LogRow({
  event,
  plan,
  ratio,
  selected,
  sku,
  onSelect,
}: {
  event: RestockLogEvent
  plan?: number
  ratio: number
  selected: boolean
  sku?: Sku
  onSelect?: () => void
}) {
  const { t } = useTranslation("app")
  const markRef = useRef<HTMLSpanElement>(null)
  const wasResolved = useRef(event.resolved)
  const isError = event.kind === "error"
  const open = isError && !event.resolved
  const faded = isError && event.resolved

  // Fixed: the check pops in where the ⚠ was.
  useEffect(() => {
    if (event.resolved && !wasResolved.current) {
      markRef.current?.animate(
        [{ transform: "scale(1.6)" }, { transform: "none" }],
        { duration: 450, easing: POP }
      )
    }
    wasResolved.current = event.resolved
  }, [event.resolved])

  // Words only for the exceptions (Yotaro 2026-11-27): a row of bottles put
  // in is its picture and N/M, nothing else; no time on any row.
  const name =
    event.kind === "put"
      ? ""
      : event.kind === "remove"
        ? t("restockLogRemove")
        : t("restockLogError")

  return (
    <li
      data-log-id={event.id}
      className={cn(
        "flex items-center gap-3 overflow-hidden border-b border-default px-4 py-1.5 transition-colors duration-600",
        open
          ? selected
            ? selectedErrorRow
            : "bg-error-subtle"
          : selected && selectedRow
      )}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
    >
      <div className="flex h-14 w-8 shrink-0 items-end justify-center">
        {sku ? (
          <ProductThumb
            className={cn(
              "w-8 object-bottom transition-opacity duration-600",
              faded && "opacity-40"
            )}
            sku={sku}
            equalArea
            style={{ height: `${ratio * 100}%` }}
          />
        ) : (
          <CircleHelp
            aria-label={t("restockStackUnscanned")}
            className={cn("size-7", open ? "text-error" : "text-disabled")}
          />
        )}
      </div>
      {name && (
        <span
          className={cn(
            "text-lg font-bold whitespace-nowrap transition-colors duration-600",
            faded ? "text-disabled" : "text-primary"
          )}
        >
          {name}
        </span>
      )}
      {isError ? (
        <span ref={markRef} className="ml-auto flex w-7 justify-center">
          {open ? (
            <TriangleAlert className="size-6 text-error" strokeWidth={2.6} />
          ) : (
            <Check className="size-6 text-[#1f9d55]" strokeWidth={3} />
          )}
        </span>
      ) : (
        <span className="ml-auto text-[22px] font-bold text-primary tabular-nums">
          {event.kind === "put" ? (
            <PutCount count={event.count} plan={plan} />
          ) : (
            `−${event.count}`
          )}
        </span>
      )}
      {onSelect && <RowChevron />}
    </li>
  )
}

/**
 * Bottles put in against what the visit was asked for, "2/3" (Yotaro
 * 2026-11-26): the count stays the strong part, "/3" is fainter. A drink
 * not in the catalogue's list stays "+2".
 */
const SHOW_OFF_LIST_LABEL = false

function PutCount({ count }: { count: number; plan?: number }) {
  // Only how many went in: "/12" read as a quota, so reaching it read as
  // "stop" and 13 as an error (Yotaro 2026-11-29). Off-list drinks are told
  // apart by their label. "+" reads as "added" (Yotaro 2026-11-30).
  return <>+{count}</>
}

/** A picture for the right side: the drink, or a red dashed "?" for a lane none explains. */
/** A row with a lane to show: put in, taken out, or a red lane still open. */
function isChoosable(event: RestockLogEvent): boolean {
  if (event.kind === "put") {
    return Object.values(event.lanes ?? {}).some((count) => count > 0)
  }
  if (event.kind === "remove") return Boolean(event.laneId)
  return Boolean(event.laneId) && !event.resolved
}

export function StackThumb({
  error,
  large = false,
  sku,
}: {
  error: boolean
  large?: boolean
  sku?: Sku
}) {
  const { t } = useTranslation("app")
  return (
    // A square box, so the drink sits on something rather than floating
    // beside the heading (Yotaro 2026-11-24).
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg border-2",
        large ? "size-36" : "size-20",
        !sku && error
          ? "border-dashed border-error"
          : "border-default bg-default"
      )}
    >
      {sku ? (
        <ProductThumb
          equalArea
          className={large ? "h-30 w-20" : "h-16 w-12"}
          // Alone in its box: in the middle, whatever its size (Yotaro 2026-12-03).
          scaleFrom="center"
          sku={sku}
        />
      ) : (
        error && (
          <CircleHelp
            aria-label={t("restockStackUnscanned")}
            className={cn("text-error", large ? "size-12" : "size-8")}
          />
        )
      )}
    </div>
  )
}
