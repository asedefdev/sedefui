import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sign-off",
  title: "Sign Off",
  kind: "component",
  group: "Process",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Two people sign the same thing. The second one sees what the first one saw, and nobody can sign what has changed in between.",
  keywords: [
    "four eyes",
    "two person rule",
    "dual control",
    "second signature",
    "countersign",
    "payment release",
    "hold to confirm",
    "segregation of duties",
  ],
  useWhen: [
    "Something needs two signatures, such as a payment run, a contract or a change of an account.",
    "What is signed can still change between the first signature and the second.",
  ],
  avoidWhen: [
    { when: "One person decides alone.", use: "Decision Card or Alert Dialog." },
    { when: "Several people sign one after the other, and the way matters.", use: "Approval Path." },
    { when: "It lists who has read something.", use: "A table." },
  ],
  parts: [
    {
      name: "SignOff",
      description:
        "Two people sign the same thing. The second one sees what the first one saw, and nobody can sign what has changed in between. Give a fact was when it is not what the first one saw. When the first one is asked to look again, leave out first.at until there is a new signature.",
    },
    {
      name: "HoldButton",
      description:
        "A Button for what cannot be taken back lightly. It has to be held for a moment, with the pointer, Space or Enter. A screen reader signs with one press, because it cannot hold.",
    },
  ],
  variants: [
    { prop: "pending", value: "true", meaning: "The app writes it down, and nothing can be pressed twice." },
    {
      prop: "onSign",
      value: "undefined",
      meaning: "Whoever looks at it may not sign it, and only sees where it stands.",
    },
  ],
  accessibility: [
    "What has changed is said in words and with the old value. The color comes on top.",
    "When one button takes the place of another, the focus goes to the new one.",
    "The app compares the facts on the server, at the moment of the second signature.",
    "The two are never the same person. Check that on the server.",
    "Offer onUndo only as long as it is true, such as until the bank has it.",
  ],
  examples: [
    {
      title: "A payment run with two signatures",
      kind: "good",
      code: `import { SignOff, type SignedFact, type Signer, type SignOffLabels } from "@/components/ui/sign-off"

interface PaymentRun {
  facts: SignedFact[]
  first: Signer
  second: Signer
}

export function PaymentSignOff({
  run,
  labels,
  sign,
  ask,
}: {
  run: PaymentRun
  labels: SignOffLabels
  sign: () => void
  ask: () => void
}) {
  return (
    <SignOff
      title="Payment run of 29 December"
      facts={run.facts}
      first={run.first}
      second={run.second}
      onSign={sign}
      onAsk={ask}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A second signature that nothing holds up",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { Button } from "@/components/ui/button"

export function PaymentRelease({ release }: { release: () => void }) {
  return <Button variant="destructive" onClick={release}>Delete the old run and pay</Button>
}`,
    },
  ],
  checks: ["confirm-destructive"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  screen: { unavailable: "A signature is given by a person, on a page that the app has made for it." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
