import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "session-end",
  title: "Session End",
  kind: "component",
  group: "Overlay",
  version: "0.1.1",
  tier: "free",
  summary:
    "The end of a session. It is announced under the work, what was written stays, and it goes on at the same letter.",
  keywords: [
    "session timeout",
    "idle timeout",
    "auto logout",
    "sign out",
    "inactivity",
    "lock screen",
    "expired session",
    "keep me signed in",
    "unsaved work",
  ],
  useWhen: [
    "The app signs people out after some time, and they may be in the middle of something.",
    "Somebody comes back to a screen that others can see, and has to say who they are.",
  ],
  avoidWhen: [
    { when: "Somebody leaves a page with changes that are not saved.", use: "Unsaved Changes, or an Alert Dialog." },
    { when: "A time runs out for something else, such as an offer.", use: "Time Left." },
    { when: "The connection is gone.", use: "Toast, and keep what was written." },
  ],
  parts: [
    {
      name: "SessionEnd",
      description:
        "Goes around the work. Near the end a line under it says how much time is left, and when it is up, the work is blurred and waits. It only follows end: give a later one, and everything is as it was.",
    },
  ],
  variants: [
    { prop: "end", value: "left out", meaning: "Nothing is said, and the footer stands under the work." },
    { prop: "end", value: "less than soon seconds away", meaning: "The time is counted, with a button to stay." },
    {
      prop: "end",
      value: "in the past",
      meaning: "The work is blurred, and nobody can reach it before onKeep gave a later end.",
    },
    {
      prop: "onKeep",
      value: "a promise",
      meaning:
        "The button waits for it. When it is over, let the person sign in again there, in a Dialog or a window of its own.",
    },
  ],
  accessibility: [
    "The time that is left is said in words once, and not every second.",
    "When the session ends, the focus goes to the button, but only if it was in here. Afterwards it is back in the same field, at the same letter.",
    "While it is over, neither the keyboard nor a screen reader reaches the work.",
    "Blur hides nothing from somebody with the tools of a browser. When others must not see the work, take it out of the page and put it back later.",
    "Give people at least 20 seconds to answer, and more where the law asks for it.",
  ],
  examples: [
    {
      title: "An objection that is being written",
      kind: "good",
      code: `import * as React from "react"
import { SessionEnd } from "@/components/ui/session-end"
import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export function Objection({ end, stay, name }: { end?: string; stay: () => Promise<void>; name: string }) {
  const [text, setText] = React.useState("")
  const labels = {
    soon: "until you are signed out. What you wrote stays.", stay: "I am here", over: "The session has ended",
    kept: "What you wrote is kept on this computer.", back: \`Go on as \${name}\`,
  }
  return (
    <SessionEnd name={name} end={end} onKeep={stay} locale="en-GB" labels={labels} footer={<p className="text-muted-foreground">Not saved yet</p>}>
      <Field>
        <FieldLabel>What is wrong</FieldLabel>
        <Textarea value={text} onChange={(event) => setText(event.target.value)} />
      </Field>
    </SessionEnd>
  )
}`,
    },
    {
      title: "A field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { SessionEnd, type SessionEndProps } from "@/components/ui/session-end"
import { Textarea } from "@/components/ui/textarea"

export function Objection(props: Omit<SessionEndProps, "children">) {
  return (
    <SessionEnd {...props}>
      <Textarea placeholder="What is wrong" />
    </SessionEnd>
  )
}`,
    },
  ],
  checks: ["field-label", "no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "button", "time-left"],
  lib: ["names", "use-now", "use-once"],
  screen: { unavailable: "Only the app knows when a session ends, and it goes around the whole work." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
