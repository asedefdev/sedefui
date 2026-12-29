"use client"

import * as React from "react"
import { PlusIcon } from "@/registry/sedef/lib/icons"
import { FileTextIcon } from "@/registry/sedef/lib/more-icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import {
  PromptArea,
  PromptAttach,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptInput,
  PromptSend,
  PromptWays,
} from "@/registry/sedef/ui/prompt-area"

const ways = [
  { value: "now", label: "Now" },
  { value: "next", label: "Next" },
  { value: "aside", label: "Aside" },
]
const goals: Record<string, string> = {
  now: "Goes to: Send the reminders",
  next: "Becomes the last step",
  aside: "Runs beside this work",
}

/** Sends nothing. A real app passes the words to its agent. */
export function PromptAreaExample() {
  const [way, setWay] = React.useState("now")
  const [files, setFiles] = React.useState(["Overdue invoices"])
  const [sent, setSent] = React.useState("The agent is sending reminders. Tell it something.")
  return (
    <div className="flex w-full max-w-lg flex-col gap-(--space-stack)">
      <p role="status" className="min-h-10 text-center text-sm text-pretty wrap-anywhere text-muted-foreground">
        <span ref={smoothText} className="line-clamp-2">
          {sent}
        </span>
      </p>
      <PromptArea onSend={(text) => setSent(`“${text}” ${goals[way]!.toLowerCase()}.`)}>
        <PromptContext>
          {files.map((name) => (
            <PromptContextItem
              key={name}
              onRemove={() => setFiles(files.filter((one) => one !== name))}
              removeLabel={`Remove ${name}`}
            >
              <FileTextIcon />
              {name}
            </PromptContextItem>
          ))}
        </PromptContext>
        <PromptInput label="Message to the agent" placeholder="For example: be kinder to old customers" />
        <PromptBar>
          <PromptAttach
            label="Add files"
            accept="application/pdf,image/*,.csv,.xlsx"
            maxSize={15_000_000}
            wrongType="Only PDF, pictures and tables."
            tooLarge="It is larger than 15 MB."
            onChooseMany={(added) => setFiles([...new Set([...files, ...added.map(({ name }) => name)])])}
          >
            <PlusIcon />
          </PromptAttach>
          <PromptWays label="Where it goes" ways={ways} value={way} onValueChange={setWay} />
          <PromptGoal>{goals[way]}</PromptGoal>
          <PromptSend label="Send" />
        </PromptBar>
      </PromptArea>
    </div>
  )
}
