import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "page-preview",
  title: "Page Preview",
  kind: "component",
  group: "Build",
  version: "0.1.0",
  tier: "pro",
  summary:
    "The real page while an agent works on it, as a phone or a computer shows it. Hold a button to see the published one in the same place.",
  keywords: [
    "live preview",
    "website preview",
    "iframe",
    "site builder",
    "responsive preview",
    "device preview",
    "draft",
    "staging",
    "hold to compare",
    "press and hold",
  ],
  useWhen: [
    "People change a website or another page, by hand or with an agent, and look at the page itself while they do.",
    "They should see at once how it looks on a phone, and what everybody else sees now.",
  ],
  avoidWhen: [
    { when: "There are only pictures of the two pages, or somebody has to approve each change.", use: "Before After." },
    { when: "People watch and use the computer of an agent.", use: "Live Screen." },
    { when: "What changes is data and not how a page looks.", use: "Impact Preview." },
  ],
  parts: [
    {
      name: "PagePreview",
      description:
        "The real page while an agent works on it, as a phone or a computer shows it. Hold a button to see the published one in the same place. The app passes both pages as iframes. It is 36rem high, or as high as --page-height says. With h-full it fills its parent.",
    },
    {
      name: "PagePreviewHold",
      description:
        "Shows the other one for as long as it is held. A short press keeps it, and the next one goes back. Use it alone wherever something can be compared with what it was.",
    },
  ],
  variants: [
    {
      prop: "draft, published",
      value: "an iframe",
      meaning:
        "The app sets the address, the title and the sandbox, and talks to the page. Both stay the same elements whatever else changes, so nothing is loaded again. Give the page a background of its own.",
    },
    {
      prop: "state",
      value: "opening, ready, asleep, failed",
      meaning:
        "Stands in words over the draft. The published page can still be looked at. onOpen wakes it up, or tries again.",
    },
    {
      prop: "refreshing",
      value: "true",
      meaning: "The page is loaded again after a change. The old one stays, and a few words float over it.",
    },
    {
      prop: "size",
      value: "phone, computer",
      meaning:
        "How wide the screen is that it stands for. A computer has at least 1280 pixels, and is drawn smaller where there is less room. In a narrow place the page takes the whole width, and there is no choice.",
    },
    {
      prop: "side",
      value: "published",
      meaning:
        "The published page is seen. Follow it with onSideChange, for example to stop selecting things on the page.",
    },
  ],
  accessibility: [
    "Enter and Space turn the other page on and off, so nobody has to hold a key.",
    "The page that is not seen cannot be reached, and is not read out.",
    "Which page is seen, and what happens to it, is read out in words.",
    "Give each iframe a title.",
  ],
  examples: [
    {
      title: "The website of a customer",
      kind: "good",
      code: `import { PagePreview, type PagePreviewLabels, type PagePreviewState } from "@/components/ui/page-preview"

const labels: PagePreviewLabels = {
  page: "Page",
  size: "Size",
  phone: "Phone",
  computer: "Computer",
  draft: "Your draft",
  published: "What visitors see now",
  hold: "Show the live page",
  state: {
    opening: "The preview is being opened",
    asleep: "The preview sleeps while nobody looks at it",
    failed: "The preview could not be opened. Your draft is safe.",
  },
  wake: "Open it",
  retry: "Try again",
  refreshing: "The preview is being refreshed",
}

export function Site({ draft, live, state, isRefreshing, open }: {
  draft: string
  live: string
  state: PagePreviewState
  isRefreshing: boolean
  open: () => void
}) {
  return (
    <PagePreview
      className="h-full"
      label="Your website"
      draft={<iframe title="Your draft" src={draft} sandbox="allow-scripts allow-forms" />}
      published={<iframe title="Your published page" src={live} sandbox="allow-scripts allow-forms" />}
      state={state}
      refreshing={isRefreshing}
      onOpen={open}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "An eye that nobody can name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { Button } from "@/components/ui/button"
import { EyeIcon } from "@/lib/icons"

export function Compare({ show }: { show: () => void }) {
  return (
    <Button size="icon" variant="ghost" onClick={show}>
      <EyeIcon />
    </Button>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["cn"],
  registryDependencies: ["button", "segmented-control", "select", "theme"],
  lib: ["draw"],
  screen: { unavailable: "It needs the address of a real page, which only the app has." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
