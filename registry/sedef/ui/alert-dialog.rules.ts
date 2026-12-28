import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "alert-dialog",
  title: "Alert Dialog",
  kind: "component",
  group: "Overlay",
  version: "0.2.1",
  tier: "free",
  summary: "Asks the user to confirm an action that is hard to undo.",
  keywords: ["confirm", "confirmation", "confirm delete", "are you sure", "warning dialog", "destructive"],
  useWhen: [
    "An action deletes something or cannot be undone.",
    "An action affects other people, such as removing a member.",
  ],
  avoidWhen: [
    { when: "The action is easy to undo.", use: "Run it and offer Undo in a Toast." },
    { when: "Little is lost, such as one row of a list.", use: "Two Step Button, which asks in its own place." },
    { when: "The user fills in a form.", use: "Dialog." },
    { when: "You only report something.", use: "Toast, or a message on the page." },
    { when: "Somebody leaves without saving.", use: "Unsaved Changes, which asks in its own place." },
  ],
  parts: [
    {
      name: "AlertDialog",
      description: "Holds the open state. Control it with open and onOpenChange when a menu item opens it.",
    },
    {
      name: "AlertDialogTrigger",
      description: 'Opens it. Pass render={<Button variant="outline" />}, so that the red waits for the decision.',
    },
    {
      name: "AlertDialogContent",
      description:
        "The window. An outside click does not close it. finalFocus takes a ref: the element that gets the focus afterwards.",
    },
    { name: "AlertDialogHeader", description: "Groups the title and description." },
    {
      name: "AlertDialogTitle",
      description: 'The question, naming what is affected: "Delete Pricing page?". Required.',
    },
    { name: "AlertDialogDescription", description: "What will be lost, and whether it can be restored." },
    { name: "AlertDialogFooter", description: "Holds Cancel first, then the action." },
    { name: "AlertDialogCancel", description: "Closes without doing anything. Gets the first focus." },
    {
      name: "AlertDialogAction",
      description:
        "Runs onClick, then closes. While a returned promise is pending it is busy; if the promise is rejected, the dialog stays open.",
    },
  ],
  variants: [],
  accessibility: [
    "When the action removes the button that opened the dialog, such as the menu of a deleted row, pass finalFocus with a ref to the heading of the list and give that heading tabIndex={-1}.",
    'Write the action on the button: "Delete page", never "OK" or "Yes".',
    'Show the error inside the dialog when the action fails, in an element with role="alert".',
    "Do not use it for good news or for actions the user can undo.",
  ],
  examples: [
    {
      title: "Opened from the menu of a row",
      kind: "good",
      code: `"use client"

import { useState, type RefObject } from "react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function MemberMenu({ name, remove, heading }: { name: string; remove: () => Promise<void>; heading: RefObject<HTMLHeadingElement | null> }) {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" />}>Actions for {name}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem variant="destructive" onClick={() => setAsking(true)}>Remove</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent finalFocus={heading}>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {name}?</AlertDialogTitle>
            <AlertDialogDescription>They lose access at once.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep member</AlertDialogCancel>
            <AlertDialogAction onClick={remove}>Remove member</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}`,
    },
    {
      title: "Delete with a server call",
      kind: "good",
      code: `"use client"

import { useState } from "react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function DeletePage({ deletePage }: { deletePage: () => Promise<void> }) {
  const [failed, setFailed] = useState(false)
  async function run() {
    setFailed(false)
    try {
      await deletePage()
    } catch (error) {
      setFailed(true)
      throw error
    }
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Delete page</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the Pricing page?</AlertDialogTitle>
          <AlertDialogDescription>Its 12 comments are deleted too. You cannot restore them.</AlertDialogDescription>
        </AlertDialogHeader>
        {failed && <p role="alert" className="text-destructive">The page was not deleted. Check your connection and try again.</p>}
        <AlertDialogFooter>
          <AlertDialogCancel>Keep page</AlertDialogCancel>
          <AlertDialogAction onClick={run}>Delete page</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}`,
    },
    {
      title: "No confirmation",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { Button } from "@/components/ui/button"

export function DeletePage({ deletePage }: { deletePage: () => void }) {
  return <Button variant="destructive" onClick={deletePage}>Delete page</Button>
}`,
    },
    {
      title: "No title",
      kind: "bad",
      violates: "dialog-title",
      code: `import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter } from "@/components/ui/alert-dialog"

export function DeletePage() {
  return (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <p>Are you sure?</p>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep page</AlertDialogCancel>
          <AlertDialogAction>Delete page</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}`,
    },
  ],
  checks: ["confirm-destructive", "dialog-title"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "dialog"],
  screen: { unavailable: "Sedef opens it when an action needs it." },
  changelog: [
    { version: "0.2.1", notes: "The rules name Two Step Button." },
    { version: "0.2.0", notes: "It comes from what opened it, and its action is a full red." },
    { version: "0.1.0", notes: "First version." },
  ],
})
