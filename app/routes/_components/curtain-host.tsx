import { useActiveDialog, useAppShellStore } from "~/domains/app-shell"
import {
  useAutoPnpOperating,
  useRobotOperationMode,
  useRobotStatusStale,
  useRobotWorkStatus,
} from "~/domains/robot"
import { useSelectedRobotId } from "~/domains/store-selection"
import { useOnlineStatus } from "~/hooks/use-online-status"
import { getRobotControls } from "~/model/robot-status"
import { CurtainDialog } from "~/views/store/curtain-dialog"

/**
 * The header curtain popup (study `?curtainUi`): open or close the
 * curtains outside a take-out session (a fallen drink, the display shelf's
 * inside, a layout change). The study sends nothing to OPM yet.
 */
export function CurtainHost() {
  const open = useActiveDialog() === "curtain"
  const closeDialog = useAppShellStore((state) => state.closeDialog)
  const robotId = useSelectedRobotId()
  const workStatus = useRobotWorkStatus()
  const operationMode = useRobotOperationMode()
  const stale = useRobotStatusStale()
  const online = useOnlineStatus()
  const robotOperating = useAutoPnpOperating()

  const available = online && !stale && Boolean(robotId)
  const { kind } = getRobotControls({
    hasRobot: Boolean(robotId),
    workStatus,
    operationMode,
    isOnline: online,
    statusStale: stale,
    robotOperating,
    sessionInProgress: false,
  })
  const robotStopped = available && kind === "atRest"

  // The study sends nothing to OPM yet: `controlCurtain` is ready for it.
  function send() {
    closeDialog("curtain")
  }

  return (
    <CurtainDialog
      open={open}
      robotStopped={robotStopped}
      onOpenCurtain={send}
      onCloseCurtain={send}
      onClose={() => closeDialog("curtain")}
    />
  )
}
