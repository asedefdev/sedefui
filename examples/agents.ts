import type * as React from "react"
import type { Avatar } from "@/registry/sedef/ui/avatar"

/** The face of every agent with a name. It keeps it wherever it shows up. The app's own help has no name, so its tile stays ink. */
export const looks = {
  stock: { tone: "sea", cut: 1 },
  price: { tone: "sunset", cut: 3 },
  site: { tone: "lilac", cut: 6 },
  offers: { tone: "moss", cut: 4 },
  terms: { tone: "rose", cut: 7 },
  words: { tone: "lagoon", cut: 2 },
  search: { tone: "shell", cut: 5 },
  writer: { tone: "pearl", cut: 8 },
  collections: { tone: "lilac", cut: 1 },
  desk: { tone: "lagoon", cut: 8 },
  news: { tone: "sunset", cut: 5 },
  home: { tone: "moss", cut: 2 },
  trips: { tone: "lilac", cut: 4 },
} as const satisfies Record<string, Pick<React.ComponentProps<typeof Avatar>, "tone" | "cut">>
