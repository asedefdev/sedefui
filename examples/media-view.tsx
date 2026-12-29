"use client"

import { MediaView, type MediaViewLabels } from "@/registry/sedef/ui/media-view"
import { mediaPages, mediaPlaces } from "./media-paper"

const labels: MediaViewLabels = {
  keys: "Plus and minus zoom, 0 shows the whole page, the arrow keys move, R turns. Page Up, Page Down, Home and End change the page.",
  smaller: "Smaller",
  larger: "Larger",
  whole: "See the whole page",
  turn: "Turn",
  pages: "Pages",
  places: "What was read",
}

/** Press Total or Damage, and the page goes to where it stands. Pull it, or press twice to come closer. */
export function MediaViewExample() {
  return (
    <div className="w-full max-w-5xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <MediaView label="Papers of RE 20931" pages={mediaPages} places={mediaPlaces} labels={labels} locale="en" />
    </div>
  )
}
