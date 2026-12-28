import { Field, FieldDescription, FieldLabel } from "@/registry/sedef/ui/field"
import { Switch } from "@/registry/sedef/ui/switch"

export function SwitchExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field orientation="horizontal">
        <FieldLabel>Weekly digest</FieldLabel>
        <Switch defaultChecked />
        <FieldDescription>Sent on Mondays.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <FieldLabel>Mentions</FieldLabel>
        <Switch />
        <FieldDescription>When someone writes your name.</FieldDescription>
      </Field>
    </div>
  )
}
