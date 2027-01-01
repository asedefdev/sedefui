import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "suggestions",
  title: "Suggestions",
  kind: "component",
  group: "Agent",
  version: "0.2.2",
  tier: "free",
  summary:
    "What an agent would change in a text: only the words that change are marked, with a reason, and a person says yes or no to each.",
  keywords: ["track changes", "diff", "review", "accept", "reject", "proofread", "rewrite", "edit suggestions"],
  useWhen: [
    "An agent has read a text and would write some places differently.",
    "A person answers each change on its own before the text goes out.",
  ],
  avoidWhen: [
    { when: "People also write in the text themselves.", use: "Editor, which brings Suggestions along." },
    { when: "Records change, not words.", use: "Impact Preview." },
    { when: "An agent needs a yes before it acts.", use: "Decision Card." },
    { when: "The whole text is written anew.", use: "Versions." },
    { when: "People talk about certain words before anything changes.", use: "Comments." },
  ],
  parts: [
    {
      name: "SuggestedText",
      description:
        "Plain text with the changes marked in it: the old words are struck, the new ones stand on a plate. Leave an answered suggestion out of suggestions, and put an accepted one into the text with applySuggestion. The other words glide to their new place.",
    },
    {
      name: "Suggestions",
      description:
        "The card for one suggestion at a time: face, why, source, and yes or no. The buttons stay where they are. Without a value and a note it fades away, so leave it on the page. note says that somebody is still looking.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: "an id",
      meaning: "The suggestion that is spoken of. Give both parts the same value, and its sentence stands on a bed.",
    },
    { prop: "value", value: "null", meaning: "None is spoken of. The marks stay, the card goes." },
  ],
  accessibility: [
    "labels.change says old and new in one sentence for people who do not see the marks. Pass every label in the user's language.",
    "Everything can be answered with the keyboard in the card. The marks in the text are only a shortcut for the mouse.",
    "Offer a way back after an answer. A yes is quickly clicked.",
    "why gives a reason, not praise for the new words. source says where the reason comes from.",
  ],
  examples: [
    {
      title: "A letter before it goes out",
      kind: "good",
      code: `import * as React from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { applySuggestion, SuggestedText, type Suggestion, Suggestions } from "@/components/ui/suggestions"

const labels = {
  title: (count: number) => \`\${count} suggestions\`, accept: "Accept", refuse: "Refuse", previous: "Previous", next: "Next",
  position: (at: number, count: number) => \`\${at} of \${count}\`, change: (old: string, next: string) => \`"\${old}" becomes "\${next}"\`,
}

export function Letter({ letter, ideas }: { letter: string; ideas: Suggestion[] }) {
  const [now, setNow] = React.useState({ text: letter, open: ideas })
  const [before, setBefore] = React.useState<typeof now>()
  const [value, setValue] = React.useState(ideas[0]?.id ?? null)
  const answer = (one: Suggestion, text: string) => {
    const open = now.open.filter((other) => other !== one)
    setBefore(now)
    setNow({ text, open })
    setValue(open[0]?.id ?? null)
  }
  return (
    <div className="flex flex-col items-start gap-4">
      <SuggestedText text={now.text} suggestions={now.open} value={value} onValueChange={setValue} />
      <Suggestions
        suggestions={now.open} value={value} onValueChange={setValue} labels={labels} face={<Avatar kind="agent" size="sm"><AvatarFallback>W</AvatarFallback></Avatar>}
        onAccept={(one) => answer(one, applySuggestion(now.text, one))} onRefuse={(one) => answer(one, now.text)}
      />
      {before && <Button variant="ghost" size="sm" onClick={() => setNow(before)}>Undo</Button>}
    </div>
  )
}`,
    },
    {
      title: "Accepting everything with a button of its own",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { SuggestedText, type Suggestion } from "@/components/ui/suggestions"

export function Letter({ text, ideas, acceptAll }: { text: string; ideas: Suggestion[]; acceptAll: () => void }) {
  return (
    <div>
      <SuggestedText text={text} suggestions={ideas} />
      <button onClick={acceptAll}>Accept all</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme", "rolling-number"],
  lib: ["beds", "suggest", "words"],
  screen: {
    unavailable:
      "Whether a suggestion is accepted is up to a person, and the text belongs to the app. An agent sends suggestions to the app, which shows them here.",
  },
  changelog: [
    {
      version: "0.2.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.2.1", notes: "Free, along with Editor." },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
