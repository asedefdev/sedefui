import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "one-time-code",
  title: "One-Time Code",
  kind: "component",
  group: "Input",
  version: "0.1.2",
  tier: "free",
  summary:
    "A code from a phone or a mail. It is checked when it is complete, and it says how many tries are left and when another code can be sent.",
  keywords: [
    "otp",
    "verification code",
    "pin input",
    "two factor",
    "2fa",
    "sms code",
    "authenticator",
    "six digit code",
  ],
  useWhen: [
    "Somebody proves with a short code that a phone or a mail address is theirs.",
    "A payment or a sign-in needs a second step.",
  ],
  avoidWhen: [
    { when: "The number has a fixed shape and is kept, such as an IBAN.", use: "Masked Input." },
    { when: "It is a password.", use: "Password." },
    { when: "Somebody only has to press twice, so that nothing happens by accident.", use: "Two-Step Button." },
  ],
  parts: [
    {
      name: "OneTimeCode",
      description:
        "A code from the phone. It lies on one bed in groups, the plate waits where the next digit goes, and it is checked when it is complete.",
    },
  ],
  variants: [
    {
      prop: "groups",
      value: "[3, 3]",
      meaning: "How the digits stand together. Write the code in the message in the same way.",
    },
    {
      prop: "onCheck",
      value: "async (code) => boolean",
      meaning:
        "Asks the server. false lets the code stand for a moment, so that it can be compared with the phone. When the promise is rejected, the code stays and Enter asks again.",
    },
    { prop: "tries", value: "2", meaning: "How many are left, as the server says. With 0 only a new code helps." },
    {
      prop: "resendAt",
      value: "Date.now() + 30000",
      meaning: "When another code can be asked for. The button counts down to it.",
    },
  ],
  accessibility: [
    "label names all of it, and labels.digit each place.",
    "A phone offers the code from the message, and a pasted code fills every place, with or without spaces.",
    "What happens is read out: that it is checked, that it was wrong, how many tries are left.",
    "Say beside it where the code was sent, with only the last digits of the number.",
  ],
  examples: [
    {
      title: "The second step of a sign-in",
      kind: "good",
      code: `import { OneTimeCode } from "@/components/ui/one-time-code"

const labels = {
  digit: (place: number, of: number) => \`Digit \${place} of \${of}\`,
  help: "It is checked when it is complete",
  checking: "Checking",
  wrong: (tries?: number) => \`That code was not right. \${tries} left\`,
  locked: "That was the last try. Ask for a new code",
  failed: "It could not be checked. Press Enter to try again",
  right: "Right. You are in",
  resend: "Send a new code",
  resendIn: (time: string) => \`New code in \${time}\`,
}

export function SecondStep({ phone, tries, resendAt, check, resend }: { phone: string; tries: number; resendAt: number; check: (code: string) => Promise<boolean>; resend: () => void }) {
  return (
    <div>
      <p>Sent to {phone}</p>
      <OneTimeCode label="Code from your phone" onCheck={check} tries={tries} resendAt={resendAt} onResend={resend} labels={labels} autoFocus />
    </div>
  )
}`,
    },
    {
      title: "A button to check what is checked by itself, built by hand",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { OneTimeCode } from "@/components/ui/one-time-code"

const labels = {
  digit: (place: number, of: number) => \`Digit \${place} of \${of}\`,
  help: "It is checked when it is complete",
  checking: "Checking",
  wrong: (tries?: number) => \`That code was not right. \${tries} left\`,
  locked: "That was the last try. Ask for a new code",
  failed: "It could not be checked. Press Enter to try again",
  right: "Right. You are in",
  resend: "Send a new code",
  resendIn: (time: string) => \`New code in \${time}\`,
}

export function SecondStep({ check }: { check: (code: string) => Promise<boolean> }) {
  return (
    <div>
      <OneTimeCode label="Code from your phone" onCheck={check} labels={labels} />
      <button>Check</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "theme"],
  lib: ["plate", "use-now"],
  screen: { unavailable: "An agent never asks for a code that was sent to a person." },
  changelog: [
    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes:
        "The plate keeps the same distance from the bed at both ends, and it is there from the start with autoFocus. The bed is as wide as the fields around it.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
