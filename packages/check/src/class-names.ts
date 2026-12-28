import type { Node, Program } from "oxc-parser"
import { walk } from "oxc-walker"

const helpers = new Set(["cn", "cva", "clsx", "cx", "twMerge", "twJoin"])
const isClassProp = (name: string) => /^class$|className$/i.test(name)

const hues =
  "slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const paletteColor = new RegExp(
  `^(?:bg|text|border(?:-[xytrblse])?|ring|ring-offset|inset-ring|outline|fill|stroke|from|via|to|shadow|inset-shadow|drop-shadow|text-shadow|accent|caret|decoration|divide|placeholder)-(?:(?:${hues})-\\d{2,3}|white|black)(?:/.+)?$`,
)
const rawColor = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i

/** Every class written inside className, cn(), cva() and similar helpers, with its position in the file. */
export function readClasses(program: Program): { name: string; start: number }[] {
  const found = new Map<number, string>()
  const inside: Node[] = []
  const collect = (text: string, offset: number) => {
    for (const match of text.matchAll(/\S+/g)) found.set(offset + match.index, match[0])
  }
  const opens = (node: Node) =>
    (node.type === "JSXAttribute" && node.name.type === "JSXIdentifier" && isClassProp(node.name.name)) ||
    (node.type === "CallExpression" && node.callee.type === "Identifier" && helpers.has(node.callee.name))
  walk(program, {
    enter(node) {
      if (opens(node)) inside.push(node)
      if (inside.length === 0) return
      if (node.type === "Literal" && typeof node.value === "string") collect(node.value, node.start + 1)
      if (node.type === "TemplateElement") collect(node.value.raw, node.start)
    },
    leave(node) {
      if (inside.at(-1) === node) inside.pop()
    },
  })
  return [...found].map(([start, name]) => ({ start, name }))
}

/** Splits off variants such as dark: or data-[state=open]:, whose brackets are selectors and not values. */
function utilityOf(className: string): string {
  let depth = 0
  let start = 0
  for (let i = 0; i < className.length; i++) {
    const character = className[i]
    if (character === "[" || character === "(") depth++
    if (character === "]" || character === ")") depth--
    if (character === ":" && depth === 0) start = i + 1
  }
  return className.slice(start).replace(/^[!-]+|!$/g, "")
}

/** Utilities whose value the theme decides. Others, such as grid tracks, positions and transitions, are free. */
const colors =
  /^(?:bg|text|border|ring|inset-ring|outline|fill|stroke|from|via|to|shadow|inset-shadow|drop-shadow|text-shadow|accent|caret|decoration|divide|placeholder)(?:-|$)/
const sizes = /^(?:w|h|size|min-w|min-h|max-w|max-h|inline|block|basis)$/
const spacing =
  /^(?:[pm][xytrblse]?|gap(?:-[xy])?|space-[xy]|indent|scroll-[pm][xytrblse]?|rounded(?:-.+)?|leading|tracking|font)$/
/** The same three groups for arbitrary properties such as [width:37px]. */
const colorProperties = /color|background|fill|stroke|border|shadow|outline/
const sizeProperties = /^(?:min-|max-)?(?:width|height|inline-size|block-size)$|^flex-basis$/
const spacingProperties =
  /^(?:padding|margin|gap|row-gap|column-gap|text-indent|font|line-height|letter-spacing)|radius$/
/** Sizes that follow the screen, the container or the text have no token. */
const relative = /%|\d(?:[dsl]?v(?:h|w|min|max|i|b)|cq(?:h|w|i|b|min|max)|ch|fr)\b|-content\b/

const withoutUrls = (value: string) => value.replace(/url\([^)]*\)/g, "")
const colorNames =
  /(?:^|[\s_,(:])(?:black|white|gr[ae]y|silver|red|maroon|orange|yellow|gold|olive|lime|green|teal|cyan|aqua|blue|navy|indigo|violet|purple|magenta|fuchsia|pink|brown|beige|crimson|tomato|coral|salmon)(?=$|[\s_,);/])/i
/** A color written out in a CSS value. Names such as "red" count only where a color is expected. */
export const hasRawColor = (value: string, expectsColor: boolean) =>
  rawColor.test(withoutUrls(value)) || (expectsColor && colorNames.test(withoutUrls(value)))

/** Whether a class holds a value of its own where the theme has a token. */
export function isRawClass(className: string): boolean {
  const utility = utilityOf(className)
  if (paletteColor.test(utility)) return true
  const [, prefix = "", brackets] = utility.match(/^([^[]*)\[(.+)\]/) ?? []
  if (brackets === undefined || prefix.startsWith("content")) return false
  const property = prefix === "" ? brackets.slice(0, brackets.indexOf(":")) : undefined
  const value = property === undefined ? brackets : brackets.slice(property.length + 1)
  const name = prefix.replace(/-$/, "")

  const isColor = property === undefined ? colors.test(name) : colorProperties.test(property)
  if (hasRawColor(value, isColor)) return true
  if (value.includes("var(--")) return false
  if (property === undefined ? sizes.test(name) : sizeProperties.test(property)) return !relative.test(value)
  if (name === "bg" && /^(?:url|image|length|position|size|percentage)\b/.test(value)) return false
  return isColor || (property === undefined ? spacing.test(name) : spacingProperties.test(property))
}
