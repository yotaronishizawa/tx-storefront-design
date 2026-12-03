import { useState } from "react"

/** One thing that happened this visit, as the left panel lists it. */
export type RestockLogEvent = {
  id: string
  /**
   * "put": bottles went in (one scan's worth, or bottles put in with no scan).
   * "remove": bottles taken out again. "error": a lane turned red.
   */
  kind: "put" | "remove" | "error"
  /** Empty when no drink is known (a red lane nothing was put in). */
  skuId: string
  /** The red lane, for an error; the lane taken from, for a removal. */
  laneId?: string
  count: number
  /** When it happened, ms. */
  at: number
  /** An error fixed since; the row stays, turned grey (Yotaro 2026-11-20). */
  resolved?: boolean
  /** Bottles put in with no scan, so the next ones can join the same row. */
  unscanned?: boolean
  /**
   * For "put": how many went into each lane, so the row can be undone lane
   * by lane (Yotaro 2026-11-25). Bottles undone are taken off here.
   */
  lanes?: Record<string, number>
}

/** The drink scanned last: the panel's top row until the next scan. */
export type RestockLogCurrent = {
  id: string
  skuId: string
  count: number
  at: number
  /** How many went into each lane since the scan. */
  lanes?: Record<string, number>
}

type LogState = {
  /** The store's lane counts as last seen; they start again at every scan. */
  seen: Record<string, number>
  /** The scan last seen, by its time, so a scan of the same drink is new too. */
  scanAt: string
  current?: RestockLogCurrent
  /** Newest first. */
  events: RestockLogEvent[]
  /** The red lanes as last seen, each with its row. */
  openErrors: Record<string, string>
  /** The drink that went into each lane this visit. */
  lanes: Record<string, string>
  seq: number
}

const emptyLog = (scanAt: string): LogState => ({
  seen: {},
  scanAt,
  events: [],
  openErrors: {},
  lanes: {},
  seq: 0,
})

/**
 * The left panel's record (Yotaro 2026-11-20): what happened this visit, one
 * row per event, newest first. A scan opens the top row ("スキャン中") and the
 * bottles that follow add to it ("補充 +N"); the next scan moves it into the
 * record. Red lanes get a row when they turn red, which turns grey in place
 * when fixed. The store keeps lane counts only since the last scan, so the
 * visit is kept here, from the counts' rises and falls.
 */
export function useRestockLog({
  errorLaneIds,
  laneAddedCounts,
  laneSkuId,
  lastScanAt,
  now,
  restocking,
  scannedSkuId,
}: {
  errorLaneIds: string[]
  laneAddedCounts: ReadonlyMap<string, number>
  /** The drink a lane holds, for bottles put in or taken out with no scan. */
  laneSkuId: (laneId: string) => string
  lastScanAt: string
  /** The clock, ms, for events that carry no time of their own. */
  now: number
  restocking: boolean
  scannedSkuId: string
}) {
  // A scan made before this screen opened is not part of the visit (Yotaro
  // 2026-11-19): only scans after it open a row.
  const [log, setLog] = useState<LogState>(() => emptyLog(lastScanAt))
  if (!restocking) {
    if (log.events.length > 0 || log.current || log.scanAt !== lastScanAt) {
      setLog(emptyLog(lastScanAt))
    }
    return log
  }

  let next: LogState | undefined
  const draft = () =>
    (next ??= {
      ...log,
      seen: { ...log.seen },
      events: [...log.events],
      openErrors: { ...log.openErrors },
      lanes: { ...log.lanes },
      current: log.current && { ...log.current },
    })
  if (lastScanAt !== log.scanAt) {
    const state = draft()
    state.scanAt = lastScanAt
    if (scannedSkuId) {
      if (state.current && state.current.count > 0) {
        state.events.unshift({
          id: state.current.id,
          kind: "put",
          skuId: state.current.skuId,
          count: state.current.count,
          at: state.current.at,
          lanes: state.current.lanes,
        })
      }
      state.current = {
        id: `scan:${lastScanAt}`,
        skuId: scannedSkuId,
        count: 0,
        at: Date.parse(lastScanAt) || now,
      }
      // The store's counts start again at a scan.
      state.seen = {}
    }
  }

  const base = next?.seen ?? log.seen
  const laneIds = new Set([...Object.keys(base), ...laneAddedCounts.keys()])
  for (const laneId of laneIds) {
    const before = base[laneId] ?? 0
    const after = laneAddedCounts.get(laneId) ?? 0
    if (after === before) {
      continue
    }
    const state = draft()
    if (after > 0) {
      state.seen[laneId] = after
    } else {
      delete state.seen[laneId]
    }
    const change = after - before
    const current = state.current
    if (change > 0 && current) {
      current.count += change
      current.lanes = {
        ...current.lanes,
        [laneId]: (current.lanes?.[laneId] ?? 0) + change,
      }
      state.lanes[laneId] = current.skuId
      continue
    }
    const skuId = state.lanes[laneId] || laneSkuId(laneId)
    if (change < 0 && current && skuId === current.skuId) {
      // Taken back out right after going in: the top row's count drops.
      current.count = Math.max(0, current.count + change)
      const left = (current.lanes?.[laneId] ?? 0) + change
      current.lanes = { ...current.lanes, [laneId]: Math.max(0, left) }
      continue
    }
    const kind = change > 0 ? "put" : "remove"
    const head = state.events[0]
    if (
      head &&
      head.kind === kind &&
      head.skuId === skuId &&
      (kind === "remove" || head.unscanned)
    ) {
      state.events[0] = {
        ...head,
        count: head.count + Math.abs(change),
        lanes:
          kind === "put"
            ? {
                ...head.lanes,
                [laneId]: (head.lanes?.[laneId] ?? 0) + change,
              }
            : head.lanes,
      }
    } else {
      state.events.unshift({
        id: `${kind}:${laneId}:${++state.seq}`,
        kind,
        skuId,
        count: Math.abs(change),
        at: now,
        unscanned: kind === "put" || undefined,
        lanes: kind === "put" ? { [laneId]: change } : undefined,
        // A taken-out row shows its lane when chosen (Yotaro 2026-12-03).
        laneId: kind === "remove" ? laneId : undefined,
      })
    }
    if (kind === "put") {
      state.lanes[laneId] = skuId
    }
  }

  const open = next?.openErrors ?? log.openErrors
  for (const laneId of errorLaneIds) {
    if (open[laneId]) {
      continue
    }
    const state = draft()
    const id = `error:${laneId}:${++state.seq}`
    state.openErrors[laneId] = id
    state.events.unshift({
      id,
      kind: "error",
      laneId,
      skuId: state.lanes[laneId] || laneSkuId(laneId),
      count: 0,
      at: now,
    })
  }
  for (const [laneId, id] of Object.entries(open)) {
    if (errorLaneIds.includes(laneId)) {
      continue
    }
    const state = draft()
    delete state.openErrors[laneId]
    state.events = state.events.map((event) =>
      event.id === id ? { ...event, resolved: true } : event
    )
  }

  if (next) {
    setLog(next)
    return next
  }
  return log
}
