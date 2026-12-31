import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "strip",
  title: "Strip",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "free",
  summary:
    "Several things side by side, of which only some have room. It settles in place, says which are seen, and never moves by itself.",
  keywords: [
    "carousel",
    "slider",
    "slideshow",
    "scroll snap",
    "horizontal scroll",
    "gallery",
    "row of cards",
    "thumbnails",
    "documents",
    "previews",
  ],
  useWhen: [
    "People look through some ten things that are known by how they look, such as the papers of a delivery.",
    "The row belongs to something larger, and must not take more height than one of them.",
  ],
  avoidWhen: [
    { when: "People look for one certain thing among many.", use: "Item List or Data Table." },
    { when: "All of them have to be seen.", use: "Picture Cards. What stands outside the view is easily missed." },
    {
      when: "It would turn by itself to show news or offers.",
      use: "One sentence with a link. Nothing here moves alone.",
    },
  ],
  parts: [
    {
      name: "Strip",
      description:
        "Several things side by side, of which only some have room. It goes on by wheel, finger, keys or button, settles in place and says which are seen. It never moves by itself.",
    },
  ],
  variants: [
    {
      prop: "min",
      value: "210",
      meaning:
        "The least width of one, in pixels. As many as fit stand side by side, and where only one fits, a piece of the next one shows.",
    },
    {
      prop: "children",
      value: "<a />",
      meaning: "Each child is one of them and brings its own plate. Up to a few dozen, because all of them are drawn.",
    },
    { prop: "empty", value: '"No papers yet"', meaning: "Stands there while there are none." },
  ],
  accessibility: [
    "label is the heading, and names the row and the place around it.",
    "With the focus on the row, the arrow keys go one by one, Page Up and Page Down by as many as are seen, Home and End to the ends.",
    "Which ones are seen is read out when that changes.",
    "A wheel with notches turns the row only once the pointer has moved onto it. Whoever scrolls the page passes over it.",
  ],
  examples: [
    {
      title: "The papers of a delivery",
      kind: "good",
      code: `import { Strip } from "@/components/ui/strip"

const labels = {
  previous: "Previous papers",
  next: "Next papers",
  place: (from: string, to: string, all: string) =>
    from === to ? \`\${from} of \${all}\` : \`\${from} to \${to} of \${all}\`,
}

export function Papers({ papers }: { papers: { id: string; name: string; href: string }[] }) {
  return (
    <Strip label="Papers of the delivery" labels={labels} locale="en" min={210} empty="No papers yet">
      {papers.map(({ id, name, href }) => (
        <a key={id} href={href} className="rounded-2xl bg-plate p-4 shadow-raised">
          {name}
        </a>
      ))}
    </Strip>
  )
}`,
    },
    {
      title: "A button of its own to go on",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Strip, type StripProps } from "@/components/ui/strip"

export function Papers(props: StripProps) {
  return (
    <>
      <Strip {...props} />
      <button>More papers</button>
    </>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["draw", "use-size"],
  screen: { unavailable: "What stands in it is drawn by the app." },
  changelog: [
    { version: "0.1.1", notes: "The second of two quick presses counts as well, also on a slow computer." },
    { version: "0.1.0", notes: "First version." },
  ],
})
