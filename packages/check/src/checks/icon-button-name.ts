import type { Check } from "../context"
import { ancestors, descendants, type Element, hasTextOrExpression, hasValue, isForeign, readProp } from "../jsx-tree"

/** An Avatar without a name of its own is hidden from screen readers, initials included. */
const isHiddenAvatar = (element: Element) =>
  element.sedef === "Avatar" && !element.hasSpread && !hasValue(element, "aria-label")
const content = (element: Element) =>
  [...descendants(element)].filter(
    (inner) => inner.viaProp === undefined && ![...ancestors(inner)].some(isHiddenAvatar),
  )

const hasName = (element: Element) =>
  element.hasSpread ||
  hasValue(element, "aria-label", "aria-labelledby", "title") ||
  hasTextOrExpression(element) ||
  content(element).some((inner) => hasTextOrExpression(inner) || hasValue(inner, "alt", "aria-label", "title"))

/** Props that style or pick an icon. Any other prop, as in <Trans id="delete" />, may mean text. */
const iconProp =
  /^(className|style|size|width|height|color|fill|stroke|strokeWidth|absoluteStrokeWidth|weight|name|icon|key|ref|role|focusable|aria-hidden|data-.+)$/
const mayRenderText = (element: Element) =>
  content(element).some(
    (inner) =>
      isForeign(inner) && (inner.hasSpread || [...inner.attributes.keys()].some((name) => !iconProp.test(name))),
  )

/** A button with only an icon has a name. */
export const iconButtonName: Check = ({ elements }) =>
  elements.flatMap((element) => {
    if (element.sedef !== "Button") return []
    const size = readProp(element, "size")
    if (!size || size === "unknown" || !size.text.startsWith("icon")) return []
    // <DialogTrigger render={<Button />}>: the trigger's props and children end up on the button.
    const host = element.viaProp === "render" ? element.parent : undefined
    const places = host ? [element, host] : [element]
    if (places.some(hasName)) return []
    return [
      { check: "icon-button-name", start: element.start, severity: places.some(mayRenderText) ? "warning" : "error" },
    ]
  })
