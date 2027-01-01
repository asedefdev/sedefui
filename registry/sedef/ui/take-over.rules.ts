import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "take-over",
  title: "Take Over",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "An agent at work on a record. A person takes the work from its place, does it by hand, and gives it back where it was.",
  keywords: [
    "take control",
    "human in the loop",
    "intervene",
    "correct the agent",
    "manual entry",
    "data entry",
    "document extraction",
    "invoice entry",
    "supervise",
  ],
  useWhen: [
    "An agent fills in a record from a paper or a message, and a person watches.",
    "A person should be able to put one field right without doing all of the work.",
  ],
  avoidWhen: [
    { when: "The person watches and uses the whole computer of the agent.", use: "Live Screen." },
    { when: "The agent is done, and the values are checked against the paper.", use: "Document Check." },
    { when: "A person gives new work away.", use: "Handoff." },
    { when: "It should only be seen who wrote a field.", use: "Field Origin." },
  ],
  parts: [
    {
      name: "TakeOver",
      description:
        "What is read on one side, what is written on the other, who has the work now, and the buttons that pass it on.",
    },
  ],
  variants: [
    {
      prop: "state",
      value: "agent, person, check, saved",
      meaning:
        "Who has the work. The agent stops at check and never saves by itself. Only a person goes from there to saved.",
    },
    {
      prop: "onTake",
      value: "the id of a field",
      meaning:
        "The person pressed in this field. Let the agent finish the word that it writes, stop it on the server, and set state to person.",
    },
    {
      prop: "onGive",
      value: "called",
      meaning:
        "Keep every field that has by set to person. Let the agent go on with the empty ones and with those that depend on what the person wrote.",
    },
    {
      prop: "from",
      value: "the id of a line",
      meaning: "The line that the field is read from. It lights up together with the field.",
    },
    {
      prop: "fields",
      value: "about 12 at most",
      meaning: "Both sides should be seen at once. Show a longer record part by part.",
    },
  ],
  accessibility: [
    "Pressing in a field or beginning to write in it takes the work. The focus stays in that field.",
    "Who has the work is said in words when it changes.",
    "Each field says who wrote it, in words or by a sign that has a name.",
    "With the keyboard, Tab goes through the fields as in any form.",
  ],
  examples: [
    {
      title: "An invoice that an agent writes down",
      kind: "good",
      code: `import { TakeOver, type TakeOverField, type TakeOverLabels, type TakeOverLine, type TakeOverState } from "@/components/ui/take-over"

const labels: TakeOverLabels = {
  take: "Take over",
  give: "Give it back",
  save: "I read it, save",
  saved: "Saved",
  lines: "The paper",
  fields: "The record",
  person: "You",
  agent: "Written by Ledger",
}
const says: Record<TakeOverState, string> = {
  agent: "Ledger writes",
  person: "Ledger waits. You have the work.",
  check: "Ledger has stopped. Nothing is saved yet.",
  saved: "Saved by you",
}

export function InvoiceEntry({ job, send }: {
  job: { state: TakeOverState; at?: string; lines: TakeOverLine[]; fields: TakeOverField[] }
  send: (what: "take" | "at" | "write" | "give" | "save", field?: string, value?: string) => void
}) {
  return (
    <TakeOver
      agent={{ name: "Ledger", tone: "sea" }}
      state={job.state}
      status={says[job.state]}
      note="It keeps every field that you write in."
      lines={job.lines}
      fields={job.fields}
      at={job.at}
      onAtChange={(field) => send("at", field)}
      onTake={(field) => send("take", field)}
      onValueChange={(field, value) => send("write", field, value)}
      onGive={() => send("give")}
      onSave={() => send("save")}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"

export function InvoiceEntry({ supplier, write }: { supplier: string; write: (value: string) => void }) {
  return <Input value={supplier} onChange={(event) => write(event.target.value)} />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "theme"],
  lib: ["plate"],
  screen: { unavailable: "A person takes the work here. The app has to stop the agent at that moment." },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
