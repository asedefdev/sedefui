import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "button",
  title: "Button",
  kind: "component",
  group: "Input",
  version: "0.3.0",
  tier: "free",
  summary: "Starts an action: save, send, delete, open.",
  keywords: ["cta", "submit", "action", "icon button"],
  useWhen: ["The user starts an action on the current screen.", "A form needs a submit or cancel control."],
  avoidWhen: [
    {
      when: "The user moves to another page.",
      use: "A link element, styled with buttonVariants if it must look like a button.",
    },
  ],
  parts: [
    {
      name: "Button",
      description: 'The control itself. Renders a button with type="button" unless you pass type="submit".',
    },
    {
      name: "ButtonGroup",
      description: "One bed for the main action and another way to do nearly the same, such as Publish and Save draft.",
    },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "The one primary action of a section." },
    { prop: "variant", value: "outline", meaning: "A secondary action beside the primary one, such as Cancel." },
    {
      prop: "variant",
      value: "secondary",
      meaning: "Another way to do nearly the same as the main action, such as Save draft. Put both in a ButtonGroup.",
    },
    { prop: "variant", value: "ghost", meaning: "A low-emphasis action in toolbars, table rows and menus." },
    {
      prop: "variant",
      value: "destructive",
      meaning:
        "An action that deletes or cannot be undone. Give it an icon, which is all that is red. Ask in an AlertDialog first, or use TwoStepButton when little is lost.",
    },
    { prop: "variant", value: "link", meaning: "An inline action that reads as part of the text." },
    { prop: "size", value: "default", meaning: "Standard height, taken from the density token." },
    { prop: "size", value: "sm", meaning: "Slightly smaller, for toolbars and table rows." },
    { prop: "size", value: "lg", meaning: "Slightly larger, for a single prominent action." },
    { prop: "size", value: "icon", meaning: "Square button that holds only an icon. Needs an accessible name." },
    { prop: "size", value: "icon-sm", meaning: "Smaller square icon button. Needs an accessible name." },
  ],
  accessibility: [
    "Give every icon-only button an aria-label that names the action.",
    'Name the action in the text: "Send invite" instead of "OK".',
    "Enter and Space activate the button. Do not add your own key handlers.",
    "While the action runs, pass pending instead of disabled. The button stays in place, keeps the focus, and does not start the action twice.",
  ],
  examples: [
    {
      title: "One primary action with a secondary one",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"

export function Actions() {
  return (
    <footer className="flex justify-end gap-2">
      <Button variant="outline">Cancel</Button>
      <Button>Save changes</Button>
    </footer>
  )
}`,
    },
    {
      title: "Named icon button",
      kind: "good",
      code: `import { TrashIcon } from "@/lib/more-icons"
import { Button } from "@/components/ui/button"

export function DeleteButton() {
  return (
    <Button variant="ghost" size="icon" aria-label="Delete row">
      <TrashIcon />
    </Button>
  )
}`,
    },
    {
      title: "Icon button without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { TrashIcon } from "@/lib/more-icons"
import { Button } from "@/components/ui/button"

export function DeleteButton() {
  return (
    <Button variant="ghost" size="icon">
      <TrashIcon />
    </Button>
  )
}`,
    },
    {
      title: "Two primary actions side by side",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Actions() {
  return (
    <footer className="flex justify-end gap-2">
      <Button>Save draft</Button>
      <Button>Publish</Button>
    </footer>
  )
}`,
    },
    {
      title: "Palette color instead of a variant",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Button } from "@/components/ui/button"

export function DeleteButton() {
  return <Button className="bg-red-600 text-white">Delete</Button>
}`,
    },
    {
      title: "Raw button element",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function SaveButton() {
  return <button type="button">Save</button>
}`,
    },
    {
      title: "Deleting without a confirmation",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { Button } from "@/components/ui/button"

export function DeleteButton({ remove }: { remove: () => void }) {
  return <Button variant="destructive" onClick={remove}>Delete page</Button>
}`,
    },
  ],
  checks: ["icon-button-name", "single-primary", "confirm-destructive", "no-raw-element", "no-raw-values"],
  dependencies: ["@base-ui/react", "class-variance-authority", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Button",
        children: "none",
        events: ["press"],
        props: {
          label: { type: "text", required: true, maxLength: 40, description: "What it does, starting with a verb." },
          variant: {
            type: "choice",
            options: ["default", "outline", "secondary", "ghost", "destructive"],
            description: "How much it stands out. One default per section.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.3.0",
      notes:
        "Words that are wider than their place go on in a second line, and the button grows with them, so nothing reaches past the edge of a phone when text is much larger. With one line it looks as before. To set the height yourself, `--height` is the height with one line. `whitespace-nowrap` keeps the words on one line.",
    },
    {
      version: "0.2.3",
      notes:
        "As the look of a trigger in a server component, it shows the words of the trigger again. 0.2.2 left them out.",
    },
    {
      version: "0.2.2",
      notes: "A button that has pending keeps the room for a finger above and below it while nothing is running.",
    },
    {
      version: "0.2.1",
      notes: "A finger may land a little above or below it, so it can be reached in every density.",
    },
    { version: "0.2.0", notes: "Secondary and destructive are quiet, and red is only in the icon. New: ButtonGroup." },
    { version: "0.1.0", notes: "First version." },
  ],
})
