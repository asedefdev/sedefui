import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "impact-preview",
  title: "Impact Preview",
  kind: "component",
  group: "Agent",
  version: "0.2.1",
  tier: "pro",
  summary:
    "Shows what a change to many records will do before it runs: how many, how, which ones need a look, and whether it can be undone.",
  keywords: ["dry run", "bulk edit", "diff", "before and after", "mass update", "import preview", "bulk action"],
  useWhen: [
    "A person or an agent is about to change many records at once.",
    "An import or a rule will change data, and its result can be computed before.",
  ],
  avoidWhen: [
    { when: "One record changes.", use: "Alert Dialog, or Decision Card when an agent asks." },
    { when: "The result cannot be computed before it runs.", use: "Alert Dialog that says so. Do not guess numbers." },
    { when: "The change has already happened.", use: "Timeline, with a Toast to undo." },
  ],
  parts: [
    {
      name: "ImpactPreview",
      description:
        "Holds the state, says it in words with stateLabel, and offers refresh when the preview is stale. Stands on the page or in an AlertDialog.",
    },
    {
      name: "ImpactSummary",
      description:
        "How many records will change, be skipped and need attention. The app computes the numbers. Takes the user's locale.",
    },
    {
      name: "ImpactAttention",
      description:
        "Every record that a person should look at, with a note that says why. Pass onLoadMore when the app has not loaded all of them. Each one can be left out, or all of total, also those not loaded. The app then sends a new preview.",
    },
    {
      name: "ImpactChanges",
      description: "Up to 50 examples with the old and the new value. moreLabel always says the total.",
    },
    { name: "ImpactSkipped", description: "Why records stay as they are, with a number for each reason." },
    { name: "ImpactReversible", description: "Whether it can be undone, how, and until when. Required." },
    {
      name: "ImpactActions",
      description: "Holds ImpactConfirm and a way out, such as AlertDialogCancel. Stays in view in a dialog.",
    },
    {
      name: "ImpactConfirm",
      description:
        "Runs the change once. Closed while the preview is computing, empty or stale, and blockedReasons says why. Say the action and the number in it.",
    },
  ],
  variants: [
    { prop: "state", value: "computing", meaning: "The numbers are not there yet, or change." },
    { prop: "state", value: "ready", meaning: "What is shown is what will happen." },
    { prop: "state", value: "empty", meaning: "Nothing would change." },
    { prop: "state", value: "stale", meaning: "Records changed after the preview. Offer refresh." },
    { prop: "state", value: "running", meaning: "The change runs." },
    {
      prop: "state",
      value: "partial",
      meaning: "Some records failed. Say how many in stateLabel. The person can run the rest.",
    },
    { prop: "state", value: "done", meaning: "The change is made." },
    { prop: "kind", value: "yes", meaning: "ImpactReversible: it can be undone." },
    { prop: "kind", value: "until", meaning: "ImpactReversible: it can be undone for some time. Say until when." },
    { prop: "kind", value: "no", meaning: "ImpactReversible: it cannot be undone." },
  ],
  accessibility: [
    "Old and new values are told apart by a strike, an arrow, a fill and words for screen readers. Give beforeLabel and afterLabel in the user's language.",
    'Write the action and the number into ImpactConfirm, such as "Change 12,480 records".',
    "Check on the server that the preview still holds when the person confirms. If not, set stale.",
  ],
  examples: [
    {
      title: "New payment terms for many customers",
      kind: "good",
      code: `import { ImpactActions, ImpactAttention, type ImpactChange, ImpactChanges, ImpactConfirm, ImpactPreview, ImpactReversible, ImpactSkipped, type ImpactState, ImpactSummary } from "@/components/ui/impact-preview"

interface Props {
  state: ImpactState
  preview: { changing: number; skipped: number; attention: number; changes: ImpactChange[]; look: ImpactChange[]; reasons: { reason: string; count: number }[] }
  compute: () => void
  loadMore: () => void
  leaveOut: (ids: string[] | "all") => void
  run: () => Promise<void>
}
const words = { computing: "Computing", ready: "Ready to change", empty: "Nothing to change", stale: "Records have changed since", running: "Changing records", partial: "Some records did not change", done: "All records changed" }
const number = new Intl.NumberFormat("en")
const values = { beforeLabel: "Old", afterLabel: "New" }

export function NewTerms({ state, preview, compute, loadMore, leaveOut, run }: Props) {
  const { changing, skipped, attention, changes, look, reasons } = preview
  return (
    <ImpactPreview state={state} stateLabel={words[state]} refresh={{ label: "Compute again", onClick: compute }}>
      <ImpactSummary changing={changing} skipped={skipped} attention={attention} labels={{ changing: "will change", skipped: "stay as they are", attention: "need a look" }} locale="en" />
      <ImpactAttention
        {...values} changes={look} total={attention} moreLabel={(shown, total) => \`\${number.format(shown)} of \${number.format(total)} need a look\`} loadLabel="Show 50 more" onLoadMore={loadMore}
        excludeLabel="Leave out" onExclude={(id) => leaveOut([id])} excludeAllLabel="Leave out all" onExcludeAll={() => leaveOut("all")}
      />
      <ImpactChanges {...values} changes={changes} total={changing} moreLabel={(shown, total) => \`\${number.format(shown)} of \${number.format(total)} changes\`} />
      <ImpactSkipped reasons={reasons} locale="en" />
      <ImpactReversible kind="until">You can undo this until tomorrow, 18:00.</ImpactReversible>
      <ImpactActions>
        <ImpactConfirm onClick={run} blockedReasons={{ computing: "The numbers are not ready.", empty: "No record would change.", stale: "Compute the preview again first." }}>
          Change {number.format(changing)} records
        </ImpactConfirm>
      </ImpactActions>
    </ImpactPreview>
  )
}`,
    },
    {
      title: "A preview that hides whether it can be undone",
      kind: "bad",
      violates: "impact-reversible",
      code: `import { ImpactPreview, ImpactSummary } from "@/components/ui/impact-preview"

export function NewTerms() {
  return (
    <ImpactPreview state="ready" stateLabel="Ready to change">
      <ImpactSummary changing={120} skipped={3} attention={0} labels={{ changing: "will change", skipped: "stay", attention: "need a look" }} locale="en" />
    </ImpactPreview>
  )
}`,
    },
  ],
  checks: ["impact-reversible", "confirm-destructive"],
  dependencies: ["cn"],
  registryDependencies: ["blocked", "button", "theme", "rolling-number"],
  lib: ["use-once"],
  screen: {
    parts: [
      {
        name: "ImpactPreview",
        children: "none",
        events: ["confirm"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The preview the app computes. An agent cannot give the numbers itself.",
          },
          confirmLabel: {
            type: "text",
            required: true,
            maxLength: 60,
            description: "Says what happens. The app adds the number.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
