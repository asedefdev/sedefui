import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "accordion",
  title: "Accordion",
  kind: "component",
  group: "Display",
  version: "0.2.0",
  tier: "free",
  summary: "Sections that open in place, for details that most people can skip.",
  keywords: ["collapse", "collapsible", "disclosure", "expand", "faq", "details"],
  useWhen: [
    "A page has details that only some people need, such as advanced settings or answers to questions.",
    "People look for one section by its title and read only that one.",
  ],
  avoidWhen: [
    { when: "Everyone needs the content.", use: "Headings with the text below them." },
    { when: "People compare the sections with each other.", use: "Table, or sections that are all open." },
    { when: "The sections are views of the same record.", use: "Tabs." },
  ],
  parts: [
    {
      name: "Accordion",
      description:
        "Holds which sections are open, as a list of values. One at a time, or several with multiple. It is a bed, so put it on a card or on the page.",
    },
    { name: "AccordionItem", description: "One section. Its value names it." },
    {
      name: "AccordionTrigger",
      description: "The title that opens the section. Its level says which heading it is, 3 when none is given.",
    },
    { name: "AccordionContent", description: "What the section holds. It grows and shrinks smoothly." },
  ],
  variants: [],
  accessibility: [
    "Choose the level so that the headings of the page stay in order.",
    'Say what is inside in the title. "More" tells nobody whether to open it.',
    "Never hide an error in a closed section. Open the section that has it.",
  ],
  examples: [
    {
      title: "Questions about billing",
      kind: "good",
      code: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function BillingQuestions() {
  return (
    <Accordion>
      <AccordionItem value="when">
        <AccordionTrigger>When do we send invoices?</AccordionTrigger>
        <AccordionContent>On the first day of every month.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="who">
        <AccordionTrigger>Who can see them?</AccordionTrigger>
        <AccordionContent>Owners and people with the billing role.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}`,
    },
    {
      title: "A section opened by a raw button",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function BillingQuestions({ open, toggle }: { open: boolean; toggle: () => void }) {
  return (
    <div>
      <button type="button" onClick={toggle}>When do we send invoices?</button>
      {open && <p>On the first day of every month.</p>}
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Accordion",
        children: ["AccordionItem"],
        events: [],
        props: { multiple: { type: "boolean", description: "Whether several sections can be open at once." } },
      },
      {
        name: "AccordionItem",
        children: "any",
        events: [],
        props: {
          title: { type: "text", required: true, maxLength: 80, description: "The title that opens the section." },
          open: { type: "boolean", description: "Whether the section is open at the start." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "The questions lie on a bed, and the open one is a plate." },
    { version: "0.1.0", notes: "First version." },
  ],
})
