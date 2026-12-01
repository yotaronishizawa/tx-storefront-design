import type { CSSProperties } from "react"

const ASSETS = "/assets/home-study-2026-10-06"

/**
 * Home's "restock" drawing (a hand scanning a bottle), so the restocking
 * screen's scan prompt reads as the same task the staff picked on Home.
 * Copied from `home-object-action.tsx` (Figma 7864:46803) for the 5174 study.
 */
const BAND = { x: 48, top: 177, width: 479, height: 387 }

const LAYERS: { file: string; style: CSSProperties; masked?: boolean }[] = [
  { file: "rs-arm.svg", style: layer(83.635, 79.025, 102.71, 84.7193, -25) },
  { file: "rs-hand.svg", style: layer(77.215, 76.835, 70, 64) },
  { file: "rs-bottle.svg", style: layer(22.635, 61.57, 124.333, 384.863) },
  {
    file: "rs-beam.svg",
    style: layer(40.035, 68.94, 115.559, 139.806, -77.38, -2.9),
  },
  {
    file: "rs-scanner.svg",
    style: layer(68.235, 76.13, 64.6441, 188.781, -77.3, -2.72),
  },
  {
    file: "rs-scanner-dark.svg",
    style: layer(68.235, 76.13, 64.6441, 188.781, -77.3, -2.72),
    masked: true,
  },
  {
    file: "rs-trigger.svg",
    style: layer(63.865, 75.05, 27.987, 28.8192, -32.57, -3.15),
  },
  {
    file: "rs-trigger-inner.svg",
    style: layer(63.865, 75.05, 13.911, 13.4854, -77.38, -2.91),
  },
  { file: "rs-thumb.svg", style: layer(73.66, 73.58, 30.8961, 17.543, -78) },
  ...[70.82, 73.62, 76.425, 79.23].map((x, index) => ({
    file: "rs-finger.svg",
    style: layer(x, 79.865 + index * 0.835, 44.4905, 18.0396, -78.48, -6.36),
  })),
]

function layer(
  x: number,
  y: number,
  width: number,
  height: number,
  rotation = 0,
  skew = 0
): CSSProperties {
  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${(width / 553) * 100}%`,
    height: `${(height / 600) * 100}%`,
    transform: `translate(-50%, -50%) rotate(${rotation}deg) skewX(${skew}deg)`,
  }
}

export function ScanDrawing({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none relative block overflow-hidden ${className ?? ""}`}
      style={{ aspectRatio: `${BAND.width} / ${BAND.height}` }}
    >
      <span
        className="absolute"
        style={{
          left: `${(-BAND.x / BAND.width) * 100}%`,
          top: `${(-BAND.top / BAND.height) * 100}%`,
          width: `${(553 / BAND.width) * 100}%`,
          height: `${(600 / BAND.height) * 100}%`,
        }}
      >
        <span className="relative block size-full">
          {LAYERS.map(({ file, style, masked }, index) =>
            masked ? (
              <span
                key={`${file}-${index}`}
                className="absolute"
                style={{
                  ...style,
                  maskImage: `url(${ASSETS}/rs-scanner-mask.svg)`,
                  maskSize: "100% 100%",
                  maskRepeat: "no-repeat",
                }}
              >
                <img
                  src={`${ASSETS}/${file}`}
                  alt=""
                  draggable={false}
                  className="absolute"
                  style={{
                    left: 0,
                    top: 0,
                    width: "102.4106%",
                    height: "55.9622%",
                    transformOrigin: "0 0",
                    transform:
                      "translate(-1.7494%, -0.0613%) matrix(0.999783, -0.004363, -0.00525, 1.00024, 0, 0)",
                  }}
                />
              </span>
            ) : (
              <img
                key={`${file}-${index}`}
                src={`${ASSETS}/${file}`}
                alt=""
                draggable={false}
                className="absolute"
                style={style}
              />
            )
          )}
        </span>
      </span>
    </span>
  )
}
