import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "scan-field",
  title: "Scan Field",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Codes that are read one after the other. Each falls into its line, and too many, read before and not expected are told apart in words and by sound.",
  keywords: [
    "barcode",
    "QR code",
    "hand scanner",
    "goods in",
    "picking",
    "stocktaking",
    "inventory count",
    "serial number",
    "delivery note",
    "warehouse",
  ],
  useWhen: [
    "Boxes, parts or tickets are read with a scanner and compared with what was expected.",
    "Somebody works with gloves or far from the screen, and has to know at once whether the last code was right.",
  ],
  avoidWhen: [
    { when: "One code is typed, such as from a message.", use: "One Time Code." },
    { when: "Something is looked up by its number.", use: "Command or Combobox." },
    { when: "The answers are not codes, but yes, no or a number.", use: "Checklist." },
  ],
  parts: [
    {
      name: "ScanField",
      description:
        "Codes that are read one after the other. Each falls into its line, and what nobody expected is said at once. The app keeps the scans, adds each one at once and marks it as unsent until the server has it.",
    },
  ],
  variants: [
    {
      prop: "lines",
      value: "unique",
      meaning: "Every piece has a code of its own. The same code twice is not counted, and it is said.",
    },
    {
      prop: "camera",
      value: "true",
      meaning: "Offers the camera where the browser can read codes with it. Elsewhere there is no button.",
    },
    {
      prop: "sound",
      value: "true",
      meaning: "One short tone for right, two for too many, a low one for not expected.",
    },
  ],
  accessibility: [
    "A scanner is heard wherever the focus is, except in another field. It is told from a person by its speed.",
    "The last code, what it meant and the new count are read out.",
    "Right and wrong are told apart in words first. The dark plate and the tones only repeat them.",
    "Writing the code by hand and Enter does the same as a scan.",
    "The last scan can always be taken back.",
  ],
  examples: [
    {
      title: "Goods in at the gate",
      kind: "good",
      code: `import { type Scan, ScanField, type ScanFieldLabels, type ScanLine, type ScanSource } from "@/components/ui/scan-field"

const labels: ScanFieldLabels = {
  field: "Scan, or write a code",
  ready: "Scan the first box",
  hint: "It does not matter where the cursor is.",
  count: (count, expected) => \`\${count} of \${expected}\`,
  verdict: (kind, left) =>
    ({
      right: left > 0 ? \`Right, \${left} to go\` : "Right, that was the last one",
      extra: \`\${-left} more than on the note\`,
      twice: "This one was read before, and is not counted",
      unknown: "Not on the note. Put it aside.",
    })[kind],
  undo: "Take back",
  unknown: "Not on the note",
  unsent: (count) => \`\${count} scans wait on this phone for a network\`,
  camera: "Camera",
  cameraOff: "Camera off",
  cameraRefused: "The camera is not allowed here. The scanner works without it.",
}

export function GoodsIn({ lines, scans, add, remove }: { lines: ScanLine[]; scans: Scan[]; add: (code: string, by: ScanSource) => void; remove: (scan: string) => void }) {
  return (
    <ScanField
      label="Delivery note LS 7710"
      lines={lines}
      scans={scans}
      onScan={add}
      onUndo={remove}
      camera
      sound
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw field for the scanner",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { ScanField, type ScanFieldProps } from "@/components/ui/scan-field"

export function GoodsIn({ read, ...props }: ScanFieldProps & { read: (code: string) => void }) {
  return (
    <div>
      <input autoFocus aria-label="Code" onBlur={(event) => read(event.target.value)} />
      <ScanField {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme", "unfold"],
  lib: ["plate", "scan", "time"],
  screen: { unavailable: "It listens to a scanner in somebody's hand. An agent has nothing to read there." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
