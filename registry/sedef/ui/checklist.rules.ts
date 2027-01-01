import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "checklist",
  title: "Checklist",
  kind: "component",
  group: "Process",
  version: "0.1.1",
  tier: "free",
  summary:
    "Questions that are answered on the spot, with a photo, a note or a number where it is asked for. Says who answered, when, and what is not sent yet.",
  keywords: [
    "inspection",
    "audit form",
    "site visit",
    "field work",
    "quality check",
    "handover",
    "safety walk",
    "punch list",
    "offline form",
    "evidence",
    "checkboxes",
    "todo list",
  ],
  useWhen: [
    "Somebody walks through a place and answers the same questions about it: a gate, a truck, a machine, a shop.",
    "An answer needs evidence, or has to be followed by something that is done at once.",
    "There may be no network where the work is done.",
  ],
  avoidWhen: [
    { when: "Jobs are done one by one and have a day.", use: "Due List." },
    { when: "It is a form with fields of many kinds.", use: "Form Section with Field." },
    { when: "A few steps are left before something can begin.", use: "Steps Left." },
    { when: "There are more than about a hundred questions.", use: "One Checklist for each section, behind Tabs." },
  ],
  parts: [
    {
      name: "Checklist",
      description:
        "Questions that are answered on the spot. The answers share one bed, so whatever is not as it should be stands out of line. onValueChange gets the whole entry, and the app puts in who and when, keeps it on the device, and sends it.",
    },
  ],
  variants: [
    {
      prop: "answers",
      value: '{ id: "no", name: "No", isBad: true, needs: ["photo", "note"] }',
      meaning: "Something is not as it should be. Its plate is dark, and what has to be done opens under the question.",
    },
    { prop: "items", value: "number", meaning: "A number is written in place of an answer, with its limits." },
    { prop: "items", value: "section", meaning: "Questions with the same section stand under it." },
    {
      prop: "value",
      value: "isUnsent",
      meaning: "The answer is only on this device. The plate says so, and all of them are counted at the end.",
    },
    { prop: "disabled", value: "true", meaning: "The check is closed, and can only be read." },
  ],
  accessibility: [
    "Each question names the group of its answers, and Tab stops once in each.",
    "Left and right go through the answers, up and down through the questions. Only Enter or the space bar writes an answer.",
    "A second press on an answer takes nothing back, because gloves press twice. It opens the note, the photo and the button that takes it back.",
    "The dark plate is never alone: the answer is a word, and what is missing is said under it.",
    "Places for a finger are at least 52 pixels high.",
  ],
  examples: [
    {
      title: "A check that also works without a network",
      kind: "good",
      code: `import * as React from "react"
import { Checklist, type ChecklistEntry, type ChecklistItem, type ChecklistLabels } from "@/components/ui/checklist"

const labels: ChecklistLabels = {
  open: (count) => (count ? \`\${count} questions still open\` : "Everything is answered"),
  unsent: (count) => \`\${count} answers are only on this phone, until there is a network\`,
  next: "Next open one",
  notSent: "Not sent",
  number: "Write the number",
  photo: "Photo",
  removePhoto: (name) => \`Take the picture away: \${name}\`,
  note: "What did you see?",
  missing: (needs) => (needs.length > 1 ? "A photo and a note are missing" : \`A \${needs[0]} is missing\`),
  clear: "Take the answer back",
}

export function GateCheck({ items, keep }: { items: ChecklistItem[]; keep: (id: string, entry: ChecklistEntry) => void }) {
  const [value, setValue] = React.useState<Record<string, ChecklistEntry>>({})
  return (
    <Checklist
      label="Check at gate 4"
      items={items}
      answers={[
        { id: "yes", name: "Yes" },
        { id: "no", name: "No", isBad: true, needs: ["note"] },
        { id: "none", name: "Not here" },
      ]}
      value={value}
      onValueChange={(id, entry) => {
        const at = new Date().toLocaleTimeString("en-GB", { timeStyle: "short" })
        const next = { ...entry, at, isUnsent: true }
        setValue((old) => ({ ...old, [id]: next }))
        keep(id, next)
      }}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that closes the check",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Checklist, type ChecklistProps } from "@/components/ui/checklist"

export function GateCheck({ close, ...props }: ChecklistProps & { close: () => void }) {
  return <Checklist {...props} action={<button onClick={close}>Close the check</button>} />
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "file-upload", "rolling-number", "textarea", "theme", "unfold"],
  lib: ["checklist", "plate", "rove"],
  screen: { unavailable: "An answer is what a person has seen. An agent may write the questions, never the answers." },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
