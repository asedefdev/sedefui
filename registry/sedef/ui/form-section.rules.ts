import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "form-section",
  title: "Long Form",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "Many fields in sections, with what is still missing and the line that saves them in one place, so nobody has to search for either.",
  keywords: [
    "long form",
    "form layout",
    "multi section form",
    "settings form",
    "required fields",
    "missing fields",
    "form navigation",
  ],
  useWhen: [
    "There are so many fields that they do not fit on the screen, such as for a new supplier.",
    "A page of settings needs blocks with a heading and one sentence, and nothing to save. FormSection does only that.",
    "People fill them in pieces and have to know what is still missing.",
  ],
  avoidWhen: [
    { when: "It has fewer than about eight fields.", use: "A form with Field." },
    { when: "One step depends on the one before.", use: "Stepper." },
    { when: "Changes to a page that is already there wait to be saved.", use: "Unsaved Changes." },
  ],
  parts: [
    {
      name: "FormSection",
      description:
        "A heading, one sentence and what belongs to them, with nothing to save. Fields in it stand side by side when there is room. Use it alone for a block of settings that are saved at once, or for anything else that needs a heading.",
    },
    {
      name: "SectionedForm",
      description:
        "Many fields in sections, with what is still missing and the line that saves them in one place, so nobody has to search for either. Each section holds Fields. It finds out by itself which controls carry required and are empty. onSave is called only when nothing is missing.",
    },
    {
      name: "FormNeed",
      description:
        "Stands in a FieldLabel and says whether the field may stay empty, and that it is missing once somebody tried to save. name is the name of the control.",
    },
  ],
  variants: [
    { prop: "state", value: "open", meaning: "Something can be filled in and saved." },
    { prop: "state", value: "saving", meaning: "The app sends it. The button waits." },
    {
      prop: "state",
      value: "saved",
      meaning: "It is done, and labels.after says what happens next. Go back to open when somebody changes something.",
    },
  ],
  accessibility: [
    "The button is never closed because something is missing. It goes to the first field that is, and the focus goes along.",
    "What is missing is counted in words, and read out when it changes.",
    'Two fields stand side by side when there is room. Give a wide one className="col-span-full".',
    "It is as tall as its place says, with a height in className. The sections scroll in it.",
    "It only knows whether a field is empty. Say what is wrong with a value with FieldError, and check everything on the server.",
  ],
  examples: [
    {
      title: "A new supplier",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { FormNeed, SectionedForm } from "@/components/ui/form-section"
import { Input } from "@/components/ui/input"

const labels = {
  sections: "Sections",
  complete: "complete",
  missing: (fields: number, sections: number) => \`\${fields} missing in \${sections} sections\`,
  ready: "Nothing is missing",
  next: "Next missing one",
  save: "Send it in",
}
const need = { optional: "if you like", missing: "is missing" }

export function NewSupplier({ send }: { send: (data: FormData) => void }) {
  return (
    <SectionedForm
      label="New supplier"
      locale="en"
      labels={labels}
      onSave={(event) => send(new FormData(event.currentTarget))}
      sections={[
        {
          id: "company",
          name: "Company",
          text: "As it stands in the trade register.",
          children: (
            <>
              <Field className="col-span-full"><FieldLabel>Name <FormNeed name="name" {...need} /></FieldLabel><Input name="name" required /></Field>
              <Field><FieldLabel>Founded <FormNeed name="founded" {...need} /></FieldLabel><Input name="founded" /></Field>
            </>
          ),
        },
        {
          id: "payment",
          name: "Payment",
          children: <Field><FieldLabel>IBAN <FormNeed name="iban" {...need} /></FieldLabel><Input name="iban" required /></Field>,
        },
      ]}
    />
  )
}`,
    },
    {
      title: "A block that saves by itself",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { FormSection } from "@/components/ui/form-section"
import { Switch } from "@/components/ui/switch"

export function Mail({ isOn, change }: { isOn: boolean; change: (isOn: boolean) => void }) {
  return (
    <FormSection title="Mail" text="What we send you when you are not here.">
      <Field orientation="horizontal" className="col-span-full">
        <FieldLabel>Once a week, what has changed</FieldLabel>
        <Switch checked={isOn} onCheckedChange={change} />
      </Field>
    </FormSection>
  )
}`,
    },
    {
      title: "A field that only a placeholder names",
      kind: "bad",
      violates: "field-label",
      code: `import { SectionedForm, type SectionedFormLabels } from "@/components/ui/form-section"
import { Input } from "@/components/ui/input"

export function NewSupplier({ labels, send }: { labels: SectionedFormLabels; send: () => void }) {
  return (
    <SectionedForm
      label="New supplier"
      locale="en"
      labels={labels}
      onSave={send}
      sections={[{ id: "payment", name: "Payment", children: <Input name="iban" placeholder="IBAN" required /> }]}
    />
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["mark"],
  screen: { unavailable: "Its fields belong to the app, and what they hold is sent to the app." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
