"use client"

import * as React from "react"
import { FileTextIcon, MailIcon, UsersIcon } from "@/registry/sedef/lib/more-icons"
import { Button } from "@/registry/sedef/ui/button"
import {
  AnswerClaim,
  AnswerOpinion,
  type AnswerSource,
  AnswerSources,
  AnswerText,
  AnswerValue,
  SourcedAnswer,
} from "@/registry/sedef/ui/sourced-answer"

/** The records are made up. A real app reads the passages from its own data. */
export function SourcedAnswerExample() {
  const [state, setState] = React.useState<"changed" | "writing" | "fresh">("changed")
  const isFresh = state === "fresh"
  const sources: AnswerSource[] = [
    {
      id: "invoices",
      name: "Invoice list",
      icon: <FileTextIcon />,
      passage: (
        <>
          42 invoices are past their date. <mark>Together they are {isFresh ? "€29,840" : "€31,840"}.</mark> The oldest
          is 61 days late.
        </>
      ),
      origin: isFresh ? "Read just now" : "Read today, 14:20",
      changed: isFresh ? undefined : "Pearl Bakery paid €2,000 since",
    },
    {
      id: "history",
      name: "Payment history",
      icon: <UsersIcon />,
      passage: (
        <>
          42 late customers, last 12 months. <mark>38 of them were never more than 10 days late.</mark> 4 were more than
          30 days late.
        </>
      ),
      origin: "Read today, 14:20",
    },
    {
      id: "mail",
      name: "Marble House, email",
      icon: <MailIcon />,
      passage: (
        <>
          “I wrote last week, too. <mark>We could not pay this Friday, but we will next week for sure.</mark> Thank you
          for your patience.”
        </>
      ),
      origin: "12 June, 09:14",
    },
  ]
  const writeAgain = () => {
    setState("writing")
    setTimeout(() => setState("fresh"), 900)
  }
  return (
    <div className="flex w-full max-w-2xl flex-col gap-(--space-stack)">
      <div className="rounded-3xl bg-card p-(--space-inset) shadow-raised">
        <SourcedAnswer
          sources={sources}
          refresh={{ label: "Write again", onClick: writeAgain, pending: state === "writing" }}
        >
          <AnswerText>
            <AnswerClaim source="invoices">
              42 invoices are late this month, <AnswerValue>{isFresh ? "€29,840" : "€31,840"}</AnswerValue> in all.
            </AnswerClaim>{" "}
            <AnswerClaim source="history">38 of these customers have always paid within 10 days.</AnswerClaim>{" "}
            <AnswerClaim source={["mail", "history"]}>Marble House promised twice and did not pay.</AnswerClaim>{" "}
            <AnswerOpinion label="The agent’s view">A call would work better there than an email.</AnswerOpinion>
          </AnswerText>
          <AnswerSources label="Sources" />
        </SourcedAnswer>
      </div>
      <Button variant="ghost" size="sm" className="self-center" inert={!isFresh} onClick={() => setState("changed")}>
        Let someone else change a record
      </Button>
    </div>
  )
}
