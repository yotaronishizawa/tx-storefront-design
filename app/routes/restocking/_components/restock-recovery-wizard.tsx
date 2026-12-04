import { useState } from "react"

import { Loader2 } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Button, Dialog } from "~/core"
import { readRestockingState, useRecoveryLaneId } from "~/domains/restocking"
import { useStockBoard } from "~/domains/shelf"
import {
  findCell,
  findRow,
  getColumnLabel,
  getLaneErrorSummary,
  getLocationLaneErrors,
  isLocationBlocked,
  type LayoutCabinet,
} from "~/model/shelf"

type Step =
  /** Every drink standing straight, none leaning on the front plate or the back wall. */
  | "check"
  /** The answer is in the shelf store; the next render reads it. */
  | "judged"
  | "matched"
  /** Still off: the lane is closed until the operations centre checks it. */
  | "disabled"
  /** Not off on weight, but red for something else (a drink too big). */
  | "remaining"

/**
 * Restock study: "Followed the picture and it is still red" on the fix
 * screen opens this, Yotaro's recovery step in the design system's popup.
 * One step (Yotaro 2026-12-04, after Daniele): staff check no drink leans
 * on the front plate or the back wall, since a leaning drink puts part of
 * its weight on them and the lane weighs light. Then 確認しました asks the shelf
 * to weigh again (ForceDiscrepancyResolution); lifting a drink and putting
 * it back only made the shelf weigh again too, so that step is gone. The
 * shelf waits for a steady weight for up to 30 s, so the wait shows as the
 * same light spinner popup as the shelves moving at Start. Only a lane
 * still off goes to the operations centre. Lives on the page, not the fix
 * screen, so a lane put right can still say so after the fix screen has
 * moved on.
 */
export function RestockRecoveryWizard({
  checking,
  onCheckLaneMatched,
}: {
  checking: boolean
  onCheckLaneMatched: (
    locationId: string,
    options: { quiet: boolean }
  ) => Promise<boolean>
}) {
  const { t } = useTranslation(["app", "common"])
  const laneId = useRecoveryLaneId()
  const board = useStockBoard()
  const [step, setStep] = useState<Step>("check")
  const [openedFor, setOpenedFor] = useState(laneId)
  // The codes as they stood before weighing: a closed lane loses its errors.
  const [judgedCodes, setJudgedCodes] = useState("")

  // Every lane starts from the check.
  if (laneId !== openedFor) {
    setOpenedFor(laneId)
    setStep("check")
  }

  const cell = findCell(board, laneId)
  const row = findRow(board, laneId)
  const location = cell?.location
  if (step === "judged") {
    setStep(getOutcome(board, laneId))
  }

  function close() {
    readRestockingState().setRecoveryLaneId("")
  }
  async function judge() {
    if (!location) {
      return
    }
    setJudgedCodes(codes)
    const ok = await onCheckLaneMatched(location.id, { quiet: true })
    if (ok) {
      setStep("judged")
    }
  }

  const where =
    cell && row
      ? t("workflow.restock.location", {
          cabinet: cell.cabinet,
          row: cell.row,
          lane: getColumnLabel(cell, row, "stock"),
        })
      : ""
  const codes = location
    ? getLaneErrorSummary(location)
        .details.map((detail) => t("laneErrorCode", { code: detail.code }))
        .join("　")
    : ""
  const open = Boolean(laneId && cell)

  // Weighing can take up to 30 s: the Start spinner's popup, nothing to tap.
  if (checking && step === "check") {
    return (
      <Dialog.Popup open={open} role="alertdialog">
        <div className="flex items-center gap-4">
          {/* Clipped: the spinning square's corners would overflow the
              popup's scrolling content and show a scrollbar. */}
          <span className="size-8 shrink-0 overflow-hidden">
            <Loader2
              aria-hidden
              className="size-8 animate-spin text-primary-text"
            />
          </span>
          <Dialog.Message className="text-left">
            {t("restockRecoveryJudging")}
          </Dialog.Message>
        </div>
      </Dialog.Popup>
    )
  }

  const view = getStepView()

  return (
    <Dialog.Popup
      actions={<Dialog.Actions>{view.actions}</Dialog.Actions>}
      closeLabel={t("common:actions.close")}
      icon={step === "disabled" || step === "remaining" ? "error" : undefined}
      open={open}
      role="alertdialog"
      title={view.title}
      onClose={close}
    >
      {view.body}
    </Dialog.Popup>
  )

  function getStepView() {
    switch (step) {
      case "check":
      case "judged":
        return {
          title: t("restockRecoveryLeanTitle"),
          body: (
            <>
              <p className="text-base text-secondary">{where}</p>
              {/* What must not be: the front and back drinks leaning on the
                  front plate and the back wall, in the start screen's red
                  frame and cross (Yotaro 2026-12-04). */}
              <img
                alt=""
                className="aspect-120/73 w-full object-contain"
                draggable={false}
                src="/assets/restocking/recovery-lean.svg"
              />
            </>
          ),
          actions: (
            <>
              <Button busy={checking} size="lg" onClick={() => void judge()}>
                {/* The ask-and-confirm buttons elsewhere say the same (robot up/down, overfill). */}
                {t("confirmed")}
              </Button>
              <Button size="lg" variant="secondary" onClick={close}>
                {t("restockRecoveryKeepWorking")}
              </Button>
            </>
          ),
        }
      case "matched":
        return {
          title: t("restockRecoveryMatchedTitle"),
          body: <p>{t("restockRecoveryMatchedHint", { where })}</p>,
          actions: (
            <Button size="lg" onClick={close}>
              {t("restockRecoveryClose")}
            </Button>
          ),
        }
      case "disabled":
        return {
          title: t("restockRecoveryDisabledTitle"),
          body: (
            <>
              <p className="whitespace-pre-line">
                {t("restockRecoveryDisabledHint", { where })}
              </p>
              {/* For a call: what they would read out. */}
              {judgedCodes && (
                <p className="text-base text-secondary">{judgedCodes}</p>
              )}
            </>
          ),
          actions: (
            <Button size="lg" onClick={close}>
              {t("restockRecoveryClose")}
            </Button>
          ),
        }
      case "remaining":
        return {
          title: t("restockRecoveryRemainingTitle"),
          body: <p>{t("restockRecoveryRemainingHint")}</p>,
          actions: (
            <Button size="lg" onClick={close}>
              {t("restockRecoveryClose")}
            </Button>
          ),
        }
    }
  }
}

/** What the weighing left: put right, closed off, or red for another reason. */
function getOutcome(board: LayoutCabinet[], laneId: string): Step {
  const location = findCell(board, laneId)?.location
  if (!location || isLocationBlocked(location)) {
    return "disabled"
  }
  return getLocationLaneErrors(location).length > 0 ? "remaining" : "matched"
}
