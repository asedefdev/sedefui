import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "empty",
  title: "Empty State",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "Says why there is nothing here, and what to do next.",
  keywords: ["no data", "no results", "blank slate", "zero state", "nothing found", "empty state"],
  useWhen: ["A list has no entries yet.", "A search or a filter finds nothing."],
  avoidWhen: [
    { when: "The content is still loading.", use: "Skeleton." },
    { when: "Loading failed.", use: "A message with a Button to try again." },
  ],
  parts: [
    { name: "Empty", description: "The area. It draws the Sedef star by itself." },
    { name: "EmptyHeader", description: "Groups the title and description." },
    { name: "EmptyTitle", description: "What is missing. An h2; pass render={<h3 />} for another level." },
    { name: "EmptyDescription", description: "One sentence on what the user gains or can change." },
    { name: "EmptyContent", description: "Holds the action, if there is one." },
  ],
  variants: [],
  accessibility: [
    "Offer one primary action, or none.",
    'After a search, name the search: No member matches "ada". Offer to clear it.',
  ],
  examples: [
    {
      title: "No members yet",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"

export function NoMembers({ invite }: { invite: () => void }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>No members yet</EmptyTitle>
        <EmptyDescription>Invite people to edit pages together.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent><Button onClick={invite}>Invite a member</Button></EmptyContent>
    </Empty>
  )
}`,
    },
    {
      title: "Two primary actions",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/components/ui/empty"

export function NoMembers() {
  return (
    <Empty>
      <EmptyHeader><EmptyTitle>No members yet</EmptyTitle></EmptyHeader>
      <EmptyContent>
        <Button>Invite a member</Button>
        <Button>Import a list</Button>
      </EmptyContent>
    </Empty>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Empty",
        children: ["Button"],
        events: [],
        props: {
          title: { type: "text", required: true, maxLength: 80, description: "What is missing." },
          description: { type: "text", maxLength: 200, description: "Why, and what the user can do." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
