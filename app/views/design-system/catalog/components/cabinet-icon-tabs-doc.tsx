import { useState } from "react"

import { CabinetIconTabs } from "~/core"

import { DocSection, Example, PropsTable, SubTitle, UseWhen } from "./doc-parts"

export function CabinetIconTabsDoc() {
  const [current, setCurrent] = useState(1)
  return (
    <DocSection
      id="cabinet-icon-tabs"
      title="CabinetIconTabs"
      lead={{
        en: "The walk-in's cabinets as pictures beside its entrance (a person walking into a door, WalkInEntranceIcon): which cabinet the map shows, and which cabinets hold something to look at. Fixed 2026-11-26, entrance and floor 2026-12-02: do not redraw it per screen.",
        ja: "ウォークインの棚を、入口（扉へ歩いて入る人、WalkInEntranceIcon）の横に絵で並べたもの。今どの棚の地図を見ているかと、見るものがある棚を伝える。2026-11-26 に固定、入口と床は 2026-12-02。画面ごとに描き直さない。",
      }}
      importLine={'import { CabinetIconTabs } from "~/core"'}
    >
      <UseWhen
        dos={[
          {
            en: "Above a cabinet's shelf map in restocking (the red lane, the restock undo)",
            ja: "補充中の棚の地図の上（赤いレーン、補充の取り消し）",
          },
          {
            en: "Pointing out cabinets with a dot, without a count",
            ja: "見るものがある棚を、数ではなく丸で知らせる時",
          },
          {
            en: "As many tabs as the store has cabinets",
            ja: "その店にある棚の数の分だけ表示する",
          },
        ]}
        donts={[
          {
            en: "Tabs that need a name or counts beside it: the shelf screens' text tabs (components/shelf/cabinet-tabs)",
            ja: "名前や本数を添えるタブ → 棚の画面の文字のタブ（components/shelf/cabinet-tabs）",
          },
          {
            en: "A red dot for anything but a red lane",
            ja: "赤いレーン以外のことに赤い丸",
          },
          {
            en: "Empty frames for cabinets the store does not have",
            ja: "その店にない棚を、空の枠などで足して見せる",
          },
        ]}
      />
      <SubTitle>
        {{ en: "Choosable, with dots", ja: "選べる・丸つき" }}
      </SubTitle>
      <Example
        label="onSelect · markedCabinets · errorCabinets"
        note={{
          en: "Black dot: something to look at in that cabinet. Red dot: a red lane, and it wins over black.",
          ja: "黒い丸：その棚に見るものがある。赤い丸：赤いレーン。黒より優先。",
        }}
        code={`<CabinetIconTabs
  cabinets={[1, 2, 3]}
  current={current}
  markedCabinets={new Set([1, 2])}
  errorCabinets={new Set([2])}
  onSelect={setCurrent}
/>`}
      >
        <CabinetIconTabs
          cabinets={[1, 2, 3]}
          current={current}
          errorCabinets={new Set([2])}
          markedCabinets={new Set([1, 2])}
          onSelect={setCurrent}
        />
      </Example>
      <SubTitle>
        {{ en: "Showing where only", ja: "場所を見せるだけ" }}
      </SubTitle>
      <Example
        label="no onSelect · two cabinets"
        note={{
          en: "Without onSelect the tabs only show where (the red lane's screen); they are not faded. A gray floor (4.5px) runs under the entrance and the cabinets, so they read as one walk-in; choosable tabs have it too. A store with two cabinets shows two tabs.",
          ja: "onSelect なしは場所を見せるだけ（赤いレーンの画面）。薄くしない。入口と棚の下に灰色の床（4.5px）を引いて、WI の中の並びだと見せる。選べるタブにも引き、選んだ棚の下線は付けない。棚が2つの店は2つだけ表示する。",
        }}
        code={`<CabinetIconTabs cabinets={[1, 2]} current={1} errorCabinets={new Set([1])} />`}
      >
        <CabinetIconTabs
          cabinets={[1, 2]}
          current={1}
          errorCabinets={new Set([1])}
        />
      </Example>
      <Example
        label="entranceAt"
        note={{
          en: "Where the store's walk-in door is: 0 is the left end (default), cabinets.length the right end, where the person walks in from the right; between cabinets too. OPM sends no such setting yet: the study switches it with ?entrance=left|right|1.",
          ja: "その店の WI の扉の位置。0 は左の端（既定）、cabinets.length は右の端で、人は右から入る向き。棚と棚の間にも置ける。OPM にはまだこの設定がないので、試作では ?entrance=left|right|1 で切り替える。",
        }}
        code={`<CabinetIconTabs cabinets={[1, 2, 3]} current={2} entranceAt={1} />
<CabinetIconTabs cabinets={[1, 2, 3]} current={2} entranceAt={3} />`}
      >
        <div className="flex flex-col gap-6">
          <CabinetIconTabs cabinets={[1, 2, 3]} current={2} entranceAt={1} />
          <CabinetIconTabs cabinets={[1, 2, 3]} current={2} entranceAt={3} />
        </div>
      </Example>
      <PropsTable
        rows={[
          {
            name: "cabinets",
            type: "readonly number[]",
            description: {
              en: "The store's cabinet numbers, left to right as staff face them. One tab each: as many tabs as the store has cabinets.",
              ja: "その店の棚の番号。店員が向いた時の左から右の順。その店にある棚の数の分だけ表示する。",
            },
          },
          {
            name: "current",
            type: "number",
            description: {
              en: "The cabinet shown: dark. No bar under it; the floor runs under every tab.",
              ja: "今見ている棚。濃い色。下の線は付けず、床の線がすべての下に通る。",
            },
          },
          {
            name: "entranceAt",
            type: "number",
            description: {
              en: "Where the walk-in's door is, as cabinets left of it: 0 = left end (default), cabinets.length = right end.",
              ja: "WI の扉の位置（左にある棚の数）。0 = 左の端（既定）、cabinets.length = 右の端。",
            },
          },
          {
            name: "markedCabinets",
            type: "ReadonlySet<number>",
            description: {
              en: "A black dot at the top right.",
              ja: "右上に黒い丸。",
            },
          },
          {
            name: "errorCabinets",
            type: "ReadonlySet<number>",
            description: {
              en: "A red dot; wins over the black one.",
              ja: "赤い丸。黒い丸より優先。",
            },
          },
          {
            name: "onSelect",
            type: "(cabinet: number) => void",
            description: {
              en: "Leave out to only show where.",
              ja: "なしなら場所を見せるだけ。",
            },
          },
          {
            name: "label",
            type: "(cabinet: number) => string",
            description: {
              en: "Accessible name of a tab.",
              ja: "読み上げ用のタブの名前。",
            },
          },
        ]}
      />
    </DocSection>
  )
}
