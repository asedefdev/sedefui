import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "phone-field",
  title: "Phone Field",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary:
    "A phone number and its country in one field. A number pasted in any form falls into its place, and its code finds the country.",
  keywords: [
    "phone input",
    "phone number",
    "telephone",
    "mobile number",
    "country code",
    "dial code",
    "international number",
    "tel input",
    "E.164",
  ],
  useWhen: [
    "Somebody writes a number that will be called or gets a message, and it may be from any country.",
    "Numbers are pasted from mails and signatures, where each one is written in its own way.",
  ],
  avoidWhen: [
    {
      when: "Only mobile numbers of one country are allowed.",
      use: "Masked Input with turkishMobileMask or digitsMask.",
    },
    { when: "The code that was sent to the phone is typed.", use: "One-time Code." },
    { when: "The number is only read, or copied to be called.", use: "Copy Value." },
  ],
  parts: [
    {
      name: "PhoneField",
      description:
        "A phone number and its country in one field. What is typed or pasted, in any form, falls into its place, and its code finds the country.",
    },
  ],
  variants: [
    {
      prop: "home",
      value: '"TR"',
      meaning: "Where a number without a code belongs. 0532 becomes +90 532 there. It is also the country at first.",
    },
    { prop: "help", value: '"Called when the gate opens"', meaning: "Gives its place to the name of the country." },
    {
      prop: "error",
      value: '"This number belongs to another supplier"',
      meaning: "What only the app can know. Whether the digits fit the country, the field says itself.",
    },
  ],
  accessibility: [
    "label names the number. The button with the code has a name of its own, with the country in it.",
    "A code can be typed in front of the number, so nobody has to open the list.",
    "The name of the country is read out with the field, so a wrong code is heard.",
    "There are no flags. A country has a name in every language, and that is what people look for.",
  ],
  examples: [
    {
      title: "Who to call about an invoice",
      kind: "good",
      code: `import * as React from "react"
import { PhoneField } from "@/components/ui/phone-field"

const labels = {
  country: (name: string) => \`Country, \${name}\`,
  search: "Country or code",
  none: "No country has this name or code",
  wrong: (country: string, least: number, most: number) =>
    \`Numbers in \${country} have \${least === most ? least : \`\${least} to \${most}\`} digits\`,
  unknown: "No country has this code",
}

export function Contact() {
  const [phone, setPhone] = React.useState("")
  return (
    <PhoneField
      label="Who to call about the invoice"
      value={phone}
      onValueChange={setPhone}
      home="TR"
      locale="en"
      labels={labels}
      autoComplete="off"
    />
  )
}`,
    },
    {
      title: "The code in a field of its own, without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"
import { PhoneField, type PhoneFieldProps } from "@/components/ui/phone-field"

export function Contact(props: PhoneFieldProps) {
  return (
    <form>
      <Input placeholder="+90" />
      <PhoneField {...props} />
    </form>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react"],
  registryDependencies: ["combobox", "field", "theme"],
  lib: ["masks", "names", "phones", "shaped-input", "use-field-value"],
  screen: {
    unavailable: "It needs labels with functions. For a number that an agent asks for, use Input.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
