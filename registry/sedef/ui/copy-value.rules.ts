import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "copy-value",
  title: "Copy Value",
  kind: "component",
  group: "Display",
  version: "0.3.0",
  tier: "free",
  summary: "A value that people carry to another program. One press copies it, in the form that the other side needs.",
  keywords: [
    "copy to clipboard",
    "copy button",
    "clipboard",
    "copy field",
    "iban",
    "snippet",
    "click to copy",
    "url",
    "external link",
  ],
  useWhen: [
    "A bank account, a reference or a tracking number is typed again somewhere else.",
    "It is read in one form and needed in another, such as an IBAN in groups of four.",
    "Several values are needed at once. Use CopyButton with all of them.",
    "A whole address is shown, such as a page that an agent watches. Use LinkValue.",
  ],
  avoidWhen: [
    { when: "The value can be changed here.", use: "Input." },
    { when: "It is a link for other people.", use: "Share." },
  ],
  parts: [
    {
      name: "CopyValue",
      description:
        "A value that people carry elsewhere. The whole row copies it. If the browser refuses, it is marked, ready for the keyboard.",
    },
    {
      name: "CopyButton",
      description:
        "Copies something that is not shown beside it, such as all rows at once. Its icon says that it worked.",
    },
    {
      name: "LinkValue",
      description:
        "An address that people open, or carry elsewhere. It is never cut, so that its end cannot hide where it leads. Only http and https become a link. Without a value, labels.making stands there. labels.share adds a button that hands it to another app, on devices that can.",
    },
  ],
  variants: [
    { prop: "copies", value: '"DE89370400440532013000"', meaning: "What is copied, when that is not what is read." },
    {
      prop: "marked",
      value: "true",
      meaning:
        "Of CopyValue: always shows the mark for copying, where the value is there for nothing else, such as a command.",
    },
    {
      prop: "canOpen",
      value: "false",
      meaning:
        "Of LinkValue: an address that works only once, such as an invitation. It stays text, and one press marks all of it.",
    },
    {
      prop: "lines",
      value: "2",
      meaning:
        "Of LinkValue: keeps this many lines free for an address that is still made, so that nothing moves when it comes.",
    },
    {
      prop: "copyable",
      value: "false",
      meaning: "Of LinkValue: leaves its button out where the page has a CopyButton of its own for it.",
    },
    { prop: "bare", value: "true", meaning: "Of LinkValue: leaves the name out where a heading says it already." },
    { prop: "secret", value: "true", meaning: "Shows dots in place of the value. It can still be copied." },
  ],
  accessibility: [
    'labels.copy names the row, such as "Copy IBAN". Whether it worked is said aloud.',
    "When the browser refuses, the copy key of the keyboard copies the same text, so labels.refused must say which one it is.",
  ],
  examples: [
    {
      title: "The account of a supplier",
      kind: "good",
      code: `import { CopyButton, CopyValue } from "@/components/ui/copy-value"

const labels = { copy: (name: string) => \`Copy \${name}\`, copied: "Copied", refused: (keys: string) => \`Press \${keys}\` }

export function Account({ holder, iban }: { holder: string; iban: string }) {
  return (
    <div>
      <CopyValue name="Holder" value={holder} labels={labels} />
      <CopyValue name="IBAN" value={iban} copies={iban.replaceAll(" ", "")} labels={labels} />
      <CopyButton text={\`\${holder}\\n\${iban}\`} labels={labels}>Copy all</CopyButton>
    </div>
  )
}`,
    },
    {
      title: "An icon to aim at, without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { CopyIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"

export function Account({ iban }: { iban: string }) {
  return (
    <p>
      {iban}
      <Button variant="ghost" size="icon" onClick={() => navigator.clipboard.writeText(iban)}><CopyIcon /></Button>
    </p>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button"],
  lib: ["shortcut", "use-copy"],
  screen: {
    parts: [
      {
        name: "CopyValue",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, maxLength: 30, description: "What the value is, such as IBAN." },
          value: { type: "text", required: true, description: "The value as it is read." },
          copies: { type: "text", description: "What is copied, when that is not what is read." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.3.0",
      notes:
        "CopyValue: marked always shows the mark for copying, where the value is there for nothing else, such as a command.",
    },
    {
      version: "0.2.0",
      notes:
        "LinkValue: lines keeps room for an address that is still made, and copyable={false} leaves its button out.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
