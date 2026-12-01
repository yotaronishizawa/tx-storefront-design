import { CircleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { ProductThumb } from "~/components/product/product-thumb"
import { Button } from "~/core"
import type { LaneErrorSummary } from "~/model/shelf"
import { cn } from "~/utils/cn"

/**
 * In place of the scanned drink, on the guide's error side: one request for
 * every kind of error, "make the lane look like this". The record is the
 * truth; the picture is the lane as recorded, front first (the robot always
 * takes the front one, so the order counts). A drink that has to come out
 * is left off the picture, so taking out is the same request. The codes stay
 * small at the end, for a call.
 */
export function GuideFixCard({
  flush = false,
  lead,
  headOnly = false,
  skuById,
  skuIds,
  summary,
  onRecover,
}: {
  /** No padding of its own, inside a pane that has it (5174's right side). */
  flush?: boolean
  /**
   * In place of the alert mark: the same picture as the row on the left this
   * is about (Yotaro 2026-11-18).
   */
  lead?: React.ReactNode
  /**
   * Only the heading and why: the order and the way on sit under the lane's
   * place (5174's right side, Yotaro 2026-11-18).
   */
  headOnly?: boolean
  skuById: Map<string, Sku>
  /** The lane as recorded, front first. */
  skuIds: string[]
  summary: LaneErrorSummary
  /** Put as the picture and still red: the recovery steps. */
  onRecover: () => void
}) {
  const { t } = useTranslation("app")
  const wanted = skuIds.filter((skuId) => !summary.wrongSkuIds.has(skuId))
  const heading =
    wanted.length > 0 ? t("restockFixMatchPicture") : t("restockFixEmpty")

  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-3",
        // Flush sits on the page itself, beside the record panel (Yotaro 2026-11-18).
        !flush && "rounded-xl bg-default p-6"
      )}
      role="alert"
    >
      <div className="flex gap-4">
        {lead ?? (
          <CircleAlert
            aria-hidden
            className="mt-1 size-10 shrink-0 text-error"
          />
        )}
        <div className="flex min-w-0 flex-col gap-2">
          {/* Japanese breaks between phrases, written into the text. */}
          <p
            className={cn(
              "font-bold text-primary",
              flush
                ? "text-2xl/tight [word-break:auto-phrase]"
                : "text-display/tight whitespace-pre-line"
            )}
          >
            {/* One line in 5174's right side (Yotaro 2026-11-17); where it
                does not fit, it breaks between phrases, never cut off. */}
            {flush ? heading.replaceAll("\n", "") : heading}
          </p>
          {/* Why, in words (Federico: "the error lane and reason
              highlighted"); the code is only for a call, at the end. */}
          <p className="text-xl [word-break:auto-phrase] text-primary">
            {summary.details.map((detail) => t(detail.messageKey)).join(" ")}
            {/* The code is only for a call to the operations centre; 5174's
                right side leaves it off (Yotaro 2026-11-19). */}
            {!flush && (
              <span className="ml-3 text-base whitespace-nowrap text-secondary">
                {summary.details
                  .map((detail) => t("laneErrorCode", { code: detail.code }))
                  .join("　")}
              </span>
            )}
          </p>
        </div>
      </div>
      {!headOnly && wanted.length > 0 && (
        <FixOrder skuById={skuById} wanted={wanted} />
      )}
      {!headOnly && <FixRecovery onRecover={onRecover} />}
    </div>
  )
}

/** The lane as it should be, front to back. */
export function FixOrder({
  skuById,
  wanted,
}: {
  skuById: Map<string, Sku>
  wanted: string[]
}) {
  const { t } = useTranslation("app")
  return (
    <div className="flex items-end gap-3">
      <span className="pb-1 text-lg font-bold text-secondary">
        {t("restockFixFront")}
      </span>
      <ol
        className="grid min-w-0 flex-1 gap-1"
        style={{
          gridTemplateColumns: `repeat(${Math.max(wanted.length, 5)}, minmax(0, 1fr))`,
        }}
      >
        {wanted.map((skuId, index) => (
          <li
            // The same drink can stand twice; its place tells them apart.
            key={`${index}-${skuId}`}
            className="flex flex-col items-center gap-1"
          >
            <span className="text-lg font-bold text-secondary">
              {index + 1}
            </span>
            <ProductThumb equalArea className="h-20 w-full" sku={skuById.get(skuId)} />
          </li>
        ))}
      </ol>
      <span className="pb-1 text-lg font-bold text-secondary">
        {t("restockFixBack")}
      </span>
    </div>
  )
}

/**
 * After the picture, the way on if it does not put the lane right: asked in
 * their words, across from the way back, so it is never taken for a way out.
 */
export function FixRecovery({ onRecover }: { onRecover: () => void }) {
  const { t } = useTranslation("app")
  return (
    <div className="flex justify-end">
      <p className="ml-auto flex items-baseline gap-3 text-lg text-secondary">
        {t("restockRecoveryAsk")}
        <Button
          className="text-xl font-bold text-primary underline underline-offset-4"
          size="unstyled"
          type="button"
          variant="unstyled"
          onClick={onRecover}
        >
          {t("restockRecoveryStart")}
        </Button>
      </p>
    </div>
  )
}
