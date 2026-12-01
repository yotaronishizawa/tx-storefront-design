import type { Sku } from "~/api/opm/schemas"

import cola from "../../../../../simulator/src/seed/assets/drinks/cola.jpg?url"
import tea from "../../../../../simulator/src/seed/assets/drinks/tea.jpg?url"
import water from "../../../../../simulator/src/seed/assets/drinks/water.jpg?url"

/** Sample drinks for the catalog: a 2L bottle, a 600ml bottle, a can (heights in mm). */
export const SAMPLE_SKUS = [
  { id: "water", images: [water], itemName: "天然水 2L", z: 315 },
  { id: "tea", images: [tea], itemName: "お〜いお茶 600ml", z: 215 },
  { id: "cola", images: [cola], itemName: "コカ・コーラ 350ml", z: 122 },
] as unknown as Sku[]

export const SAMPLE_SKU_BY_ID = new Map(SAMPLE_SKUS.map((sku) => [sku.id, sku]))
