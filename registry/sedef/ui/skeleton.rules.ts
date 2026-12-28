import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "skeleton",
  title: "Skeleton",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "Holds the place of content while it loads.",
  keywords: ["loading", "placeholder", "shimmer", "loading state", "spinner"],
  useWhen: ["A part of the page loads for longer than about half a second, and its shape is known."],
  avoidWhen: [
    {
      when: "The user waits for an action they started.",
      use: "Keep the Button in place, disable it and say what happens.",
    },
    { when: "The content comes at once.", use: "Nothing. A flash is worse than a short wait." },
  ],
  parts: [{ name: "Skeleton", description: "One gray block. Size it like the content with className." }],
  variants: [],
  accessibility: [
    'Skeletons are hidden from screen readers. Put aria-busy="true" on the container while it loads.',
    "Give it the size of the real content, so nothing jumps.",
  ],
  examples: [
    {
      title: "Lines of a card",
      kind: "good",
      code: `import { Skeleton } from "@/components/ui/skeleton"

export function MemberLoading() {
  return (
    <div aria-busy="true" className="flex items-center gap-3">
      <Skeleton className="size-8 rounded-full" />
      <Skeleton className="h-4 w-40" />
    </div>
  )
}`,
    },
    {
      title: "Palette color instead of a token",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Skeleton } from "@/components/ui/skeleton"

export function MemberLoading() {
  return <Skeleton className="h-4 w-40 bg-gray-200" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "Sedef shows it while a screen or its data loads." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
