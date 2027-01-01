import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "before-after",
  title: "Before and After",
  kind: "component",
  group: "Trust",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Two pictures of the same page or screen: how it was, and how it will be. Side by side, one over the other, or one at a time. Each place that has changed lines up in both and is told in words.",
  keywords: [
    "screenshot",
    "compare",
    "comparison slider",
    "visual diff",
    "visual regression",
    "preview",
    "page change",
    "publish",
    "review",
    "image",
  ],
  useWhen: [
    "An agent or a colleague has changed a page, and a person looks at it before it is published.",
    "A screen has changed between two versions, and somebody has to see where.",
  ],
  avoidWhen: [
    { when: "Two versions of a text are compared.", use: "Difference." },
    { when: "The change is about records and their values.", use: "Impact Preview." },
    { when: "One picture or paper is looked at closely.", use: "Media View." },
    { when: "People choose among many versions.", use: "Versions." },
  ],
  parts: [
    {
      name: "BeforeAfter",
      description:
        "Both pictures scroll together and have the same scale. In a narrow place, side by side becomes one at a time. Its height comes from --picture-height. Put the buttons that decide next to it, or put it inside a Decision Card.",
    },
  ],
  variants: [
    {
      prop: "before and after",
      value: "a picture with its size",
      meaning:
        "The size keeps its place until it arrives. Leave out src while the picture is still being made. Leave out before when the page is new, and after when it is taken away: a sentence says so.",
    },
    {
      prop: "places",
      value: "what is different",
      meaning:
        "The component does not look for differences. Give each place a name, a sentence, and its box in pixels of each picture. A place with only one box is new, or was taken out. Without places it is still useful.",
    },
    {
      prop: "place",
      value: "an id or null",
      meaning: "The place that is looked at, if the app wants to choose it. Otherwise the component keeps it.",
    },
    {
      prop: "defaultView",
      value: "beside, over or single",
      meaning:
        "beside is for most pages. over shows small shifts of the same layout. single gives a wide page the whole width.",
    },
  ],
  accessibility: [
    "The words Before and After stand over the pictures in every view.",
    "The line between the two is a slider. The arrow keys move it, Shift makes larger steps, and its position is read out in words.",
    "The list tells every change in words. Write each note so that it is enough without the pictures.",
    "The place that somebody goes to is read out with its number, its name and its note. Escape leaves it.",
    "The pictures scroll with the arrow keys, also sideways at real size.",
  ],
  examples: [
    {
      title: "A page before it is published",
      kind: "good",
      code: `import { BeforeAfter, type BeforeAfterLabels } from "@/components/ui/before-after"
import { Button } from "@/components/ui/button"

const labels: BeforeAfterLabels = {
  view: "View", beside: "Side by side", over: "One over the other", single: "One at a time", before: "Before", after: "After", line: "How much of each is seen", share: (before, after) => \`\${before} before, \${after} after\`, isNew: "This page is new", isGone: "This page is taken away", loading: "The picture is on its way", failed: "The picture did not arrive", retry: "Try again", real: "Real size", fit: "Fit", previous: "The change before", next: "The next change", count: (count) => \`\${count} changes\`, at: (at, count) => \`\${at} of \${count}\`, places: "What is different", added: "new", removed: "taken out",
}

export function PageReview({ onPublish }: { onPublish: () => void }) {
  return (
    <section className="flex flex-col gap-4">
      <BeforeAfter
        label="The page for suppliers"
        before={{ src: "/shots/suppliers-live.png", width: 1200, height: 4200, note: "live since 12 October" }}
        after={{ src: "/shots/suppliers-draft.png", width: 1200, height: 4420, note: "draft of today" }}
        places={[{ id: "terms", name: "Payment terms", note: "45 days in place of 30.", before: { x: 80, y: 1120, width: 460, height: 48 }, after: { x: 80, y: 1340, width: 460, height: 48 } }]}
        labels={labels}
        locale="en"
      />
      <Button onClick={onPublish} className="self-end">Publish the page</Button>
    </section>
  )
}`,
    },
    {
      title: "A frame around the pictures",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { BeforeAfter, type BeforeAfterLabels, type BeforeAfterPicture } from "@/components/ui/before-after"

export function PageReview({ before, after, labels }: { before: BeforeAfterPicture; after: BeforeAfterPicture; labels: BeforeAfterLabels }) {
  return <BeforeAfter className="bg-[#e5e7eb] p-[18px]" label="The page for suppliers" before={before} after={after} labels={labels} locale="en" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "rolling-number", "segmented-control"],
  lib: ["draw", "plate", "pull", "use-size"],
  screen: {
    unavailable:
      "It needs pictures of both states, which the app takes. An agent describes what it has changed as places.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes:
        "With very large text on a phone, the views stand below each other, and the note goes under the two sides.",
    },

    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
