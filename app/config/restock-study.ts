/**
 * The restock study: lane guidance on the restocking screen and a study
 * shelf in the simulator. Turned off for good on 2026-12-07 (Yotaro): the
 * restocking screen with the record on the left is the design, and the old
 * guide screen is no longer shown anywhere, whatever the URL or the browser
 * remembers. The simulator does the same (`simulator/src/study.mjs`).
 */
const STUDY_KEY = "tx-restock-study"

/** Drinks the study assumes one stock lane holds; OPM does not send a capacity. */
export const STUDY_LANE_CAPACITY = 8

/**
 * The one cabinet the study sends drinks to: the simulator's control panel can
 * place drinks only in cabinet 1 (the left shelf). The others still show.
 */
export const STUDY_GUIDE_CABINET = 1

/** Drinks one display facing holds, by volume: cans fit more. A study estimate. */
export function getStudyFacingCapacity(volume: number): number {
  return volume > 0 && volume <= 400 ? 10 : 8
}

/** Below this share of a full facing, a drink is urgent (from the 10/01 prototype). */
export const STUDY_URGENT_DISPLAY_RATIO = 0.35

export function isRestockStudy(): boolean {
  try {
    globalThis.localStorage.removeItem(STUDY_KEY)
  } catch {
    // No storage: nothing to forget.
  }
  return false
}

const VARIANT_KEY = "tx-restock-variant"

/**
 * Which restocking screen the study shows once restocking has started: "a",
 * the lane guide, or "b", Masaya's one screen with the scanned drink beside
 * the whole shelf (feat/mr-pick-plan-study), to set the two side by side.
 * `?restockVariant=b` switches until `?restockVariant=a`.
 */
export function getRestockVariant(): "a" | "b" {
  try {
    const param = new URLSearchParams(globalThis.location.search).get(
      "restockVariant"
    )
    if (param === "b") {
      globalThis.localStorage.setItem(VARIANT_KEY, "b")
    } else if (param === "a") {
      globalThis.localStorage.removeItem(VARIANT_KEY)
    }
    return globalThis.localStorage.getItem(VARIANT_KEY) === "b" ? "b" : "a"
  } catch {
    return "a"
  }
}

const ENTRANCE_KEY = "tx-walk-in-entrance"

/**
 * Where the walk-in's door is, as cabinets left of it (0 = left end), for the
 * red lane's cabinet tabs. OPM sends no such setting yet (its `mirrored` is
 * the robot's resting end), so the study keeps it here: `?entrance=right`,
 * `?entrance=left` or `?entrance=1` (after the first cabinet) switches until
 * changed. `cabinetCount` resolves "right".
 */
export function getStudyEntranceAt(cabinetCount: number): number {
  try {
    const param = new URLSearchParams(globalThis.location.search).get(
      "entrance"
    )
    if (param) {
      globalThis.localStorage.setItem(ENTRANCE_KEY, param)
    }
    const value = globalThis.localStorage.getItem(ENTRANCE_KEY) ?? "left"
    if (value === "right") {
      return cabinetCount
    }
    const at = Number(value)
    return Number.isFinite(at) ? at : 0
  } catch {
    return 0
  }
}
