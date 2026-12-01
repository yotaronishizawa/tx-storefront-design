import { NoticeBand, type NoticeIssue } from "~/components/notice-band/notice-band"
import { ATTENTION_ICON } from "~/views/store/home-dashboard"

import { DocSection, Example, PropsTable, UseWhen } from "./doc-parts"

const EXAMPLES: { label: string; issues: NoticeIssue[] }[] = [
  { label: "異常なし", issues: [] },
  {
    label: "要対応（人の検知）",
    issues: [
      {
        key: "human",
        kind: "attention",
        icon: ATTENTION_ICON.human,
        title: "ウォークイン内に人がいます",
        detail: "対応するまで作業を開始できません",
        onRespond: () => {},
      },
    ],
  },
  {
    label: "電話（コードあり）＋ほか1件",
    issues: [
      {
        key: "robot",
        kind: "call",
        title: "ロボットに問題があります",
        code: "S000705",
      },
      {
        key: "shelf",
        kind: "call",
        title: "在庫棚に接続できません",
        code: "S000703",
      },
    ],
  },
  {
    label: "電話（コードなし）",
    issues: [
      {
        key: "estop-reset",
        kind: "call",
        title: "ロボットの再起動が必要です",
        tell: "コールセンターに「非常停止のあとロボットが動かない」と伝えてください",
      },
    ],
  },
]

export function NoticeBandDoc() {
  return (
    <DocSection
      id="notice-band"
      title="NoticeBand"
      lead={{
        en: "The one band above Home's task cards. Always there and always 72px, so the cards never move: “No issues”, or the most urgent issue with “N more” at the right edge.",
        ja: "ホームの作業カードの上の帯。いつも出ていて高さは72pxで固定、カードは動かない。「異常なし」か、一番急ぐ1件と、右端に「ほか N 件」。",
      }}
      importLine={
        'import { NoticeBand } from "~/components/notice-band/notice-band"'
      }
    >
      <UseWhen
        dos={[
          {
            en: "What stops the robot and only staff can clear (attention), or only the call center can fix (call)",
            ja: "ロボットが止まり、店員にしか直せないもの（要対応）、コールセンターにしか直せないもの（電話）",
          },
          {
            en: "List issues most urgent first: attention, then the robot's calls, then the shelf's",
            ja: "急ぐ順に渡す：要対応 → ロボットの電話 → 在庫棚の電話",
          },
        ]}
        donts={[
          {
            en: "What another place already shows (robot state, scanner, offline: the header)",
            ja: "ほかの場所で出しているもの（ロボット状態・スキャナー・オフラインはヘッダー）",
          },
          {
            en: "Something staff may do but need not (operator requests)",
            ja: "店員がやらなくてもよいもの（オペレーター待ち）",
          },
          {
            en: "Hiding the band when nothing is wrong, or changing its height",
            ja: "何もないときに帯を消す・高さを変える",
          },
        ]}
      />
      <Example
        label={{ en: "states", ja: "状態" }}
        note={{
          en: "Every state at the real width is on /notice-band. The button is always “Respond”; a call shows the number and the code side by side, or what to tell when there is no code.",
          ja: "全部の状態を実寸で並べたページは /notice-band。ボタンはいつも「対応する」。電話は番号とコードを横に並べ、コードがないときは伝える文を出す。",
        }}
        code={`<NoticeBand issues={[]} />
<NoticeBand issues={[{ key: "robot", kind: "call", title: "ロボットに問題があります", code: "S000705" }]} />`}
      >
        <div className="grid w-full gap-4">
          {EXAMPLES.map((example) => (
            <div key={example.label} className="grid gap-2">
              <p className="text-base text-secondary">{example.label}</p>
              <NoticeBand issues={example.issues} />
            </div>
          ))}
        </div>
      </Example>
      <PropsTable
        rows={[
          {
            name: "issues",
            type: "NoticeIssue[]",
            description: {
              en: "Most urgent first. kind attention: title, detail, icon, onRespond. kind call: title, and code or tell.",
              ja: "急ぐ順。attention は title・detail・icon・onRespond、call は title と code か tell。",
            },
          },
        ]}
      />
    </DocSection>
  )
}
