import { defineItem } from "@sedef/rules"

const imports = `import { Blocked, BlockedAction, BlockedReason } from "@/components/ui/blocked"
import { Button } from "@/components/ui/button"`

export default defineItem({
  name: "blocked",
  title: "Blocked",
  kind: "component",
  group: "Overlay",
  version: "0.1.1",
  tier: "free",
  summary: "A button that cannot be used yet, and says why and who can change that.",
  keywords: ["disabled button", "permission", "locked", "no access", "disabled reason", "upgrade"],
  useWhen: [
    "The user may not do something, or not yet, and seeing the button helps them.",
    "A whole part of the page is closed to the user.",
  ],
  avoidWhen: [
    { when: "The action is running.", use: "Button with pending." },
    { when: "A form is not complete.", use: "A working button that shows what is missing with FieldError." },
    { when: "The user must not know that the action exists.", use: "Nothing. Leave the button out." },
    { when: "A field cannot be changed.", use: "FieldDescription with the reason." },
  ],
  parts: [
    {
      name: "Blocked",
      description:
        "Wraps one Button, given as render. While when is true it keeps the focus, is announced as disabled, and does nothing but say why.",
    },
    { name: "BlockedReason", description: "One sentence: what is missing, and who can change it." },
    {
      name: "BlockedAction",
      description:
        "The one thing the user can do about it, such as asking for access or going to the missing field. Takes the props of Button.",
    },
    {
      name: "BlockedSection",
      description: "Stands in for a whole part of the page. Takes a title, a reason and an action.",
    },
  ],
  variants: [],
  accessibility: [
    "The reason opens on hover, on keyboard focus and on touch, and is the description of the button.",
    'Give the reason and the way out: "Needs approval from Legal" with "Ask for approval".',
    "The app decides whether to say what is hidden. When the content itself is secret, do not name it.",
  ],
  examples: [
    {
      title: "Publishing needs an approval",
      kind: "good",
      code: `${imports}

export function Publish({ approved, publish, ask }: { approved: boolean; publish: () => void; ask: () => void }) {
  return (
    <Blocked when={!approved} render={<Button onClick={publish}>Publish</Button>}>
      <BlockedReason>Legal has to approve this page first.</BlockedReason>
      <BlockedAction onClick={ask}>Ask for approval</BlockedAction>
    </Blocked>
  )
}`,
    },
    {
      title: "A gray button that says nothing",
      kind: "bad",
      violates: "disabled-reason",
      code: `import { Button } from "@/components/ui/button"

export function Publish({ approved, publish }: { approved: boolean; publish: () => void }) {
  return <Button disabled={!approved} onClick={publish}>Publish</Button>
}`,
    },
  ],
  checks: ["disabled-reason", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "empty", "popover", "theme"],
  screen: { unavailable: "Only the app knows what the user may do, so it blocks actions by itself." },
  changelog: [
    { version: "0.1.1", notes: "A button that its own press has blocked gives the reason on hover, too." },
    { version: "0.1.0", notes: "First version." },
  ],
})
