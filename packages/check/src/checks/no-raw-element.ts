import type { Check } from "../context"
import { hasPart } from "../imports"
import { type Element, readProp } from "../jsx-tree"

const components: Record<string, string> = {
  button: "Button",
  dialog: "Dialog",
  select: "Select",
  textarea: "Textarea",
}
/** Input types with a component of their own. Undefined: Sedef has none, or the input shows nothing. */
const inputs: Record<string, string | undefined> = {
  checkbox: "Checkbox",
  radio: "RadioGroup",
  hidden: undefined,
  range: undefined,
  color: undefined,
}

/** The Sedef component that replaces a raw element. */
function replacementFor(element: Element): string | undefined {
  const type = element.tag === "input" ? readProp(element, "type") : undefined
  const name =
    element.tag !== "input"
      ? components[element.tag ?? ""]
      : typeof type === "object" && type.text in inputs
        ? inputs[type.text]
        : "Input"
  return name && hasPart(name) ? name : undefined
}
/** A spread or a dynamic type can turn a raw input into a kind Sedef does not have. */
const isUncertain = (element: Element) => {
  const type = readProp(element, "type")
  return element.tag === "input" && (type === "unknown" || (type === undefined && element.hasSpread))
}
/** In render={<button />}, a Sedef part gives the element its look. */
const wearsPart = (element: Element) => element.viaProp === "render" && element.parent?.sedef !== undefined

/** Where Sedef has a component, the HTML element is not used in its place. */
export const noRawElement: Check = ({ elements }) =>
  elements.flatMap((element) => {
    const name = wearsPart(element) ? undefined : replacementFor(element)
    return name
      ? [
          {
            check: "no-raw-element",
            start: element.start,
            detail: `<${element.tag}>`,
            severity: isUncertain(element) ? "warning" : "error",
            fix: `Use the Sedef ${name} component.`,
          },
        ]
      : []
  })
