"use client"

import { ArrowRightIcon, FileTextIcon, MailIcon } from "@/registry/sedef/lib/more-icons"
import * as React from "react"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Badge } from "@/registry/sedef/ui/badge"
import {
  DecisionActions,
  DecisionAgent,
  DecisionCard,
  DecisionChange,
  DecisionChanges,
  DecisionOptions,
  DecisionOutcome,
  DecisionQueue,
  DecisionReason,
  DecisionScope,
  type DecisionState,
  DecisionTitle,
} from "@/registry/sedef/ui/decision-card"
import { useAssistant } from "./assistant"
import { looks } from "./agents"

const customers: Record<string, { name: string; owes: string; color: string }> = {
  marmara: { name: "Marmara Seramik", owes: "€18,400", color: "bg-category-1 text-category-1-surface" },
  ege: { name: "Ege Mermer", owes: "€9,250", color: "bg-category-3 text-category-3-surface" },
  kapadokya: { name: "Kapadokya Turizm", owes: "€6,120", color: "bg-category-5 text-category-5-surface" },
}
const ids = ["language", ...Object.keys(customers)]
const languages = [
  { value: "tr", label: "Turkish", description: "All three wrote to you in Turkish.", hint: "Recommended" },
  { value: "en", label: "English", description: "The language of their contracts." },
]
const wait = () => new Promise((resolve) => setTimeout(resolve, 700))

/** Sends nothing. */
export function DecisionCardExample() {
  const [states, setStates] = React.useState<Record<string, DecisionState>>({})
  const [language, setLanguage] = React.useState(["tr"])
  const [always, setAlways] = React.useState(false)
  const state = (id: string) => states[id] ?? "waiting"
  const decide = (who: string[], next: DecisionState) => async () => {
    await wait()
    setStates((old) => ({ ...old, ...Object.fromEntries(who.map((id) => [id, next])) }))
  }

  const reminder = (who: string[]) => {
    const one = who.length === 1
    const now = state(who[0]!)
    return (
      <DecisionCard kind="approve" state={now}>
        <DecisionAgent
          face={
            <Avatar kind="agent" {...looks.collections} size="sm">
              <AvatarFallback>Co</AvatarFallback>
            </Avatar>
          }
          aside="2 min ago"
        >
          Collections agent
        </DecisionAgent>
        <DecisionTitle level={2}>
          {one ? `Send a reminder to ${customers[who[0]!]!.name}?` : `Send ${who.length} payment reminders?`}
        </DecisionTitle>
        <DecisionReason>
          {one ? "The invoice is more than 14 days late." : "These invoices are more than 14 days late."}
        </DecisionReason>
        <DecisionChanges>
          <DecisionChange
            icon={<MailIcon />}
            aside={who
              .map((id) => customers[id]!)
              .map(({ name, color }) => (
                <Avatar key={name} size="sm" className="size-7 not-first:-ms-2">
                  <AvatarFallback className={color}>
                    {name
                      .split(" ")
                      .map((word) => word[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
              ))}
          >
            {one ? "The customer gets an email" : `${who.length} customers get an email`}
          </DecisionChange>
          <DecisionChange
            icon={<FileTextIcon />}
            aside={
              <>
                <Badge variant="warning">Late</Badge>
                <ArrowRightIcon aria-label="becomes" className="size-3.5 rtl:-scale-x-100 text-muted-foreground" />
                <Badge variant="secondary">Reminded</Badge>
              </>
            }
          >
            {one ? `Invoice over ${customers[who[0]!]!.owes}` : "Invoices over €33,770"}
          </DecisionChange>
        </DecisionChanges>
        <DecisionActions
          confirmLabel={one ? "Send 1 email" : `Send ${who.length} emails`}
          onConfirm={decide(who, "approved")}
          declineLabel="Do not send"
          onDecline={decide(who, "declined")}
        />
        <DecisionOutcome>{now === "approved" ? "Sent" : now === "declined" && "Nothing was sent"}</DecisionOutcome>
      </DecisionCard>
    )
  }
  const { decision } = useAssistant()
  return (
    <div className="flex w-full max-w-lg flex-col gap-(--space-section)">
      <DecisionQueue
        decisions={ids.map((id) => ({ id, state: state(id), groupKey: id in customers ? "reminder" : undefined }))}
        renderDecision={(id) =>
          id in customers ? (
            reminder([id])
          ) : (
            <DecisionCard kind="choose" state={state(id)}>
              <DecisionAgent
                face={
                  <Avatar kind="agent" {...looks.collections} size="sm">
                    <AvatarFallback>Co</AvatarFallback>
                  </Avatar>
                }
                aside="Just now"
              >
                Collections agent
              </DecisionAgent>
              <DecisionTitle level={2}>Which language should the reminders use?</DecisionTitle>
              <DecisionOptions options={languages} value={language} onValueChange={setLanguage} />
              <DecisionScope checked={always} onCheckedChange={setAlways} undo="Undo it in the settings.">
                Do not ask again in this conversation
              </DecisionScope>
              <DecisionActions confirmLabel="Use this language" onConfirm={decide([id], "answered")} />
              <DecisionOutcome>
                {state(id) === "answered" && `The agent writes in ${language[0] === "tr" ? "Turkish" : "English"}`}
              </DecisionOutcome>
            </DecisionCard>
          )
        }
        renderGroup={reminder}
        openLabel={(count) => `Show ${count} reminders`}
        separateLabel="Decide separately"
      />
      {decision("email")}
      {decision("form")}
    </div>
  )
}
