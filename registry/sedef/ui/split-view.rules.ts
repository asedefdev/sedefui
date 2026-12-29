import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "split-view",
  title: "Split View",
  kind: "component",
  group: "Navigation",
  version: "0.2.1",
  tier: "free",
  summary:
    "A list and what is chosen in it, side by side. On a phone one at a time, and on a folding device along the fold.",
  keywords: [
    "split view",
    "master detail",
    "list detail",
    "two panes",
    "resizable panels",
    "splitter",
    "side by side",
    "foldable",
    "dual screen",
    "reading pane",
  ],
  useWhen: [
    "People go through a list and read or change one after the other, such as cases, mails or conversations.",
    "The same page has to work on a phone, a tablet and a device that folds, without a second layout.",
  ],
  avoidWhen: [
    { when: "The record needs the whole page.", use: "A page of its own, with a Page Header that leads back." },
    { when: "Only a glance is needed before going on.", use: "Hover Details or a Sheet." },
    { when: "The menu of the app stands beside the page.", use: "App Frame with a Sidebar." },
  ],
  parts: [
    {
      name: "SplitView",
      description:
        "A list and what is chosen in it, side by side. Where there is no room for both, one is shown at a time, with a way back.",
    },
  ],
  variants: [
    {
      prop: "narrow",
      value: "600",
      meaning: "Below this width of its own, not of the screen, one is shown at a time.",
    },
    {
      prop: "labels.back",
      value: "left out",
      meaning:
        "The page has a way back of its own, such as a PageHeaderBack that is shown where only one side has room. The page takes the focus when it opens.",
    },
    { prop: "min", value: "260", meaning: "The least width of each side." },
    { prop: "defaultSize", value: "38", meaning: "The width of the list in percent. A double click goes back to it." },
    { prop: "onSizeChange", value: "remember", meaning: "Gets the new width when the line was let go." },
  ],
  accessibility: [
    "The line is a separator: the arrow keys move it, Home and End go to its ends, and Enter goes back to the first width.",
    "On a phone the focus goes to the way back when a record opens, and back to its row afterwards.",
    "The side that is not shown cannot be reached by Tab or a screen reader.",
    "What stands in it is never built again when the width changes. Half a sentence in a field stays, also when the device is folded.",
    "Give it a height, because both sides scroll by themselves.",
  ],
  examples: [
    {
      title: "Cases and one of them",
      kind: "good",
      code: `import * as React from "react"
import { Item, ItemList } from "@/components/ui/item-list"
import { SplitView } from "@/components/ui/split-view"

export function Cases({ cases }: { cases: { id: string; name: string; text: string }[] }) {
  const [at, setAt] = React.useState(cases[0]?.id)
  const [open, setOpen] = React.useState(false)
  const chosen = cases.find((one) => one.id === at)
  return (
    <SplitView
      className="h-dvh"
      labels={{ divider: "Width of the list", back: "All cases" }}
      open={open}
      onOpenChange={setOpen}
      list={
        <ItemList label="Cases" value={at} onValueChange={(id) => { setAt(id); setOpen(true) }}>
          {cases.map((one) => <Item key={one.id} value={one.id} title={one.name} />)}
        </ItemList>
      }
    >
      <h2>{chosen?.name}</h2>
      <p>{chosen?.text}</p>
    </SplitView>
  )
}`,
    },
    {
      title: "A way back of its own",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { SplitView, type SplitViewProps } from "@/components/ui/split-view"

export function Cases({ children, ...props }: SplitViewProps) {
  return (
    <SplitView {...props}>
      <button onClick={() => props.onOpenChange(false)}>Back</button>
      {children}
    </SplitView>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["draw", "pull", "use-fold"],
  screen: { unavailable: "It is the frame of a page, and the app decides what stands in it." },
  changelog: [
    {
      version: "0.2.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    {
      version: "0.2.0",
      notes:
        "Without labels.back there is no line for it, for a page that has a way back of its own. On a phone the first picture is right as well, also the one from the server.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
