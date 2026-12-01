import { useMemo } from "react"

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
 * The drinks to put in, most urgent first, for the restocking screen's right
 * side when nothing on the left is chosen (Yotaro 2026-11-27). The same
 * order as "飲料を見る", without the places it plans: nothing is kept for
 * the scans, so this changes nothing outside the list.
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
      }).map(({ skuId, displayRatio, neededCount, urgent }) => ({
        skuId,
        displayRatio,
        neededCount,
        urgent,
      })),
    [board, displayLocations, recommendations, skuById, stockLocations]
  )
}
