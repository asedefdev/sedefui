import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "rating",
  title: "Rating",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "A string of pearls that grow with what they mean. A word says the choice.",
  keywords: ["stars", "star rating", "review", "score", "feedback", "satisfaction", "likert", "survey", "nps"],
  useWhen: [
    "The user says how good or how strong something was, such as the work of an agent.",
    "An average is shown next to a name. Use RatingValue.",
  ],
  avoidWhen: [
    { when: "Only yes or no is asked, such as whether an answer helped.", use: "Two buttons." },
    { when: "The number itself matters, such as a grade out of 100.", use: "Number Field with scale." },
  ],
  parts: [
    {
      name: "Rating",
      description:
        "To choose, with a tap or by pulling along the string. words has one entry for each pearl, from the lowest to the highest, and value counts from 1.",
    },
    { name: "RatingValue", description: "Only to look at. The value may lie between two pearls, such as 3.6." },
  ],
  variants: [],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label. Say the question, not the word rating.",
    "It is a group of radio buttons, and each is named by its word. The arrow keys move the choice.",
    "Give each step a word of its own. The size of the pearls is not read out.",
    "Say the whole value in the aria-label of RatingValue, such as 3.6 of 5.",
    "Ask for the reason only after a low score, and never before the user can leave.",
  ],
  examples: [
    {
      title: "How the last report was",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { Rating } from "@/components/ui/rating"

const words = ["Not at all", "A little", "Fairly", "Very", "Just what I needed"]

export function ReportRating({ onRate }: { onRate: (score: number) => void }) {
  return (
    <Field name="useful">
      <FieldLabel>Was the last report useful?</FieldLabel>
      <Rating words={words} placeholder="Pick a pearl" onValueChange={onRate} />
    </Field>
  )
}`,
    },
    {
      title: "Pearls without a question",
      kind: "bad",
      violates: "field-label",
      code: `import { Rating } from "@/components/ui/rating"

export function ReportRating() {
  return <Rating words={["Bad", "Fair", "Good"]} />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  lib: ["use-field-value"],
  screen: {
    parts: [
      {
        name: "Rating",
        children: "none",
        events: ["change"],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          words: {
            type: "list",
            required: true,
            description: "What each step means, from the lowest to the highest.",
            of: { word: { type: "text", required: true, maxLength: 30, description: "One or a few words." } },
          },
          value: { type: "number", min: 1, description: "The step at the start." },
        },
      },
      {
        name: "RatingValue",
        children: "none",
        events: [],
        props: {
          value: { type: "number", required: true, min: 0, description: "The value, such as an average of 3.6." },
          count: { type: "number", min: 2, max: 10, description: "How many steps there are. 5 without it." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "An error no longer colors the string. FieldError says it." },
    { version: "0.1.0", notes: "First version." },
  ],
})
