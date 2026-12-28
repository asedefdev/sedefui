import type { Node } from "oxc-parser"
import type { Check } from "../context"
import { ancestors, readProp } from "../jsx-tree"

/** Waiting explains itself: the user has just started it. */
const waiting =
  /pending|loading|submitting|saving|sending|busy|uploading|deleting|creating|updating|processing|running|working|fetching|refreshing/i

/** Whether the button is only ever disabled while something runs. */
function onlyWaits(node: Node, code: string): boolean {
  if (node.type === "ParenthesizedExpression") return onlyWaits(node.expression, code)
  if (node.type === "LogicalExpression" && node.operator === "||")
    return onlyWaits(node.left, code) && onlyWaits(node.right, code)
  return waiting.test(code.slice(node.start, node.end))
}

/** A button that cannot be used says why. */
export const disabledReason: Check = ({ code, elements }) =>
  elements.flatMap((element) => {
    const value = readProp(element, "disabled")
    if (element.sedef !== "Button" || value === undefined || (value !== "unknown" && value.text === "false")) return []
    if ([...ancestors(element)].some((outer) => outer.sedef === "Blocked")) return []
    const written = element.attributes.get("disabled")!.value
    if (written?.type === "JSXExpressionContainer" && onlyWaits(written.expression as Node, code)) return []
    return [{ check: "disabled-reason", start: element.start }]
  })
