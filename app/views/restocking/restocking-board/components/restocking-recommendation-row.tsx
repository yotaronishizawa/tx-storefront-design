import { useTranslation } from "react-i18next"

import { ProductThumb } from "~/components/product/product-thumb"
import { useScrollIntoView } from "~/hooks/use-scroll-into-view"
import type { RecommendationRow } from "~/model/shelf"
import { getLocalizedSkuName } from "~/model/sku"
import { cn } from "~/utils/cn"

export const RECOMMENDATION_GRID = "grid grid-cols-[minmax(0,1fr)_10rem]"

/** A `highlighted` row is the scanned drink's and scrolls into view; it turns red once none are needed. */
export function RecommendationRowCard({
  highlighted = false,
  row,
}: {
  highlighted?: boolean
  row: RecommendationRow
}) {
  const { i18n } = useTranslation()
  const ref = useScrollIntoView<HTMLElement>(highlighted)

  let background = "bg-default"
  if (highlighted && row.neededCount > 0) {
    background = "bg-primary-subtle ring-2 ring-primary ring-inset"
  } else if (highlighted) {
    background = "bg-error-subtle ring-2 ring-error ring-inset"
  }

  return (
    <article
      ref={ref}
      aria-current={highlighted || undefined}
      className={cn(
        RECOMMENDATION_GRID,
        "min-h-20 items-center overflow-hidden rounded-md px-3 text-center text-xl font-bold",
        background
      )}
      role="row"
    >
      <div
        className="grid min-w-0 grid-cols-[32px_minmax(0,1fr)] items-center gap-3 py-2 pr-2 text-left"
        role="cell"
      >
        <ProductThumb equalArea className="h-16 w-8" sku={row.sku} />
        <span className="line-clamp-2 min-w-0 text-xl/tight font-bold">
          {getLocalizedSkuName(row.sku, i18n.language) || row.skuId}
        </span>
      </div>
      <span
        className={cn(
          "border-l border-default",
          row.neededCount === 0 && "font-normal text-secondary"
        )}
        role="cell"
      >
        {row.neededCount}
      </span>
    </article>
  )
}
