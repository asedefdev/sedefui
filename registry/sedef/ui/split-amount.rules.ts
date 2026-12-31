import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "split-amount",
  title: "Split Amount",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "pro",
  summary:
    "One amount over several places. It is a bed that they fill together: a border is pulled or a share is typed, and the sum always holds.",
  keywords: [
    "allocation",
    "cost split",
    "split invoice",
    "cost center",
    "distribute amount",
    "apportion",
    "percentage split",
    "share",
    "charge out",
    "budget split",
  ],
  useWhen: [
    "One invoice belongs to several cost centers, projects or people.",
    "It has to be right to the cent, and somebody asks who got the odd one.",
  ],
  avoidWhen: [
    { when: "The parts are only shown.", use: "Bridge or Chart." },
    { when: "Each place has an amount of its own, and their sum follows.", use: "Line Items." },
    { when: "One value is set between two limits.", use: "Slider." },
    { when: "There are more than about ten places.", use: "Grid, with a column for the share." },
  ],
  parts: [
    {
      name: "SplitAmount",
      description:
        "One amount over several places. It is a bed that they fill together, so the sum always holds: the border between two of them is pulled, or a share is typed and the others divide the rest. Amounts are whole numbers of the smallest unit of the currency: 1248001 is €12,480.01. The start has to add up to amount. shareOut from lib/shares divides it when the app begins with weights.",
    },
  ],
  variants: [
    {
      prop: "ways",
      value: '[{ id: "heads", name: "By headcount", weights: { production: 84, logistics: 31 } }]',
      meaning:
        "Buttons beside the equal parts. Each divides the amount over the places that are there already. The odd cents go to those who lost the most by rounding, and the line below says who that is.",
    },
    { prop: "step", value: "10000", meaning: "What the borders snap to. By default a round amount that fits." },
    { prop: "disabled", value: "true", meaning: "It can only be read, for example once it is booked." },
  ],
  accessibility: [
    "Every border is a slider. The arrow keys move it by one step, Page Up and Page Down by ten, Home and End as far as it goes.",
    "Escape while a border is pulled, or while a share is typed, brings back what was there.",
    "The bed is a picture. The list below holds the same with a name for every field, and is all that a screen reader needs.",
    "Who gets the odd cent is read out.",
  ],
  examples: [
    {
      title: "An invoice over cost centers",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { SplitAmount, type SplitAmountLabels, type SplitPlace, type SplitShare } from "@/components/ui/split-amount"

interface Props {
  amount: number
  centers: SplitPlace[]
  start: SplitShare[]
  labels: SplitAmountLabels
  book: (shares: SplitShare[]) => void
}

export function InvoiceSplit({ amount, centers, start, labels, book }: Props) {
  const [value, setValue] = React.useState(start)
  return (
    <SplitAmount
      label="Energy in December"
      amount={amount}
      currency="EUR"
      places={centers}
      value={value}
      onValueChange={setValue}
      action={<Button onClick={() => book(value)}>Book it</Button>}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Two buttons that both book it",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function InvoiceSplit({ book, bookAndNext }: { book: () => void; bookAndNext: () => void }) {
  return (
    <div>
      <Button onClick={book}>Book it</Button>
      <Button onClick={bookAndNext}>Book it and go on</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "combobox", "rolling-number", "theme"],
  lib: ["draw", "masks", "money", "plate", "pull", "rove", "shares", "typed-value"],
  screen: { unavailable: "Who pays is decided by a person. An agent may propose the shares the app begins with." },
  changelog: [
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})
