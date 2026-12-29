import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "unfold",
  title: "Unfold",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "free",
  summary: "A place that opens for what comes, and closes behind what goes. Nothing else on the page jumps.",
  keywords: ["collapse", "reveal", "show and hide", "expand", "conditional content", "height animation", "smooth"],
  useWhen: [
    "Something comes and goes with the data or with an answer, and nobody presses a heading for it.",
    "A field is only asked for after another answer.",
  ],
  avoidWhen: [
    { when: "People open and close it themselves.", use: "Accordion." },
    { when: "Rows of a list come and go.", use: "Item List, which does it by itself." },
    { when: "One line of news or an error below a form.", use: "NoticeLine, which keeps its place." },
  ],
  parts: [
    {
      name: "Unfold",
      description:
        "A place that opens for what comes, and closes behind what goes. What goes can be seen until it is closed. Leave Unfold itself on the page and give it children or nothing. In a flex column, the gap beside it closes too. A grid keeps its gap, so put it into a column there.",
    },
  ],
  variants: [],
  accessibility: [
    "What is closed cannot be reached with the keyboard and is not read out.",
    "It does not say that something came. If people have to know at once, put a role on what stands in it.",
    "With less motion, it opens and closes at once.",
  ],
  examples: [
    {
      title: "A reason, only when it is needed",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { Unfold } from "@/components/ui/unfold"

export function Reason({ isRefused }: { isRefused: boolean }) {
  return (
    <Unfold>
      {isRefused && (
        <Field>
          <FieldLabel>Why not?</FieldLabel>
          <Textarea />
        </Field>
      )}
    </Unfold>
  )
}`,
    },
    {
      title: "Room that no theme knows",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Unfold } from "@/components/ui/unfold"

export function Warning({ text }: { text?: string }) {
  return <Unfold className="mt-[13px]">{text}</Unfold>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme"],
  lib: [],
  screen: { unavailable: "It only moves what the app or another part puts into it." },
  changelog: [
    { version: "0.1.1", notes: "In a flex column, the gap beside it closes too." },
    { version: "0.1.0", notes: "First version." },
  ],
})
