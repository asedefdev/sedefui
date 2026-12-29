import type { Check } from "../context"
import { hasValue } from "../jsx-tree"

/** What people ask when they read a notice, and what to write when it is not answered. */
const questions = {
  what: "Say what happened, with what.",
  whom: "Say whom it touches, with whom, or everybody will ask.",
  todo: "Say what to do, with todo, even if that is nothing.",
}

/** A notice says what happened, whom it touches and what to do. */
export const noticeParts: Check = ({ elements }) =>
  elements.flatMap((element) => {
    if (element.sedef !== "Notice" || element.hasSpread) return []
    const open = (Object.keys(questions) as (keyof typeof questions)[]).filter((name) => !hasValue(element, name))
    return open.length > 0
      ? [
          {
            check: "notice-parts" as const,
            start: element.start,
            detail: `no ${open.join(", no ")}.`,
            fix: open.map((name) => questions[name]).join(" "),
          },
        ]
      : []
  })
