import { useEffect, useState } from "react"

import { useTranslation } from "react-i18next"

import { RobotStatusColumn } from "~/components/robot/robot-status-column"
import { WalkInCard } from "~/components/robot/walk-in-card"
import { StatusList } from "~/core"
import { cn } from "~/utils/cn"

import { RESTOCKING_RULE_ASSETS, RuleFigure } from "../restocking-start-dialog"

/** How long each rule shows while the robot stops. */
const RULE_SECONDS = 4

/**
 * Starting a restock, on the walk-in screen's frame: the robot's status on
 * the left as there, and on the right the rules one at a time while the
 * robot stops. Once it has stopped, the restocking screen opens straight
 * away; there is no "take the iPad in" step (Yotaro 2026-11-10).
 */
export function RestockStartView({
  failed = false,
  robotParked,
  shelvesSet,
  statusLabel,
}: {
  /**
   * The start failed and its popup is up (Yotaro 2026-12-03): the screen
   * behind it matches it. The pill goes red, the steps not done show they
   * stopped, and the "wait outside" line goes, as nothing is being waited for.
   */
  failed?: boolean
  /** At its stop position; done from the start when it was already parked. */
  robotParked: boolean
  /** The shelves' angle is set, and restocking has started. */
  shelvesSet: boolean
  /** What the robot is doing, as the Home pill words it, already translated. */
  statusLabel: string
}) {
  const stopped = robotParked && shelvesSet
  const { t } = useTranslation("app")

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-subtle p-6">
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6">
        {/* What is being waited for, as the stopping popup lists it: the
            same two lines whether or not the robot was already parked. */}
        <RobotStatusColumn
          hint={
            <span className="flex flex-col gap-3">
              <StatusList
                // The shelves usually settle first, so they lead, as in the popup.
                items={[
                  {
                    key: "shelves",
                    label: t("workflow.robotStopping.stepShelves"),
                    status: shelvesSet ? "done" : failed ? "failed" : "running",
                  },
                  {
                    key: "robot",
                    label: t("workflow.robotStopping.stepRobot"),
                    status: robotParked
                      ? "done"
                      : failed
                        ? "failed"
                        : "running",
                  },
                ]}
              />
              {!failed &&
                t(
                  stopped
                    ? "workflow.robotStopping.stoppedTitle"
                    : "restockStart.stoppingBody"
                )}
            </span>
          }
          failed={failed}
          label={statusLabel}
          moving={!robotParked}
          resting={robotParked}
        />
        <RulesCard />
      </div>
    </section>
  )
}

/** Step 1: the rules to read in the wait, one at a time. */
function RulesCard() {
  const { t } = useTranslation("app")
  const rules = [
    {
      key: "short",
      caption: t("restockingRuleShortSideTitle"),
      figures: [
        {
          caption: t("restockingRuleShortSideGood"),
          src: RESTOCKING_RULE_ASSETS.shortSideFront,
        },
        {
          caption: t("restockingRuleLongSideBad"),
          src: RESTOCKING_RULE_ASSETS.longSideFront,
        },
      ],
    },
    {
      key: "keep",
      caption: t("restockingRuleKeepStockTitle"),
      figures: [
        {
          caption: t("restockingRuleKeepStockBad"),
          src: RESTOCKING_RULE_ASSETS.removeAndMove,
        },
      ],
    },
  ]
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % rules.length),
      RULE_SECONDS * 1000
    )
    return () => window.clearInterval(timer)
  }, [rules.length])
  const rule = rules[index]

  return (
    <WalkInCard
      footer={
        <span aria-hidden className="flex justify-center gap-2">
          {rules.map((item, itemIndex) => (
            <span
              key={item.key}
              className={cn(
                "size-2.5 rounded-full",
                itemIndex === index ? "bg-inverse" : "bg-muted"
              )}
            />
          ))}
        </span>
      }
      title={t("restockStart.rulesTitle")}
    >
      {/* The rule's line leads, then its pictures (Yotaro 2026-12-07). */}
      <p className="text-xl font-bold">{rule.caption}</p>
      {/* No box around the pictures: they sit in the card as the arm does.
          One above the other, so each is drawn as large as the card's height
          allows; every picture is the same height, whether a rule has one or
          two (Yotaro 2026-12-07). */}
      <div className="grid w-full grid-cols-1 justify-items-center gap-4 [&_img]:h-[min(300px,calc((100dvh-420px)/2))] [&_img]:w-auto [&_img]:max-w-full">
        {rule.figures.map((figure) => (
          <RuleFigure
            key={figure.src}
            caption={figure.caption}
            src={figure.src}
          />
        ))}
      </div>
    </WalkInCard>
  )
}
