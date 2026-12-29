import type { Check } from "../context"
import { readProp } from "../jsx-tree"

/** An agent at work must be one that people can stop. */
export const runPause: Check = ({ elements }) =>
  elements.flatMap((element) => {
    if (element.sedef !== "AgentRun" || element.hasSpread) return []
    return readProp(element, "onPause") === undefined && readProp(element, "onStop") === undefined
      ? [{ check: "run-pause" as const, start: element.start, severity: "error" as const }]
      : []
  })
