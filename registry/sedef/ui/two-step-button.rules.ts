import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "two-step-button",
  title: "Two Step Button",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary: "A button that asks in its own place before it deletes something small.",
  keywords: ["delete button", "press twice", "inline question", "undo"],
  useWhen: [
    "An action deletes one thing that is easy to make again, such as a draft or a row.",
    "The action can be taken back for a while.",
  ],
  avoidWhen: [
    {
      when: "Much is lost, or other people are affected.",
      use: "Alert Dialog, which has room to say what will happen.",
    },
    { when: "The action deletes nothing.", use: "Button." },
  ],
  parts: [
    {
      name: "TwoStepButton",
      description:
        "Its children say what it does, with an icon. question stands there after the first press, and the second press calls onConfirm. It takes the size and className of Button.",
    },
  ],
  variants: [
    {
      prop: "done",
      value: "true",
      meaning: "It has been done. With undoLabel and onUndo the button now offers to take it back.",
    },
  ],
  accessibility: [
    'The question is announced. Keep it to two or three words, such as "Are you sure?".',
    "It goes back by itself after four seconds, with Escape, or when the focus leaves. A double click only asks.",
    "When the button goes away together with what it deleted, move the focus to the list.",
  ],
  examples: [
    {
      title: "Delete a draft",
      kind: "good",
      code: `import { TrashIcon } from "@/lib/more-icons"
import { TwoStepButton } from "@/components/ui/two-step-button"

export function DeleteDraft({ remove }: { remove: () => void }) {
  return <TwoStepButton question="Are you sure?" onConfirm={remove}><TrashIcon />Delete</TwoStepButton>
}`,
    },
    {
      title: "Deleting at the first press",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { Button } from "@/components/ui/button"

export function DeleteDraft({ remove }: { remove: () => void }) {
  return <Button variant="destructive" onClick={remove}>Delete</Button>
}`,
    },
  ],
  checks: ["confirm-destructive"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button"],
  screen: { unavailable: "An action of a generated screen asks through Alert Dialog." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
