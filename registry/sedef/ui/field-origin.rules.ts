import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "field-origin",
  title: "Field Origin",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "free",
  summary:
    "Shows which fields an agent filled in and from where, and never lets an agent overwrite what a person typed.",
  keywords: [
    "ai autofill",
    "suggested value",
    "provenance",
    "source",
    "accept",
    "revert",
    "human in the loop",
    "who changed this field",
  ],
  useWhen: [
    "An agent fills in a form that a person is responsible for.",
    "People and an agent work on the same form at the same time.",
  ],
  avoidWhen: [
    { when: "The agent would like to carry out an action, not fill in a field.", use: "Decision Card." },
    { when: "The history of a field matters, not only its last change.", use: "Timeline." },
    { when: "The value is a plain default of the app.", use: "Field. A default needs no origin." },
  ],
  parts: [
    {
      name: "FieldOrigin",
      description:
        "Goes around the control inside a Field, also before an agent has touched it. Takes the state and a stateLabel in words, both from useFieldOrigins in lib/field-origins. There the agent writes with propose and the control with change. Typing, accepting and reverting lock the field, and later proposals wait in entry.later. The agent mark is on only while the state is suggested.",
    },
    {
      name: "FieldOriginSource",
      description: "Names where the value comes from, such as a document and a clause. href leads there. Required.",
    },
    {
      name: "FieldOriginActions",
      description: "Accepts or reverts. The buttons keep their place afterwards, so the form does not move.",
    },
    {
      name: "FieldOriginLater",
      description: "Offers a proposal that came after the person had decided. Say the proposed value in it.",
    },
    {
      name: "FieldOriginSummary",
      description:
        "Stands above the form and says how many fields are left to look at. Its action can accept the rest.",
    },
  ],
  variants: [
    {
      prop: "state",
      value: "suggested",
      meaning: "An agent wrote it and nobody has looked. The only state with the mark.",
    },
    { prop: "state", value: "accepted", meaning: "A person looked and kept it." },
    { prop: "state", value: "edited", meaning: "A person typed. Agents cannot change it any more." },
    { prop: "state", value: "reverted", meaning: "A person brought back the value from before the agent." },
  ],
  accessibility: [
    "The state and the source are read out together with the control. Keep both short.",
    'Set needsReview when the agent is not sure or a mistake would be costly, and say so in stateLabel, such as "Please check". acceptRest leaves those fields open.',
    "Give the component that calls useFieldOrigins a key for each record. Otherwise the decisions about one record move on to the next.",
    "When a proposal has a reason, show it in a FieldDescription.",
    'Name the source so that a person can check it. "AI" is not a source.',
    "After accepting or reverting, the focus moves to the control.",
  ],
  examples: [
    {
      title: "A payment term taken from a contract",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { FieldOrigin, FieldOriginActions, FieldOriginLater, FieldOriginSource, FieldOriginSummary } from "@/components/ui/field-origin"
import { Input } from "@/components/ui/input"
import type { useFieldOrigins } from "@/lib/field-origins"

const words = { suggested: "Suggested", accepted: "Accepted", edited: "Changed by you", reverted: "Reverted" }

export function ContractForm({ term, origins }: { term: string; origins: ReturnType<typeof useFieldOrigins<{ term: string }>> }) {
  const entry = origins.entry("term")
  return (
    <>
      <FieldOriginSummary count={origins.pending.length} action={{ label: "Accept the rest", onClick: origins.acceptRest }}>
        {origins.pending.length} fields to look at
      </FieldOriginSummary>
      <Field>
        <FieldLabel>Payment term</FieldLabel>
        <FieldOrigin state={entry?.state} stateLabel={entry && words[entry.state]} needsReview={entry?.proposal.needsReview}>
          <Input value={term} onChange={(event) => origins.change("term", event.target.value)} />
          {entry && <FieldOriginSource href={entry.proposal.source.href}>{entry.proposal.source.label}</FieldOriginSource>}
          {entry && <FieldOriginActions acceptLabel="Accept" revertLabel="Revert" onAccept={() => origins.accept("term")} onRevert={() => origins.revert("term")} />}
          {entry?.later && (
            <FieldOriginLater takeLabel="Use it" dismissLabel="Dismiss" onTake={() => origins.takeLater("term")} onDismiss={() => origins.dismissLater("term")}>
              New suggestion: {entry.later.value}
            </FieldOriginLater>
          )}
        </FieldOrigin>
      </Field>
    </>
  )
}`,
    },
    {
      title: "A suggestion that does not say where it comes from",
      kind: "bad",
      violates: "origin-source",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { FieldOrigin } from "@/components/ui/field-origin"
import { Input } from "@/components/ui/input"

export function Term() {
  return (
    <Field>
      <FieldLabel>Payment term</FieldLabel>
      <FieldOrigin state="suggested" stateLabel="Suggested">
        <Input defaultValue="45 days" />
      </FieldOrigin>
    </Field>
  )
}`,
    },
  ],
  checks: ["origin-source", "field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "theme"],
  lib: ["field-origins"],
  screen: {
    parts: [
      {
        name: "FieldOrigin",
        children: ["Input", "Textarea", "Select", "Checkbox", "RadioGroup", "Switch", "DatePicker"],
        events: [],
        props: {
          source: {
            type: "text",
            required: true,
            maxLength: 80,
            description:
              "Where the value comes from, such as a document and a clause. A person must be able to check it.",
          },
          reason: { type: "text", maxLength: 200, description: "Why this value, or why it needs a second look." },
          needsReview: {
            type: "boolean",
            description:
              "Whether you are not sure, or a mistake would be costly. Such a field is never accepted together with the others.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
