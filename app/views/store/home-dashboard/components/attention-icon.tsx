import { Box, OctagonX, RotateCcw, UserRound } from "lucide-react"

import type { NoticeBandIcon } from "~/components/notice-band/notice-band"

import { FallenDrinkIcon } from "./fallen-drink-icon"

/**
 * What holds the robot, drawn as on the attention panel (the line icon; the
 * notice band adds the red "!"), so the band and the panel name it the same
 * way (Yotaro 2026-12-01).
 */
export const ATTENTION_ICON = {
  human: UserRound,
  obstacle: Box,
  fallenDrink: FallenDrinkIcon,
  eStop: OctagonX,
  resumeFailed: RotateCcw,
} satisfies Record<string, NoticeBandIcon>
