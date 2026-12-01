import { TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"

import { ChoiceCard, Dialog } from "~/core"

/**
 * The header curtain popup: open or close the display shelf's roll curtain.
 * OPM only takes "open all" or "close all" and reports no state back, so
 * both are always offered, each as the shelf it leaves behind; while the
 * robot runs they are held, as in the Unity app, and one line under says why.
 */
export function CurtainDialog({
  open,
  robotStopped,
  onOpenCurtain,
  onCloseCurtain,
  onClose,
}: {
  open: boolean
  robotStopped: boolean
  onOpenCurtain: () => void
  onCloseCurtain: () => void
  onClose: () => void
}) {
  const { t } = useTranslation(["app", "common"])
  const held = !robotStopped

  return (
    <Dialog.Popup
      open={open}
      onClose={onClose}
      closeLabel={t("common:actions.close")}
      title={t("workflow.curtain.title")}
    >
      <div className="grid grid-cols-2 gap-4">
        <CurtainChoice
          state="open"
          label={t("workflow.curtain.open")}
          disabled={held}
          onClick={onOpenCurtain}
        />
        <CurtainChoice
          state="closed"
          label={t("workflow.curtain.close")}
          disabled={held}
          onClick={onCloseCurtain}
        />
      </div>
      {held && (
        <p className="flex gap-2 text-lg/snug text-secondary">
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary-text"
          />
          {t("workflow.curtain.robotMustStop")}
        </p>
      )}
    </Dialog.Popup>
  )
}

/**
 * One choice: the DS picture card (`ChoiceCard` media), the shelf as the
 * button leaves it across the top on the grey illustration ground, the
 * action under it.
 */
function CurtainChoice({
  state,
  label,
  disabled,
  onClick,
}: {
  state: "open" | "closed"
  label: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <ChoiceCard
      layout="media"
      disabled={disabled}
      onClick={onClick}
      title={label}
      media={
        <span className="flex w-full justify-center bg-subtle px-6 py-4">
          <CurtainShelf state={state} />
        </span>
      }
    />
  )
}

/**
 * The display shelf from the walk-in side, as it looks in store: a grey vent
 * panel on top, the roll curtain's pale tube under it, the shelf split by a
 * post, drinks on wire shelves. Open, the curtain stays rolled in the tube;
 * closed, its plain white fabric hangs down over the shelf. The arrow is which way
 * the curtain goes. Colours follow the home illustrations.
 */
export function CurtainShelf({ state }: { state: "open" | "closed" }) {
  // Shelf boards; the bottom row stands on the base.
  const boards = [48, 70, 92]
  const rows = [...boards, 114]
  const bottles = [33, 56, 96, 119]
  // The home bottle (在庫棚にいれる) without its barcode: the scan is not the point here.
  const bottleHeight = 20
  const bottleWidth = (bottleHeight * 124.333) / 384.863
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 168 124"
      width={168}
      height={124}
      className="size-auto w-full max-w-56"
      fill="none"
    >
      {/* Vent panel on top of the shelf. */}
      <rect x="8" y="2" width="136" height="16" rx="2" fill="#C9D0D8" />
      {[18, 30, 42, 54, 66, 78, 90, 102, 114, 126].map((x) => (
        <rect key={x} x={x} y="6" width="4" height="8" rx="1" fill="#9AA4B0" />
      ))}
      {/* Shelf frame, drinks on every row, the boards, posts and base. */}
      <rect x="12" y="28" width="128" height="88" fill="#F4F6F8" />
      {rows.map((y) =>
        bottles.map((x) => (
          <image
            key={`${y}-${x}`}
            href="/assets/home-study-2026-10-06/bottle.svg"
            x={x - bottleWidth / 2}
            y={y - bottleHeight}
            width={bottleWidth}
            height={bottleHeight}
          />
        ))
      )}
      {boards.map((y) => (
        <rect key={y} x="12" y={y} width="128" height="3" fill="#B9C2CD" />
      ))}
      <rect
        x="10"
        y="28"
        width="5"
        height="88"
        fill="#DDE2E8"
        stroke="#B9C2CD"
      />
      <rect
        x="73"
        y="28"
        width="6"
        height="88"
        fill="#DDE2E8"
        stroke="#B9C2CD"
      />
      <rect
        x="137"
        y="28"
        width="5"
        height="88"
        fill="#DDE2E8"
        stroke="#B9C2CD"
      />
      <rect x="8" y="114" width="136" height="8" rx="1" fill="#C9D0D8" />
      {state === "closed" && (
        // The plain white fabric pulled down to the base, covering the shelf.
        <rect
          x="10"
          y="22"
          width="132"
          height="92"
          fill="#FFFFFF"
          stroke="#C9D0D8"
          strokeWidth="1.5"
        />
      )}
      {/* The roll curtain's tube: the curtain lives rolled up here when open. */}
      <rect
        x="8"
        y="17"
        width="136"
        height="11"
        rx="5.5"
        fill="#E7EAEE"
        stroke="#B9C2CD"
        strokeWidth="1.5"
      />
      {/* Which way the curtain moves. */}
      {state === "open" ? (
        <path
          d="M157 76 V38 M148 48 L157 36 L166 48"
          stroke="#F26B5B"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M157 40 V78 M148 68 L157 80 L166 68"
          stroke="#F26B5B"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
