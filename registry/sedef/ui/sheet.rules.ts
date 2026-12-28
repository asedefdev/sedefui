import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sheet",
  title: "Sheet",
  kind: "component",
  group: "Overlay",
  version: "0.2.0",
  tier: "free",
  summary: "A panel that slides in from an edge, for details or longer forms beside the page.",
  keywords: ["drawer", "side panel", "slide over", "off canvas", "bottom sheet", "mobile menu"],
  useWhen: [
    "The user edits a record while the list stays in place behind it.",
    "Navigation or filters need room on a small screen.",
  ],
  avoidWhen: [
    { when: "The task is short, with one or two fields.", use: "Dialog." },
    { when: "The task has several steps or needs its own link.", use: "A separate page." },
    { when: "The user confirms a destructive action.", use: "Alert Dialog." },
  ],
  parts: [
    { name: "Sheet", description: "Holds the open state. Use open and onOpenChange to control it." },
    { name: "SheetTrigger", description: "Opens it. Pass render={<Button />}." },
    { name: "SheetContent", description: "The panel. Pass closeLabel to show a corner close button with that name." },
    { name: "SheetHeader", description: "Groups the title and description." },
    { name: "SheetTitle", description: "Names the sheet. Required." },
    { name: "SheetDescription", description: "One sentence of context." },
    { name: "SheetBody", description: "The main content. It scrolls while the header and footer stay in view." },
    { name: "SheetFooter", description: "Holds the actions, primary action last. Put it beside SheetBody." },
    { name: "SheetClose", description: 'Closes it. Pass render={<Button variant="outline" />} for a Cancel button.' },
  ],
  variants: [
    { prop: "side", value: "end", meaning: "The default. Right edge, or left in right-to-left languages." },
    { prop: "side", value: "start", meaning: "The edge where reading starts. For navigation." },
    { prop: "side", value: "bottom", meaning: "For short choices on a phone." },
  ],
  accessibility: [
    'Every sheet needs a SheetTitle. Use className="sr-only" when it must not be visible.',
    "Offer a visible way out: a Cancel button, a closeLabel, or both.",
    "Warn before closing a form with unsaved changes. An outside click closes the sheet.",
  ],
  examples: [
    {
      title: "Edit a member",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Sheet, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export function EditMember({ save }: { save: (data: FormData) => void }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Edit</SheetTrigger>
      <SheetContent closeLabel="Close">
        <SheetHeader><SheetTitle>Edit member</SheetTitle></SheetHeader>
        <form action={save}>
          <SheetBody>
            <Field name="name"><FieldLabel>Name</FieldLabel><Input /></Field>
          </SheetBody>
          <SheetFooter>
            <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
            <Button type="submit">Save</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}`,
    },
    {
      title: "Sheet without a title",
      kind: "bad",
      violates: "dialog-title",
      code: `import { Sheet, SheetBody, SheetContent } from "@/components/ui/sheet"

export function Filters() {
  return (
    <Sheet defaultOpen>
      <SheetContent closeLabel="Close"><SheetBody>Filters</SheetBody></SheetContent>
    </Sheet>
  )
}`,
    },
  ],
  checks: ["dialog-title", "single-primary"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "dialog"],
  screen: { unavailable: "Sedef opens it when an action needs it." },
  changelog: [
    { version: "0.2.0", notes: "More room, and its actions lie on one bed." },
    { version: "0.1.0", notes: "First version." },
  ],
})
