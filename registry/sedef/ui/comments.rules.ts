import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "comments",
  title: "Comments",
  kind: "component",
  group: "Agent",
  version: "0.1.3",
  tier: "pro",
  summary:
    "People and agents talk about certain words of a text. The words lie on a bed with a pearl beside them, and what an agent proposes goes into the text once a person takes it.",
  keywords: [
    "annotations",
    "inline comments",
    "comment thread",
    "review",
    "feedback",
    "highlight",
    "resolve",
    "discussion",
  ],
  useWhen: [
    "Several people agree on a text, such as terms, a description or a plan.",
    "It must stay visible which words somebody meant, and whether it is settled.",
  ],
  avoidWhen: [
    { when: "The talk is about the whole piece of work, not about certain words.", use: "Conversation." },
    { when: "An agent goes through a text and proposes many changes.", use: "Suggestions." },
    { when: "People write a longer text themselves.", use: "Editor." },
    { when: "A single field needs a hint.", use: "FieldDescription." },
  ],
  parts: [
    {
      name: "CommentedText",
      description:
        "The text, and its marks. The marks are found by their words, so they stay with them when the text changes around them. When somebody chooses other words, a button comes up and onAsk gets them.",
    },
    {
      name: "Comments",
      description:
        "The talk that belongs to one mark: what it is about, and a button that settles it. Put a Conversation and a Prompt Area into it. It fills its parent, so give that a height.",
    },
    {
      name: "CommentChange",
      description:
        "What a message would change: the old words crossed out, the new ones on their bed, and an answer that can be taken back. Goes into a ConversationMessage.",
    },
  ],
  variants: [
    {
      prop: "marks[].isResolved",
      value: "true",
      meaning: "CommentedText: it is settled. The bed goes, and a small dot stays behind to open it again.",
    },
    {
      prop: "decision",
      value: "taken",
      meaning: "CommentChange: a person took it into the text. Change the text yourself.",
    },
    { prop: "decision", value: "left", meaning: "CommentChange: the text stays as it is." },
  ],
  accessibility: [
    'Each pearl is a button. labels.mark names it with the count and the words, such as "2 comments on “30 days”".',
    "The words can also be chosen with the keyboard, where the browser lets people move a cursor through text. Give those who cannot another way, such as a comment on the whole text.",
    "Only a person takes a change into the text. An agent proposes.",
    "Say why in the message, and where it is from. A change without a reason cannot be judged.",
  ],
  examples: [
    {
      title: "Terms with one open question",
      kind: "good",
      code: `import * as React from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CommentChange, CommentedText, Comments } from "@/components/ui/comments"
import { Conversation, ConversationMessage, ConversationText } from "@/components/ui/conversation"
import { PromptArea, PromptInput, PromptSend } from "@/components/ui/prompt-area"

type Decision = "taken" | "left" | undefined
interface Props { text: string; decision: Decision; decide: (next: Decision) => void; ask: (words: string, at: number) => void; send: (text: string) => void }

export function Terms({ text, decision, decide, ask, send }: Props) {
  const [active, setActive] = React.useState("pay")
  const [isResolved, setResolved] = React.useState(false)
  const words = decision === "taken" ? "within 45 days" : "within 30 days"
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <CommentedText text={text} marks={[{ id: "pay", words, count: 1, isResolved }]} locale="en-GB" value={active} onValueChange={setActive} onAsk={ask} labels={{ ask: "Comment", mark: (count, about) => \`\${count} comments on “\${about}”\` }} />
      <div className="h-96">
        <Comments className="h-full" about={words} isResolved={isResolved} onResolvedChange={setResolved} labels={{ about: "About", resolved: "Settled", resolve: "Resolve", reopen: "Open again" }}>
          <Conversation label="Comments" newestLabel="To the newest">
            <ConversationMessage face={<Avatar kind="agent" size="sm"><AvatarFallback>T</AvatarFallback></Avatar>} name="Terms agent" time="09:53">
              <ConversationText text="9 of 12 suppliers give 45 days." names={["Terms agent"]} />
              <CommentChange old="within 30 days" next="within 45 days" decision={decision} onDecide={decide} labels={{ take: "Put it in", leave: "Leave it", taken: "You put it in", left: "The text stays", undo: "Undo" }} />
            </ConversationMessage>
          </Conversation>
          <PromptArea variant="bed" onSend={send}><PromptInput label="Write a comment" /><PromptSend label="Send" /></PromptArea>
        </Comments>
      </div>
    </div>
  )
}`,
    },
    {
      title: "A marker color of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { CommentedText } from "@/components/ui/comments"

export function Terms({ text, show }: { text: string; show: (id: string) => void }) {
  return <CommentedText className="text-[17px] text-[#854d0e]" text={text} marks={[{ id: "pay", words: "within 30 days", count: 2 }]} locale="en-GB" value={null} onValueChange={show} labels={{ ask: "Comment", mark: (count, words) => \`\${count} on \${words}\` }} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["beds", "suggest", "words"],
  screen: {
    unavailable:
      "The text and what is said about it belong to the app. An agent answers through the app, and a person takes its change.",
  },
  changelog: [
    {
      version: "0.1.3",
      notes: "The button over chosen words stays whole at both edges, also when text is much larger.",
    },
    { version: "0.1.2", notes: "The quiet button is as easy to read as the main one, on a plate in the dark, too." },
    { version: "0.1.1", notes: "Text that is marked never makes a page wider while its window gets narrower." },
    { version: "0.1.0", notes: "First version." },
  ],
})
