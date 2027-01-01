import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sensitive",
  title: "Sensitive",
  kind: "component",
  group: "Trust",
  version: "0.1.0",
  tier: "pro",
  summary: "Private values that lie covered. To open one takes a reason, leaves a trace, and lasts only a while.",
  keywords: [
    "masked value",
    "reveal",
    "show and hide",
    "personal data",
    "pii",
    "secret",
    "privacy",
    "redacted",
    "bank account",
    "break glass",
    "shoulder surfing",
    "mask personal data",
  ],
  useWhen: [
    "A screen holds something that most people do not need most of the time, such as a bank account, a salary or an identity number.",
    "It has to be known later who looked at it, and why.",
  ],
  avoidWhen: [
    { when: "Somebody types a password.", use: "Input, with type password." },
    { when: "A value is only copied, and nobody has to know.", use: "Copy Value, with secret." },
    { when: "The person must never see it.", use: "Nothing. Do not send it, and do not say that it is there." },
    { when: "It is a key for a program.", use: "Access Keys." },
  ],
  parts: [
    {
      name: "Sensitive",
      description:
        "The covered values, and below them who opened one before. It never holds a value that is not open: onOpen hands one over after a reason was chosen, and it is dropped as soon as it is covered.",
    },
  ],
  variants: [
    {
      prop: "onOpen",
      value: "a promise with the value",
      meaning:
        "Write the name and the reason down on the server first, then hand the value over. When it is rejected, nothing is shown and labels.failed says so.",
    },
    {
      prop: "secrets[].hint",
      value: "the last four",
      meaning: "May be seen by everybody, so that nobody opens the wrong one.",
    },
    { prop: "secrets[].locked", value: "a reason", meaning: "This person may not open it. There is no button." },
    { prop: "seconds", value: "20", meaning: "How long it stays open. The time is said beside the name." },
    { prop: "onCopy", value: "left out", meaning: "Nothing can be copied." },
    { prop: "looks", value: "left out", meaning: "The trace is kept, but not shown here." },
  ],
  accessibility: [
    "The value is read out when it opens. While it is covered, it is not in the page at all, so no screen reader, no search and no developer tool finds it.",
    "The component never gets a value before it is open. Do not put it into a prop, a title or the data of the page either: whatever the browser has, somebody can read.",
    "It is covered when the time is up, when it is pressed, and at once when the tab goes to the background. A value that arrives after that is thrown away.",
    "Open and Cover lie in one place, and the focus stays there.",
    "The dots are always the same, so they do not give away how long the value is.",
  ],
  examples: [
    {
      title: "The bank account of a person",
      kind: "good",
      code: `import { type SecretLook, Sensitive, type SensitiveLabels } from "@/components/ui/sensitive"

const labels: SensitiveLabels = {
  open: "Open", cover: "Cover", copy: (name) => \`Copy \${name}\`, copied: "Copied. That was written down too.",
  ask: "What do you need it for?", note: (seconds) => \`Your name and the reason are written down. It is covered again after \${seconds} seconds.\`,
  left: (seconds) => \`\${seconds} seconds left\`, failed: "It could not be opened", looks: (count) => \`Opened \${count} times this month\`,
}
interface Props { person: string; looks: SecretLook[]; open: (field: string, reason: string) => Promise<string>; copied: (field: string) => void }

export function PrivatePart({ looks, open, copied }: Props) {
  return (
    <Sensitive
      secrets={[{ id: "iban", name: "Bank account", hint: "4471" }]} reasons={["Payment check", "Audit"]}
      onOpen={open} onCopy={copied} looks={looks} labels={labels}
    />
  )
}`,
    },
    {
      title: "Red dots",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Sensitive, type SensitiveProps } from "@/components/ui/sensitive"

export function PrivatePart(props: SensitiveProps) {
  return <Sensitive {...props} className="[&_dd]:bg-[#fee2e2]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "popover", "rolling-number"],
  lib: ["use-copy", "use-now"],
  screen: { unavailable: "An agent must never put private data on a screen or offer to open it." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
