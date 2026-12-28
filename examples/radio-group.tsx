import {
  Field,
  FieldChoices,
  FieldDescription,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/sedef/ui/field"
import { RadioGroup, RadioGroupItem } from "@/registry/sedef/ui/radio-group"

export function RadioGroupExample() {
  return (
    <Field className="max-w-sm">
      <FieldSet render={<RadioGroup defaultValue="editor" />}>
        <FieldLegend>Role</FieldLegend>
        <FieldChoices>
          <FieldItem>
            <RadioGroupItem value="viewer" />
            <FieldLabel>Viewer</FieldLabel>
            <FieldDescription>Reads pages.</FieldDescription>
          </FieldItem>
          <FieldItem>
            <RadioGroupItem value="editor" />
            <FieldLabel>Editor</FieldLabel>
            <FieldDescription>Reads and changes pages.</FieldDescription>
          </FieldItem>
          <FieldItem>
            <RadioGroupItem value="owner" />
            <FieldLabel>Owner</FieldLabel>
            <FieldDescription>Also manages members and billing.</FieldDescription>
          </FieldItem>
        </FieldChoices>
      </FieldSet>
    </Field>
  )
}
