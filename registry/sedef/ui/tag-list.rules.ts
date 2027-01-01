import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "tag-list",
  title: "Tag List",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "The labels of a record, on one line however many there are. Those without room are counted, and one place shows and changes all of them.",
  keywords: ["tags", "labels", "chips", "categories", "tag picker", "multi select", "overflow tags", "label picker"],
  useWhen: [
    "A record can have several labels, in a row of a table, a card or the head of a page.",
    "The line must not get longer when labels are added.",
    "A rule has put some of them there, and people have to see which. Pass locked.",
  ],
  avoidWhen: [
    { when: "It says where the record stands, such as open or paid.", use: "Badge." },
    { when: "Values are typed that nobody has listed, such as mail addresses.", use: "Values Input." },
    { when: "One or several are chosen in a form.", use: "Combobox." },
    { when: "A list is narrowed by labels.", use: "Filter Bar." },
  ],
  parts: [
    {
      name: "TagList",
      description:
        "The labels of a record, on one line however many there are. Those that do not fit are counted, and one place shows and changes all of them.",
    },
  ],
  variants: [
    {
      prop: "onValueChange",
      value: "undefined",
      meaning: "They are only read. The button is there only when some of them have no room.",
    },
    {
      prop: "onCreate",
      value: "(name) => void",
      meaning:
        "Offers to make a new one of what was typed. Add it to tags and to value. Then labels.create is needed, too.",
    },
    { prop: "locked", value: '"by a rule"', meaning: "On a tag: it can be read, not taken off. Says why." },
  ],
  accessibility: [
    'label names the group, such as "Labels of Nordwerk Metall". The button also says the names that have no room.',
    "In the list the arrow keys move and Space changes one. Enter in the field changes the first that was found, or makes a new one.",
    "The color of a mark only tells groups apart. Never let it alone say something.",
  ],
  examples: [
    {
      title: "The labels of a supplier",
      kind: "good",
      code: `import { type Tag, TagList } from "@/components/ui/tag-list"

const labels = {
  add: "Add",
  more: (many: number) => \`\${many} more\`,
  find: "Find or add a label",
  create: (name: string) => \`Add “\${name}”\`,
  none: "No label is called that",
}

export function SupplierLabels({ supplier, tags, value, change, create }: { supplier: string; tags: Tag[]; value: string[]; change: (value: string[]) => void; create: (name: string) => void }) {
  return <TagList label={\`Labels of \${supplier}\`} tags={tags} value={value} onValueChange={change} onCreate={create} labels={labels} />
}`,
    },
    {
      title: "Colors written by hand",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { type Tag, TagList } from "@/components/ui/tag-list"

const labels = { add: "Add", more: (many: number) => \`\${many} more\`, find: "Find a label", none: "No label is called that" }

export function SupplierLabels({ tags, value }: { tags: Tag[]; value: string[] }) {
  return (
    <div className="bg-[#eef2ff]">
      <TagList label="Labels" tags={tags} value={value} labels={labels} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["badge", "button", "checkbox", "input", "popover", "theme"],
  lib: ["mentions"],
  screen: { unavailable: "Labels are given by people and by rules of the app. To show some, an agent uses Badge." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
