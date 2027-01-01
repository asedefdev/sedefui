import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "publish",
  title: "Publish",
  kind: "component",
  group: "Build",
  version: "0.1.1",
  tier: "pro",
  summary: "From a draft to what everybody works with: on whose screen what changes, and until when it can go back.",
  keywords: [
    "publish",
    "release",
    "deploy",
    "go live",
    "rollout",
    "staged rollout",
    "draft",
    "revert",
    "rollback",
    "change log",
    "preview changes",
    "feature flag",
    "gradual rollout",
  ],
  useWhen: [
    "Somebody changed a form, a view or a rule that many people work with, and it should become real.",
    "The change should go to one department first, or be taken back within some days.",
  ],
  avoidWhen: [
    { when: "Records change, and not screens.", use: "Impact Preview." },
    { when: "One person saves their own work.", use: "Form Section with its Save bar." },
    { when: "Old versions are compared.", use: "Versions." },
    { when: "Others have to agree first.", use: "Approval Path." },
  ],
  parts: [
    {
      name: "Publish",
      description:
        "From the draft to what everybody works with. It says on whose screen what will change, and until when it can go back.",
    },
  ],
  variants: [
    { prop: "value.to", value: '"all"', meaning: "Everybody at once. With the id of a group, that one gets it first." },
    {
      prop: "changes[].careful",
      value: '"38 open invoices have none"',
      meaning: "What somebody has to know before it goes out.",
    },
    {
      prop: "live",
      value: '"2027-01-04T18:00"',
      meaning: "It is published, and can go back until then. The button does that now.",
    },
    { prop: "pending", value: "true", meaning: "On its way. Nothing can be changed, and it cannot be sent twice." },
    { prop: "reach", value: "104", meaning: "How many people it reaches, when some are in more than one group." },
  ],
  accessibility: [
    "The groups are radio buttons, and the arrow keys go through them.",
    "How many people it reaches is written large and is read out whenever it changes.",
    "The button says how many changes go out. Never write only Publish.",
    "Name the changes in the words of those who see them, such as sorted by days late.",
    "An agent may prepare a draft, and a person publishes it.",
  ],
  examples: [
    {
      title: "Changes to the invoice form",
      kind: "good",
      code: `import * as React from "react"
import { Publish, type PublishChange, type PublishGroup, type PublishLabels, type PublishValue } from "@/components/ui/publish"

export function PublishForm({ groups, draft, now, live, isSending, send, goBack, labels }: { groups: PublishGroup[]; draft: PublishChange[]; now: string; live?: string; isSending: boolean; send: (value: PublishValue) => void; goBack: () => void; labels: PublishLabels }) {
  const [value, setValue] = React.useState<PublishValue>({ without: [], to: "all", days: 7 })
  return (
    <Publish
      groups={groups}
      changes={draft}
      value={value}
      onValueChange={setValue}
      now={now}
      live={live}
      pending={isSending}
      onPublish={() => send(value)}
      onGoBack={goBack}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A second way to publish",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Publish, type PublishProps } from "@/components/ui/publish"

export function PublishForm(props: PublishProps) {
  return (
    <div>
      <Publish {...props} />
      <button onClick={props.onPublish}>Publish without looking</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "checkbox", "rolling-number", "segmented-control", "theme"],
  lib: ["plate", "rove", "time"],
  screen: {
    unavailable: "It changes the screens of others, so a person has to do it. An agent may prepare the draft.",
  },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
