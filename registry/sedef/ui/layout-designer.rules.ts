import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "layout-designer",
  title: "Layout Designer",
  kind: "component",
  group: "Build",
  version: "0.1.1",
  tier: "pro",
  summary: "Fields are pulled to where they belong on the page, and a phone beside them shows what they become there.",
  keywords: [
    "form builder",
    "form designer",
    "drag and drop form",
    "page layout",
    "arrange fields",
    "custom form",
    "layout editor",
    "low code",
    "no code",
  ],
  useWhen: [
    "Each company or team wants its own form: other fields, another order, other sections.",
    "The people who arrange it are no designers, so what comes out has to be right on every screen by itself.",
  ],
  avoidWhen: [
    { when: "The form is the same for everybody.", use: "Form Section, written in code." },
    { when: "Only an order has to be made.", use: "Sort List." },
    { when: "Columns of a table are shown and hidden.", use: "The columns menu of the Data Table." },
    { when: "The field does not exist yet.", use: "Field Designer first." },
  ],
  parts: [
    {
      name: "LayoutDesigner",
      description:
        "A form that is put together by hand. Fields are pulled to their place, and the phone beside it shows what becomes of them there.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: "{ sections, wide }",
      meaning: "The order of the fields in each section, and those that take a whole line.",
    },
    {
      prop: "fields[].required",
      value: "true",
      meaning: "The form cannot be sent without it. Off the form it says so in amber.",
    },
  ],
  accessibility: [
    "With labels.sections, people add sections, write their titles in place, and remove them. The fields of a removed one go back to the tray, and the last section stays.",
    "The arrow keys move a field, also from one section to the next. Delete takes it off the form, and from the tray an arrow puts it back.",
    "Every move is read out, and the focus stays on the field.",
    "On a touch screen a field is pulled by its grip, and a finger scrolls everywhere else. Escape puts it back.",
    "The form on the phone follows from the order. Nobody has to design it a second time.",
    "Keep the change as a draft and put it before everybody with Publish.",
  ],
  examples: [
    {
      title: "The form for a new invoice",
      kind: "good",
      code: `import * as React from "react"
import { type FormLayout, LayoutDesigner, type LayoutDesignerLabels, type LayoutField } from "@/components/ui/layout-designer"

const labels: LayoutDesignerLabels = {
  field: (name) => \`\${name}. The arrow keys move it, Delete takes it off the form.\`,
  required: "needed",
  makeWide: (name) => \`Give \${name} the whole line\`,
  makeHalf: (name) => \`Make \${name} half as wide\`,
  empty: "Pull a field here",
  left: (count) => \`\${count} not on the form\`,
  phone: "On a phone",
  screens: (screens) => \`\${screens} screens long on a phone\`,
  moved: (name, place, section) => \`\${name}, place \${place} in \${section}\`,
  off: (name) => \`\${name} is no longer on the form\`,
  sections: {
    title: "Title of the section",
    add: "Add a section",
    fresh: "New section",
    remove: (name) => \`Remove \${name}. Its fields go back to the tray.\`,
    removed: (name) => \`\${name} is removed\`,
  },
}

export function InvoiceForm({ fields, start, saveDraft }: { fields: LayoutField[]; start: FormLayout; saveDraft: (layout: FormLayout) => void }) {
  const [layout, setLayout] = React.useState(start)
  return (
    <LayoutDesigner
      title="New invoice"
      fields={fields}
      value={layout}
      onValueChange={(next) => { setLayout(next); saveDraft(next) }}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that empties it",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { LayoutDesigner, type LayoutDesignerProps } from "@/components/ui/layout-designer"

export function InvoiceForm(props: LayoutDesignerProps) {
  return (
    <div>
      <button onClick={() => props.onValueChange({ sections: [], wide: [] })}>Start again</button>
      <LayoutDesigner {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["carry", "pull", "rove", "use-size"],
  screen: {
    unavailable:
      "It changes the form for everybody. An agent may propose a layout, and a person puts it before others.",
  },
  changelog: [
    { version: "0.1.1", notes: "With labels.sections, people add sections, write their titles, and remove them." },
    { version: "0.1.0", notes: "First version." },
  ],
})
