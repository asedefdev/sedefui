import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "prompt-area",
  title: "Prompt Area",
  kind: "component",
  group: "Agent",
  version: "0.3.0",
  tier: "free",
  summary: "Where people write to an agent, also while it works. It says where the words will go before they are sent.",
  keywords: [
    "prompt input",
    "chat input",
    "composer",
    "message box",
    "steer",
    "ask ai",
    "mention",
    "at sign",
    "comment box",
  ],
  useWhen: [
    "People tell an agent in their own words what to do.",
    "People should be able to change an agent's course while it works.",
  ],
  avoidWhen: [
    { when: "People search or run a known command.", use: "Command." },
    { when: "Text belongs to a form.", use: "Textarea in a Field." },
    { when: "The answer is one of a few choices.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "PromptArea",
      description:
        'The form. onSend gets the words, and the field is empty at once. When its promise is rejected, the words come back. onFiles takes files that are pasted or dropped. On a page it floats: put it over the end of the conversation with sticky bottom-0. Inside a card use variant="bed", because a plate never lies on a plate.',
    },
    { name: "PromptContext", description: "What the agent gets along with the words." },
    {
      name: "PromptContextItem",
      description: "One record, file or page. With onRemove it can be taken out. Then removeLabel is needed, too.",
    },
    {
      name: "PromptInput",
      description:
        "Grows with the words. Enter sends, Shift and Enter starts a new line. label names it. With mentions and mentionsLabel, an @ opens a list of those who can be called. mentionedIn(text, names) from lib/mentions says who was.",
    },
    { name: "PromptBar", description: "The row under the field." },
    {
      name: "PromptWays",
      description:
        "Two or three places for the words while the agent works: the step at work, after the last step, or on their own.",
    },
    {
      name: "PromptGoal",
      description: 'Says in words where they will go, such as "Goes to: Send reminders". Required next to PromptWays.',
    },
    { name: "PromptSend", description: "Sends. It is quiet while the field is empty. label names it." },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "It floats over a page that passes under it." },
    {
      prop: "variant",
      value: "bed",
      meaning:
        "It lies in a card, flat and without a shadow. Keep it so far from the edge of the card that the corners run parallel.",
    },
    {
      prop: "disabled",
      value: "true",
      meaning: "PromptWays: there is no work to choose for. The words start a new run.",
    },
  ],
  accessibility: [
    "Give PromptInput a label. A placeholder is an example, not a name.",
    "PromptGoal is read out when it changes, so people hear where their words go.",
    "In the list of names the arrow keys move, Enter or Tab chooses and Escape closes. The focus stays in the field.",
    "The field stays open while the agent works. Do not disable it.",
  ],
  examples: [
    {
      title: "Say something to an agent at work",
      kind: "good",
      code: `import * as React from "react"
import { PromptArea, PromptBar, PromptContext, PromptContextItem, PromptGoal, PromptInput, PromptSend, PromptWays } from "@/components/ui/prompt-area"

type Way = "now" | "next" | "aside"
const ways = [{ value: "now", label: "Now" }, { value: "next", label: "Next" }, { value: "aside", label: "Aside" }]

export function Steer({ step, send }: { step?: string; send: (text: string, way: Way) => Promise<void> }) {
  const [way, setWay] = React.useState<Way>("now")
  const [withInvoices, setWithInvoices] = React.useState(true)
  const goal = !step ? "Starts a new run" : way === "now" ? \`Goes to: \${step}\` : way === "next" ? "Becomes the last step" : "Runs beside this work"
  return (
    <PromptArea onSend={(text) => send(text, way)}>
      <PromptContext>
        {withInvoices && <PromptContextItem onRemove={() => setWithInvoices(false)} removeLabel="Remove Overdue invoices">Overdue invoices</PromptContextItem>}
      </PromptContext>
      <PromptInput label="Message to the agent" placeholder="For example: be kinder to old customers" />
      <PromptBar>
        <PromptWays label="Where it goes" ways={ways} value={way} onValueChange={(next) => setWay(next as Way)} disabled={!step} />
        <PromptGoal>{goal}</PromptGoal>
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
}`,
    },
    {
      title: "A prompt that does not say where the words go",
      kind: "bad",
      violates: "prompt-goal",
      code: `import { PromptArea, PromptBar, PromptInput, PromptSend, PromptWays } from "@/components/ui/prompt-area"

export function Steer({ way, setWay, send }: { way: string; setWay: (way: string) => void; send: (text: string) => void }) {
  return (
    <PromptArea onSend={send}>
      <PromptInput label="Message to the agent" />
      <PromptBar>
        <PromptWays label="Where it goes" ways={[{ value: "now", label: "Now" }, { value: "next", label: "Next" }]} value={way} onValueChange={setWay} />
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
}`,
    },
  ],
  checks: ["prompt-goal"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "segmented-control", "theme"],
  lib: ["mentions"],
  screen: {
    unavailable: "It is how people reach the agent. The app places it, so an agent cannot put words in their mouth.",
  },
  changelog: [
    { version: "0.3.0", notes: 'variant="bed" for a place inside a card.' },
    { version: "0.2.0", notes: "Call people and agents with an @." },
    { version: "0.1.0", notes: "First version." },
  ],
})
