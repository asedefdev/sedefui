"use client"

import * as React from "react"
import { SearchIcon, UndoIcon } from "@/registry/sedef/lib/icons"
import { FileTextIcon, UsersIcon } from "@/registry/sedef/lib/more-icons"
import { AppSearch, type SearchHit, type SearchLens } from "@/registry/sedef/ui/app-search"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { toast } from "@/registry/sedef/ui/toast"
import { looks } from "./agents"

const labels = {
  title: "Search",
  placeholder: "Pages, records, or what agents did",
  ask: "Ask the agent",
  none: "Nothing matches. You can ask the agent.",
  kinds: { places: "Pages", records: "Records", doings: "What agents did" },
  recent: { doings: "While you were away" },
  open: "Open",
}
const lenses: SearchLens[] = [
  { id: "price", kind: "agent", words: ["price agent"] },
  { id: "stock", kind: "agent", words: ["stock agent"] },
  { id: "today", kind: "day", words: ["today"] },
  { id: "yesterday", kind: "day", words: ["yesterday"] },
]
const face = (id: "price" | "stock", letters: string) => (
  <Avatar kind="agent" {...looks[id]} size="sm">
    <AvatarFallback>{letters}</AvatarFallback>
  </Avatar>
)
const told = (title: string, text: string, action?: React.ReactNode) => (
  <>
    <p className="text-base font-medium">{title}</p>
    <p className="text-pretty text-muted-foreground">{text}</p>
    {action}
  </>
)
const hits: SearchHit[] = [
  {
    id: "customers",
    kind: "places",
    title: "Customers",
    face: <UsersIcon />,
    preview: told("Customers", "Sorted by their last order."),
  },
  {
    id: "1048",
    kind: "records",
    title: "Deniz Market",
    note: "Order 1048",
    aside: "€1,240",
    face: <FileTextIcon />,
    preview: told("Deniz Market", "Order 1048 is packed, and leaves on 29 December."),
  },
  {
    id: "film",
    kind: "doings",
    title: "Raised the price of stretch film",
    note: "Price agent",
    aside: "today 09:12",
    lenses: ["price", "today"],
    face: face("price", "Pr"),
    preview: told(
      "Raised the price of stretch film",
      "From €8.40 to €8.90. It costs us 6 percent more since Monday.",
      <Button variant="ghost" className="mt-auto w-full bg-bed" onClick={() => toast.add({ title: "Back to €8.40" })}>
        <UndoIcon className="rtl:-scale-x-100" />
        Undo
      </Button>,
    ),
  },
  {
    id: "count",
    kind: "doings",
    title: "Counted the store room",
    note: "Stock agent",
    aside: "yesterday 16:40",
    lenses: ["stock", "yesterday"],
    face: face("stock", "St"),
    preview: told("Counted the store room", "889 of 900 products match. The other 11 are in a list for you."),
  },
]

/** Ask it like a person: "what did the price agent do today". */
export function AppSearchExample() {
  const [isOpen, setOpen] = React.useState(false)
  const [text, setText] = React.useState("")
  const start = (text: string) => {
    setText(text)
    setOpen(true)
  }
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button onClick={() => start("")}>
        <SearchIcon />
        Search
      </Button>
      <Button variant="ghost" className="bg-bed" onClick={() => start("price agent today")}>
        “price agent today”
      </Button>
      <AppSearch
        open={isOpen}
        onOpenChange={setOpen}
        text={text}
        onTextChange={setText}
        hits={hits}
        lenses={lenses}
        labels={labels}
        face={face("stock", "St")}
        onSelect={(hit) => toast.add({ title: `Opens ${hit.title}` })}
        onAsk={(question) => toast.add({ title: `Asks the agent: ${question}` })}
      />
    </div>
  )
}
