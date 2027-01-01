import { defineItem } from "@sedef/rules"

const imports = `import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"`

export default defineItem({
  name: "dialog",
  title: "Dialog",
  kind: "component",
  group: "Overlay",
  version: "0.2.2",
  tier: "free",
  summary: "A modal window for one short, focused task that keeps the current screen in place.",
  keywords: ["modal", "popup", "overlay", "lightbox", "window"],
  useWhen: [
    "The user completes a short task, such as inviting a member, without leaving the screen.",
    "A decision needs a few fields before the action can run.",
  ],
  avoidWhen: [
    { when: "The user confirms a destructive action.", use: "Alert Dialog." },
    { when: "The task has many fields or steps.", use: "Sheet, or a separate page when the user needs to link to it." },
    { when: "You only report that something succeeded.", use: "Toast. It does not interrupt the user." },
  ],
  parts: [
    { name: "Dialog", description: "Holds the open state. Use open and onOpenChange to control it." },
    { name: "DialogTrigger", description: "Opens the dialog. Pass render={<Button />} to style it." },
    { name: "DialogContent", description: "The window. Pass closeLabel to show a corner close button with that name." },
    { name: "DialogHeader", description: "Groups the title and description." },
    { name: "DialogTitle", description: "Names the dialog. Required." },
    { name: "DialogDescription", description: "One sentence of context, read out when the dialog opens." },
    {
      name: "DialogBody",
      description:
        "The main content. It scrolls while the header and footer stay in view. Put it directly in DialogContent, or in a form that is.",
    },
    {
      name: "DialogFooter",
      description:
        "Holds one or two actions, primary action last. They share the width of the window. Put it beside DialogBody, and nothing but buttons in it.",
    },
    {
      name: "DialogClose",
      description: 'Closes the dialog. Pass render={<Button variant="outline" />} for a Cancel button.',
    },
  ],
  variants: [],
  accessibility: [
    'Every dialog needs a DialogTitle. Use className="sr-only" when it must not be visible.',
    "Focus moves into the dialog on open and returns to the trigger on close. Do not move it yourself.",
    "Offer a visible way out: a Cancel button, a closeLabel, or both.",
    "Pass a translated closeLabel. The component has no built-in text.",
  ],
  examples: [
    {
      title: "Invite form",
      kind: "good",
      code: `${imports}
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function InviteDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Invite member</DialogTrigger>
      <DialogContent closeLabel="Close">
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>They get an email with a link to join.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id="invite">
            <Field name="email">
              <FieldLabel>Work email</FieldLabel>
              <Input type="email" autoComplete="email" required />
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="invite">Send invite</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`,
    },
    {
      title: "Dialog without a title",
      kind: "bad",
      violates: "dialog-title",
      code: `import { Dialog, DialogBody, DialogContent } from "@/components/ui/dialog"

export function Notice() {
  return (
    <Dialog defaultOpen>
      <DialogContent closeLabel="Close">
        <DialogBody>Your trial ends on Friday.</DialogBody>
      </DialogContent>
    </Dialog>
  )
}`,
    },
    {
      title: "Two primary actions in the footer",
      kind: "bad",
      violates: "single-primary",
      code: `${imports}

export function PublishDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Publish</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish page</DialogTitle>
          <DialogDescription>Everyone with the link can read it.</DialogDescription>
        </DialogHeader>
        <DialogBody>The page has no unsaved changes.</DialogBody>
        <DialogFooter>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <Button>Publish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`,
    },
    {
      title: "Raw dialog element",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function Notice() {
  return <dialog open>Your trial ends on Friday.</dialog>
}`,
    },
  ],
  checks: ["dialog-title", "single-primary", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button"],
  screen: { unavailable: "Sedef opens it when an action needs it." },
  changelog: [
    {
      version: "0.2.2",
      notes: "An action with long words gets a line of its own, and grows when they need two.",
    },
    {
      version: "0.2.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.2.0", notes: "It comes from what opened it, has more room, and its actions lie on one bed." },
    { version: "0.1.0", notes: "First version." },
  ],
})
