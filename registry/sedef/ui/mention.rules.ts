import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "mention",
  title: "Mention",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "People and agents are called into a text with an @. Each name becomes a chip with a face, while it is written and after it is sent.",
  keywords: [
    "at sign",
    "tag a person",
    "call an agent",
    "comment box",
    "username",
    "notify",
    "chip in text",
    "autocomplete",
  ],
  useWhen: [
    "A comment or a message is for certain people or agents, and they should hear of it.",
    "A sent text shows who was called, and leads to their page.",
    "Two people have the same name, and it matters which of them is meant.",
  ],
  avoidWhen: [
    {
      when: "People write to an agent, with context and a send button.",
      use: "Prompt Area. Its PromptInput takes the same people.",
    },
    { when: "An agent wrote the text, in Markdown.", use: "Rich Text with mentions." },
    { when: "People are picked for a field, such as those who sign.", use: "Combobox." },
    { when: "A whole document is written.", use: "Editor." },
  ],
  parts: [
    {
      name: "MentionInput",
      description:
        "A text in which people and agents are called with an @. The names stand out while somebody writes, and beneath stands who will hear of it.",
    },
    {
      name: "MentionText",
      description:
        "The words of a person, with a chip for everyone who is called. An @ in code, in a link or in an address stays as it is, and so does a name that nobody has.",
    },
    {
      name: "Mention",
      description: "One name in a text. It never makes a line higher, and it may break at the end of one.",
    },
  ],
  variants: [
    {
      prop: "called",
      value: '["deniz-2"]',
      meaning:
        "One id for each call, in the order of the text. onCalledChange gives them while somebody writes. Keep them with the text, and give them to MentionText.",
    },
    {
      prop: "href",
      value: '"/people/lena"',
      meaning: "On a person: the chip is a link to their page. For the link of a router use renderMention.",
    },
    {
      prop: "blocked",
      value: '"cannot see invoices"',
      meaning: "On a person: they can be called, but will hear nothing of it. It is said before the text is sent.",
    },
    {
      prop: "status",
      value: "(told, blocked) => string",
      meaning: "Says beneath the field who will hear of it. Always pass it when somebody can be blocked.",
    },
  ],
  accessibility: [
    "Put MentionInput into a Field with a FieldLabel, or pass aria-label. listLabel names the list.",
    "In the list the arrow keys move, Enter or Tab chooses and Escape closes. The focus stays in the field.",
    "The text stays plain, so the caret, undo and the keyboard of a phone work as in any field.",
    "A chip with href is a link and is reached with Tab. The face is not read, because the name is beside it.",
  ],
  examples: [
    {
      title: "Write a comment and show it",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { type Mentionable, MentionInput, MentionText } from "@/components/ui/mention"

export function Talk({ people, comments, send }: { people: (Mentionable & { href: string })[]; comments: { id: string; text: string; called: string[] }[]; send: (text: string, called: string[]) => void }) {
  const [text, setText] = React.useState("")
  const [called, setCalled] = React.useState<string[]>([])
  return (
    <div className="flex flex-col gap-4">
      {comments.map((one) => <p key={one.id}><MentionText text={one.text} people={people} called={one.called} /></p>)}
      <Field>
        <FieldLabel>Comment</FieldLabel>
        <MentionInput value={text} onValueChange={setText} people={people} called={called} onCalledChange={setCalled} listLabel="People and agents" />
      </Field>
      <Button onClick={() => send(text, called)}>Send</Button>
    </div>
  )
}`,
    },
    {
      title: "A send button that is only an icon, without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { SendIcon } from "@/lib/more-icons"
import { Button } from "@/components/ui/button"
import { type Mentionable, MentionInput } from "@/components/ui/mention"

export function Talk({ people, text, setText, send }: { people: Mentionable[]; text: string; setText: (text: string) => void; send: () => void }) {
  return (
    <div>
      <MentionInput aria-label="Comment" value={text} onValueChange={setText} people={people} listLabel="People and agents" />
      <Button size="icon" onClick={send}><SendIcon /></Button>
    </div>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  lib: ["mention-chip", "mention-field", "mentions"],
  screen: { unavailable: "Calling somebody sends them a message. A person does that, not an agent." },
  changelog: [
    { version: "0.1.1", notes: "A long text without spaces, such as an address or a code, no longer slows it down." },
    { version: "0.1.0", notes: "First version." },
  ],
})
