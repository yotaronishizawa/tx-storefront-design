/*
 * The restock study: a shelf with gaps, full lanes, mixed lanes and a
 * blocked lane, and the app's lane guidance. Turned off for good on
 * 2026-12-07 (Yotaro), with the app (`app/config/restock-study.ts`).
 */
const STUDY_KEY = "tx-restock-study"

export function isRestockStudy() {
  try {
    globalThis.localStorage?.removeItem(STUDY_KEY)
  } catch {
    // No storage: nothing to forget.
  }
  return false
}
