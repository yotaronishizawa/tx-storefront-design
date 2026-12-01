import { useState } from "react"

import { Check } from "lucide-react"

import { LaneSideView } from "~/components/shelf/lane-side-view"
import { Button } from "~/core"
import { cn } from "~/utils/cn"

import { DocSection, Example, PropsTable, SubTitle, UseWhen } from "./doc-parts"
import { SAMPLE_SKU_BY_ID } from "./sample-drinks"

const WANTED = ["cola", "cola", "water", "water"]

export function LaneSideViewDoc() {
  const [chosen, setChosen] = useState<number[]>([0])
  const toggle = (index: number) =>
    setChosen((now) =>
      now.includes(index) ? now.filter((i) => i !== index) : [...now, index]
    )
  return (
    <DocSection
      id="lane-side-view"
      title="LaneSideView"
      lead={{
        en: "One lane seen from the side (レーン詳細): how many, large at the left, then 手前, the drinks packed to the front on a sloped divider plate, 奥. Fixed 2026-11-26: the red lane and the restock undo draw it the same.",
        ja: "1つのレーンを横から見た絵（レーン詳細）。左に本数を大きく、手前・レーン・奥を1行に。飲料は斜めの仕切り板の上に、隙間なく手前に詰める。2026-11-26 に固定。赤いレーンと補充の取り消しで同じに描く。",
      }}
      importLine={
        'import { LaneSideView } from "~/components/shelf/lane-side-view"'
      }
    >
      <UseWhen
        dos={[
          {
            en: "Under CabinetShelfMap, for the lane marked on it, joined by LaneBeam",
            ja: "CabinetShelfMap の下に、地図で印をつけたレーンの中身を（LaneBeam でつなぐ）",
          },
          {
            en: "Showing a lane's order front to back, or choosing one drink in it",
            ja: "レーンの手前から奥の並びを見せる、その中の1本を選ばせる",
          },
        ]}
        donts={[
          {
            en: "Spacing drinks out or putting them in fixed places: they always slide to the front",
            ja: "飲料の間を空ける・決まった場所に置く（棚は手前に傾くので、いつも手前に詰まる）",
          },
          {
            en: "Drawing empty places at the back",
            ja: "奥の空きを空きとして描く",
          },
          {
            en: "Dashed frames around drinks (they read as a place to put one)",
            ja: "飲料を点線で囲む（ここに置く、と読まれる）",
          },
          {
            en: "Buttons inside the lane: they shorten it. Put actions outside",
            ja: "レーンの中にボタンを置く（レーンが短くなる）。操作は外に置く",
          },
        ]}
      />
      <SubTitle>{{ en: "Red lane", ja: "赤いレーン" }}</SubTitle>
      <Example
        label={'tone="error"'}
        note={{
          en: "The lane as staff are to put it. The plate covers the bottom third of the drinks.",
          ja: "店員にしてほしい並び。板は飲料の下から1/3を覆う。",
        }}
        code={`<LaneSideView skuById={skuById} wanted={["cola", "cola", "water", "water"]} />`}
      >
        <div className="w-full max-w-3xl">
          <LaneSideView skuById={SAMPLE_SKU_BY_ID} wanted={WANTED} />
        </div>
      </Example>
      <SubTitle>
        {{ en: "Choosing drinks", ja: "飲料を選ぶ" }}
      </SubTitle>
      <Example
        label={'tone="neutral" · renderDrink'}
        note={{
          en: "The restock undo: the same drawing in black. Choosable drinks are buttons; the chosen get a black frame and a check; the others are faint. No buttons inside: the lane is as long as the red lane's.",
          ja: "補充の取り消し：同じ絵を黒で。選べる飲料はボタン、選んだものは黒い枠とチェック、ほかは薄く。中にボタンを置かない（赤いレーンと同じ長さにする）。",
        }}
        code={`<LaneSideView
  tone="neutral"
  skuById={skuById}
  wanted={lane}
  renderDrink={(skuId, index, picture) => mine.includes(index) ? <Button …>{picture}</Button> : <span className="opacity-30">{picture}</span>}
/>`}
      >
        <div className="w-full max-w-3xl">
          <LaneSideView
            renderDrink={(_skuId, index, picture) => {
              if (index > 1) {
                return (
                  <span className="flex h-full items-end opacity-30">
                    {picture}
                  </span>
                )
              }
              const on = chosen.includes(index)
              return (
                <Button
                  aria-pressed={on}
                  className={cn(
                    "relative flex h-full items-end justify-center rounded-md border-0 p-0",
                    on &&
                      "outline-3 -outline-offset-3 outline-[#171717] outline-solid"
                  )}
                  size="unstyled"
                  type="button"
                  variant="unstyled"
                  onClick={() => toggle(index)}
                >
                  {picture}
                  {on && (
                    <span className="absolute top-1 right-1 z-4 flex size-6 items-center justify-center rounded-full bg-inverse text-inverse">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                  )}
                </Button>
              )
            }}
            skuById={SAMPLE_SKU_BY_ID}
            tone="neutral"
            wanted={WANTED}
          />
        </div>
      </Example>
      <PropsTable
        rows={[
          {
            name: "wanted",
            type: "string[]",
            description: {
              en: "The lane's drinks, front first. The count at the left is its length.",
              ja: "レーンの飲料。手前から。左の本数はこの数。",
            },
          },
          {
            name: "tone",
            type: '"error" | "neutral"',
            defaultValue: '"error"',
            description: {
              en: "Red for a red lane, black for the restock undo. Only the panel's colour changes.",
              ja: "赤いレーンは赤、補充の取り消しは黒。変わるのは周りの色だけ。",
            },
          },
          {
            name: "renderDrink",
            type: "(skuId, index, picture) => ReactNode",
            description: {
              en: "Wraps a drink, e.g. to make it choosable. Keep the wrapper h-full with no border, or the drink is drawn shorter.",
              ja: "飲料を包む（選べるようにするなど）。包むものは h-full・枠なしにする（でないと飲料が低く描かれる）。",
            },
          },
          {
            name: "skuById",
            type: "Map<string, Sku>",
            description: {
              en: "Every drink is drawn the same height.",
              ja: "どの飲料も同じ高さで描く。",
            },
          },
        ]}
      />
    </DocSection>
  )
}
