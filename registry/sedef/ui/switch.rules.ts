import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "switch",
  title: "Switch",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "Turns a setting on or off, with immediate effect.",
  keywords: ["toggle", "on off", "setting", "enable", "disable"],
  useWhen: ["A setting takes effect the moment the user changes it."],
  avoidWhen: [
    { when: "The value is saved later with the rest of a form.", use: "Checkbox." },
    { when: "The two sides are not on and off, such as monthly and yearly.", use: "Radio Group." },
  ],
  parts: [{ name: "Switch", description: "The control. Use checked and onCheckedChange to control it." }],
  variants: [],
  accessibility: [
    'The label names the setting and stays the same in both states: "Weekly digest", not "Turn on".',
    "Put the FieldLabel first in a horizontal Field to line switches up at the end of the row.",
    "If saving fails, move the switch back and say why.",
  ],
  examples: [
    {
      title: "Setting with an explanation",
      kind: "good",
      code: `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export function DigestSetting({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <Field orientation="horizontal">
      <FieldLabel>Weekly digest</FieldLabel>
      <Switch checked={on} onCheckedChange={onChange} />
      <FieldDescription>Sent on Mondays.</FieldDescription>
    </Field>
  )
}`,
    },
    {
      title: "Switch without a label",
      kind: "bad",
      violates: "field-label",
      code: `import { Switch } from "@/components/ui/switch"

export function DigestSetting() {
  return <div className="flex justify-between"><span>Weekly digest</span><Switch /></div>
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Switch",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          checked: { type: "boolean", description: "Whether it is on at the start." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "Off is a quiet bed. In a horizontal Field, the whole row can be pressed." },
    { version: "0.1.0", notes: "First version." },
  ],
})
