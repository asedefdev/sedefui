import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "app-search",
  title: "App Search",
  kind: "component",
  group: "Overlay",
  version: "0.1.1",
  tier: "free",
  summary:
    "One line that finds places, records and what agents did. Words such as an agent or a day narrow it, wherever they stand in the question.",
  keywords: [
    "global search",
    "search dialog",
    "activity search",
    "audit log",
    "history",
    "natural language search",
    "find anything",
    "omnibox",
    "search bar",
  ],
  useWhen: [
    "People look for a record or a place from anywhere in the app.",
    "Agents work while nobody watches, and people want to find and undo what they did.",
  ],
  avoidWhen: [
    { when: "People run commands by keyboard.", use: "Command." },
    { when: "One list or table is narrowed.", use: "Filter Bar." },
    { when: "A value for a form is chosen.", use: "Combobox." },
  ],
  parts: [
    {
      name: "AppSearch",
      description:
        "The window with the line, what it finds, and the chosen hit beside it. The app holds text, so it can open the search with a question. The last row always hands what was typed to an agent.",
    },
  ],
  variants: [
    {
      prop: "lenses",
      value: "[{ id, kind, words }]",
      meaning:
        "Words that narrow. Two of one kind add up, such as two agents. Different kinds narrow each other, such as an agent and a day. In the line, each lies on a plate.",
    },
    {
      prop: "hits[].quiet",
      value: "true",
      meaning: "It is not among the few that stand there before anything is typed.",
    },
    { prop: "hits[].matched", value: "true", meaning: "Your server found it for this text. It is shown as it is." },
    {
      prop: "hits[].preview",
      value: "element",
      meaning: "Beside the list: the numbers of a record, or what an agent changed, why, and a button to undo it.",
    },
    {
      prop: "labels.kinds",
      value: "{ kind: title }",
      meaning: "The groups, in this order. Up to five hits of each are shown.",
    },
  ],
  accessibility: [
    "Also give the search a visible button. Not everyone knows the shortcut.",
    "There is no room for the preview on a phone. Whatever can be done in it must also be where onSelect leads.",
    'Say in words what an agent did, such as "Raised the price of stretch film". A code or a table name says nothing.',
  ],
  examples: [
    {
      title: "Orders, and what the price agent did",
      kind: "good",
      code: `import * as React from "react"
import { FileIcon } from "@/lib/icons"
import { AppSearch, type SearchHit, type SearchLens } from "@/components/ui/app-search"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

const agent = (letters: string) => <Avatar kind="agent" size="sm"><AvatarFallback>{letters}</AvatarFallback></Avatar>
const lenses: SearchLens[] = [
  { id: "price", kind: "agent", words: ["price agent"] },
  { id: "today", kind: "day", words: ["today"] },
  { id: "yesterday", kind: "day", words: ["yesterday"] },
]
const labels = { title: "Search", placeholder: "Records, or what agents did", ask: "Ask the agent", none: "Nothing matches. You can ask the agent.", kinds: { records: "Records", doings: "What agents did" }, recent: { doings: "While you were away" }, open: "Open" }

export function Search({ go, ask, undo }: { go: (id: string) => void; ask: (text: string) => void; undo: (id: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState("")
  const hits: SearchHit[] = [
    { id: "1048", kind: "records", title: "Deniz Market", note: "Order 1048", aside: "€1,240", face: <FileIcon />, preview: <p>Order 1048, on its way</p> },
    { id: "film", kind: "doings", title: "Raised the price of stretch film", aside: "today 09:12", lenses: ["price", "today"], face: agent("Pr"), preview: <><p>From €8.40 to €8.90. It costs us 6 percent more.</p><Button variant="ghost" onClick={() => undo("film")}>Undo</Button></> },
  ]
  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>Search</Button>
      <AppSearch open={open} onOpenChange={setOpen} text={text} onTextChange={setText} hits={hits} lenses={lenses} labels={labels} face={agent("A")} onSelect={(hit) => go(hit.id)} onAsk={ask} />
    </>
  )
}`,
    },
    {
      title: "Icon button that opens it, without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import * as React from "react"
import { SearchIcon } from "@/lib/icons"
import { AppSearch, type AppSearchProps } from "@/components/ui/app-search"
import { Button } from "@/components/ui/button"

export function Search(props: Omit<AppSearchProps, "open" | "onOpenChange">) {
  const [open, setOpen] = React.useState(false)
  return <><Button size="icon" variant="ghost" onClick={() => setOpen(true)}><SearchIcon /></Button><AppSearch open={open} onOpenChange={setOpen} {...props} /></>
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "dialog"],
  lib: ["find"],
  screen: {
    unavailable: "It belongs to the whole app, not to one screen. An agent only gets the question that people hand on.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
