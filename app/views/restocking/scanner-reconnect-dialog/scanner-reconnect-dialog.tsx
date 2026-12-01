import { useEffect, useState } from "react"

import { Loader2 } from "lucide-react"
import { useTranslation } from "react-i18next"

import { SupportContact } from "~/components/support/support-contact"
import { Button, Dialog } from "~/core"

/** The support code for a disconnected Pico scanner. */
const PICO_SCANNER_DISCONNECTED_CODE = "S000114"

/** How long one quiet reconnect wait lasts before the next popup. */
const WAIT_MS = 3000

const ASSETS = "/assets/scanner-help"
const PHOTOS = [
  { file: "silver-box.jpg", caption: "scannerHelp.photoSilverBox" },
  { file: "usb-port.jpg", caption: "scannerHelp.photoUsbPort" },
  { file: "dongle.jpg", caption: "scannerHelp.photoDongle" },
] as const

type Step = "connect" | "charge" | "support"
const NEXT: Record<Step, Step> = {
  connect: "charge",
  charge: "support",
  support: "support",
}

/**
 * The scanner drops out during restocking: the same ladder as the Unity app
 * (ScannerPresenter), one rung per failed retry — a quiet wait, how to
 * connect, charge it, then call the operations centre with the code. The
 * rungs speak of the Pico dongle, not Bluetooth: in 5174 the scanner reaches
 * the shelf, not the tablet, so the Bluetooth popups have no place here.
 * Closes by itself the moment OPM reports the scanner back.
 */
export function ScannerReconnectDialog({
  active,
  onPause,
}: {
  /** Restocking is in progress and OPM reports the scanner disconnected. */
  active: boolean
  /** Cancel: pause restocking and leave the screen. */
  onPause: () => void
}) {
  const { t } = useTranslation(["app", "common"])
  const [step, setStep] = useState<Step | null>(null)
  const [waitingFor, setWaitingFor] = useState<Step | null>(null)
  const [wasActive, setWasActive] = useState(false)

  // A fresh drop starts with the quiet wait; reconnecting closes everything.
  if (active !== wasActive) {
    setWasActive(active)
    setStep(null)
    setWaitingFor(active ? "connect" : null)
  }

  useEffect(() => {
    if (!waitingFor) return
    const timer = setTimeout(() => {
      setStep(waitingFor)
      setWaitingFor(null)
    }, WAIT_MS)
    return () => clearTimeout(timer)
  }, [waitingFor])

  const retry = () => {
    if (!step) return
    setWaitingFor(NEXT[step])
    setStep(null)
  }
  const pause = () => {
    setStep(null)
    setWaitingFor(null)
    onPause()
  }

  const actions = (
    <Dialog.Actions>
      <Button size="lg" onClick={retry}>
        {t("common:actions.retry")}
      </Button>
      <Button size="lg" variant="secondary" onClick={pause}>
        {t("scannerReconnect.pause")}
      </Button>
    </Dialog.Actions>
  )

  return (
    <>
      <Dialog.Popup open={active && waitingFor !== null} role="alertdialog">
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
            {t("scannerReconnect.waiting")}
          </Dialog.Message>
        </div>
      </Dialog.Popup>

      <Dialog.Popup
        open={active && step === "connect"}
        role="alertdialog"
        title={t("scannerHelp.title")}
        size="wide"
        actions={actions}
      >
        <p>{t("scannerHelp.checkDongle")}</p>
        <ul className="grid grid-cols-3 gap-4">
          {PHOTOS.map((photo) => (
            <li key={photo.file}>
              <figure className="flex flex-col gap-2">
                <img
                  src={`${ASSETS}/${photo.file}`}
                  alt={t(photo.caption)}
                  className="aspect-video w-full rounded-lg bg-subtle object-cover"
                />
                <figcaption className="text-center text-lg">
                  {t(photo.caption)}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Dialog.Popup>

      <Dialog.Popup
        open={active && step === "charge"}
        role="alertdialog"
        title={t("scannerReconnect.chargeTitle")}
        actions={actions}
      >
        <p>{t("scannerReconnect.chargeMessage")}</p>
      </Dialog.Popup>

      <Dialog.Popup
        open={active && step === "support"}
        role="alertdialog"
        icon="error"
        title={t("scannerReconnect.supportTitle")}
        actions={actions}
      >
        <p>{t("scannerReconnect.supportMessage")}</p>
        <SupportContact
          message={t("supportCode", { code: PICO_SCANNER_DISCONNECTED_CODE })}
        />
      </Dialog.Popup>
    </>
  )
}
