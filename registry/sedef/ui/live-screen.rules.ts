import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "live-screen",
  title: "Live Screen",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "pro",
  summary:
    "The live screen of an agent. A person watches it, takes it over, uses it by hand or from a phone, and gives it back.",
  keywords: [
    "remote desktop",
    "remote control",
    "computer use",
    "browser agent",
    "screen sharing",
    "virtual machine",
    "take control",
    "on-screen keyboard",
    "pinch to zoom",
    "mobile keyboard",
  ],
  useWhen: [
    "An agent works on a computer of its own, and people want to see what it does there.",
    "The agent gets stuck at something that only a person has, such as a code or a password.",
    "People should be able to help from a phone.",
  ],
  avoidWhen: [
    { when: "The agent fills in a record of your app.", use: "Take Over." },
    { when: "What it did matters, and not how the screen looked.", use: "Agent Trace." },
    { when: "People only follow the steps of the work.", use: "Agent Run." },
  ],
  parts: [
    {
      name: "LiveScreen",
      description:
        "The screen, who has it and who takes it. On a phone, a field to write in and a row of keys stand below it.",
    },
  ],
  variants: [
    {
      prop: "children",
      value: "a canvas, a video or a picture",
      meaning:
        "The app draws the screen and makes the connection. A mouse and a keyboard on a computer go to this element directly. On a phone it must not take the focus, because that closes the keyboard.",
    },
    {
      prop: "state",
      value: "off, connecting, live, lost",
      meaning:
        "How the connection is. The app connects again by itself after a loss. Meanwhile nothing that is written is sent.",
    },
    {
      prop: "onType",
      value: "text",
      meaning:
        "What was written on a phone, a few letters at a time, or pasted at once. isPasted is true for the second. Let go of keys that are held down over there before you send it.",
    },
    {
      prop: "onPress",
      value: "a key",
      meaning: "Escape, Tab, Enter, Backspace, an arrow or a shortcut. Send it as a key and not as text.",
    },
    {
      prop: "onPinch",
      value: "set",
      meaning:
        "A second finger came down on the screen. What the first finger began over there is not meant, so let go of it.",
    },
    {
      prop: "covered",
      value: "true",
      meaning:
        "What is written shows as dots. Without it, it can be read for two seconds. Keep the choice for the next time.",
    },
    {
      prop: "keyboard",
      value: "always",
      meaning:
        "Shows the field and the keys on a computer as well. By default they stand only where people use their fingers.",
    },
  ],
  accessibility: [
    "The keys never take the focus from the field, so the keyboard of the phone stays open.",
    "Two fingers make the screen up to four times as large. The button with the number does the same with one press.",
    "Shift with Tab leaves the field, because Tab alone goes to the agent’s computer. The name of the field should say so.",
    "Whether it is connected and who has the screen is said in words.",
  ],
  examples: [
    {
      title: "The computer of an agent",
      kind: "good",
      code: `import * as React from "react"
import { LiveScreen, type LiveScreenLabels, type LiveScreenPress, type LiveScreenState } from "@/components/ui/live-screen"

const labels: LiveScreenLabels = {
  take: "Take over",
  give: "Give it back",
  state: { off: "Its computer is asleep", connecting: "Connecting", lost: "The connection was lost. Trying again." },
  zoom: (times) => \`The screen is \${times} times as large. Press to change.\`,
  field: "Write to the screen. Shift and Tab leave this field.",
  hint: "Write here",
  cover: "Show dots for what I write",
  uncover: "Show what I write",
  keys: "Keys",
  escape: "Esc",
  tab: "Tab",
  left: "Left arrow",
  right: "Right arrow",
  paste: "Paste",
  enter: "Enter",
}

export function AgentComputer({ screen, state, isMine, take, give, type, press }: {
  screen: React.RefObject<HTMLCanvasElement | null>
  state: LiveScreenState
  isMine: boolean
  take: () => void
  give: () => void
  type: (text: string, isPasted: boolean) => void
  press: (key: LiveScreenPress) => void
}) {
  const [isCovered, setCovered] = React.useState(false)
  return (
    <LiveScreen
      agent={{ name: "Harbor", tone: "moss" }}
      state={state}
      holder={isMine ? "person" : "agent"}
      status={isMine ? "Harbor waits. You have its screen." : "Harbor fills in the form of the port"}
      onTake={take}
      onGive={give}
      onType={type}
      onPress={press}
      covered={isCovered}
      onCoveredChange={setCovered}
      locale="en-GB"
      labels={labels}
    >
      <canvas ref={screen} />
    </LiveScreen>
  )
}`,
    },
    {
      title: "An eye that nobody can name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { Button } from "@/components/ui/button"
import { EyeIcon } from "@/lib/icons"

export function Cover({ cover }: { cover: () => void }) {
  return (
    <Button size="icon" variant="ghost" onClick={cover}>
      <EyeIcon />
    </Button>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "theme"],
  lib: ["draw", "plate", "time"],
  screen: { unavailable: "It needs a live connection, which only the app can make." },
  changelog: [
    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.1", notes: "agent takes a picture in image, and the letter of a face is always a capital one." },
    { version: "0.1.0", notes: "First version." },
  ],
})
