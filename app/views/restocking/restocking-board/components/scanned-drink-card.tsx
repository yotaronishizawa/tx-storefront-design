import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { ProductThumb } from "~/components/product/product-thumb"
import type { RecommendationRow } from "~/model/shelf"
import { getLocalizedSkuName, getSkuVolume } from "~/model/sku"
import { cn } from "~/utils/cn"

import { ScanDrawing } from "./scan-drawing"

type ScanStatus = "idle" | "notRecommended" | "needed" | "complete"

function getScanStatus(
  scanned: boolean,
  row: RecommendationRow | undefined
): ScanStatus {
  if (!scanned) {
    return "idle"
  }
  if (!row) {
    return "notRecommended"
  }
  return row.neededCount > 0 ? "needed" : "complete"
}

export function ScannedDrinkCard({
  row,
  sku,
  skuId,
}: {
  /** Kept for the caller; this study card no longer shows the shelf count. */
  currentCount?: number
  row?: RecommendationRow
  sku?: Sku
  /** Empty until something is scanned; the card keeps its size either way. */
  skuId: string
}) {
  const { i18n, t } = useTranslation("app")
  const scanned = Boolean(skuId)
  const needed = row?.neededCount ?? 0
  const status = getScanStatus(scanned, row)
  const statusText = {
    complete: t("scannedDrinkComplete"),
    idle: t("restockingScanHint"),
    needed: t("scannedDrinkNeeded", { count: needed }),
    notRecommended: t("scannedDrinkNotRecommended"),
  }[status]

  // Before a scan: one big ask, with Home's restock drawing so it reads as
  // the task picked there. After: the drink and how many more, nothing else
  // (Yotaro 2026-11-10: no recommended / on-shelf counts here).
  if (!scanned) {
    return (
      <section
        aria-live="polite"
        className="grid grid-cols-[minmax(0,1fr)_14rem] items-center gap-6 overflow-hidden rounded-lg bg-home-restock pl-8"
      >
        <p className="text-display font-bold text-primary">{statusText}</p>
        <ScanDrawing className="w-56" />
      </section>
    )
  }

  return (
    <section
      aria-live="polite"
      className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-5 rounded-lg border-2 border-default bg-default px-6 py-4"
    >
      <ProductThumb equalArea className="h-28 w-14" sku={sku} />
      <p className="line-clamp-2 min-w-0 text-display/tight font-bold">
        {getLocalizedSkuName(sku, i18n.language) || skuId}
        <span className="ml-2 text-xl font-normal text-secondary">
          {getSkuVolume(sku)}
        </span>
      </p>
      <p
        className={cn(
          "font-bold whitespace-nowrap",
          status === "needed"
            ? "text-display-lg text-primary"
            : "text-xl text-secondary"
        )}
      >
        {statusText}
      </p>
    </section>
  )
}
