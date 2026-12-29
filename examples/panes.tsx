"use client"

import * as React from "react"
import { Item, ItemList } from "@/registry/sedef/ui/item-list"
import { Panes } from "@/registry/sedef/ui/panes"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Textarea } from "@/registry/sedef/ui/textarea"

const letters = [
  {
    id: "L-214",
    from: "Rhein Chemie Handel",
    about: "Delivery of 12 December",
    day: "19 Dec",
    text: [
      "Two of the eight pallets came with torn film. The drums inside are clean, but we cannot pass them on to our customers like this.",
      "Please tell us by Friday whether you take the pallets back or whether we pack them again here. That would take us half a day and cost €340.",
      "The other six pallets are in order, and we have booked them in.",
    ],
  },
  {
    id: "L-211",
    from: "Loire Emballages",
    about: "New prices from February",
    day: "17 Dec",
    text: [
      "From 1 February our folding boxes cost 4% more. Paper has become dearer twice this year, and until now we have carried it ourselves.",
      "What you order before 31 January still goes out at the old price, also when it is delivered later.",
    ],
  },
  {
    id: "L-206",
    from: "Anadolu Lojistik",
    about: "Closed on 1 January",
    day: "15 Dec",
    text: [
      "Our warehouse in Gebze is closed on Friday, 1 January. The last truck leaves on Thursday at noon.",
      "From Monday on everything goes as always.",
    ],
  },
]

/** Pull the lines, or pull one so far that a pane closes. What you have written stays. */
export function PanesExample() {
  const [at, setAt] = React.useState("L-214")
  const [answers, setAnswers] = React.useState<Record<string, string>>({
    "L-214": "Good morning,\n\nplease pack the two pallets again. We take over the €340.",
  })
  const letter = letters.find(({ id }) => id === at)!
  return (
    <div className="w-full max-w-5xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <Panes
        className="h-[23rem]"
        divider={(before, after) => `Between ${before} and ${after}`}
        remember="example-letters"
        panes={[
          {
            id: "letters",
            name: "Letters",
            min: 210,
            size: 28,
            content: (
              <ItemList label="Letters" value={at} onValueChange={setAt}>
                {letters.map(({ id, from, about, day }) => (
                  <Item key={id} value={id} title={from} note={about} aside={day} />
                ))}
              </ItemList>
            ),
          },
          {
            id: "letter",
            name: "What they wrote",
            min: 260,
            size: 40,
            content: (
              <article className="px-1 pt-2 pb-4">
                <h3 className="text-lg leading-snug font-medium tracking-tight">
                  <RollingNumber>{letter.about}</RollingNumber>
                </h3>
                <RollingNumber className="text-muted-foreground">{`${letter.from}, ${letter.day}`}</RollingNumber>
                <div
                  key={at}
                  className="mt-(--space-stack) max-w-prose space-y-3 leading-relaxed text-pretty transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none"
                >
                  {letter.text.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </article>
            ),
          },
          {
            id: "answer",
            name: "Your answer",
            min: 220,
            size: 32,
            content: (
              <Textarea
                aria-label={`Your answer to ${letter.from}`}
                placeholder="Write your answer"
                value={answers[at] ?? ""}
                onChange={(event) => setAnswers({ ...answers, [at]: event.target.value })}
                className="h-full max-h-none resize-none"
              />
            ),
          },
        ]}
      />
    </div>
  )
}
