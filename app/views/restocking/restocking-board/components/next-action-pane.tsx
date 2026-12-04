import { RefreshCw } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { ProductThumb } from "~/components/product/product-thumb"
import { Button } from "~/core"
import type { LaneErrorSummary, RestockEntryItemView } from "~/model/shelf"
import { getLocalizedSkuName } from "~/model/sku"

import { GuideFixCard } from "./guide-fix-card"
import { EntryRow } from "./restock-entry-screen"
import { ScanDrawing } from "./scan-drawing"

/**
 * The right pane of the 5174 study (Yotaro 2026-11-11): always one thing
 * to do now, in one shape (heading = the action, a line = why, a picture),
 * changing only when staff are actually needed. Staff look at it when they
 * come out of the walk-in, so it never follows each scan.
 */
export type NextAction =
  | {
      kind: "scan"
      /**
       * The drink scanned last, so staff coming out can check the scan went
       * in (Yotaro 2026-11-16: no list while restocking). `remaining` is
       * null when the recommendations have no row for it.
       */
      last?: { skuId: string; remaining: number | null }
    }
  | { kind: "finish" }
  /** Paused: shown only behind the resume prompt (Yotaro 2026-11-24). */
  | { kind: "paused" }
  | {
      kind: "fix"
      index: number
      total: number
      place: string
      skuIds: string[]
      summary: LaneErrorSummary
      onRecover: () => void
    }

export function NextActionPane({
  action,
  items,
  readFailed = false,
  reloading = false,
  skuById,
  onReload,
}: {
  action: NextAction
  /** The drinks to put in, most urgent first (Yotaro 2026-11-27). */
  items?: RestockEntryItemView[]
  /** The list could not be read: its place offers a reload instead. */
  readFailed?: boolean
  reloading?: boolean
  skuById: Map<string, Sku>
  onReload?: () => void
}) {
  const { i18n, t } = useTranslation("app")

  if (action.kind === "fix") {
    return (
      <section className="flex min-h-0 flex-col gap-4 overflow-y-auto">
        <div className="flex items-baseline gap-4">
          {action.total > 1 && (
            <span className="text-xl font-bold text-secondary">
              {t("restockPaneCount", {
                index: action.index,
                total: action.total,
              })}
            </span>
          )}
          {action.place && (
            <span className="text-xl font-bold text-primary">
              {action.place}
            </span>
          )}
        </div>
        <GuideFixCard
          skuById={skuById}
          skuIds={action.skuIds}
          summary={action.summary}
          onRecover={action.onRecover}
        />
      </section>
    )
  }

  if (action.kind === "paused") {
    // Only behind the resume prompt; cancelling it goes Home (Yotaro 2026-11-24).
    return <section />
  }

  if (action.kind === "finish") {
    return (
      <section className="flex min-h-0 flex-col gap-4 rounded-xl bg-default p-8">
        <p className="text-display/tight font-bold text-primary">
          {t("restockPaneFinish")}
        </p>
        <p className="text-xl text-secondary">{t("restockPaneFinishWhy")}</p>
      </section>
    )
  }

  if (readFailed && onReload) {
    // The list's place stays where it is, and only what is in it changes:
    // a line and a reload (Yotaro 2026-12-04). The button is outlined, as
    // the one filled colour is "完了する"'s.
    return (
      <section className="flex min-h-0 flex-col gap-6 overflow-hidden px-8">
        <h2 className="text-2xl font-bold whitespace-nowrap text-primary">
          {t("restockPaneListTitle")}
        </h2>
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-7 pb-4">
          <p className="text-2xl/normal font-bold text-primary">
            {t("restockPaneListReadFailed")}
          </p>
          <Button
            busy={reloading}
            icon={<RefreshCw />}
            size="lg"
            variant="secondary"
            onClick={onReload}
          >
            {t("restockPaneListReload")}
          </Button>
        </div>
      </section>
    )
  }

  if (items && items.length > 0) {
    // What the right shows when nothing on the left is chosen (Yotaro
    // 2026-11-27, 1 of 5 in `_right-pane-study/switch.html`): the drinks to
    // put in, as "飲料を見る" lists them. The drink just scanned is on the
    // left's record, so it is not shown again here.
    return (
      // One line at text-2xl, its baseline on the left's "補充の記録"
      // (Yotaro 2026-11-28).
      <section className="flex min-h-0 flex-col gap-6 overflow-hidden px-8">
        <h2 className="text-2xl font-bold whitespace-nowrap text-primary">
          {t("restockPaneListTitle")}
        </h2>
        <ol className="flex min-h-0 flex-col gap-3 overflow-y-auto pb-4">
          {items.map((item, index) => (
            <EntryRow
              key={item.skuId}
              item={item}
              // Reached drinks sit last with no number (Yotaro 2026-11-29).
              order={item.neededCount > 0 ? index + 1 : undefined}
              skuById={skuById}
              skuId={item.skuId}
            />
          ))}
        </ol>
      </section>
    )
  }

  return (
    // The text block sits in the middle, its lines flush left (Yotaro 2026-11-18).
    // On the page itself, not a card: the record on the left is the panel
    // (Yotaro 2026-11-18).
    <section className="flex min-h-0 flex-col items-center justify-center gap-10 overflow-hidden p-8">
      <p className="text-left text-display/tight font-bold whitespace-pre-line text-primary">
        {t("restockPaneScan")}
      </p>
      {action.last ? (
        <LastScanned
          name={
            getLocalizedSkuName(
              skuById.get(action.last.skuId),
              i18n.language
            ) || action.last.skuId
          }
          remaining={action.last.remaining}
          sku={skuById.get(action.last.skuId)}
        />
      ) : (
        <div className="flex min-h-0 justify-center">
          <ScanDrawing className="h-72 w-auto max-w-full" />
        </div>
      )}
    </section>
  )
}

function LastScanned({
  name,
  remaining,
  sku,
}: {
  name: string
  remaining: number | null
  sku?: Sku
}) {
  const { t } = useTranslation("app")
  return (
    <div className="flex min-h-0 min-w-lg items-center gap-8 rounded-xl border-2 px-10 py-8">
      <ProductThumb equalArea className="h-48 w-28 shrink-0" sku={sku} />
      <div className="min-w-0 text-left">
        <p className="text-xl text-secondary">{t("restockPaneLastScanned")}</p>
        <p className="mt-1 text-xl/snug font-bold wrap-break-word text-primary">
          {name}
        </p>
        {remaining !== null && (
          <p className="mt-3 text-display/tight font-bold text-primary tabular-nums">
            {remaining > 0
              ? t("restockPaneRemaining", { count: remaining })
              : t("restockPaneEnough")}
          </p>
        )}
      </div>
    </div>
  )
}
