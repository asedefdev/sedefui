import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "unsaved-changes",
  title: "Unsaved Changes",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "Says what has not been saved: what became what, one line for each change. Each goes back alone, and where somebody else saved in the meantime, a person chooses.",
  keywords: [
    "save bar",
    "dirty form",
    "unsaved",
    "conflict",
    "merge conflict",
    "leave page",
    "discard changes",
    "beforeunload",
    "contextual save bar",
  ],
  useWhen: [
    "People change several fields of a page and save them together.",
    "People and agents work on the same record, and one may save over the other.",
  ],
  avoidWhen: [
    { when: "Each change is saved at once.", use: "Nothing, or a Toast with Undo." },
    { when: "A short form has its own button, such as in a Dialog.", use: "Button." },
    { when: "An agent would change many records.", use: "Impact Preview." },
    { when: "People go back to what was saved long ago.", use: "Versions." },
  ],
  parts: [
    {
      name: "UnsavedChanges",
      description:
        "Put it last in the card or page it belongs to. It stays in sight at the lower edge and keeps its place, so nothing moves when it comes. It keeps nothing itself: compare what is saved with what is shown, and pass the difference.",
    },
    {
      name: "useUnsavedWarning",
      description:
        "Lets the browser ask before the page is closed or reloaded. Links inside the app are up to you: set isLeaving when one is pressed.",
    },
  ],
  variants: [
    {
      prop: "isLeaving",
      value: "true",
      meaning: "Somebody wants to leave. The bar asks in its own place, without a dialog.",
    },
    {
      prop: "isSaving",
      value: "true",
      meaning: "The app is saving. Light passes over the button, and nothing can be pressed.",
    },
    { prop: "note", value: "Saved", meaning: "Said once all is saved. Take it away after about two seconds." },
    {
      prop: "changes[].other",
      value: "{ name, value, when }",
      meaning:
        "Somebody else has saved another value. It cannot be saved before a person chooses, and Save opens the list there.",
    },
  ],
  accessibility: [
    "What it says is read out when it changes. When it asks before leaving, the focus goes to the button that stays, and then back to where it was.",
    "Escape closes the list, and answers the question with staying.",
    "Say in from and to what people read in the field, not what is stored.",
    "Check on the server that nobody has saved in the meantime. If somebody has, answer with their value and pass it as other. Never save over it silently, neither for people nor for agents.",
  ],
  examples: [
    {
      title: "A field that an agent changed, too",
      kind: "good",
      code: `import * as React from "react"
import { Field, FieldLabel } from "@/components/ui/field"
import { NumberField } from "@/components/ui/number-field"
import { type UnsavedChange, UnsavedChanges, type UnsavedChangesLabels, useUnsavedWarning } from "@/components/ui/unsaved-changes"

const labels: UnsavedChangesLabels = {
  title: "Unsaved changes", changes: (count) => \`\${count} not saved\`, clashes: (count) => \`\${count} needs a choice\`, see: "Show", save: "Save", discard: "Discard", undo: (label) => \`Undo \${label}\`,
  mine: "Yours", other: (name, when) => \`\${name} changed this \${when}. Which one stays?\`, leave: (count) => \`\${count} changes get lost. Leave?\`, stay: "Stay", leaveAnyway: "Leave anyway",
}

export function Minimum({ saved, agent, save, isSaving }: { saved: number; agent?: number; save: (value: number) => void; isSaving: boolean }) {
  const [value, setValue] = React.useState<number | null>(saved)
  const [choice, setChoice] = React.useState<"mine" | "other">()
  const other = agent === undefined ? undefined : { name: "Stock agent", value: String(agent), when: "2 min ago" }
  const changes: UnsavedChange[] = value === saved ? [] : [{ id: "minimum", label: "Smallest order", from: String(saved), to: String(value), other, choice }]
  const back = () => { setValue(saved); setChoice(undefined) }
  useUnsavedWarning(changes.length > 0)
  return (
    <div className="flex flex-col gap-6">
      <Field><FieldLabel>Smallest order</FieldLabel><NumberField value={value} onValueChange={setValue} locale="en-GB" decreaseLabel="Less" increaseLabel="More" /></Field>
      <UnsavedChanges changes={changes} isSaving={isSaving} labels={labels} onUndo={back} onDiscard={back} onChoose={(_, next) => setChoice(next)} onSave={() => save(choice === "other" ? agent! : value!)} />
    </div>
  )
}`,
    },
    {
      title: "A bar in a warning color",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { type UnsavedChange, UnsavedChanges, type UnsavedChangesLabels } from "@/components/ui/unsaved-changes"

export function Bar({ changes, labels, act }: { changes: UnsavedChange[]; labels: UnsavedChangesLabels; act: () => void }) {
  return <UnsavedChanges className="bottom-[13px] bg-[#f59e0b]" changes={changes} labels={labels} onUndo={act} onChoose={act} onSave={act} onDiscard={act} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "segmented-control"],
  screen: {
    unavailable:
      "Only the app knows what a person has typed and not saved. An agent that changes the same record saves through the app, and shows up here as the other one.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
