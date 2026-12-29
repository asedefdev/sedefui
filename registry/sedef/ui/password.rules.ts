import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "password",
  title: "Password",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary:
    "A password. What a new one needs is said before it is typed, and each rule is ticked as it is met. It covers itself again when it is left.",
  keywords: [
    "password input",
    "show password",
    "reveal",
    "new password",
    "password rules",
    "strength",
    "sign in",
    "login",
    "caps lock",
  ],
  useWhen: [
    "Somebody signs in with a password.",
    'Somebody makes a new one. Pass rules, and autoComplete="new-password", so that a password manager offers one.',
  ],
  avoidWhen: [
    {
      when: "The secret is shown once and then copied, such as an API key.",
      use: "Access Keys, or Copy Value with secret.",
    },
    { when: "It is a code from a phone.", use: "One-Time Code." },
    { when: "Somebody only has to confirm something.", use: "Two-Step Button." },
  ],
  parts: [
    {
      name: "Password",
      description:
        "A password. Its rules are said before it is typed, and each is ticked as it is met. It covers itself again when it is left.",
    },
  ],
  variants: [
    {
      prop: "rules",
      value: '[{ name: "12 characters", isMet: (text) => text.length >= 12 }]',
      meaning: "What a new one needs. There is no bar that calls a password weak or strong. It says what is missing.",
    },
    {
      prop: "error",
      value: '"That is not the password. 3 tries left"',
      meaning: "Say what is wrong, and what happens next.",
    },
    {
      prop: "aside",
      value: '<a href="/forgot">Forgot it?</a>',
      meaning: "Stands at the end of the line with the label.",
    },
  ],
  accessibility: [
    "label names it. The button that shows the password says what it will do.",
    "Every rule says whether it is met, also to a screen reader. That Caps Lock is on is read out.",
    "Never keep people from pasting. A password manager does that for them.",
  ],
  examples: [
    {
      title: "Sign in",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Password } from "@/components/ui/password"

const labels = { show: "Show the password", hide: "Cover the password", capsLock: "Caps Lock is on" }

export function SignIn({ error, signIn }: { error?: string; signIn: (data: FormData) => void }) {
  return (
    <form action={signIn} className="flex flex-col gap-4">
      <Password label="Password" name="password" required error={error} labels={labels} />
      <Button type="submit">Sign in</Button>
    </form>
  )
}`,
    },
    {
      title: "A second field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"
import { Password } from "@/components/ui/password"

const labels = { show: "Show the password", hide: "Cover the password", capsLock: "Caps Lock is on" }

export function SignIn() {
  return (
    <form>
      <Input type="email" placeholder="you@company.com" />
      <Password label="Password" labels={labels} />
    </form>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["field", "theme"],
  lib: ["use-field-value"],
  screen: { unavailable: "An agent never asks for a password." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
