import { useState } from "react"

import { useTranslation } from "react-i18next"

import type { Sku } from "~/api/opm/schemas"
import { getLocalizedSkuName, getSkuImageUrl, isCutProduct } from "~/model/sku"
import { cn } from "~/utils/cn"

/**
 * The width ÷ height of a slim 500ml bottle's picture. With `equalArea`, a
 * picture as slim as this or slimmer is drawn at full height, and a wider one
 * (a can) lower, so every drink shows about the same area (Yotaro
 * 2026-11-26, 3 of `_undo-study/size.html`): a can is not drawn bigger than
 * a bottle, nor much smaller.
 */
const SLIM_ASPECT = 0.33

/** How much of the given height to draw a picture of this width ÷ height. */
export function getEqualAreaScale(aspect: number): number {
  return aspect > SLIM_ASPECT ? Math.sqrt(SLIM_ASPECT / aspect) : 1
}

/**
 * For a picture fitted (contain) in a fixed box: how much to shrink it so it
 * shows the area a slim bottle would, fitted in the same box. 1 at most.
 */
function getBoxedEqualAreaScale(
  aspect: number,
  boxWidth: number,
  boxHeight: number
): number {
  const fit = (a: number) =>
    boxWidth / boxHeight > a
      ? a * boxHeight * boxHeight
      : (boxWidth * boxWidth) / a
  const area = fit(aspect)
  return area > 0 ? Math.min(1, Math.sqrt(fit(SLIM_ASPECT) / area)) : 1
}

/** `markCut` replaces a cut product's image with a "cut" label. */
export function ProductThumb({
  className = "h-14 w-10",
  equalArea = false,
  markCut = false,
  scaleFrom = "bottom",
  sku,
  style,
}: {
  className?: string
  /**
   * Draw every drink with about the same area: a wide picture lower than
   * `style.height` (default 100%). Use it wherever drinks are shown side by side.
   */
  equalArea?: boolean
  markCut?: boolean
  /**
   * Where a boxed equal-area picture shrinks toward: the bottom, so drinks
   * side by side stand on one line, or the centre, for a drink alone in a
   * box (Yotaro 2026-12-03).
   */
  scaleFrom?: "bottom" | "center"
  sku?: Sku
  /** For a height set from the drink's real size. */
  style?: React.CSSProperties
}) {
  const [aspect, setAspect] = useState(0)
  const [boxScale, setBoxScale] = useState(1)
  const { i18n, t } = useTranslation("app")
  const src = getSkuImageUrl(sku)
  const name = getLocalizedSkuName(sku, i18n.language)

  if (markCut && isCutProduct(sku)) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-sm bg-inverse p-1 text-center text-xs/tight font-bold whitespace-pre-line text-inverse",
          className
        )}
      >
        {t("cutProductStockExcluded")}
      </span>
    )
  }

  if (src) {
    return (
      <img
        alt={name || "product"}
        className={cn("object-contain", className)}
        draggable={false}
        loading="lazy"
        src={src}
        style={
          !equalArea || aspect === 0
            ? style
            : style?.height !== undefined
              ? // A height set by the caller: draw a wide drink lower.
                {
                  ...style,
                  height: `calc(${style.height} * ${getEqualAreaScale(aspect)})`,
                }
              : // A fixed box: shrink the picture inside it, from the bottom.
                { ...style, scale: boxScale, transformOrigin: scaleFrom }
        }
        onLoad={(event) => {
          const image = event.currentTarget
          if (!equalArea || image.naturalHeight === 0) {
            return
          }
          const ratio = image.naturalWidth / image.naturalHeight
          setAspect(ratio)
          if (style?.height === undefined) {
            setBoxScale(
              getBoxedEqualAreaScale(
                ratio,
                image.clientWidth,
                image.clientHeight
              )
            )
          }
        }}
      />
    )
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-sm bg-subtle text-center text-xs font-bold text-secondary",
        className
      )}
    >
      {name ? name.slice(0, 2) : "-"}
    </span>
  )
}
