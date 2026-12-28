import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "toast",
  title: "Toast",
  kind: "component",
  group: "Overlay",
  version: "0.1.0",
  tier: "free",
  summary: "Tells the user what just happened, without interrupting them.",
  keywords: ["notification", "snackbar", "sonner", "alert message", "flash message", "undo"],
  useWhen: ["An action finished and its result is not visible on the page.", "The user can undo what they just did."],
  avoidWhen: [
    { when: "The message belongs to one field.", use: "FieldError." },
    { when: "The user must decide something first.", use: "Alert Dialog." },
    { when: "The message must stay until the problem is solved.", use: "Text on the page." },
    { when: "The user may be away and must find it later.", use: "Inbox." },
  ],
  parts: [
    {
      name: "Toaster",
      description:
        "Holds every notification. Shows the toasts. Render it once, in the root layout. closeLabel and label are required.",
    },
    {
      name: "toast",
      description:
        "toast.add({ title, description, type, action }) shows a message and returns its id. toast.close(id) removes it. Call them in the browser, for example in an event handler.",
    },
  ],
  variants: [
    { prop: "type", value: "success", meaning: "Something finished." },
    { prop: "type", value: "warning", meaning: "It worked, but the user should know something." },
    { prop: "type", value: "error", meaning: "It failed. Announced at once, and it stays." },
  ],
  accessibility: [
    'Say what happened: "Page published", never "Success".',
    "Errors and toasts with an action stay until they are closed. Others close after 5 seconds, and wait while the user points at them or has the focus there.",
    "F6 moves the focus to the toasts and back.",
    "Do not put the only copy of important information in a toast.",
  ],
  examples: [
    {
      title: "Undo after removing",
      kind: "good",
      code: `"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function RemoveFilter({ remove, restore }: { remove: () => void; restore: () => void }) {
  function run() {
    remove()
    toast.add({ title: "Filter removed", type: "success", action: { label: "Undo", onClick: restore } })
  }
  return <Button variant="outline" onClick={run}>Remove filter</Button>
}`,
    },
    {
      title: "Root layout",
      kind: "good",
      code: `import { Toaster } from "@/components/ui/toast"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster label="Notifications" closeLabel="Close" />
      </body>
    </html>
  )
}`,
    },
    {
      title: "Reporting a deletion that nobody confirmed",
      kind: "bad",
      violates: "confirm-destructive",
      code: `"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function DeletePage({ deletePage }: { deletePage: () => void }) {
  return (
    <Button variant="destructive" onClick={() => { deletePage(); toast.add({ title: "Page deleted" }) }}>Delete page</Button>
  )
}`,
    },
  ],
  checks: ["confirm-destructive"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button"],
  screen: { unavailable: "Sedef shows it when an action has finished." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
