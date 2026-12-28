import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "select",
  title: "Select",
  kind: "component",
  group: "Input",
  version: "0.3.0",
  tier: "free",
  summary: "Picks one choice from a list that opens on demand.",
  keywords: ["dropdown", "drop-down", "picker", "listbox", "options", "combo"],
  useWhen: [
    "There are six to fifteen choices.",
    "Space is tight and the choices are familiar, such as a role or a status.",
  ],
  avoidWhen: [
    { when: "There are two to five choices and comparing them helps.", use: "Radio Group." },
    { when: "There are more than fifteen choices.", use: "Combobox, so the user can type to find one." },
    { when: "The list holds actions, not values.", use: "Dropdown Menu." },
  ],
  parts: [
    {
      name: "Select",
      description:
        "Holds the value. items is required: it gives the closed control the label of the chosen value. Control it with value and onValueChange.",
    },
    { name: "SelectTrigger", description: "The closed control." },
    { name: "SelectValue", description: "Shows the chosen label, or the placeholder." },
    {
      name: "SelectContent",
      description:
        "The list. The chosen row lies over the field. With overField={false} it opens beside it, and takes side, align and sideOffset.",
    },
    { name: "SelectItem", description: "One choice. note says what it means in a few words, beside the name." },
    { name: "SelectGroup", description: "Groups related choices." },
    { name: "SelectLabel", description: "Names a SelectGroup." },
    { name: "SelectSeparator", description: "Parts two groups." },
  ],
  variants: [],
  accessibility: [
    "Name it with FieldLabel. The placeholder is not a name.",
    "Keep the labels short and start them with the word that differs, so typing the first letters works.",
  ],
  examples: [
    {
      title: "Role",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "owner", label: "Owner" },
]

export function RoleField() {
  return (
    <Field name="role">
      <FieldLabel>Role</FieldLabel>
      <Select items={roles}>
        <SelectTrigger><SelectValue placeholder="Choose a role" /></SelectTrigger>
        <SelectContent>
          {roles.map((role) => <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  )
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const roles = [{ value: "viewer", label: "Viewer" }, { value: "editor", label: "Editor" }]

export function RoleField() {
  return (
    <Select items={roles}>
      <SelectTrigger><SelectValue placeholder="Role" /></SelectTrigger>
      <SelectContent>{roles.map((role) => <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}`,
    },
    {
      title: "Raw select element",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function RoleField() {
  return (
    <select aria-label="Role">
      <option value="viewer">Viewer</option>
      <option value="editor">Editor</option>
    </select>
  )
}`,
    },
  ],
  checks: ["field-label", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Select",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          options: {
            type: "list",
            required: true,
            description: "What the user can choose.",
            of: {
              value: { type: "text", required: true, description: "The stored value." },
              label: { type: "text", required: true, description: "What the user reads." },
            },
          },
          placeholder: { type: "text", maxLength: 60, description: "An example of a value, not the label." },
          value: { type: "text", description: "The chosen value at the start." },
          required: { type: "boolean", description: "Whether the user has to fill it in." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.3.0",
      notes: "The list opens over the field, with the chosen row where its name was. New: note and overField.",
    },
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.0", notes: "First version." },
  ],
})
