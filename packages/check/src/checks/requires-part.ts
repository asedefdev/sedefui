import type { CheckId } from "@sedef/rules"
import type { Check } from "../context"
import { descendants, type Element, hasUnknownContent } from "../jsx-tree"

interface RequiredPart {
  check: CheckId
  /** The component that is not complete without the part. */
  parent: string
  /** With several, any one of them will do. */
  part: string | string[]
  /** Whether this parent needs the part. "unknown" when only the running app knows. */
  only?: (parent: Element) => boolean | "unknown"
}

/** A check that a component holds a certain part, at any depth. */
export const requiresPart =
  ({ check, parent, part, only = () => true }: RequiredPart): Check =>
  ({ elements }) =>
    elements.flatMap((element) => {
      if (element.sedef !== parent) return []
      const needed = only(element)
      if (
        !needed ||
        [...descendants(element)].some((inner) => inner.sedef !== undefined && [part].flat().includes(inner.sedef))
      )
        return []
      return [
        {
          check,
          start: element.start,
          severity: needed === "unknown" || hasUnknownContent(element) ? ("warning" as const) : ("error" as const),
        },
      ]
    })
