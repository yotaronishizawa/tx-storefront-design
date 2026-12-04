import { useMemo } from "react"

import { STUDY_URGENT_DISPLAY_RATIO } from "~/config/restock-study"
import {
  useDisplayLocations,
  useRecommendationCounts,
  useSkuById,
  useStockBoard,
  useStockLocations,
} from "~/domains/shelf"
import type { RestockEntryItemView } from "~/model/shelf"

import { planEntry } from "../services/restock-entry-plan"

/**
 * The drinks to put in, for the restocking screen's right side when nothing
 * on the left is chosen (Yotaro 2026-11-27), without the places "飲料を見る"
 * plans: nothing is kept for the scans, so this changes nothing outside the
 * list. Ordered as Store Console's list (Yotaro 2026-12-04): most still
 * needed first, then by SKU id, so a row moves down as drinks go in and a
 * drink that reached its count goes last.
 *
 * The bar is how much of its recommended count the stock shelf already holds
 * (Yotaro 2026-12-04): full when the shelf holds the count, shorter the
 * bigger the gap. Not the display shelf: the app cannot know what is left
 * there. No bar for a drink without a recommended count.
 */
export function useRestockPaneList(): RestockEntryItemView[] {
  const board = useStockBoard()
  const displayLocations = useDisplayLocations()
  const recommendations = useRecommendationCounts()
  const skuById = useSkuById()
  const stockLocations = useStockLocations()

  return useMemo(
    () =>
      planEntry({
        cabinets: board,
        displayLocations,
        recommendations,
        skuById,
        stockLocations,
        includeReached: true,
      })
        .map(({ skuId, neededCount }) => {
          const ratio = getStockedRatio(recommendations[skuId], neededCount)
          return {
            skuId,
            displayRatio: ratio,
            neededCount,
            urgent: ratio !== null && ratio < STUDY_URGENT_DISPLAY_RATIO,
          }
        })
        .sort(
          (left, right) =>
            right.neededCount - left.neededCount ||
            left.skuId.localeCompare(right.skuId)
        ),
    [board, displayLocations, recommendations, skuById, stockLocations]
  )
}

/** Share of the recommended count already in the stock shelf, 0 to 1. */
function getStockedRatio(
  recommended: number | undefined,
  neededCount: number
): number | null {
  if (recommended === undefined || !Number.isFinite(recommended)) {
    return null
  }
  if (recommended <= 0) {
    return null
  }
  return Math.min(1, Math.max(0, (recommended - neededCount) / recommended))
}
