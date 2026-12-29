import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "app-help",
  title: "App Help",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "pro",
  summary:
    "An agent that answers by the screen a person is on. It leaves its panel, goes to the place on the screen, and stands beside it until the person has used it.",
  keywords: [
    "help center",
    "product tour",
    "onboarding",
    "walkthrough",
    "guided tour",
    "coach marks",
    "assistant",
    "support",
    "faq",
  ],
  useWhen: [
    "People ask where something is, or how they do it.",
    "The answer is a place in the app, not a text to read.",
  ],
  avoidWhen: [
    { when: "The agent talks about the work itself.", use: "Conversation." },
    { when: "One word or icon needs an explanation.", use: "Tooltip." },
    { when: "A step is missing before something can be done.", use: "Blocked." },
  ],
  parts: [
    {
      name: "AppHelp",
      description:
        "What is asked here, one answer with its steps, and a box for a question of one's own. It fills the panel of App Frame. Put data-help with a name on everything it can show, and use that name as the target of a step.",
    },
  ],
  variants: [
    {
      prop: "steps[].opens",
      value: "true",
      meaning:
        "A step that only opens something, such as a page or a menu. The agent presses it itself, or skips it when what comes next is there already. Never set it on what saves, sends or deletes. When your agent writes the steps, set opens from a list of your own, not from what the agent wrote.",
    },
    {
      prop: "asked",
      value: "text without a topic",
      meaning: "The agent does not know. It says so, and offers to pass the question on with onPassOn.",
    },
    {
      prop: "topic",
      value: "a HelpTopic your agent wrote",
      meaning: "An answer to a question of one's own. It may have steps, too.",
    },
    { prop: "busy", value: "true", meaning: "The agent looks for an answer to asked." },
  ],
  accessibility: [
    "A screen reader hears each step when the agent is there, and the keyboard is led to the first thing that the person has to use.",
    "Escape stops it at any time, and so does the button beside its words.",
    "For people who want less motion it is there at once.",
    'The words of a step must make sense alone, such as "Write the new share here", because they stand beside the thing.',
  ],
  examples: [
    {
      title: "It shows where the limit is, and leaves the saving to the person",
      kind: "good",
      code: `import * as React from "react"
import { AppHelp, type AppHelpLabels, type HelpTopic } from "@/components/ui/app-help"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const topics: HelpTopic[] = [{
  id: "margin", question: "Where do I change the lowest margin?", answer: "At the top of the products page. The price agent does not go below it.", places: ["products"],
  steps: [{ target: "products", text: "Open the products page.", opens: true }, { target: "margin", text: "Write the new share here." }, { target: "save", text: "Save it. I leave that to you." }],
}]
const labels: AppHelpLabels = {
  title: "Help", here: "People ask on this screen", elsewhere: "On other screens", show: "Show me where", stop: "Stop", back: "Another question", close: "Close the panel", field: "Ask the agent", placeholder: "What do you want to do?", send: "Send",
  reading: "Let me look…", unknown: "I do not know the answer, and I will not guess.", passOn: "Pass it on to Elif", passedOn: "Elif has it now", good: "That is all.",
}
interface Props { place: string; answer: (text: string) => Promise<HelpTopic | undefined>; passOn: () => void; close: () => void }

export function Help({ place, answer, passOn, close }: Props) {
  const [topic, setTopic] = React.useState<HelpTopic>()
  const [asked, setAsked] = React.useState<string>()
  const [busy, setBusy] = React.useState(false)
  const ask = async (text: string) => {
    setTopic(undefined)
    setAsked(text)
    setBusy(true)
    setTopic(await answer(text))
    setBusy(false)
  }
  return (
    <AppHelp
      face={<Avatar kind="agent" size="sm"><AvatarFallback>H</AvatarFallback></Avatar>} topics={topics} place={place} labels={labels} locale="en-GB"
      topic={topic} onTopicChange={(next) => { setTopic(next); setAsked(undefined) }} asked={asked} onAsk={ask} busy={busy} onPassOn={passOn} onClose={close}
    />
  )
}`,
    },
    {
      title: "Help in a color of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AppHelp, type AppHelpProps } from "@/components/ui/app-help"

export function Help(props: AppHelpProps) {
  return <AppHelp {...props} className="bg-[#fef9c3]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "prompt-area"],
  screen: {
    unavailable:
      "It shows places in the app around it, and a screen that an agent draws has none of their names. Your agent answers with a HelpTopic instead.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.1", notes: "The quiet button is as easy to read as the main one, on a plate in the dark, too." },
    { version: "0.1.0", notes: "First version." },
  ],
})
