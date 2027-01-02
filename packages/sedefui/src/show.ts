import { closest, guidelines, type ItemRules, loadCatalog, type Screen, screens, search } from "@sedef/rules"
import { findKey } from "@sedef/rules/key"
import { command, self } from "./self"

/** What fits a need, as lines for a terminal. */
export function searchText(query: string): string {
  const found = search(query)
  if (found.length === 0)
    return `Nothing matches "${query}". Say what the person does there, or what such a thing is usually called, as in "approve invoices" or "date range".`
  return [
    ...found.map(({ name, tier, why }) => `${name}${tier === "pro" && !self.isWhole ? " (pro)" : ""}: ${why}`),
    "",
    `For its rules and examples: ${command} show ${found[0]!.name}`,
  ].join("\n")
}

const list = (title: string, lines: string[]) =>
  lines.length > 0 ? `\n${title}\n${lines.map((line) => `- ${line}`).join("\n")}` : ""

const aboutUse = ({ useWhen, avoidWhen }: Pick<ItemRules, "useWhen" | "avoidWhen">) => [
  list("Use it when", useWhen),
  list(
    "Use something else when",
    avoidWhen.map(({ when, use }) => `${when} Use ${use}.`),
  ),
]
function aboutItem(item: ItemRules): string[] {
  return [
    `# ${item.name}, ${item.version}`,
    item.summary,
    ...aboutUse(item),
    list(
      "Parts",
      item.parts.map(({ name, description }) => `${name}: ${description}`),
    ),
    list(
      "Variants",
      item.variants.map(({ prop, value, meaning }) => `${prop}="${value}": ${meaning}`),
    ),
    list("Accessibility", item.accessibility),
    ...item.examples.map(({ title, kind, code }) => `\n${kind === "good" ? "Good" : "Bad"}: ${title}\n${code.trim()}`),
  ]
}
const aboutScreen = (screen: Screen) => [
  `# screen-${screen.name}, a whole screen`,
  `${screen.short}. ${screen.summary}`,
  ...aboutUse(screen),
  `\nMade of: ${screen.pieces.join(", ")}`,
  `It comes with sample data, which you replace with your own. It exports ${screen.component}.`,
]

/** Everything there is to know about one item before it is used, or the rules for whole screens. */
export function showText(asked: string, root: string): string {
  const name = asked.replace(/^@sedef\//, "")
  if (name === "guidelines")
    return Object.entries(guidelines)
      .map(([topic, rules]) => `# ${topic}${list("", rules)}`)
      .join("\n\n")
  const screen = screens.find((one) => `screen-${one.name}` === name)
  const catalog = loadCatalog()
  const item = catalog.find((one) => one.name === name)
  if (!screen && !item) {
    const names = ["guidelines", ...catalog.map((one) => one.name), ...screens.map((one) => `screen-${one.name}`)]
    throw new Error(
      `There is no ${name}. Did you mean ${closest(name, names)[0]}? To look for it by what it does: ${command} search "..."`,
    )
  }
  const isPaid = (screen ?? item)!.tier === "pro" && !self.isWhole
  return [
    ...(screen ? aboutScreen(screen) : aboutItem(item!)),
    `\nTo install it: ${command} add ${name}`,
    ...(isPaid && !findKey(root)
      ? [
          "It belongs to Sedef UI Pro, and this project has no key, so it cannot be installed yet. About Pro: https://sedefui.dev/pricing",
        ]
      : []),
  ]
    .filter((line) => line !== "")
    .join("\n")
}
