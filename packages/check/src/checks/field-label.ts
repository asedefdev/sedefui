import type { Check, RawFinding } from "../context"
import {
  ancestors,
  descendants,
  type Element,
  hasTextOrExpression,
  hasUnknownContent,
  hasValue,
  isForeign,
  readProp,
} from "../jsx-tree"

const controls = new Set([
  "Input",
  "Textarea",
  "SelectTrigger",
  "ComboboxInput",
  "Checkbox",
  "Switch",
  "RadioGroup",
  "RadioGroupItem",
  "SegmentedControl",
  "DatePicker",
  "MonthPicker",
  "NumberField",
  "Rating",
  "Slider",
  "TimeField",
  "ToggleGroup",
  "ValuesInput",
])
const groups = new Set(["Field", "FieldItem", "FieldSet"])
/** Groups of choices, which take their name from the legend of a FieldSet. */
const namedByLegend = new Set(["RadioGroup", "Rating", "SegmentedControl", "ToggleGroup"])
/** The part that ties a control or a label to its counterpart. A choice belongs to its FieldItem, not to the group. */
const groupOf = (element: Element) => [...ancestors(element)].find((outer) => groups.has(outer.sedef ?? ""))

/** Every field has a label. */
export const fieldLabel: Check = ({ code, elements }) => {
  const source = (element: Element, name: string) => {
    const value = element.attributes.get(name)?.value
    if (!value) return undefined
    const text = readProp(element, name)
    return typeof text === "object" ? `"${text.text}"` : code.slice(value.start, value.end)
  }
  const labelled = new Set(elements.map((element) => source(element, "htmlFor")).filter((value) => value !== undefined))

  const findings: RawFinding[] = []
  for (const input of elements) {
    if (!controls.has(input.sedef ?? "")) continue
    // In <Other render={<Input />} />, the props of Other end up on the input.
    const hosts = input.viaProp === "render" && input.parent ? [input, input.parent] : [input]
    if (hosts.some((element) => element.hasSpread || hasValue(element, "aria-label", "aria-labelledby"))) continue
    const type = input.sedef === "Input" ? readProp(input, "type") : undefined
    if (typeof type === "object" && type.text === "hidden") continue
    const id = source(input, "id")
    if (id !== undefined && labelled.has(id)) continue
    const around = [...ancestors(input)]
    if (
      around.some(
        (element) =>
          (element.tag === "label" || element.sedef === "FieldLabel") &&
          (hasTextOrExpression(element) || element.children.length > 1),
      )
    )
      continue
    // The title of a Setting names the control in it.
    if (around.some((element) => element.sedef === "Setting" && hasValue(element, "title"))) continue
    const field = groupOf(input)
    const isName = (element: Element) =>
      element.sedef === "FieldLabel" || (element.sedef === "FieldLegend" && namedByLegend.has(input.sedef!))
    if (field && [...descendants(field)].some((element) => isName(element) && groupOf(element) === field)) continue
    // A component between the Input and its Field, or around a lone Input, may add the label.
    const mayBeLabelled =
      readProp(input, "id") === "unknown" ||
      around.slice(0, field ? around.indexOf(field) : undefined).some(isForeign) ||
      (field !== undefined && hasUnknownContent(field))
    findings.push({
      check: "field-label",
      start: input.start,
      detail: `<${input.tag}>`,
      severity: mayBeLabelled ? "warning" : "error",
    })
  }
  return findings
}
