"use client"

import * as React from "react"
import { MessageIcon } from "@/registry/sedef/lib/more-icons"
import { smoothList } from "@/registry/sedef/lib/motion"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { type Mentionable, MentionInput, MentionText } from "@/registry/sedef/ui/mention"

const face = (letters: string, agent = false) => (
  <Avatar size="sm" kind={agent ? "agent" : "person"} tone={agent ? "lagoon" : undefined} cut={4}>
    <AvatarFallback>{letters}</AvatarFallback>
  </Avatar>
)
/** Two of them are called Deniz Kaya. */
const people: (Mentionable & { href: string })[] = [
  { id: "lena", name: "Lena Vogt", note: "Accounts", face: face("LV"), href: "#lena" },
  { id: "omar", name: "Omar Haddad", note: "Treasury", face: face("OH"), href: "#omar" },
  { id: "ines", name: "Inês Duarte", blocked: "cannot see invoices", face: face("ID"), href: "#ines" },
  { id: "deniz", name: "Deniz Kaya", note: "Purchasing", face: face("DK"), href: "#deniz" },
  { id: "deniz-2", name: "Deniz Kaya", note: "Warehouse Bilecik", face: face("DK"), href: "#deniz-2" },
  { id: "ledger", name: "Ledger", note: "Agent, answers at once", face: face("L", true), href: "#ledger" },
]
const list = new Intl.ListFormat("en")
const names = (all: Mentionable[]) => list.format(all.map(({ name }) => name))
const status = (told: Mentionable[], blocked: Mentionable[]) => {
  if (!told.length && !blocked.length) return "Write @ to call somebody. Nobody is told yet"
  const not = blocked.length > 0 && `${names(blocked)} ${blocked[0]!.blocked}`
  if (!told.length) return `${not} and will not be told`
  return `${names(told)} will be told${not ? `. ${not} and will not be told` : ""}`
}

/** Write @ and choose somebody. Two people have the same name, and the note beside it tells them apart. */
export function MentionExample() {
  const [text, setText] = React.useState(
    "@Lena Vogt the corner of one plate is bent. Can we hold back 5%? @Inês Duarte has the photos. ",
  )
  const [called, setCalled] = React.useState(["lena", "ines"])
  const [sent, setSent] = React.useState([
    { id: 1, text: "@Deniz Kaya did the plates arrive? Write to lena@nordwerk.example if not.", called: ["deniz-2"] },
  ])
  return (
    <div className="flex w-full max-w-xl flex-col gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
      <ul ref={smoothList} aria-label="Comments">
        {sent.slice(-3).map((one) => (
          <li
            key={one.id}
            className="py-1.5 leading-relaxed text-pretty wrap-anywhere whitespace-pre-wrap transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
          >
            <MentionText text={one.text} people={people} called={one.called} />
          </li>
        ))}
      </ul>
      <Field>
        <FieldLabel>Comment</FieldLabel>
        <MentionInput
          value={text}
          onValueChange={setText}
          people={people}
          called={called}
          onCalledChange={setCalled}
          listLabel="People and agents"
          placeholder="Write a comment"
          status={status}
        />
      </Field>
      <Button
        className="self-end"
        disabled={!text.trim()}
        onClick={() => {
          setSent([...sent, { id: sent.length + 1, text: text.trim(), called }])
          setText("")
        }}
      >
        <MessageIcon /> Send
      </Button>
    </div>
  )
}
