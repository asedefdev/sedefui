import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "rolling-number",
  title: "Rolling Number",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "A number that rolls to its new value, digit by digit.",
  keywords: [
    "number",
    "counter",
    "count",
    "odometer",
    "digits",
    "ticker",
    "animated number",
    "amount",
    "total",
    "live value",
  ],
  useWhen: [
    "A number changes while people look at it: a total, a count, an amount, a time that runs.",
    "A sentence or a label holds such a number. Give it the whole text, and only the digits roll.",
  ],
  avoidWhen: [
    { when: "The number never changes on this screen.", use: "Plain text." },
    {
      when: "The place now shows another record, such as the next row of a table.",
      use: "Plain text, or a key that belongs to the record.",
    },
  ],
  parts: [
    {
      name: "RollingNumber",
      description:
        "Takes the finished text as children, such as euro.format(total). It is a span, and takes every prop of a span.",
    },
  ],
  variants: [],
  accessibility: [
    "The text is right at once, so screen readers, copying and tests never see a value in between.",
    'It does not announce anything. Where people must hear the new number, put it in an element with role="status".',
    "For people who ask for less motion the new number is simply there.",
  ],
  examples: [
    {
      title: "A total that follows the choice",
      kind: "good",
      code: `import { RollingNumber } from "@/components/ui/rolling-number"

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" })

export function Total({ amount, items }: { amount: number; items: number }) {
  return (
    <p role="status">
      <strong><RollingNumber>{euro.format(amount)}</RollingNumber></strong>{" "}
      <RollingNumber>{\`for \${items} items\`}</RollingNumber>
    </p>
  )
}`,
    },
    {
      title: "Palette colors on the number",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { RollingNumber } from "@/components/ui/rolling-number"

export function Total({ amount }: { amount: string }) {
  return <RollingNumber className="text-green-600">{amount}</RollingNumber>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "The components that show numbers already use it." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
