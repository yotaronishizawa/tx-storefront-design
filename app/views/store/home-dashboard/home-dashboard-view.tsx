import { useEffect, useRef, useState } from "react"

import { ClipboardList, Power } from "lucide-react"
import { useTranslation } from "react-i18next"

import { NoticeBand, type NoticeIssue } from "~/components/notice-band/notice-band"
import { useSearchParams } from "react-router"

import type { RequestContext } from "~/api/opm/schemas"
import { ChoiceCard } from "~/core"
import { isActiveRequest, isRequestInProgress } from "~/model/request-state"
import type {
  RobotAttention,
  RobotAttentionCause,
  RobotEStop,
} from "~/model/robot-attention"
import {
  getRobotControls,
  type OperationMode,
  type WorkStatus,
} from "~/model/robot-status"
import type { BusyAction } from "~/types/busy-action"
import { cn } from "~/utils/cn"

import { AssistIdleTag } from "./components/assist-idle-tag"
import {
  HomeAttentionPanel,
  HomeRecoveredPanel,
  RECOVERED_SECONDS,
  teleopCopy,
} from "./components/home-attention-panel"
import {
  HomeEntryStudy,
  type HomeEntryVariant,
} from "./components/home-entry-study"
import { HomeIdleScreen } from "./components/home-idle-screen"
import { HomeLayoutAction } from "./components/home-layout-action"
import { HomeMoreActions } from "./components/home-more-actions"
import { ATTENTION_ICON } from "./components/attention-icon"
import { HomeObjectAction } from "./components/home-object-action"
import { HomeRobotStatus } from "./components/home-robot-status"

export function HomeDashboardView({
  busyAction,
  isOnline,
  manualReplenishmentAvailable,
  manualReplenishmentRequest,
  restockRequest,
  robotId,
  robotOperating,
  robotOperationMode,
  robotStatusStale,
  robotWorkStatus,
  attention,
  resumeMessage,
  onRobotAction,
  onRetryRestart,
  onEnterWalkIn,
  holdPhase,
  onHoldForWalkIn,
  onShowDisplay,
  onShowEdit,
  onShowRecommendations,
  onShowRestocking,
  onShowStock,
  onShowManualReplenishment,
  idle,
  idleScreenEnabled,
  onWake,
  onAttentionPanelChange,
  shelfConnected = true,
}: {
  busyAction: BusyAction
  isOnline: boolean
  manualReplenishmentAvailable: boolean
  manualReplenishmentRequest?: RequestContext
  restockRequest?: RequestContext
  robotId: string
  robotOperating: boolean
  robotOperationMode: OperationMode
  robotStatusStale: boolean
  robotWorkStatus: WorkStatus
  attention?: RobotAttention
  /** Why the app's own robot restart failed, translated; empty otherwise. */
  resumeMessage: string
  /** Start, resume, or check and stop, as the attention cause asks. */
  onRobotAction: () => void
  /** Restart the robot once, after staff clear a detector stop that held a restart. */
  onRetryRestart: () => Promise<unknown>
  onEnterWalkIn: () => void
  /** Stopping the robot for staff to go in and clear a detection, and then stopped. */
  holdPhase: "holding" | "held" | null
  onHoldForWalkIn: () => void
  onShowDisplay: () => void
  onShowEdit: () => void
  onShowRecommendations: () => void
  onShowRestocking: () => void
  /** The drinks-to-restock list, to look at without stopping the robot (restock study). */
  onShowStock?: () => void
  onShowManualReplenishment: () => void
  /** Home has sat untouched: show the idle screen over it. */
  idle: boolean
  /** Off: no idle screen, and Home shows the robot status beside the actions. */
  idleScreenEnabled: boolean
  onWake: () => void
  /** The attention panel (or its "recovered" note) opened or closed. */
  onAttentionPanelChange: (open: boolean) => void
  /** The stock shelf answers; false shows on the notice band study. */
  shelfConnected?: boolean
}) {
  const { t } = useTranslation("app")
  const cause = attention?.cause ?? null
  const assist = attention?.level === "assist"
  // A blocking cause takes over until "Do something else" sets it aside; an
  // assist cause stays a bar until staff open it. Either way a new cause starts over.
  const [setAside, setSetAside] = useState<RobotAttentionCause | null>(null)
  const [opened, setOpened] = useState<RobotAttentionCause | null>(null)
  // Closed for one e-stop state; "needs a restart" after "pressed" reopens it.
  const [eStopClosed, setEStopClosed] = useState<RobotEStop | null>(null)
  // Once it clears, the same cause coming back is a new one: show it again.
  if (
    cause === null &&
    (setAside !== null || opened !== null || eStopClosed !== null)
  ) {
    setSetAside(null)
    setOpened(null)
    setEStopClosed(null)
  }
  // The emergency stop takes over like the detectors (Yotaro 2026-11-11). It
  // is set aside per e-stop state: "needs a restart" after "pressed" reopens it.
  const eStopCause = cause === "eStop"
  // After an e-stop that needs a restart, all staff can do is call: the band
  // says so with what to tell, and Home is not taken over (Yotaro 2026-12-01).
  const eStopNeedsReset = eStopCause && attention?.eStop === "needsReset"
  const showAttention =
    cause !== null &&
    !eStopNeedsReset &&
    (assist
      ? opened === cause
      : eStopCause
        ? eStopClosed !== (attention?.eStop ?? null)
        : setAside !== cause)
  // Nothing that moves the robot can work while an e-stop or a detector holds it.
  const robotHeld = cause !== null && !assist && cause !== "resumeFailed"
  // The always-there band above the cards (Yotaro 2026-12-01), most urgent
  // first: what staff must act on, then calls for the robot, then the shelf.
  // `?noticeDemo=robot|shelf|both|attention` shows calls without OPM.
  const [noticeParams] = useSearchParams()
  const noticeDemo = noticeParams.get("noticeDemo")
  // Every robot fault the call center fixes, with Federico's codes
  // (config/error-codes.ts on storeconsole-v2). Only while the app itself is
  // online: offline is the header's (Yotaro 2026-12-01: show them all).
  const robotKnown = isOnline && !robotStatusStale
  const robotFaultCode = !isOnline
    ? null
    : !robotId
      ? "S000702"
      : robotStatusStale
        ? "S000701"
        : robotKnown && robotWorkStatus === "Offline"
          ? "S000705"
          : robotKnown && robotWorkStatus === "InternalConnectionError"
            ? "S000706"
            : robotKnown && robotWorkStatus === "FailureToStartRobotSw"
              ? "S000707"
              : noticeDemo === "robot" || noticeDemo === "both"
                ? "S000705"
                : null
  const shelfDown =
    !shelfConnected ||
    noticeDemo === "shelf" ||
    noticeDemo === "both" ||
    noticeDemo === "attention"
  // The shelf's own failure mode is not read here yet (Federico reads it from
  // the stock shelf hub); `?noticeDemo=shelfFailure` shows it.
  const shelfFailed = !shelfDown && noticeDemo === "shelfFailure"
  const attentionCause =
    (cause && !assist && !eStopNeedsReset) || noticeDemo === "attention"
      ? (cause ?? "eStop")
      : null
  const noticeIssues: NoticeIssue[] = [
    ...(attentionCause
      ? [
          {
            key: "attention",
            kind: "attention" as const,
            icon:
              attentionCause in ATTENTION_ICON
                ? ATTENTION_ICON[attentionCause as keyof typeof ATTENTION_ICON]
                : undefined,
            title: t(`workflow.home.cause.${attentionCause}`),
            detail: t("workflow.home.attention.robotTasksHeld"),
            onRespond: () =>
              eStopCause ? setEStopClosed(null) : setSetAside(null),
          },
        ]
      : []),
    ...(eStopNeedsReset
      ? [
          {
            key: "estop-reset",
            kind: "call" as const,
            title: t("workflow.home.notice.restartNeeded"),
            tell: t("workflow.home.notice.eStopTell"),
          },
        ]
      : []),
    ...(robotFaultCode
      ? [
          {
            key: "robot-fault",
            kind: "call" as const,
            title: t("workflow.home.notice.robotFault"),
            code: robotFaultCode,
          },
        ]
      : []),
    ...(shelfDown
      ? [
          {
            key: "shelf",
            kind: "call" as const,
            title: t("workflow.home.notice.shelfDown"),
            code: "S000703",
          },
        ]
      : []),
    ...(shelfFailed
      ? [
          {
            key: "shelf-failure",
            kind: "call" as const,
            title: t("workflow.home.notice.shelfFailure"),
            code: "S000704",
          },
        ]
      : []),
  ]

  // The idle screen says 要対応 for the band's top call too, and leaves a
  // clue why; the number stays on Home (Yotaro 2026-12-02). `?idleClue=1…5`.
  const idleClue = noticeParams.get("idleClue") ?? "1"
  const topCall = noticeIssues.find((issue) => issue.kind === "call")
  const idleFault = topCall
    ? { title: topCall.title, hint: t("workflow.idle.faultHint") }
    : undefined

  const [retryState, setRetryState] = useState<"idle" | "checking" | "still">(
    "idle"
  )
  const causeRef = useRef(cause)
  useEffect(() => {
    causeRef.current = cause
  }, [cause])
  useEffect(() => setRetryState("idle"), [cause])
  async function retryRestart() {
    const before = cause
    setRetryState("checking")
    await onRetryRestart()
    // Give the robot a moment to move, or to be stopped again by its detectors.
    await new Promise((resolve) => window.setTimeout(resolve, RETRY_SETTLE_MS))
    setRetryState(causeRef.current === before ? "still" : "idle")
  }
  const recovered = useRecoveredFlash(cause)
  const panelOpen = recovered || showAttention
  useEffect(() => {
    onAttentionPanelChange(panelOpen)
  }, [panelOpen, onAttentionPanelChange])
  // A second quick tap on the idle screen would land on whatever sits under
  // it on Home; hold taps for a moment after waking.
  const [wakeShield, setWakeShield] = useState(false)
  useEffect(() => {
    if (!wakeShield) return
    const timer = window.setTimeout(() => setWakeShield(false), WAKE_SHIELD_MS)
    return () => window.clearTimeout(timer)
  }, [wakeShield])
  // Study: `?runningPreview=1` shows both cards in progress without starting a task.
  const [searchParams] = useSearchParams()
  const runningPreview = searchParams.get("runningPreview") === "1"
  // Study: `?homeEntry=a|b|c`, the ways into the walk-in (home-entry-study).
  const homeEntryParam = searchParams.get("homeEntry")
  const homeEntry: HomeEntryVariant | null =
    homeEntryParam === "a" || homeEntryParam === "b" || homeEntryParam === "c"
      ? homeEntryParam
      : null
  // Layout change sits on Home's first level (biz review 2026-11-12: it must
  // not hide under "More"). C, beside "More", is the adopted one and the
  // default; `?homeLayout=a|b` shows the other two studied, `=old` the former
  // Home with it inside "More".
  const homeLayoutParam = searchParams.get("homeLayout")
  const homeLayout =
    homeLayoutParam === "old"
      ? null
      : homeLayoutParam === "a" || homeLayoutParam === "b"
        ? homeLayoutParam
        : "c"
  // With the idle screen on, the robot status lives only there: staff look at
  // it for reassurance, not to decide anything, so Home gives the width to
  // actions. With it off, Home shows the status beside them (the version to
  // compare in the usability test).
  const restockOpen = runningPreview || isActiveRequest(restockRequest)
  const manualOpen =
    runningPreview || isActiveRequest(manualReplenishmentRequest)
  const controls = getRobotControls({
    workStatus: robotWorkStatus,
    operationMode: robotOperationMode,
    hasRobot: Boolean(robotId),
    isOnline,
    statusStale: robotStatusStale,
    robotOperating,
    sessionInProgress:
      isRequestInProgress(restockRequest) ||
      isRequestInProgress(manualReplenishmentRequest),
  })
  const available = Boolean(robotId) && isOnline && !robotStatusStale
  const busy = Boolean(busyAction)
  const layoutCard = (
    <ChoiceCard
      icon={
        <img
          src="/assets/home-study-2026-10-06/layout.svg"
          alt=""
          draggable={false}
          className="h-7 w-auto"
        />
      }
      title={t("workflow.home.layout")}
      disabled={busy || robotHeld}
      onClick={onShowEdit}
    />
  )
  return (
    <div
      className={cn(
        "relative grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-y-auto bg-default",
        !idleScreenEnabled && "lg:grid-cols-[41%_minmax(0,1fr)]"
      )}
    >
      {!idleScreenEnabled && (
        <HomeRobotStatus
          kind={controls.kind}
          available={available}
          attention={attention}
        />
      )}
      {idle && (
        <HomeIdleScreen
          alert={idleClue === "4" ? idleFault?.title : undefined}
          robotStatus={
            <HomeRobotStatus
              kind={controls.kind}
              available={available}
              attention={attention}
              fault={idleFault}
              faultClue={idleClue}
              wide
              // A task staff can take on: a tag under the checks, the
              // status itself unchanged (Yotaro 2026-11-17).
              assistNote={
                assist ? (
                  <AssistIdleTag
                    title={t(teleopCopy(attention?.teleopError ?? null).title)}
                    note={t("workflow.home.assist.idleNote")}
                  />
                ) : undefined
              }
            />
          }
          onWake={() => {
            setWakeShield(true)
            onWake()
          }}
        />
      )}
      {wakeShield && (
        <div aria-hidden="true" className="absolute inset-0 z-40" />
      )}
      {recovered ? (
        <HomeRecoveredPanel />
      ) : showAttention ? (
        <HomeAttentionPanel
          cause={cause}
          eStop={attention?.eStop ?? null}
          teleopError={attention?.teleopError ?? null}
          retryable={attention?.retryable ?? false}
          retryState={retryState}
          onRetry={() => void retryRestart()}
          resumeMessage={resumeMessage}
          busy={busy}
          onRobotAction={onRobotAction}
          holdPhase={holdPhase}
          onHoldForWalkIn={onHoldForWalkIn}
          cameras={attention?.cameras ?? []}
          onOtherWork={() =>
            assist
              ? setOpened(null)
              : eStopCause
                ? setEStopClosed(attention?.eStop ?? null)
                : setSetAside(cause)
          }
        />
      ) : (
        <section className="flex min-h-0 min-w-0 flex-col gap-3 p-4 lg:gap-4">
          <NoticeBand issues={noticeIssues} />
          {/* The three whose steps stop the robot, said once at the top of a
              quiet panel. Layout change stops it later, at send, so it stays
              outside. Set apart by space as well as by the panel. */}
          <div className="mb-2 flex min-h-0 flex-col gap-3 rounded-xl bg-black/3 p-3 lg:flex-1">
            <p className="flex items-center gap-2 px-1 text-lg/tight text-secondary">
              <Power aria-hidden="true" className="size-5 shrink-0" />
              {t("workflow.home.stopsRobot")}
            </p>
            {homeEntry ? (
              <HomeEntryStudy
                variant={homeEntry}
                inProgress={
                  restockOpen ? t("workflow.home.running.badge") : undefined
                }
                disabled={busy || robotHeld}
                onEnterWalkIn={onEnterWalkIn}
                onRestock={onShowRestocking}
              />
            ) : (
              <>
                <div
                  className={cn(
                    "grid min-h-64 shrink-0 gap-3 lg:min-h-56 lg:flex-1 lg:gap-4",
                    homeLayout === "b" ? "grid-cols-3" : "grid-cols-2"
                  )}
                >
                  <HomeObjectAction
                    kind="restock"
                    label={t("workflow.home.restock")}
                    inProgress={
                      restockOpen ? t("workflow.home.running.badge") : undefined
                    }
                    disabled={busy || robotHeld}
                    onClick={onShowRestocking}
                  />
                  <HomeObjectAction
                    kind="manual"
                    label={t("workflow.home.manual")}
                    inProgress={
                      manualOpen ? t("workflow.home.running.badge") : undefined
                    }
                    disabled={
                      busy || robotHeld || !manualReplenishmentAvailable
                    }
                    onClick={onShowManualReplenishment}
                  />
                  {homeLayout === "b" && (
                    <HomeLayoutAction
                      label={t("workflow.home.layout")}
                      disabled={busy || robotHeld}
                      onClick={onShowEdit}
                    />
                  )}
                </div>
                {/* Under the two cards so "above" points at them; the title
                says it all, so no hint. */}
                <div
                  className={cn(
                    "grid shrink-0 gap-3 lg:gap-4",
                    homeLayout === "a" ? "grid-cols-2" : "grid-cols-1"
                  )}
                >
                  <ChoiceCard
                    icon={
                      <img
                        src="/assets/home-study-2026-10-06/enter.svg"
                        alt=""
                        draggable={false}
                        className="h-7 w-auto"
                      />
                    }
                    title={t("workflow.home.enterWalkIn")}
                    disabled={busy || robotHeld}
                    onClick={onEnterWalkIn}
                  />
                  {homeLayout === "a" && layoutCard}
                </div>
              </>
            )}
          </div>
          <div
            className={cn(
              "mx-3 grid shrink-0 gap-3 lg:gap-4",
              homeLayout === "c" ? "grid-cols-2" : "grid-cols-1"
            )}
          >
            {homeLayout === "c" && layoutCard}
            <HomeMoreActions
              className="w-full"
              disabled={busy}
              actions={[
                ...(homeLayout
                  ? []
                  : [
                      {
                        key: "layout",
                        icon: "layout" as const,
                        title: t("workflow.home.layout"),
                        disabled: busy || robotHeld,
                        onClick: onShowEdit,
                      },
                    ]),
                {
                  key: "reservations",
                  icon: "reservation",
                  title: t("workflow.home.v5.reservations"),
                  disabled: busy,
                  onClick: onShowDisplay,
                },
                {
                  key: "count",
                  icon: "stock-count",
                  title: t("workflow.home.count"),
                  disabled: busy,
                  onClick: onShowRecommendations,
                },
                // Outside the panel: looking stops nothing.
                ...(onShowStock
                  ? [
                      {
                        key: "stock",
                        icon: <ClipboardList className="size-9" />,
                        title: t("workflow.home.stockList"),
                        disabled: busy,
                        onClick: onShowStock,
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </section>
      )}
    </div>
  )
}

// After an operator request the robot is stopped by staff or handled by the
// operator, so it has not necessarily resumed.
/** How long a restart gets to move the robot before "Try again" reports it still held. */
const RETRY_SETTLE_MS = 6000
/** How long taps are held after the idle screen wakes Home. */
const WAKE_SHIELD_MS = 400

const NO_FLASH_CAUSES: ReadonlySet<RobotAttentionCause> = new Set([
  "teleopFixable",
])

/** True for a few seconds after a cause clears, so staff see the robot carried on. */
function useRecoveredFlash(cause: RobotAttentionCause | null) {
  const [recovered, setRecovered] = useState(false)
  const previous = useRef(cause)
  useEffect(() => {
    const cleared =
      previous.current !== null &&
      !NO_FLASH_CAUSES.has(previous.current) &&
      cause === null
    previous.current = cause
    if (!cleared) return
    setRecovered(true)
    const timer = window.setTimeout(
      () => setRecovered(false),
      RECOVERED_SECONDS * 1000
    )
    return () => window.clearTimeout(timer)
  }, [cause])
  return recovered && cause === null
}
