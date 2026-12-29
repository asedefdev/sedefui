import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "masked-input",
  title: "Masked Input",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary:
    "A number with a fixed shape, such as an IBAN. The whole shape is there from the start, and what is pasted falls into its places.",
  keywords: [
    "input mask",
    "iban input",
    "phone input",
    "formatted input",
    "pattern input",
    "bank account",
    "check digit",
    "national id",
  ],
  useWhen: [
    "The number always has the same shape: a bank account, a phone number, an identity number.",
    "People copy it from somewhere else, with spaces, dots or a word before it.",
    "It carries check digits, so that a mistake is found before it is sent.",
  ],
  avoidWhen: [
    { when: "It is an amount.", use: "Money Field." },
    { when: "It is a quantity.", use: "Number Field." },
    { when: "It is a code that was sent to a phone.", use: "One-Time Code." },
    { when: "Its form differs from case to case, such as the number of an invoice.", use: "Input." },
  ],
  parts: [
    {
      name: "MaskedInput",
      description:
        "A number with a fixed shape. All of it is there from the start, and what is typed or pasted, in any form, falls into its places.",
    },
  ],
  variants: [
    {
      prop: "mask",
      value: 'ibanMask("TR")',
      meaning: "An IBAN of any country. TR is the shape that stands there before the country is known.",
    },
    { prop: "mask", value: "turkishMobileMask, turkishIdentityMask", meaning: "Two numbers of Türkiye." },
    {
      prop: "mask",
      value: 'digitsMask("00/0000")',
      meaning:
        "A shape of your own. A 0 is a digit, and everything else stands between them. check says whether a complete one is right.",
    },
    { prop: "lead", value: '"+90"', meaning: "Stands before it and is not typed." },
    {
      prop: "error",
      value: '"This account is closed"',
      meaning:
        "What only the app knows. What the shape and the check digits say comes by itself, once somebody has left the field.",
    },
  ],
  accessibility: [
    "label names it. How many digits are left is only seen. What is wrong is read out when it is said.",
    "The value and the form get the number without the marks of the shape.",
    "Nothing is said to be wrong while somebody is still typing.",
  ],
  examples: [
    {
      title: "The account of a supplier",
      kind: "good",
      code: `import * as React from "react"
import { ibanMask } from "@/lib/masks"
import { MaskedInput } from "@/components/ui/masked-input"

const labels = {
  left: (many: number) => \`\${many} left\`,
  missing: (many: number) => \`\${many} are missing\`,
  wrong: "A digit is wrong, or two are swapped",
  right: "The check digits are right",
}

export function Account({ save }: { save: (iban: string) => void }) {
  const [iban, setIban] = React.useState("")
  return (
    <form onSubmit={() => save(iban)}>
      <MaskedInput label="IBAN" mask={ibanMask("DE")} value={iban} onValueChange={setIban} locale="en" labels={labels} help="Paste it in any form" inputMode="text" />
    </form>
  )
}`,
    },
    {
      title: "An input built by hand beside it",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { ibanMask } from "@/lib/masks"
import { MaskedInput } from "@/components/ui/masked-input"

const labels = {
  left: (many: number) => \`\${many} left\`,
  missing: (many: number) => \`\${many} are missing\`,
  wrong: "A digit is wrong, or two are swapped",
  right: "The check digits are right",
}

export function Account() {
  return (
    <form>
      <MaskedInput label="IBAN" mask={ibanMask("DE")} locale="en" labels={labels} />
      <input name="holder" placeholder="Holder" />
    </form>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["field", "theme"],
  lib: ["masks", "shaped-input", "use-field-value"],
  screen: { unavailable: "It needs a mask, which is code. For a value that an agent asks for, use Input." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
