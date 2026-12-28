import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sourced-answer",
  title: "Sourced Answer",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "free",
  summary:
    "An answer whose sentences show the very line they rest on, say when that line has changed since, and set the agent's own view apart.",
  keywords: ["citations", "references", "grounding", "footnotes", "sources", "rag", "inline citation"],
  useWhen: [
    "An agent answers from records, files or pages, and people act on the answer.",
    "What it read can change after the answer was written.",
  ],
  avoidWhen: [
    { when: "One value in a form came from somewhere.", use: "Field Origin." },
    { when: "The answer rests on nothing that can be shown.", use: "Plain text that says so." },
    { when: "People ask who did what, and when.", use: "Timeline." },
  ],
  parts: [
    {
      name: "SourcedAnswer",
      description: "Holds the sources and the one that is shown. Offers refresh when a source has changed.",
    },
    { name: "AnswerText", description: "One paragraph of the answer." },
    {
      name: "AnswerClaim",
      description: "A sentence that rests on a source. Pass the id, or several. A click shows the passage.",
    },
    {
      name: "AnswerValue",
      description: "A number or a word that may change when the answer is written again. The new one fades in.",
    },
    { name: "AnswerOpinion", description: "What the agent thinks. label says that no source says it." },
    {
      name: "AnswerSources",
      description:
        "The sources, and the passage of the chosen one with the words the sentence rests on in <mark>. Keeps its size. Required.",
    },
  ],
  variants: [
    {
      prop: "sources[].changed",
      value: "text",
      meaning: "The source is not what it was when the answer was written. Say what has changed.",
    },
    { prop: "refresh.pending", value: "true", meaning: "The answer is being written again." },
  ],
  accessibility: [
    "Each claim is a button that says its sources, and that one has changed.",
    "The sources are one radio group: the arrow keys go through them.",
    "Mark only the words that carry the sentence. A passage that is all marked shows nothing.",
    "Check on the server that a passage is really in the source. An agent can make one up.",
  ],
  examples: [
    {
      title: "Which customers pay late",
      kind: "good",
      code: `import { AnswerClaim, AnswerOpinion, type AnswerSource, AnswerSources, AnswerText, AnswerValue, SourcedAnswer } from "@/components/ui/sourced-answer"

interface Props { late: number; hasChanged: boolean; isWriting: boolean; writeAgain: () => void }

export function LateCustomers({ late, hasChanged, isWriting, writeAgain }: Props) {
  const sources: AnswerSource[] = [
    { id: "invoices", name: "Invoice list", passage: <><mark>{late} invoices</mark> are past their date. The oldest is 61 days late.</>, origin: "Read today, 14:20", changed: hasChanged ? "3 invoices were paid since" : undefined },
    { id: "contract", name: "Contract, page 4", passage: <>Reminders <mark>may be sent from the 15th day</mark> after the due date.</>, origin: <a href="/contracts/12#page-4">Open page 4</a> },
  ]
  return (
    <SourcedAnswer sources={sources} refresh={{ label: "Write again", onClick: writeAgain, pending: isWriting }}>
      <AnswerText>
        <AnswerClaim source="invoices"><AnswerValue>{late}</AnswerValue> invoices are late.</AnswerClaim>{" "}
        <AnswerClaim source="contract">You may remind them from the 15th day.</AnswerClaim>{" "}
        <AnswerOpinion label="The agent's view">A call would work better than an email here.</AnswerOpinion>
      </AnswerText>
      <AnswerSources label="Sources" />
    </SourcedAnswer>
  )
}`,
    },
    {
      title: "An answer that hides its sources",
      kind: "bad",
      violates: "answer-sources",
      code: `import { AnswerClaim, type AnswerSource, AnswerText, SourcedAnswer } from "@/components/ui/sourced-answer"

export function LateCustomers({ sources }: { sources: AnswerSource[] }) {
  return (
    <SourcedAnswer sources={sources}>
      <AnswerText><AnswerClaim source="invoices">42 invoices are late.</AnswerClaim></AnswerText>
    </SourcedAnswer>
  )
}`,
    },
  ],
  checks: ["answer-sources"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "theme"],
  screen: {
    parts: [
      {
        name: "SourcedAnswer",
        children: "none",
        events: ["refresh"],
        props: {
          claims: {
            type: "list",
            required: true,
            description: "The sentences of the answer, in order.",
            of: {
              text: { type: "text", required: true, maxLength: 400, description: "One sentence." },
              source: {
                type: "source",
                description:
                  "What it rests on. The app reads the passage from it. Without one, the sentence is shown as the agent's own view.",
              },
            },
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
