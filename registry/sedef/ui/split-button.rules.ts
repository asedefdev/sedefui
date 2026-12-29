import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "split-button",
  title: "Split Button",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary: "One action that can be done in a few ways. The menu only changes what the button says.",
  keywords: ["dropdown button", "button with menu", "button with arrow", "combo button", "default action"],
  useWhen: [
    "The same action has two to five ways, and most people use one of them, such as Approve and Approve and pay today.",
    "The app remembers which way somebody uses.",
  ],
  avoidWhen: [
    { when: "The menu holds other actions, not other ways to do this one.", use: "Button and Dropdown Menu." },
    { when: "Both actions are used about equally often.", use: "ButtonGroup of Button." },
  ],
  parts: [
    {
      name: "SplitButton",
      description:
        "One action that can be done in a few ways. The menu only changes what the button says. Nothing happens until the button is pressed.",
    },
  ],
  variants: [
    { prop: "variant", value: '"default"', meaning: "The main action of its area. There is one." },
    { prop: "variant", value: '"outline"', meaning: "Any other action." },
  ],
  accessibility: [
    'menuLabel names the arrow, such as "Other ways to approve".',
    "Each option says in note what happens then. A choice in the menu must never start it.",
  ],
  examples: [
    {
      title: "Three ways to approve",
      kind: "good",
      code: `import { SplitButton } from "@/components/ui/split-button"

const ways = [
  { value: "plain", label: "Approve", note: "It is paid with the next run, on Thursday" },
  { value: "pay", label: "Approve and pay today", note: "It leaves the account before 16:00" },
]

export function Approve({ way, setWay, approve, isSaving }: { way: string; setWay: (way: string) => void; approve: (way: string) => void; isSaving: boolean }) {
  return <SplitButton options={ways} value={way} onValueChange={setWay} onAction={approve} pending={isSaving} menuLabel="Other ways to approve" />
}`,
    },
    {
      title: "Two main buttons for the same action",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Approve({ approve }: { approve: (way: string) => void }) {
  return (
    <div>
      <Button onClick={() => approve("plain")}>Approve</Button>
      <Button onClick={() => approve("pay")}>Approve and pay today</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "dropdown-menu"],
  screen: { unavailable: "An agent offers one way to do it. A person chooses another one in the app." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
