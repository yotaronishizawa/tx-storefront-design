import { Volume2 } from "lucide-react"

import { useVoiceCaption } from "~/utils/voice-caption"

/**
 * Prototype only (Yotaro 2026-11-18): the cue being "played" (muted) as a
 * subtitle along the bottom, drawn like a video's subtitles so no one takes it
 * for part of the app. Never takes a tap.
 */
export function VoiceCaptionBar() {
  const caption = useVoiceCaption()
  if (!caption) return null
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-8 z-1000 flex justify-center px-6"
    >
      <p className="flex max-w-4xl items-center gap-3 rounded-lg bg-black/80 px-6 py-3 text-xl/snug font-bold text-white">
        <Volume2 aria-hidden className="size-6 shrink-0" />
        {caption}
      </p>
    </div>
  )
}
