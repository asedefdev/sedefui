import type * as React from "react"
import { cn } from "cn"

/**
 * The look of a name that is called. Its ground is drawn around the letters and takes no room, so a line stays as high as it was, and it goes on where the name breaks.
 * "--tint" is its ground.
 */
export const mentionChip =
  "rounded-[0.35em] bg-(--tint) box-decoration-clone shadow-[0_0_0_0.15em_var(--tint)] [--tint:color-mix(in_srgb,currentColor_10%,transparent)]"

/** The @ of a name, with a face over it. The sign stays in the text, so it is copied and read with the name. While somebody writes, the face takes no more room than the sign, so the letters after it stay where they are. */
export function MentionSign({ face, isWritten = false }: { face?: React.ReactNode; isWritten?: boolean }) {
  if (!face) return "@"
  return (
    // sedef-ignore no-raw-values: It is measured in letters, because it stands among them.
    <span className={cn("relative", !isWritten && "pe-[0.38em]")}>
      <span className="text-transparent">@</span>
      {/* sedef-ignore no-raw-values: It is measured in letters, because it stands among them. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 flex -translate-y-1/2 *:size-full! [&_[data-slot=avatar-fallback]]:text-[0.5em]! [&_[data-slot=avatar-fallback]]:tracking-tighter",
          isWritten ? "-start-[0.1em] size-[0.95em]" : "-start-[0.08em] size-[1.2em]",
        )}
      >
        {face}
      </span>
    </span>
  )
}
