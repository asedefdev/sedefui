import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/sedef/ui/select"

const roles = [
  { value: "viewer", label: "Viewer", note: "Reads every page" },
  { value: "commenter", label: "Commenter", note: "Reads and comments" },
  { value: "editor", label: "Editor", note: "Writes and publishes" },
]
const all = [...roles, { value: "owner", label: "Owner" }]

export function SelectExample() {
  return (
    <Field className="max-w-60">
      <FieldLabel>Role</FieldLabel>
      <Select items={all} defaultValue="editor">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Members</SelectLabel>
            {roles.map((role) => (
              <SelectItem key={role.value} value={role.value} note={role.note}>
                {role.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectItem value="owner" note="Invites and pays">
            Owner
          </SelectItem>
        </SelectContent>
      </Select>
    </Field>
  )
}
