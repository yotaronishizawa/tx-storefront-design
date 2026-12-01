import { createState } from "./seed/index.mjs"
import { isRestockStudy } from "./study.mjs"

/*
 * Kept in the tab's session storage, so reloading mid-restock carries on
 * where it was rather than back at the seed (Yotaro 2026-11-24). Each tab,
 * and each of the study and Federico's shelves, keeps its own; `/sim/reset`
 * goes back to the seed.
 */
// "base2": the base seed changed (display levels and asks, 2026-11-27), so a
// tab's state saved before that starts again from the seed.
const savedKey = () => `tx-sim-state:${isRestockStudy() ? "study" : "base2"}`

function loadSavedState() {
  try {
    const saved = globalThis.sessionStorage?.getItem(savedKey())
    if (!saved) {
      return undefined
    }
    const loaded = JSON.parse(saved)
    // The one Map in the state, saved as its entries.
    loaded.tokens = new Map(Array.isArray(loaded.tokens) ? loaded.tokens : [])
    return loaded
  } catch {
    return undefined
  }
}

/** Saves the state for the next load of this tab. */
export function saveState() {
  try {
    globalThis.sessionStorage?.setItem(
      savedKey(),
      JSON.stringify({ ...state, tokens: [...state.tokens] })
    )
  } catch {
    // Storage full or blocked: the next load starts from the seed.
  }
}

/**
 * The one mutable simulator state. Everything imports this object and mutates
 * it in place; `resetState()` swaps its contents, never the reference.
 */
export const state = loadSavedState() ?? createState()

export function resetState() {
  try {
    globalThis.sessionStorage?.removeItem(savedKey())
  } catch {
    // Nothing saved to forget.
  }
  const next = createState()
  for (const key of Object.keys(state)) {
    delete state[key]
  }
  Object.assign(state, next)
}

/** The summary `/sim/state` and most other `/sim/*` helpers answer with. */
export function snapshot() {
  return {
    stores: state.stores.length,
    skus: state.skus.length,
    displayLocations: state.displayLocations.length,
    stockLocations: state.stockLocations.length,
    requests: state.requests,
    robot: state.robot,
    curtainsOpen: state.curtainsOpen,
    commandLog: state.commandLog,
    currentRestockingId: state.currentRestockingId,
    currentRestockingSku: state.currentRestockingSku,
    faults: state.faults,
    latencyMs: state.latencyMs,
    pnpJobWarnings: state.pnpJobWarnings,
    notifications: state.notifications,
    storeTasks: state.storeTasks,
    operatorTasks: state.operatorTasks,
    unfixableLaneIds: state.unfixableLaneIds,
    shelfConnected: state.shelfConnected,
    scannerPresent: state.scannerPresent,
    scannerConnected: state.scannerConnected,
    opmHubUp: state.opmHubUp,
    shelfHubUp: state.shelfHubUp,
  }
}
