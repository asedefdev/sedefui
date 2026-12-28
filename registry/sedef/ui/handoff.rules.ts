import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "handoff",
  title: "Handoff",
  kind: "component",
  group: "Agent",
  version: "0.2.0",
  tier: "free",
  summary:
    "Gives work to an agent or a person in one sentence: who does it, how far they may go, and when they come back.",
  keywords: ["assign", "delegate", "hand over", "give to agent", "assignee", "task assignment", "permissions"],
  useWhen: [
    "A person gives an agent work that it does on its own for a while.",
    "It should be clear beforehand what the agent may do and when it asks.",
  ],
  avoidWhen: [
    { when: "People tell the agent in their own words what to do.", use: "Prompt Area." },
    { when: "It sets what an agent may always do, not only this time.", use: "Agent Permissions." },
    { when: "An agent asks for something.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "Handoff",
      description:
        'The form. label names it. onHandoff is the yes of the person. Escape calls onCancel, too. Inside a card use variant="bed", the same as the PromptArea it takes the place of.',
    },
    {
      name: "HandoffSentence",
      description:
        "The sentence, written out by the app in the language of the person. Each language has an order of its own, so do not put it together from pieces.",
    },
    {
      name: "HandoffTerm",
      description:
        "One word group of the sentence that can be another one. label asks for it. An option can have a text that fits into the sentence, such as another case or a small letter.",
    },
    {
      name: "HandoffNote",
      description: "Says what follows from the sentence as it stands, and that it can be taken back. Required.",
    },
    { name: "HandoffActions", description: "Cancel, and hand over." },
    {
      name: "HandoffPlace",
      description:
        "Lets the Handoff take the place of the Prompt Area at the foot of a conversation. It grows from one to the other, the words written so far stay, and the focus goes along.",
    },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "It floats over a page." },
    {
      prop: "variant",
      value: "bed",
      meaning: "It lies in a card, flat and without a shadow. What can be changed stands on plates.",
    },
    { prop: "pending", value: "true", meaning: "HandoffActions: the app passes it on." },
  ],
  accessibility: [
    "The sentence is read out as one, with each term as a button in it.",
    "HandoffNote is read out when it changes, so people hear what their choice means.",
    "Begin with the most careful terms: the agent asks first, and changes nothing by itself.",
    "What the sentence allows must hold on the server, too. It is a promise to the person.",
    "Write the terms into the conversation as a ConversationEvent, so they can be read later.",
  ],
  examples: [
    {
      title: "Give a task to an agent",
      kind: "good",
      code: `import * as React from "react"
import { Handoff, HandoffActions, HandoffNote, HandoffSentence, HandoffTerm } from "@/components/ui/handoff"

const who = [{ value: "stock", label: "Stock" }, { value: "words", label: "Words" }]
const may = [{ value: "suggest", label: "Only suggest", text: "only suggest changes" }, { value: "change", label: "Change it", text: "change the list" }]
const ask = [{ value: "each", label: "Before each change", text: "before each change" }, { value: "delete", label: "Before it deletes", text: "before it deletes" }]
const notes: Record<string, string> = {
  suggest: "Nothing changes until you agree. You can take it back at any time.",
  change: "Changes show at once and can be undone. You can take it back at any time.",
}

export function Give({ give, close }: { give: (terms: { who: string; may: string; ask: string }) => void; close: () => void }) {
  const [terms, setTerms] = React.useState({ who: "stock", may: "suggest", ask: "each" })
  return (
    <Handoff label="Hand over" onHandoff={() => give(terms)} onCancel={close}>
      <HandoffSentence>
        <HandoffTerm label="Who does it" options={who} value={terms.who} onValueChange={(value) => setTerms({ ...terms, who: value })} /> does this. It may <HandoffTerm label="What it may do" options={may} value={terms.may} onValueChange={(value) => setTerms({ ...terms, may: value })} /> and asks me <HandoffTerm label="When it asks" options={ask} value={terms.ask} onValueChange={(value) => setTerms({ ...terms, ask: value })} />.
      </HandoffSentence>
      <HandoffNote>{notes[terms.may]}</HandoffNote>
      <HandoffActions confirmLabel="Hand over" cancelLabel="Cancel" onCancel={close} />
    </Handoff>
  )
}`,
    },
    {
      title: "A handoff that does not say what follows",
      kind: "bad",
      violates: "handoff-note",
      code: `import { Handoff, HandoffActions, HandoffSentence, HandoffTerm } from "@/components/ui/handoff"

export function Give({ who, setWho, give, close }: { who: string; setWho: (who: string) => void; give: () => void; close: () => void }) {
  return (
    <Handoff label="Hand over" onHandoff={give} onCancel={close}>
      <HandoffSentence><HandoffTerm label="Who does it" options={[{ value: "stock", label: "Stock" }]} value={who} onValueChange={setWho} /> does this.</HandoffSentence>
      <HandoffActions confirmLabel="Hand over" cancelLabel="Cancel" onCancel={close} />
    </Handoff>
  )
}`,
    },
  ],
  checks: ["handoff-note"],
  dependencies: ["cn"],
  registryDependencies: ["button", "dropdown-menu", "theme"],
  screen: { unavailable: "It is how a person gives work away. An agent cannot give itself work, or write the terms." },
  changelog: [
    { version: "0.2.0", notes: 'variant="bed" for a place inside a card.' },
    { version: "0.1.0", notes: "First version." },
  ],
})
