import { useState } from "react"

import { CabinetShelfMap } from "~/components/shelf/cabinet-shelf-map"
import type { LayoutCabinet, LayoutCell } from "~/model/shelf"

import { DocSection, Example, PropsTable, SubTitle, UseWhen } from "./doc-parts"
import { SAMPLE_SKU_BY_ID as SKU_BY_ID } from "./sample-drinks"

/** Row 1 of a sample cabinet, front drinks left to right. */
const ROW_1 = ["water", "water", "tea", "tea", "water", "cola", "tea", "water"]
const CABINET: LayoutCabinet = {
  cabinet: 1,
  rows: [5, 4, 3, 2, 1].map((row) => ({
    row,
    cells: Array.from({ length: 8 }, (_, column) => ({
      id: `S1-R${row}-L${column + 1}`,
      cabinet: 1,
      row,
      column,
      location: null,
    })),
  })),
}
const drinkOf = (cell: LayoutCell) =>
  cell.row === 1 ? ROW_1[cell.column] : undefined

export function CabinetShelfMapDoc() {
  const [chosen, setChosen] = useState("")
  const candidates = ["S1-R1-L4", "S1-R1-L6"]
  return (
    <DocSection
      id="cabinet-shelf-map"
      title="CabinetShelfMap"
      lead={{
        en: "One stock cabinet across the width: the rows that matter drawn with their drinks at a fixed 128px, the others squeezed to bands, the row numbers in a black post. Fixed 2026-11-26 (160px, lowered to 128px 2026-11-30 so the red lane fits unscrolled): the red lane and the restock undo draw it the same, to the pixel.",
        ja: "在庫棚の1つの棚を横いっぱいに描いたもの。見る段だけ飲料つきで高さ128px固定、ほかの段は細い帯、段の番号は左の黒い柱。2026-11-26 に固定（160px。2026-11-30 に赤いレーンがスクロールなしで収まるよう128pxに）。赤いレーンと補充の取り消しで、1pxも違わずに同じに描く。",
      }}
      importLine={
        'import { CabinetShelfMap } from "~/components/shelf/cabinet-shelf-map"'
      }
    >
      <UseWhen
        dos={[
          {
            en: "Showing which row and lane of a cabinet, during restocking",
            ja: "補充中に、棚のどの段・どのレーンかを見せる時",
          },
          {
            en: "Choosing one of a few lanes (the restock undo)",
            ja: "いくつかのレーンから1つを選ばせる時（補充の取り消し）",
          },
        ]}
        donts={[
          {
            en: "Redrawing a cabinet map inside a screen: use this",
            ja: "画面の中で棚の地図を描き直す → これを使う",
          },
          {
            en: "Dimming lanes that are not marked, or blinking or outlining a lane",
            ja: "印のないレーンを薄くする、レーンを点滅させる・枠で囲む",
          },
          {
            en: "Red for anything but a red lane",
            ja: "赤いレーン以外に赤",
          },
        ]}
      />
      <SubTitle>{{ en: "Red lane", ja: "赤いレーン" }}</SubTitle>
      <Example
        label={'markOf → "error" · beamCellId'}
        note={{
          en: "The red lane: a red fill and solid red lines at its sides. It is where the line to the lane drawing below starts (beamCellId).",
          ja: "赤いレーン：赤い地と、左右の赤い実線。下のレーンの絵への線はここから出る（beamCellId）。",
        }}
        code={`<CabinetShelfMap
  cabinet={cabinet}
  openRows={new Set([1])}
  markOf={(cell) => (cell.id === redLaneId ? "error" : undefined)}
  beamCellId={redLaneId}
  skuById={skuById}
/>`}
      >
        <div className="w-full max-w-3xl">
          <CabinetShelfMap
            beamCellId="S1-R1-L6"
            cabinet={CABINET}
            drinkOf={drinkOf}
            markOf={(cell) => (cell.id === "S1-R1-L6" ? "error" : undefined)}
            openRows={new Set([1])}
            skuById={SKU_BY_ID}
          />
        </div>
      </Example>
      <SubTitle>{{ en: "Choosing a lane", ja: "レーンを選ぶ" }}</SubTitle>
      <Example
        label={'"candidate" · "chosen" · onPick'}
        note={{
          en: "Lanes are parted by dashed lines. A candidate: grey fill, solid grey side lines. The chosen one: darker fill, black side lines. No outlines, no blinking. A red lane stays red whatever else it is. Tap a grey lane.",
          ja: "レーンの間は点線。候補は灰色の地と左右の灰色の実線、選んだレーンは濃い灰色の地と左右の黒い実線。枠も点滅も使わない。赤いレーンは何であっても赤のまま。灰色のレーンを押してみる。",
        }}
        code={`<CabinetShelfMap
  cabinet={cabinet}
  openRows={new Set([1])}
  markOf={(cell) =>
    isRedLane(cell) ? "error"
      : cell.id === chosen ? "chosen"
      : candidates.includes(cell.id) ? "candidate"
      : undefined}
  beamCellId={chosen}
  onPick={setChosen}
  skuById={skuById}
/>`}
      >
        <div className="w-full max-w-3xl">
          <CabinetShelfMap
            beamCellId={chosen || undefined}
            cabinet={CABINET}
            drinkOf={drinkOf}
            markOf={(cell) =>
              cell.id === chosen
                ? "chosen"
                : candidates.includes(cell.id)
                  ? "candidate"
                  : undefined
            }
            openRows={new Set([1])}
            skuById={SKU_BY_ID}
            onPick={setChosen}
          />
        </div>
      </Example>
      <PropsTable
        rows={[
          {
            name: "cabinet",
            type: "LayoutCabinet",
            description: {
              en: "The cabinet's rows and lanes, top row first.",
              ja: "棚の段とレーン。上の段から。",
            },
          },
          {
            name: "openRows",
            type: "ReadonlySet<number>",
            description: {
              en: "Rows drawn with drinks (128px each); the others are 24px bands.",
              ja: "飲料つきで描く段（各128px）。ほかは24pxの帯。",
            },
          },
          {
            name: "markOf",
            type: '(cell) => "error" | "other-error" | "candidate" | "chosen" | undefined',
            description: {
              en: "How a lane is marked: its fill and the colour of its side lines. error always wins.",
              ja: "レーンの印。地の色と左右の線の色で表す。error が常に優先。",
            },
          },
          {
            name: "beamCellId",
            type: "string",
            description: {
              en: "The lane the line to the lane drawing starts from.",
              ja: "レーンの絵への線が出るレーン。",
            },
          },
          {
            name: "onPick",
            type: "(cellId: string) => void",
            description: {
              en: "Makes lanes tappable. Leave out to only show.",
              ja: "レーンを押せるようにする。なしなら見せるだけ。",
            },
          },
          {
            name: "canPick",
            type: "(cell) => boolean",
            defaultValue: "candidate · chosen",
            description: {
              en: "Which lanes onPick takes, e.g. a red lane that is also a candidate.",
              ja: "onPick が受けるレーン。候補でもある赤いレーンなど。",
            },
          },
          {
            name: "drinkOf",
            type: "(cell) => string | undefined",
            description: {
              en: "A drink to show instead of the lane's front drink.",
              ja: "レーンの手前の飲料の代わりに見せる飲料。",
            },
          },
          {
            name: "skuById",
            type: "Map<string, Sku>",
            description: {
              en: "Each drink is drawn at its size against the tallest in its row.",
              ja: "飲料は段の中で一番背の高いものに対する大きさで描く。",
            },
          },
        ]}
      />
    </DocSection>
  )
}
