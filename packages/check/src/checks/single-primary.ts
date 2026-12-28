import type { Check, RawFinding } from "../context"
import { ancestors, type Element, readProp } from "../jsx-tree"

const sectionTags = new Set(["form", "section", "header", "footer", "main"])
const isSection = (element: Element) =>
  /^(Alert)?Dialog(Footer|Content)$|^Sheet(Footer|Content)$/.test(element.sedef ?? "") ||
  sectionTags.has(element.tag ?? "")

function isPrimary(element: Element): boolean {
  if (element.sedef !== "Button" || element.hasSpread) return false
  const variant = readProp(element, "variant")
  return variant === undefined || (variant !== "unknown" && variant.text === "default")
}
/** Elements that need opposite answers to the same condition never show together. */
const exclusive = (a: Element, b: Element) =>
  [...a.conditions].some(([condition, holds]) => b.conditions.get(condition) === !holds)

/** One area has at most one primary button. */
export const singlePrimary: Check = ({ elements }) => {
  const seen = new Map<Element, Element[]>()
  const findings: RawFinding[] = []
  for (const button of elements.filter(isPrimary)) {
    const section = [...ancestors(button)].find(isSection) ?? button.parent
    if (!section) continue
    const earlier = seen.get(section) ?? []
    if (earlier.some((other) => !exclusive(button, other)))
      findings.push({ check: "single-primary", start: button.start })
    seen.set(section, [...earlier, button])
  }
  return findings
}
