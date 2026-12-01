import type { ReactNode } from "react"

import { useTranslation } from "react-i18next"

import { NoticeBand, type NoticeIssue } from "~/components/notice-band/notice-band"
import { ToggleGroup } from "~/core"
import { getActionPrompt } from "~/domains/operations"
import { changeLanguage } from "~/initializer/i18n"
import type { RobotAttentionCause } from "~/model/robot-attention"
import { LANGUAGES, type Language } from "~/utils/i18n"
import {
  ATTENTION_ICON,
  HomeAttentionPanel,
} from "~/views/store/home-dashboard"

/**
 * Every state Home's notice band can show, at the band's real width on an
 * iPad in landscape (1180 − 2 × 16), so long copy is seen as it truncates.
 * Outside sign-in like the design system (Yotaro 2026-12-01).
 */
export default function NoticeBandCatalogPage() {
  const { t, i18n } = useTranslation(["app", "common"])
  const none = () => {}
  // A still from the walk-in camera, in place of the live one.
  const cameras = [
    { camera: 1 as const, src: "/assets/robot-stop/rail-object.jpg", capturedAt: null },
  ]
  const resumeMessage = getActionPrompt(
    "start-auto-pnp",
    { kind: "thrown", cause: new Error("Unreachable") },
    1
  ).message
  // What "Show how" / "See how to fix" opens: the attention panel that takes
  // over Home's action area, at its size on the iPad.
  const panel = (
    cause: RobotAttentionCause,
    options: {
      eStop?: "pressed" | "needsReset"
    } = {}
  ): ReactNode => (
    <HomeAttentionPanel
      cause={cause}
      eStop={options.eStop ?? null}
      teleopError={null}
      retryable={false}
      retryState="idle"
      onRetry={none}
      resumeMessage={resumeMessage}
      cameras={cameras}
      busy={false}
      onRobotAction={none}
      holdPhase={null}
      onHoldForWalkIn={none}
      onOtherWork={none}
    />
  )

  const attention = (
    key: keyof typeof ATTENTION_ICON,
    title: string
  ): NoticeIssue => ({
    key,
    kind: "attention",
    icon: ATTENTION_ICON[key],
    title,
    detail: t("workflow.home.attention.robotTasksHeld"),
    onRespond: none,
  })
  const call = (key: string, title: string, code: string): NoticeIssue => ({
    key,
    kind: "call",
    title,
    code,
  })

  const robotFault = t("workflow.home.notice.robotFault")
  const shelfDown = call(
    "shelf-down",
    t("workflow.home.notice.shelfDown"),
    "S000703"
  )

  const groups: {
    title: string
    note: string
    rows: { label: string; issues: NoticeIssue[]; panel?: ReactNode }[]
  }[] = [
    {
      title: "ふだん",
      note: "何もないとき。帯はいつも出ている",
      rows: [{ label: "異常なし", issues: [] }],
    },
    {
      title: "① 要対応",
      note: "店員が動かないとロボットが止まったまま。2行目はどれも同じ文。倒れた飲料では今のロボットは止まらないので載せない（knowledge 10/29。検知できるようになったら黄の「対応可能」で出す）",
      rows: [
        {
          label: "人の検知",
          issues: [attention("human", t("workflow.home.cause.human"))],
          panel: panel("human"),
        },
        {
          label: "障害物の検知",
          issues: [attention("obstacle", t("workflow.home.cause.obstacle"))],
          panel: panel("obstacle"),
        },
        {
          label: "非常停止",
          issues: [attention("eStop", t("workflow.home.cause.eStop"))],
          panel: panel("eStop", { eStop: "pressed" }),
        },
        {
          label: "再開できなかった",
          issues: [
            attention("resumeFailed", t("workflow.home.cause.resumeFailed")),
          ],
          panel: panel("resumeFailed"),
        },
      ],
    },
    {
      title: "② ロボットの故障（電話）",
      note: "コードは Federico 版の ERROR_CODE。どれも出す（Yotaro 12/1）。アプリ自体がオフラインのときはヘッダーだけ",
      rows: [
        {
          label: "非常停止のあと再起動が必要（コードなし）",
          issues: [
            {
              key: "estop-reset",
              kind: "call",
              title: t("workflow.home.notice.restartNeeded"),
              tell: t("workflow.home.notice.eStopTell"),
            },
          ],
        },
        ...[
        ["S000701", "ロボットの状態が分からない"],
        ["S000702", "ロボットが設定されていない"],
        ["S000705", "ロボットがオフライン"],
        ["S000706", "ロボットとの接続エラー"],
        ["S000707", "ロボットが起動できない"],
      ].map(([code, label]) => ({
        label: `${label}（${code}）`,
        issues: [call(code, robotFault, code)],
      })),
      ],
    },
    {
      title: "③ 在庫棚の故障（電話）",
      note: "S000704 の見出しは仮（Federico 版の文言から）。試作は在庫棚の故障を読んでいないので ?noticeDemo=shelfFailure で表示",
      rows: [
        { label: "未接続（S000703）", issues: [shelfDown] },
        {
          label: "故障（S000704）",
          issues: [
            call(
              "shelf-failure",
              t("workflow.home.notice.shelfFailure"),
              "S000704"
            ),
          ],
        },
      ],
    },
    {
      title: "重なったとき",
      note: "一番上の1つを出し、残りは「ほか N 件」から一覧で",
      rows: [
        {
          label: "要対応＋在庫棚の未接続",
          issues: [attention("eStop", t("workflow.home.cause.eStop")), shelfDown],
        },
        {
          label: "ロボットの故障＋在庫棚の未接続",
          issues: [call("robot", robotFault, "S000705"), shelfDown],
        },
        {
          label: "要対応＋ロボットの故障＋在庫棚の未接続",
          issues: [
            attention("human", t("workflow.home.cause.human")),
            call("robot", robotFault, "S000706"),
            shelfDown,
          ],
        },
      ],
    },
  ]

  return (
    <main className="min-h-dvh bg-default p-6 text-primary">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ホームの通知の帯：すべての状態</h1>
          <p className="text-base text-secondary">
            iPad 横（1180px）の帯の実寸 1148px。長い文は「…」で切れる
          </p>
        </div>
        <ToggleGroup
          className="flex flex-wrap gap-2"
          itemClassName={(selected) =>
            selected
              ? "h-12 min-w-20 rounded-md bg-primary px-4 text-base font-bold text-on-primary"
              : "h-12 min-w-20 rounded-md border border-strong bg-default px-4 text-base font-bold text-primary"
          }
          options={LANGUAGES.map((item) => ({
            value: item.code,
            label: item.nativeLabel,
          }))}
          value={i18n.language}
          onValueChange={(value) => changeLanguage(value as Language)}
        />
      </header>
      <div className="grid gap-12">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="text-xl font-bold">{group.title}</h2>
            <p className="mb-6 text-base text-secondary">{group.note}</p>
            <div className="grid gap-5">
              {group.rows.map((row) => (
                <div key={row.label}>
                  <p className="mb-2 text-base font-bold">{row.label}</p>
                  <div className="w-[1148px] max-w-none bg-default p-0">
                    <NoticeBand issues={row.issues} />
                  </div>
                  {row.panel && (
                    <div className="mt-4">
                      <p className="mb-2 text-base text-secondary">
                        ボタンを押した先（ホームの作業エリアがこの画面に替わる）
                      </p>
                      <div className="grid h-[772px] w-[1180px] max-w-none overflow-hidden rounded-lg border-2 border-control bg-default">
                        {row.panel}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
