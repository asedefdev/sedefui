import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "conversation",
  title: "Conversation",
  kind: "component",
  group: "Agent",
  version: "0.4.3",
  tier: "pro",
  summary:
    "What people and agents say and do about one piece of work, in one line of time. An agent's work stands in it as a single line.",
  keywords: [
    "chat",
    "comments",
    "thread",
    "messages",
    "discussion",
    "activity",
    "chat log",
    "mentions",
    "attachments",
    "sent files",
    "direct message",
    "chat bubble",
    "mobile chat",
    "chat message",
    "streaming response",
  ],
  useWhen: [
    "People and agents talk about the same piece of work.",
    "It must stay readable who asked for what, who did it, and what was agreed.",
  ],
  avoidWhen: [
    { when: "People look back at what happened, and do not answer.", use: "Timeline." },
    { when: "The plan of an agent matters, step by step.", use: "Agent Run." },
    { when: "The agent answers once, from sources.", use: "Sourced Answer." },
    { when: "Files wait to be sent.", use: "Prompt Area, with PromptContextItem." },
    { when: "It is about certain words of a text.", use: "Comments, which holds a Conversation." },
  ],
  parts: [
    {
      name: "Conversation",
      description:
        "The log. label names it. It keeps the newest in sight. When somebody reads further up it stays there, and a button with newestLabel goes back down. It fills its parent, so give that a height. plain is for two people: faces and names are left out, and the words take the whole width. faces is the size of the Avatars.",
    },
    {
      name: "ConversationMessage",
      description:
        "What somebody said. face is an Avatar. With continued, the same one goes on, and neither face nor name is shown again. own is for the words of the person who reads it: they stand on a bed at the end of the row. actions are buttons that answer it.",
    },
    {
      name: "ConversationTime",
      description: 'When the talk went on, such as "16:12" or "Yesterday". One quiet line between the messages.',
    },
    {
      name: "ConversationText",
      description: "Words of a person. The names in names that are called with an @ stand on a bed.",
    },
    {
      name: "ConversationFiles",
      description:
        "The files of a message, one to ten, from people and agents. files gives name, type, size in bytes and url. A picture shows itself in a place that is kept free for it, and becomes a file when it cannot be loaded. A click downloads. It goes into ConversationMessage, below the words or without any.",
    },
    {
      name: "ConversationEvent",
      description: "Something that happened in between, such as a handoff. detail says what was agreed.",
    },
    {
      name: "ConversationWork",
      description:
        "What an agent does, in one line that changes in place. note says what it does now, progress how far it is, question and actions what it needs.",
    },
  ],
  variants: [
    {
      prop: "plain",
      value: "true",
      meaning:
        "Two people, or a person and an agent. It can come and go with the width of the page, and nothing starts anew. Never with three, or nobody knows who has said it.",
    },
    { prop: "own", value: "true", meaning: "ConversationMessage: the person who reads this has written it." },
    { prop: "state", value: "working", meaning: "ConversationWork: it works. Light passes as far as progress says." },
    { prop: "state", value: "waiting", meaning: "It has a question. The line opens and shows question and actions." },
    {
      prop: "state",
      value: "done",
      meaning: "It is through. The note says what came out, and what the person does next.",
    },
    { prop: "state", value: "stopped", meaning: "A person has stopped it or taken it back." },
    { prop: "state", value: "failed", meaning: "It could not go on. The note says why, and actions offer a way out." },
  ],
  accessibility: [
    "It is a log, so what is new is read out. Put a number that counts up in aside, not in note.",
    "name is read out before the note of an agent, because its Avatar has no name of its own.",
    'downloadLabel is read out for each file. Put its name into it, such as "Download: report.pdf".',
    "name is read out before every message, also where it is not shown.",
    "The list can be scrolled with the keyboard.",
    "An agent says what it has found and that it is the person's turn. It does not say that the task is done.",
  ],
  examples: [
    {
      title: "A task that an agent works on",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Conversation, ConversationEvent, ConversationMessage, ConversationText, ConversationWork } from "@/components/ui/conversation"

const names = ["Stock", "Ada"]

export function Task({ done, total, asks, answer }: { done: number; total: number; asks: boolean; answer: (value: "merge" | "keep") => void }) {
  return (
    <Conversation label="Match the product list" newestLabel="To the newest">
      <ConversationMessage face={<Avatar size="sm"><AvatarFallback>A</AvatarFallback></Avatar>} name="Ada" time="10:42">
        <ConversationText text="The two lists do not agree. @Stock can you match them?" names={names} />
      </ConversationMessage>
      <ConversationEvent detail="It may change the list. It asks before it deletes.">Ada gave this to Stock</ConversationEvent>
      <ConversationWork
        face={<Avatar kind="agent" size="sm" busy={!asks}><AvatarFallback>S</AvatarFallback></Avatar>} name="Stock"
        state={asks ? "waiting" : "working"} note={asks ? "Has a question" : "Matching products"} progress={{ done, total }} aside={\`\${done} of \${total}\`}
        question="Six products are in both lists under different names. Are they the same?"
        actions={<><Button size="sm" onClick={() => answer("merge")}>Same, merge them</Button><Button size="sm" variant="ghost" onClick={() => answer("keep")}>Keep both</Button></>}
      />
    </Conversation>
  )
}`,
    },
    {
      title: "A file that an agent sends back",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Conversation, type ConversationFile, ConversationFiles, ConversationMessage } from "@/components/ui/conversation"

export function Chat({ files }: { files: ConversationFile[] }) {
  return (
    <Conversation label="Messages" newestLabel="To the newest">
      <ConversationMessage face={<Avatar kind="agent" size="sm"><AvatarFallback>D</AvatarFallback></Avatar>} name="Desk" time="10:47">
        Here is the plan.
        <ConversationFiles files={files} downloadLabel={(name) => \`Download: \${name}\`} locale="en-GB" />
      </ConversationMessage>
    </Conversation>
  )
}`,
    },
    {
      title: "A person and an agent on a phone",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Conversation, ConversationMessage, ConversationTime } from "@/components/ui/conversation"

interface Message { id: string; name: string; mine: boolean; text: string }

export function Chat({ narrow, day, messages }: { narrow: boolean; day: string; messages: Message[] }) {
  return (
    <Conversation plain={narrow} faces="default" label="Messages" newestLabel="To the newest">
      <ConversationTime>{day}</ConversationTime>
      {messages.map(({ id, name, mine, text }) => (
        <ConversationMessage key={id} own={narrow && mine} name={name} face={<Avatar kind={mine ? "person" : "agent"}><AvatarFallback>{name[0]}</AvatarFallback></Avatar>}>{text}</ConversationMessage>
      ))}
    </Conversation>
  )
}`,
    },
    {
      title: "An answer with a button of its own",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Conversation, ConversationWork } from "@/components/ui/conversation"

export function Task({ merge }: { merge: () => void }) {
  return (
    <Conversation label="Match the product list" newestLabel="To the newest">
      <ConversationWork face={<Avatar kind="agent" size="sm"><AvatarFallback>S</AvatarFallback></Avatar>} name="Stock" state="waiting" note="Has a question" question="Are they the same?" actions={<button onClick={merge}>Merge</button>} />
    </Conversation>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme", "rolling-number"],
  lib: ["files", "mentions"],
  screen: {
    parts: [
      {
        name: "Conversation",
        children: "none",
        events: ["answer"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The conversation, as the app records it. An agent cannot write words of a person into it.",
          },
          label: { type: "text", required: true, maxLength: 60, description: "Names the conversation." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.4.3",
      notes:
        "With very large text on a phone, how far the work is goes below what the agent does, so the words are not broken.",
    },

    {
      version: "0.4.2",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.4.1", notes: "The size of a file is easier to read under the pointer." },
    {
      version: "0.4.0",
      notes:
        "For a talk between two, also on a phone: plain leaves out faces and names, own puts the person's own words at the end of the row, and ConversationTime says when. faces makes room for larger Avatars. No change in your code is needed.",
    },
    { version: "0.3.0", notes: "ConversationFiles shows the files of a message." },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
