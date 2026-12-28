import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "badge",
  title: "Badge",
  kind: "component",
  group: "Display",
  version: "0.2.0",
  tier: "free",
  summary: "A short label for the status or kind of something.",
  keywords: ["tag", "status", "status label", "chip", "pill", "label", "state"],
  useWhen: ["A record has a status, such as Draft or Published."],
  avoidWhen: [
    { when: "The user clicks it.", use: "Button." },
    { when: "It explains a problem.", use: "A sentence beside the control, as in FieldError." },
  ],
  parts: [
    { name: "Badge", description: "The label. Text of one or two words. An icon inside takes the place of its mark." },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "The one label that should stand out." },
    {
      prop: "variant",
      value: "secondary",
      meaning:
        "A neutral status, such as Draft. Its mark is empty. With share={0.5} it is half full, such as for In review.",
    },
    { prop: "variant", value: "outline", meaning: "A kind, such as Template. It has no mark." },
    { prop: "variant", value: "success", meaning: "Done or healthy. Its mark is full." },
    { prop: "variant", value: "warning", meaning: "Needs attention soon. Little is left in its mark." },
    { prop: "variant", value: "destructive", meaning: "Failed, overdue or blocked. Its mark has a cut." },
    { prop: "share", value: "0 to 1", meaning: "How far the thing has got. The mark fills that far." },
    {
      prop: "bare",
      value: "true",
      meaning: "Without a bed, for a list where the words line up. In a table cell it has none anyway.",
    },
    {
      prop: "category",
      value: "1 to 6",
      meaning:
        "Tells groups apart, such as teams or document types. Never a status. Give a group the same number everywhere.",
    },
  ],
  accessibility: [
    'The text alone must tell the status. Write "Overdue", not a red badge with a number.',
    "A badge is read as plain text. When it changes by itself, announce the change in a Toast.",
  ],
  examples: [
    {
      title: "Status of a page",
      kind: "good",
      code: `import { Badge } from "@/components/ui/badge"

export function PageStatus({ published }: { published: boolean }) {
  return <Badge variant={published ? "success" : "secondary"}>{published ? "Published" : "Draft"}</Badge>
}`,
    },
    {
      title: "Palette colors instead of a variant",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Badge } from "@/components/ui/badge"

export function PageStatus() {
  return <Badge className="bg-green-100 text-green-800">Published</Badge>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["class-variance-authority", "cn"],
  registryDependencies: ["theme", "rolling-number"],
  screen: {
    parts: [
      {
        name: "Badge",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 30,
            description: "The status or kind, in one or two words.",
          },
          variant: {
            type: "choice",
            options: ["default", "secondary", "outline", "success", "warning", "destructive"],
            description: "The meaning of the status.",
          },
          category: {
            type: "number",
            min: 1,
            max: 6,
            description: "Tells groups apart by color, in place of a variant.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.0",
      notes: "The words are ink, and a small mark fills as far as the thing has got. New: share and bare.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
