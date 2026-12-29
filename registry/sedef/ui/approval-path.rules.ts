import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "approval-path",
  title: "Approval Path",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Who has to sign, in which order, and why. A step that is not needed closes in its place, so the way gets shorter where it does.",
  keywords: [
    "approval flow",
    "approval chain",
    "signatures",
    "sign off steps",
    "authorization",
    "workflow steps",
    "delegation of authority",
    "purchase approval",
  ],
  useWhen: [
    "A request has to be approved by several people, one after the other.",
    "The way depends on the request, such as on its amount, and people want to know who will be asked before they send it.",
  ],
  avoidWhen: [
    { when: "One person goes through the steps of a task.", use: "Stepper." },
    { when: "It lists what has happened to a record.", use: "Timeline." },
    { when: "Two people sign the same thing, one after the other.", use: "Sign Off." },
    { when: "Somebody has to decide now.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "ApprovalPath",
      description:
        "Who has to sign, in which order, and why. A step that is not needed closes in its place, so the way gets shorter where it does. Give every step that can come up, and set off on those that are not needed. note says which rule put the step there, and later what became of it.",
    },
  ],
  variants: [
    { prop: "direction", value: "row", meaning: "Side by side when there is room, up to six steps." },
    { prop: "direction", value: "column", meaning: "One under the other, such as beside a record." },
  ],
  accessibility: [
    "Say the state in note as well, such as signed 10:42. A color and a mark alone are not read out.",
    "The step that is waited for is the current step.",
    "Steps that are off cannot be reached and are not read out.",
    "Work out the way on the server, too. What is shown here is only a picture of it.",
  ],
  examples: [
    {
      title: "The way of a purchase request",
      kind: "good",
      code: `import { ApprovalPath } from "@/components/ui/approval-path"

export function RequestPath({ amount, signedAt }: { amount: number; signedAt?: string }) {
  return (
    <ApprovalPath
      label="Who has to sign"
      steps={[
        {
          id: "lead",
          people: [{ name: "Lena Vogt" }],
          text: "Team lead",
          state: signedAt ? "done" : "now",
          note: signedAt ? \`signed \${signedAt}\` : "every request, within a day",
        },
        {
          id: "finance",
          people: [{ name: "Omar Haddad" }],
          text: "Finance director",
          state: signedAt ? "now" : "later",
          note: "above €50,000, about 2 days",
          off: amount <= 50000,
        },
      ]}
    />
  )
}`,
    },
    {
      title: "Buttons under the path that all want to be pressed",
      kind: "bad",
      violates: "single-primary",
      code: `import { ApprovalPath, type PathStep } from "@/components/ui/approval-path"
import { Button } from "@/components/ui/button"

export function RequestPath({ steps, approve, reject }: { steps: PathStep[]; approve: () => void; reject: () => void }) {
  return (
    <div>
      <ApprovalPath label="Who has to sign" steps={steps} />
      <Button onClick={approve}>Approve</Button>
      <Button onClick={reject}>Reject</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "rolling-number", "theme"],
  lib: ["names"],
  screen: { unavailable: "Who has to sign follows from the rules of the app, and not from what an agent says." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
