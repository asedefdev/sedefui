import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "signature",
  title: "Signature",
  kind: "component",
  group: "Process",
  version: "0.1.1",
  tier: "pro",
  summary:
    "A name under a document, drawn by hand or written. It says who signed which version and when, and falls away when the document changes.",
  keywords: ["sign", "e-signature", "autograph", "ink", "pen", "delivery receipt", "handover", "consent", "initials"],
  useWhen: [
    "Somebody confirms with their name that they received, read or accepted something.",
    "It has to be clear later which version of a document was signed.",
  ],
  avoidWhen: [
    { when: "Several people decide one after the other.", use: "Approval Path." },
    { when: "A tick is enough.", use: "Checkbox or Checklist." },
    {
      when: "The law asks for a certain kind of signature.",
      use: "A signing service. This part shows and keeps a drawing, and proves nothing about the person.",
    },
  ],
  parts: [
    {
      name: "Signature",
      description:
        "A name under a document, drawn by hand or written. It belongs to one version, and falls away when the document changes. onSign gives the drawing as an SVG path in a box of 600 by 240, and the app adds the time and the version.",
    },
  ],
  variants: [
    { prop: "value", value: "null", meaning: "The place is open for a signature." },
    {
      prop: "version",
      value: "another than in value",
      meaning: "The document was changed after it was signed. The signature falls away, and it is said.",
    },
  ],
  accessibility: [
    "People who cannot draw write their name. It becomes a drawing too, so nobody is treated differently later.",
    "Who signed, when and which version is text beside the picture, and the picture has a name.",
    "That a signature fell away is read out in words.",
    "When it could not be saved, the drawing stays.",
  ],
  examples: [
    {
      title: "Under a delivery note",
      kind: "good",
      code: `import { Signature, type SignatureDraft, type SignatureLabels, type SignatureValue } from "@/components/ui/signature"

const labels: SignatureLabels = {
  way: "How to sign",
  drawn: "Draw",
  written: "Write",
  here: "Sign here with a finger or the mouse",
  hereWritten: "The name appears here",
  name: "First and last name",
  undo: "Undo",
  clear: "Clear",
  sign: "Sign",
  signed: (day, time, version) => \`\${day}, \${time}, for version \${version}\`,
  changed: (name, signed, now) => \`The note was changed after \${name} signed version \${signed}. Please sign version \${now}.\`,
  remove: "Take back",
  unsent: "It is on this phone and is not sent yet.",
  failed: "It was not saved. The signature is still here, please try again.",
  picture: (name) => \`Signature of \${name}\`,
}

export function Received({ value, version, save }: { value: SignatureValue | null; version: string; save: (draft: SignatureDraft) => Promise<void> }) {
  return (
    <Signature label="Received by" value={value} version={version} onSign={save} locale="en-GB" labels={labels} />
  )
}`,
    },
    {
      title: "A raw field for the name",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Signature, type SignatureProps } from "@/components/ui/signature"

export function Received({ rename, ...props }: SignatureProps & { rename: (name: string) => void }) {
  return (
    <div>
      <input aria-label="Name" onChange={(event) => rename(event.target.value)} />
      <Signature {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "input", "segmented-control", "theme", "unfold"],
  lib: ["pen", "plate", "time"],
  screen: { unavailable: "Only a person signs. An agent must never offer to do it." },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
