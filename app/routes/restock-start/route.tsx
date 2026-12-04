import { useEffect, useRef, useState } from "react"

import { useTranslation } from "react-i18next"
import { useNavigate, useSearchParams } from "react-router"

import { ROUTES } from "~/config/routes"
import { useAppShellStore } from "~/domains/app-shell/app-shell-store"
import { useRestockingActions } from "~/domains/restocking"
import {
  beginRobotStopWatch,
  endRobotStopWatch,
  useRobotWorkStatus,
} from "~/domains/robot"
import { RestockStartView } from "~/views/restocking/restock-start"

/**
 * The restock study's start, straight from Home: no rules popup and nothing
 * to tick. Opening it starts restocking, which stops the robot and tilts the
 * shelves; once both are done it opens the restocking screen by itself, with
 * no "take the iPad in" step (Yotaro 2026-11-10: the iPad stays outside).
 * A start that fails shows its popup over this screen, which turns to the
 * failure behind it; the popup's "Try again" starts again here, and Cancel
 * goes back to Home (Yotaro 2026-12-03).
 * Every way into a new restock comes here (Yotaro 2026-12-04): Home, the
 * list, the operations center's notification, the layout change's "補充する"
 * and, with `?from=manual`, manual replenishment's "このまま補充" (which ends
 * the manual replenishment as it starts restocking; the robot is already
 * stopped, so its line is done at once).
 */
export default function RestockStartPage() {
  const { t } = useTranslation("app")
  const navigate = useNavigate()
  const { startRestocking, continueToRestocking } = useRestockingActions()
  const [searchParams] = useSearchParams()
  const fromManual = searchParams.get("from") === "manual"
  const workStatus = useRobotWorkStatus()
  const [started, setStarted] = useState(false)
  const once = useRef(false)
  // While starting, the shared popups stay shut (the stop watch) but a
  // failure's: any popup before the start went through is the failure, or a
  // refusal before starting (scanner, manual open, an operator…), shown here
  // the same way, not over Home (Yotaro 2026-12-03, as Federico's v2: Home
  // runs no checks, the start page does).
  const promptOpen = useAppShellStore(
    (state) => state.prompt !== null || state.error !== ""
  )
  const [refused, setRefused] = useState(false)
  const failed = !started && (promptOpen || refused)

  useEffect(() => {
    if (once.current) return
    once.current = true
    // Watched even with the robot parked: the shared popup then stays shut,
    // as this screen shows the stop, and only a failure still opens it.
    beginRobotStopWatch({ shelves: true, carryIn: true })
    void (fromManual ? continueToRestocking() : startRestocking()).then(
      (ok) => {
        if (ok) {
          setStarted(true)
          return
        }
        endRobotStopWatch()
        // Home once its popup is closed (at once when there is none).
        setRefused(true)
      }
    )
  }, [continueToRestocking, fromManual, navigate, startRestocking])

  useEffect(() => {
    if (refused && !promptOpen) void navigate(ROUTES.home().pathname)
  }, [navigate, promptOpen, refused])

  const robotParked = workStatus === "RestPosition"
  const stopped = started && robotParked
  useEffect(() => {
    if (!stopped) return
    endRobotStopWatch()
    void navigate(ROUTES.restocking().pathname)
  }, [navigate, stopped])

  return (
    <RestockStartView
      failed={failed}
      robotParked={robotParked}
      shelvesSet={started}
      statusLabel={t(
        failed
          ? "restockStart.failedTitle"
          : robotParked
            ? "robotStatusStoppedTitle"
            : "robotStatusMovingToRestTitle"
      )}
    />
  )
}
