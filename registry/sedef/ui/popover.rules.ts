import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "popover",
  title: "Popover",
  kind: "component",
  group: "Overlay",
  version: "0.1.1",
  tier: "free",
  summary: "A small panel next to the control that opens it, for a few settings or details.",
  keywords: ["popup", "panel", "filter panel", "details", "flyout"],
  useWhen: [
    "A control needs a few extra fields, such as filters for a table.",
    "The user should keep seeing the page behind it.",
  ],
  avoidWhen: [
    { when: "It lists actions.", use: "Dropdown Menu." },
    { when: "It only explains an icon in a few words.", use: "Tooltip." },
    { when: "The user must finish or cancel before going on.", use: "Dialog." },
  ],
  parts: [
    { name: "Popover", description: "Holds the open state. Use open and onOpenChange to control it." },
    { name: "PopoverTrigger", description: 'Opens the panel. Pass render={<Button variant="outline" />} to style it.' },
    { name: "PopoverContent", description: "The panel. Takes side, align and sideOffset." },
    { name: "PopoverHeader", description: "Groups the title and description." },
    { name: "PopoverTitle", description: "Names the panel. Give every popover one." },
    { name: "PopoverDescription", description: "One sentence of context." },
  ],
  variants: [],
  accessibility: [
    "Give it a PopoverTitle, so screen readers say what opened.",
    "Focus moves in on open and back to the trigger on close. Do not move it yourself.",
    "Do not put anything in it that the user must read to go on. An outside click closes it.",
  ],
  examples: [
    {
      title: "Filters for a table",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

export function MemberFilter() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Filter</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader><PopoverTitle>Filter members</PopoverTitle></PopoverHeader>
        <Field name="name"><FieldLabel>Name</FieldLabel><Input /></Field>
      </PopoverContent>
    </Popover>
  )
}`,
    },
    {
      title: "Field without a label inside the panel",
      kind: "bad",
      violates: "field-label",
      code: `import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

export function MemberFilter() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Filter</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Filter members</PopoverTitle>
        <Input placeholder="Name" />
      </PopoverContent>
    </Popover>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "Sedef opens it when an action needs it." },
  changelog: [
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
