import type { Node } from "oxc-parser"
import { walk } from "oxc-walker"
import { hasRawColor, isRawClass, readClasses } from "../class-names"
import type { Check, RawFinding } from "../context"

const colorProperty = /color|background|fill|stroke|border|shadow|outline/i

/** The texts a style value can end up as. Text that is only compared, as in tone === "red", is not one. */
function* textsOf(node: Node): Generator<{ text: string; start: number }> {
  if (node.type === "Literal" && typeof node.value === "string") yield { text: node.value, start: node.start }
  if (node.type === "TemplateLiteral") {
    for (const part of node.quasis) yield { text: part.value.raw, start: part.start }
    for (const part of node.expressions) yield* textsOf(part)
  }
  if (node.type === "ConditionalExpression") {
    yield* textsOf(node.consequent)
    yield* textsOf(node.alternate)
  }
  if (node.type === "LogicalExpression") {
    yield* textsOf(node.left)
    yield* textsOf(node.right)
  }
  if (node.type === "ParenthesizedExpression" || node.type === "TSAsExpression") yield* textsOf(node.expression)
}

/** Colors and sizes come from the theme, not from a number in a class. */
export const noRawValues: Check = ({ program }) => {
  const findings: RawFinding[] = readClasses(program)
    .filter(({ name }) => isRawClass(name))
    .map(({ name, start }) => ({ check: "no-raw-values", start, detail: name }))

  let styleDepth = 0
  walk(program, {
    enter(node) {
      if (node.type === "JSXAttribute" && node.name.name === "style") styleDepth++
      if (styleDepth === 0 || node.type !== "Property") return
      const property =
        node.key.type === "Identifier" ? node.key.name : node.key.type === "Literal" ? String(node.key.value) : ""
      for (const { text, start } of textsOf(node.value)) {
        if (hasRawColor(text, colorProperty.test(property)))
          findings.push({ check: "no-raw-values", start, detail: text.trim() })
      }
    },
    leave(node) {
      if (node.type === "JSXAttribute" && node.name.name === "style") styleDepth--
    },
  })
  return findings
}
