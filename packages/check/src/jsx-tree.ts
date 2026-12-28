import type { JSXAttribute, JSXElement, JSXElementName, JSXFragment, Node, Program } from "oxc-parser"
import { walk } from "oxc-walker"
import type { SedefNames } from "./imports"

/** One JSX element with its place in the tree. */
export interface Element {
  start: number
  /** The tag as written; undefined for a fragment. */
  tag: string | undefined
  /** The Sedef component behind the tag, whatever its local name is. */
  sedef: string | undefined
  attributes: Map<string, JSXAttribute>
  hasSpread: boolean
  parent: Element | undefined
  children: Element[]
  /** Set when the element is passed through a prop of its parent, such as render={<Button />}. */
  viaProp: string | undefined
  /** The conditions the element needs, as written, and whether each must be true or false. */
  conditions: Map<string, boolean>
  node: JSXElement | JSXFragment
}

const tagName = (name: JSXElementName): string =>
  name.type === "JSXIdentifier"
    ? name.name
    : name.type === "JSXMemberExpression"
      ? `${tagName(name.object as JSXElementName)}.${name.property.name}`
      : name.type === "JSXNamespacedName"
        ? `${name.namespace.name}:${name.name.name}`
        : "this"

/** Splits "a && !b" into a: true, b: false. */
function* readCondition(node: Node, holds: boolean, code: string): Generator<[string, boolean]> {
  if (node.type === "ParenthesizedExpression") yield* readCondition(node.expression, holds, code)
  else if (node.type === "UnaryExpression" && node.operator === "!") yield* readCondition(node.argument, !holds, code)
  else if (node.type === "LogicalExpression" && node.operator === (holds ? "&&" : "||")) {
    yield* readCondition(node.left, holds, code)
    yield* readCondition(node.right, holds, code)
  } else yield [code.slice(node.start, node.end), holds]
}

/** What must be true for a child to render, when its parent is a condition. */
function conditionFor(parent: Node | null | undefined, key: unknown): [Node, boolean] | undefined {
  if (parent?.type === "ConditionalExpression" && key === "consequent") return [parent.test, true]
  if (parent?.type === "ConditionalExpression" && key === "alternate") return [parent.test, false]
  if (parent?.type === "LogicalExpression" && key === "right" && parent.operator !== "??")
    return [parent.left, parent.operator === "&&"]
  return undefined
}

/** Every JSX element of a file, in the order in which they open. */
export function readElements(program: Program, sedefName: SedefNames, code: string): Element[] {
  const elements: Element[] = []
  const open: Element[] = []
  const props: { owner: Element | undefined; name: string }[] = []
  const conditions: [string, boolean][][] = []

  walk(program, {
    enter(node, parent, { key }) {
      const condition = conditionFor(parent, key)
      if (condition) conditions.push([...readCondition(...condition, code)])
      if (node.type === "JSXAttribute") props.push({ owner: open.at(-1), name: attributeName(node) })
      if (node.type !== "JSXElement" && node.type !== "JSXFragment") return
      const parentElement = open.at(-1)
      const prop = props.at(-1)
      const element: Element = {
        start: node.start,
        tag: undefined,
        sedef: undefined,
        attributes: new Map(),
        hasSpread: false,
        parent: parentElement,
        children: [],
        conditions: new Map(conditions.flat()),
        node,
        viaProp: prop && prop.owner === parentElement ? prop.name : undefined,
      }
      if (node.type === "JSXElement") {
        element.tag = tagName(node.openingElement.name)
        element.sedef = sedefName(element.tag)
        for (const attribute of node.openingElement.attributes) {
          if (attribute.type === "JSXSpreadAttribute") element.hasSpread = true
          else element.attributes.set(attributeName(attribute), attribute)
        }
      }
      parentElement?.children.push(element)
      elements.push(element)
      open.push(element)
    },
    leave(node, parent, { key }) {
      if (node.type === "JSXElement" || node.type === "JSXFragment") open.pop()
      if (node.type === "JSXAttribute") props.pop()
      if (conditionFor(parent, key)) conditions.pop()
    },
  })
  return elements
}

/** The name as it is written, such as "aria-label" or "xlink:href". */
export const attributeName = (attribute: JSXAttribute): string =>
  attribute.name.type === "JSXIdentifier"
    ? attribute.name.name
    : `${attribute.name.namespace.name}:${attribute.name.name.name}`

/** {null} and {undefined}, which React treats as if nothing was written. */
const isNothing = (node: Node) =>
  (node.type === "Literal" && node.value === null && !("regex" in node && node.regex)) ||
  (node.type === "Identifier" && node.name === "undefined")
/** An {expression} that never shows anything, such as {" "}, {null} or a comment. */
const showsNothing = (node: Node) =>
  node.type === "JSXEmptyExpression" ||
  isNothing(node) ||
  (node.type === "Literal" &&
    (typeof node.value === "boolean" || (typeof node.value === "string" && node.value.trim() === "")))

/** The value of a prop: its text when it is static, "unknown" when only the running app knows, undefined when absent. */
export function readProp(element: Element, name: string): { text: string } | "unknown" | undefined {
  const attribute = element.attributes.get(name)
  if (!attribute) return undefined
  const value = attribute.value
  if (value === null) return { text: "true" }
  if (value.type === "Literal") return { text: String(value.value) }
  if (value.type !== "JSXExpressionContainer") return "unknown"
  const expression = value.expression
  if (isNothing(expression)) return undefined
  if (expression.type === "Literal") return { text: String(expression.value) }
  if (expression.type === "TemplateLiteral" && expression.expressions.length === 0)
    return { text: expression.quasis[0]?.value.cooked ?? "" }
  return "unknown"
}
/** True when any of the props has a value, or one that cannot be read. */
export const hasValue = (element: Element, ...names: string[]) =>
  names.some((name) => {
    const value = readProp(element, name)
    return value === "unknown" || (value !== undefined && value.text.trim() !== "")
  })

/** What an element lies in, from the inside out. */
export function* ancestors(element: Element): Generator<Element> {
  for (let current = element.parent; current; current = current.parent) yield current
}
/** Everything that lies in an element. */
export function* descendants(element: Element): Generator<Element> {
  for (const child of element.children) {
    yield child
    yield* descendants(child)
  }
}
/** Direct children written as text or as {expression}. */
export const hasTextOrExpression = (element: Element) => hasText(element) || hasExpression(element)
/** Whether words stand directly in it. */
export const hasText = (element: Element) =>
  element.node.children.some((child) => child.type === "JSXText" && child.value.trim() !== "")
/** Whether it holds an expression that may show something. */
export const hasExpression = (element: Element) =>
  element.node.children.some(
    (child) =>
      child.type === "JSXSpreadChild" || (child.type === "JSXExpressionContainer" && !showsNothing(child.expression)),
  )

/** A component from elsewhere, whose output this file does not show. */
export const isForeign = (element: Element) =>
  element.tag !== undefined && /^[A-Z]|\./.test(element.tag) && !element.sedef

/** True when content the file does not show could be rendered inside the element. */
export const hasUnknownContent = (element: Element): boolean =>
  element.hasSpread ||
  [element, ...descendants(element)].some((inner) => hasExpression(inner) || (inner !== element && isForeign(inner)))
