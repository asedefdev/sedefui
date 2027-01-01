import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "rich-text",
  title: "Rich Text",
  kind: "component",
  group: "Agent",
  version: "0.2.3",
  tier: "free",
  summary:
    "The Markdown an agent writes, shown while it writes. Nothing jumps, and light passes only over the line that is being written.",
  keywords: ["markdown", "streaming", "answer", "response", "code block", "chat message", "prose", "typing"],
  useWhen: [
    "An agent answers in Markdown, and people read along while it writes.",
    "A stored text in Markdown is shown, such as a description or a help page.",
  ],
  avoidWhen: [
    { when: "Every statement needs its source.", use: "Sourced Answer." },
    { when: "People change the text.", use: "Editor." },
    {
      when: "The text has no Markdown in it, such as the words of a person in a conversation.",
      use: "A paragraph, or MentionText from Mention when people are called in it.",
    },
    { when: "The answer is records to sort, filter or select.", use: "Data Table." },
  ],
  parts: [
    {
      name: "RichText",
      description:
        "The text. Give text as far as it has come, again and again, with busy while more is on its way. Whole words appear, and a mark such as ** only when it can be shown. It knows headings, lists, tables, quotes, code, links, bold and slanted text.",
    },
  ],
  variants: [
    {
      prop: "mentions",
      value: '[{ id: "ledger", name: "Ledger", face: <Avatar … />, href: "/agents/ledger" }]',
      meaning:
        "Those whose names become chips when the text calls them with an @. Code and links are left alone. called tells two with the same name apart.",
    },
    {
      prop: "renderLink",
      value: "({ href, children }) => <Link href={href}>{children}</Link>",
      meaning:
        "Draws a link with your router. Return undefined to leave one as it is. renderMention does the same for a name.",
    },
    {
      prop: "busy",
      value: "true",
      meaning: "It is still being written. The line that grows stands on a bed, and light passes over it.",
    },
    {
      prop: "heading",
      value: "2 to 6",
      meaning:
        "The highest heading level that fits the page around it. A # in the text never becomes a second page title.",
    },
  ],
  accessibility: [
    "Set heading to one below the heading that stands above it.",
    "aria-busy is set while it is written. Put it into Conversation, which is a log, so that screen readers hear it.",
    "copyLabel names the button that copies a piece of code. The code itself can be scrolled with the keyboard.",
    "HTML in the text stays text, a picture becomes a link, and a link that would run a script stays words.",
  ],
  examples: [
    {
      title: "An answer while it comes in",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { RichText } from "@/components/ui/rich-text"

export function Answer({ text, isWriting }: { text: string; isWriting: boolean }) {
  return (
    <div role="log" aria-label="Questions about the help page" className="flex flex-col gap-2">
      <Avatar kind="agent" size="sm" busy={isWriting}><AvatarFallback>W</AvatarFallback></Avatar>
      <RichText text={text} busy={isWriting} copyLabel="Copy the code" heading={3} />
    </div>
  )
}`,
    },
    {
      title: "A button drawn by hand under the answer",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { RichText } from "@/components/ui/rich-text"

export function Answer({ text, again }: { text: string; again: () => void }) {
  return (
    <div>
      <RichText text={text} copyLabel="Copy the code" />
      <button onClick={again}>Write again</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "mention", "theme"],
  lib: ["beds", "markdown", "markdown-mentions", "mentions", "prose", "sides"],
  screen: {
    parts: [
      {
        name: "RichText",
        children: "none",
        events: [],
        props: {
          text: { type: "text", required: true, description: "The text, in Markdown. HTML in it is shown as text." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.3",
      notes:
        "A long line of code keeps its distance from the edge of its box, and fades where it goes on. In a grid, it no longer makes its column wider.",
    },
    { version: "0.2.2", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },

    { version: "0.2.1", notes: "A long text without spaces, such as an address or a code, no longer slows it down." },
    {
      version: "0.2.0",
      notes:
        "mentions shows a name as a chip with a face. renderLink and renderMention let the app draw a link or a name itself. Code between two or more backticks may hold backticks of its own.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
