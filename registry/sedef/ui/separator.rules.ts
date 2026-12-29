import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "separator",
  title: "Separator",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "Parts two groups, and can say why.",
  keywords: ["divider", "horizontal rule", "hr", "line", "section break", "unread marker", "dot separator"],
  useWhen: [
    "Space alone does not make clear where one group ends, such as before a total.",
    "A line has something to say, such as where somebody stopped reading. Give it words, and make it strong.",
    "Short facts stand side by side. Use SeparatorRow.",
  ],
  avoidWhen: [
    { when: "Space or a heading already parts the groups.", use: "Nothing. Most lines can go." },
    { when: "It parts the items of a menu.", use: "The separator of that menu, such as DropdownMenuSeparator." },
  ],
  parts: [
    {
      name: "Separator",
      description:
        "Parts two groups. With words it also says why. Only the short mark before the words can be strong, the rest stays quiet.",
    },
    {
      name: "SeparatorRow",
      description:
        "Facts side by side with a separator between them. When they need a second line, none stands at the start of it.",
    },
  ],
  variants: [
    {
      prop: "strong",
      value: "true",
      meaning: "For the one place that matters, such as where somebody stopped reading. One on a page.",
    },
    { prop: "orientation", value: '"vertical"', meaning: "Stands between things on one line, as high as the text." },
  ],
  accessibility: [
    "Its words are read as its name.",
    "In a SeparatorRow the separators are not read. Order the facts so that they make sense one after the other.",
  ],
  examples: [
    {
      title: "Where somebody stopped reading",
      kind: "good",
      code: `import { Separator, SeparatorRow } from "@/components/ui/separator"

export function Invoices({ fresh, seen }: { fresh: string[]; seen: string[] }) {
  return (
    <div>
      {fresh.map((name) => <p key={name}>{name}</p>)}
      <Separator strong>New since 09:40</Separator>
      {seen.map((name) => <p key={name}>{name}</p>)}
      <SeparatorRow><span>30 days</span><span>Lena Vogt</span></SeparatorRow>
    </div>
  )
}`,
    },
    {
      title: "A line in a color of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `export function Total({ sum }: { sum: string }) {
  return (
    <div>
      <div className="h-0.5 bg-[#e5e5e5]" />
      <p>{sum}</p>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Separator",
        children: "none",
        events: [],
        props: {
          text: {
            type: "text",
            maxLength: 60,
            description: "Why there is a line. Leave it out when the groups speak for themselves.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
