import type { Check } from "../context"
import { ancestors, type Element, isForeign, readProp } from "../jsx-tree"

const presses = new Set(["Button", "ContextMenuItem", "DropdownMenuItem"])
const isDestructive = (element: Element) => {
  const variant = readProp(element, "variant")
  return presses.has(element.sedef ?? "") && typeof variant === "object" && variant.text === "destructive"
}
const acts = (element: Element) => {
  const type = readProp(element, "type")
  return (
    element.attributes.has("onClick") ||
    element.attributes.has("formAction") ||
    (typeof type === "object" && type.text === "submit")
  )
}
/** AlertDialog, or a component from elsewhere that sounds like a confirmation. */
const confirms = (element: Element) =>
  element.sedef === "AlertDialog" || (isForeign(element) && /confirm|alert|dialog/i.test(element.tag ?? ""))

/** The person sees every number and example before the button. */
const isPreviewed = (element: Element) => [...ancestors(element)].some((outer) => outer.sedef === "ImpactPreview")

/** A destructive button asks before it acts. */
export const confirmDestructive: Check = ({ code, elements }) => {
  // The action may also ask through a function, such as confirm() or useConfirm().
  if (elements.some(confirms) || /confirm\w*\s*\(/i.test(code)) return []
  return elements
    .filter((element) => isDestructive(element) && acts(element) && !isPreviewed(element))
    .map((element) => ({ check: "confirm-destructive", start: element.start }))
}
