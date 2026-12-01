import { useSyncExternalStore } from "react"

/**
 * Prototype only (Yotaro 2026-11-18): every cue plays muted, and what it would
 * say shows as a subtitle for as long as it plays, so a screen share or a
 * recording carries it and trying the prototype stays quiet.
 */
export const PROTOTYPE_VOICE_MUTED = true

let caption = ""
let owner: object | null = null
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

/** Shows `text` until `hide` is called with the same owner (a newer cue replaces it). */
export function showVoiceCaption(text: string, by: object) {
  caption = text
  owner = by
  emit()
}

export function hideVoiceCaption(by: object) {
  if (owner !== by) return
  caption = ""
  owner = null
  emit()
}

/** Captions an audio element while it plays: from `playing` to `ended`, `pause` or `error`. */
export function captionWhilePlaying(audio: HTMLAudioElement, text: string) {
  // Muted first, so a cue with no subtitle is silent too (Yotaro 2026-11-25:
  // no sound at all in 5174).
  audio.muted = PROTOTYPE_VOICE_MUTED
  if (!text) return
  audio.addEventListener("playing", () => showVoiceCaption(text, audio))
  for (const end of ["ended", "pause", "error"] as const) {
    audio.addEventListener(end, () => hideVoiceCaption(audio))
  }
}

/** Captions a short sound with no length of its own. */
export function captionFor(text: string, ms: number) {
  const by = {}
  showVoiceCaption(text, by)
  window.setTimeout(() => hideVoiceCaption(by), ms)
}

export function useVoiceCaption(): string {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => caption,
    () => ""
  )
}

/**
 * What each recorded cue says. Not transcribed from the recordings: written
 * from the cue's name and where it plays (2026-11-18), to be checked against
 * the audio. `can_start_restock` starts as noted in knowledge.md.
 */
const CUE_CAPTIONS: Record<string, string> = {
  can_start_restock: "棚の角度変更が完了しました。補充を始めてください",
  can_start_manual_replenishment: "手品出しを始めてください",
  can_start_manual_replenishment_expired_drinks:
    "古い在庫があります。先に取り出してください",
  error_added_drink: "スキャンしていない飲料が置かれました",
  error_removed_not_first_drink: "手前以外の飲料が取り出されました",
  no_scanned_item: "先に飲料をスキャンしてください",
  no_register_DS: "売場に登録されていない飲料です",
  no_register_DB: "登録されていない飲料です",
  failed_scan: "スキャンできませんでした",
  cannot_replenish: "この飲料は補充できません",
  scan_error_disconnected: "接続が切れています",
  scan_error_no_restock_task: "補充が始まっていません",
  scan_error_server: "サーバーのエラーです",
  scan_error_shelf_client_timeout: "棚から応答がありません",
  scan_error_shelves: "棚のエラーです",
  scan_error_stock_has_errors: "エラーのレーンがあります",
  scan_error_weight_stabilization_timeout: "重さが安定しませんでした",
  scan_multiple_sku_same_jan_code: "同じコードの飲料が複数あります",
  Error_MR_Drink_Fixed: "♪ 直りました",
  Remove_Drink_Successfully: "♪ 取り出しました",
  notification: "♪",
}

/** The subtitle for a store audio key; numbers are the "N more" count. */
export function captionForCue(key: string): string {
  if (/^-?\d+$/.test(key)) {
    const count = Number(key)
    return count < 0 ? "" : `あと${count}本です`
  }
  return CUE_CAPTIONS[key] ?? ""
}
