import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "panes",
  title: "Panes",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "free",
  summary:
    "Two or more areas side by side, with lines that are pulled. One without enough room closes, stands there with its name, and keeps what is in it.",
  keywords: [
    "resizable",
    "splitter",
    "resizable panels",
    "split pane",
    "panels",
    "divider",
    "workspace",
    "three columns",
    "collapsible panel",
    "layout",
  ],
  useWhen: [
    "People work with several areas at once, such as a letter, its answer and the files, and each one needs another width.",
    "The same people come back every day, and want the areas as they have set them.",
  ],
  avoidWhen: [
    { when: "It is a list and what is chosen in it.", use: "Split View. On a phone it goes from one to the other." },
    { when: "Only one of the areas is needed at a time.", use: "Tabs." },
    { when: "Something is looked at for a moment.", use: "Sheet." },
  ],
  parts: [
    {
      name: "Panes",
      description:
        "Two or more areas side by side. The lines between them are pulled, one without enough room closes and stands there with its name, and nothing in them is lost.",
    },
  ],
  variants: [
    {
      prop: "panes",
      value: '[{ id: "answer", name: "Your answer", min: 220, size: 32, content }]',
      meaning:
        "size is its share of the row, and min the pixels it needs. Below min it closes, the smallest one first, and what was opened last stays the longest.",
    },
    {
      prop: "remember",
      value: '"letters"',
      meaning: "The browser remembers the place of the lines under this name. Use another name on each screen.",
    },
    {
      prop: "className",
      value: '"h-[30rem]"',
      meaning: "Gives it a height. Each area scrolls by itself. It has no ground of its own, so put it on a card.",
    },
  ],
  accessibility: [
    "Each line can be focused. The arrow keys move it, one more step closes a side, and Enter brings the first sizes back.",
    "Escape during a pull puts the line back.",
    "A closed area is out of reach of the keyboard. Its name is a button, and the area it opens takes the focus.",
    "Narrower than 480 pixels, they stand one below the other and one of them is open.",
  ],
  examples: [
    {
      title: "A letter and its answer",
      kind: "good",
      code: `import { Panes } from "@/components/ui/panes"
import { Textarea } from "@/components/ui/textarea"

export function Letter({ text }: { text: string }) {
  return (
    <Panes
      className="h-96"
      divider={(before, after) => \`Between \${before} and \${after}\`}
      remember="letters"
      panes={[
        { id: "letter", name: "What they wrote", min: 260, size: 60, content: <p>{text}</p> },
        { id: "answer", name: "Your answer", min: 220, size: 40, content: <Textarea aria-label="Your answer" /> },
      ]}
    />
  )
}`,
    },
    {
      title: "An answer that has a name only for its pane",
      kind: "bad",
      violates: "field-label",
      code: `import { Panes } from "@/components/ui/panes"
import { Textarea } from "@/components/ui/textarea"

export function Letter({ text }: { text: string }) {
  return (
    <Panes
      divider={(before, after) => \`Between \${before} and \${after}\`}
      panes={[
        { id: "letter", name: "What they wrote", min: 260, size: 60, content: <p>{text}</p> },
        { id: "answer", name: "Your answer", min: 220, size: 40, content: <Textarea /> },
      ]}
    />
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["theme"],
  lib: ["pane-sizes", "pull", "use-size"],
  screen: { unavailable: "It arranges a whole workspace, and its areas are parts of the app." },
  changelog: [
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
