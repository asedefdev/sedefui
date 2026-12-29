import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "trend",
  title: "Trend",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "free",
  summary:
    "Where a number is going. What is known lies on the plate, what is guessed lies on the bed, and pulling the edge back shows how good the guess would have been.",
  keywords: [
    "line chart",
    "forecast",
    "prediction",
    "projection",
    "confidence interval",
    "expected range",
    "anomaly",
    "outlook",
    "time series",
    "cash flow forecast",
  ],
  useWhen: [
    "People ask where a number is going, and not only where it was.",
    "A guess is shown, and people should be able to see how far they can trust it.",
    "Something that was not as expected should be seen at once.",
  ],
  avoidWhen: [
    { when: "The amounts are compared with another time, and nothing is guessed.", use: "Chart." },
    { when: "There is a line for each row of a table.", use: "Trend Cell." },
    { when: "There is a number to be reached by a day.", use: "Target." },
    { when: "Only the latest number matters.", use: "Indicators." },
  ],
  parts: [
    {
      name: "Trend",
      description:
        "The number, one sentence on where it goes, and the drawing. Give points for what is known, ahead for the days that are guessed, and expect for the guess.",
    },
  ],
  variants: [
    {
      prop: "expect",
      value: "function",
      meaning:
        "Gives the guess at a place for somebody who knows only the points before it. It must not look ahead, or the past looks better guessed than it was. Return nothing where it is too early to guess. Keep the function the same between renders.",
    },
    {
      prop: "onValueChange",
      value: "set",
      meaning:
        "The edge of the plate can be pulled back, and value says how many points count as known. Leave it out when the forecast comes from elsewhere and cannot be made for an earlier day.",
    },
    {
      prop: "ahead",
      value: "an empty list",
      meaning: "Nothing is guessed. It is a line with what was usual behind it.",
    },
    { prop: "dateFormat", value: "month and year", meaning: "How a date is written. By default a day and its month." },
    {
      prop: "points",
      value: "400 at most",
      meaning: "A line has no room for more. Add up days to weeks before that, on the server.",
    },
  ],
  accessibility: [
    "Where the guess begins is said in words, and not only by a dotted line.",
    "The edge is a slider. The arrow keys, Home and End move it, and it says its date.",
    "The same numbers stand in a table for screen readers.",
    "A point that was not as expected has a mark in amber, and the drawing says in words how many there are.",
  ],
  examples: [
    {
      title: "Cash by week, with a guess for the next quarter",
      kind: "good",
      code: `import * as React from "react"
import { Trend, type TrendGuess, type TrendLabels, type TrendPoint } from "@/components/ui/trend"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: TrendLabels = {
  known: "Known", guess: "Guess", guessFrom: (date) => \`from \${date}\`, strange: (count) => (count ? \`\${count} not as expected\` : "all as expected"),
  at: (date) => \`in the week of \${date}\`, expectedAt: (date, came) => \`expected in the week of \${date}\${came ? \`, it became \${came}\` : ""}\`,
  ahead: ({ date, value, low, high }) => \`By \${date} it should be \${value}, most likely between \${low} and \${high}.\`,
  back: ({ date, off }) => \`Guessed on \${date}, with only what was known then. It was \${off} off on average.\`,
  edge: "Where the guess begins", date: "Week",
}

export function Cash({ weeks, ahead, expect }: { weeks: TrendPoint[]; ahead: string[]; expect: (at: number, known: number) => TrendGuess | undefined }) {
  const [known, setKnown] = React.useState(weeks.length)
  return (
    <Trend
      label="Cash that came in" points={weeks} ahead={ahead} expect={expect} format={(value) => euro.format(value)}
      locale="en-GB" labels={labels} value={known} onValueChange={setKnown} empty="Nothing came in yet."
    />
  )
}`,
    },
    {
      title: "Green because it goes up",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Trend, type TrendProps } from "@/components/ui/trend"

export function Cash(props: TrendProps) {
  return <Trend {...props} className="text-[#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["draw", "plate", "rove", "time"],
  screen: {
    parts: [
      {
        name: "Trend",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "Says what is drawn, such as Cash that came in.",
          },
          source: {
            type: "source",
            required: true,
            description:
              "The amounts and the forecast, as the app counts them. An agent cannot put in a forecast of its own.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "A number that never changes is drawn as a level line. It was not drawn at all. The guess for very small numbers, such as rates, is no longer drawn in steps.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
