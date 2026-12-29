import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "tabs",
  title: "Tabs",
  kind: "component",
  group: "Navigation",
  version: "0.1.1",
  tier: "free",
  summary: "Switches between views of the same thing without leaving the page.",
  keywords: ["tab bar", "tab panel", "switch view", "sections"],
  useWhen: ["One record has a few views, such as Content, Settings and History."],
  avoidWhen: [
    { when: "The views are separate pages with their own address.", use: "Links in a nav element." },
    { when: "The user must fill in the views one after another.", use: "One form, or separate steps." },
    { when: "The user picks a value, or how the same content is shown.", use: "Segmented Control or Radio Group." },
  ],
  parts: [
    { name: "Tabs", description: "Holds the chosen value. Control it with value and onValueChange." },
    {
      name: "TabsList",
      description: "The row of tabs. Needs an aria-label. It scrolls sideways when it does not fit.",
    },
    { name: "TabsTrigger", description: "One tab. Its value matches a TabsContent." },
    { name: "TabsContent", description: "The view of one tab." },
  ],
  variants: [],
  accessibility: [
    "Name TabsList with aria-label.",
    "Keep tab names to one or two words.",
    "Arrow keys show the next view at once. Pass activateOnFocus={false} to TabsList when a view loads slowly.",
    "In right-to-left languages, wrap the app in DirectionProvider from @base-ui/react/direction-provider, so the arrow keys follow the layout.",
  ],
  examples: [
    {
      title: "Views of a page",
      kind: "good",
      code: `import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function PageViews() {
  return (
    <Tabs defaultValue="content">
      <TabsList aria-label="Pricing page">
        <TabsTrigger value="content">Content</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
      </TabsList>
      <TabsContent value="content">Two plans are visible.</TabsContent>
      <TabsContent value="history">Last changed on 12 December.</TabsContent>
    </Tabs>
  )
}`,
    },
    {
      title: "Tabs built from raw buttons",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function PageViews({ show }: { show: (view: string) => void }) {
  return (
    <div role="tablist">
      <button type="button" role="tab" onClick={() => show("content")}>Content</button>
      <button type="button" role="tab" onClick={() => show("history")}>History</button>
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
        name: "Tabs",
        children: ["TabsContent"],
        events: [],
        props: { label: { type: "text", required: true, description: "Names the group of tabs for screen readers." } },
      },
      {
        name: "TabsContent",
        children: "any",
        events: [],
        props: { title: { type: "text", required: true, maxLength: 40, description: "The text of the tab." } },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "The plate stays under its tab when the page turns to a language that is read the other way.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
