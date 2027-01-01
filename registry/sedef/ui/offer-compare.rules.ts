import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "offer-compare",
  title: "Offer Compare",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Offers side by side, line by line, after they were made equal. It says what one supplier for everything costs, what the best of each line would come to, and who is ahead when delivery counts more.",
  keywords: [
    "quote comparison",
    "bid comparison",
    "supplier comparison",
    "tender",
    "rfq",
    "request for quotation",
    "procurement",
    "scoring matrix",
    "weighted decision",
    "price comparison table",
  ],
  useWhen: [
    "Two to six suppliers have offered the same things, and somebody has to decide.",
    "It is worth a thought to buy some lines from one and some from another.",
    "An agent has read the offers, and a person wants to see where a number stands.",
  ],
  avoidWhen: [
    { when: "Plans of one product are compared by what they hold.", use: "Plan Choice." },
    { when: "Two versions of one text or record are compared.", use: "Difference." },
    {
      when: "The offers are not equal yet: other currencies, units or amounts.",
      use: "Convert them first, and write what you did into said.",
    },
  ],
  parts: [
    {
      name: "OfferCompare",
      description:
        "Offers side by side, line by line, after they were made equal. The plate is what is taken: one of them, or the best of each line. Amounts are whole numbers of the smallest unit of the currency, such as 964000 for €9,640, the same as in Line Items.",
    },
  ],
  variants: [
    { prop: "value", value: "the same offer in every line", meaning: "The plate lies under the whole column." },
    { prop: "value", value: "other offers in some lines", meaning: "The plate comes apart, one piece for each line." },
    {
      prop: "answers",
      value: "value: 964050",
      meaning:
        "€9,640.50. The table shows whole amounts, and says the cents when the number is pressed. In points, such as days, it is the number itself.",
    },
    {
      prop: "answers",
      value: 'missing: "cannot deliver it"',
      meaning: "There is no number. The words stand in its place, and a sum without a line never counts as the best.",
    },
    {
      prop: "answers",
      value: 'doubt: "The 3 could be an 8"',
      meaning: "The number may be read wrong. The cell asks to check it, and the words stand below when it is pressed.",
    },
    { prop: "points", value: "left out", meaning: "Only the price counts, and there is nothing to weigh." },
    {
      prop: "onWeightsChange",
      value: "left out",
      meaning:
        "The weights were agreed beforehand. Each row says its share, and nothing looks as if it could be pulled.",
    },
    { prop: "onValueChange", value: "left out", meaning: "It has been decided, and can only be read." },
  ],
  accessibility: [
    "It is a table, so a number is read with its line and its supplier. All numbers are one stop for Tab, and the arrow keys go from one to the next.",
    "The best of a row says so in words, and the others say how far they are behind it.",
    "A weight is a slider: the arrow keys change it by five percent, and the others make room.",
    "What is taken is read out as a sentence. Write it in the language of the person.",
  ],
  examples: [
    {
      title: "Three offers for spare parts",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { type Offer, OfferCompare, type OfferCompareLabels, type OfferLine, type OfferPoint } from "@/components/ui/offer-compare"

const names = (offers: Offer[]) => offers.map((one) => one.name).join(", ")
const labels: OfferCompareLabels = {
  price: "Price", best: "best", doubt: "please check", hint: "Press a number to see where it comes from.",
  place: (place, points) => \`Place \${place}, \${points} points\`,
  without: (lines) => \`without \${lines}\`,
  taken: ({ offers, less, least }) => \`From \${names(offers)}.\${less ? \` Line by line it would be \${less} less, from \${least.length} suppliers.\` : ""}\`,
  split: "Take the best of each line", whole: (name) => \`All from \${name}\`, take: (name) => \`Take it from \${name}\`,
  weight: (name) => \`How much \${name} counts\`,
}

export function SpareParts({ offers, lines, points, onOrder }: { offers: Offer[]; lines: OfferLine[]; points: OfferPoint[]; onOrder: (choice: Record<string, string>) => void }) {
  const [choice, setChoice] = React.useState<Record<string, string>>({})
  const [weights, setWeights] = React.useState<Record<string, number>>({ price: 60, delivery: 40 })
  return (
    <OfferCompare
      label="Spare parts for line 2" basis="In euros, delivered to İzmir, without tax"
      offers={offers} lines={lines} points={points} currency="EUR" locale="en-GB" labels={labels}
      value={choice} onValueChange={setChoice} weights={weights} onWeightsChange={setWeights}
      action={<Button onClick={() => onOrder(choice)}>Ask for approval</Button>}
    />
  )
}`,
    },
    {
      title: "Green for the cheapest",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { OfferCompare, type OfferCompareProps } from "@/components/ui/offer-compare"

export function SpareParts(props: OfferCompareProps) {
  return <OfferCompare {...props} className="[&_.font-semibold]:text-[#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values", "single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme", "unfold"],
  lib: ["draw", "masks", "money", "offers", "plate", "pull", "rove"],
  screen: {
    unavailable:
      "The choice goes back into the app line by line, and each number needs its source. Build it where the offers are.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone, its two buttons stand below each other when their words do not fit side by side.",
    },
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})
