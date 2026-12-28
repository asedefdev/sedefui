import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "editor",
  title: "Editor",
  kind: "component",
  group: "Agent",
  version: "0.2.0",
  tier: "free",
  summary:
    "A text that people and agents write together, with Markdown and HTML in and out. An agent only suggests, and every sentence knows who wrote it.",
  keywords: [
    "rich text editor",
    "wysiwyg",
    "document",
    "markdown editor",
    "html editor",
    "source view",
    "co-writing",
    "authorship",
    "mentions",
    "prosemirror",
    "tiptap",
  ],
  useWhen: [
    "People write longer texts with headings, lists and links.",
    "An agent helps to write, and it must stay clear which words are its own.",
  ],
  avoidWhen: [
    { when: "A few plain sentences are enough.", use: "Textarea." },
    { when: "People ask an agent for something.", use: "Prompt Area." },
    { when: "Nobody writes, and the text is only read.", use: "Rich Text, which is much smaller." },
    { when: "An agent suggests changes to a text that nobody types in.", use: "Suggestions." },
  ],
  parts: [
    {
      name: "Editor",
      description:
        "The text and everything around it. It fills its parent, so give that a height. defaultValue is Markdown, HTML as { html }, or what onValueChange gave before; for another text, give it another key. Tools appear when words are selected. The handle beside a paragraph drags it, and an @ calls one of people. Each of asks is a button in the tools that has an agent look at the selected sentence. Through ref, insert adds what an agent wrote and replace brings back a version; both take Markdown and HTML, too. markdownOf and htmlOf turn a document into Markdown and clean HTML, documentOf either of them into a document, and versionsOf a history of texts into documents that know who wrote what. HTML is read in the browser only; the others work on a server, too.",
    },
  ],
  variants: [
    {
      prop: "suggestions",
      value: "a list",
      meaning:
        "Agents would change these sentences. They keep to their words while people write around them. onAnswer says accepted, refused, open again after an undo, or lost when the sentence is gone.",
    },
    {
      prop: "version",
      value: "a version",
      meaning: "Shows an older version, which cannot be changed. The text itself waits unchanged.",
    },
    {
      prop: "source",
      value: "markdown or html",
      meaning:
        "Shows what the text is made of, and lets people change it there. Whatever they leave alone keeps its author, and suggestions stay with their sentences. Put the switch for it, such as a SegmentedControl, where it fits your page.",
    },
    {
      prop: "people[].tone and cut",
      value: "as on Avatar",
      meaning: "The face of an agent. Give it the same one everywhere in the app.",
    },
    {
      prop: "people",
      value: "without agents",
      meaning: "Suggestions and the switch that shows what agents wrote are left out.",
    },
  ],
  accessibility: [
    "label names the text, and every other text is in labels. Pass them in the user's language.",
    "Alt with the arrow up or down moves a paragraph, so nobody needs to drag. labels.move says so.",
    "Tab in a list moves an item in, and in a table goes on. Escape and then Tab leaves the text.",
    "wrote says in words who wrote a sentence and which person approved it. The beds alone do not tell.",
    "An agent never changes a sentence by itself. It suggests, or a person adds its text.",
  ],
  examples: [
    {
      title: "A help page that an agent has read",
      kind: "good",
      code: `import { Editor, type EditorDocument, type EditorLabels, type EditorPerson, type EditorSuggestion } from "@/components/ui/editor"

interface Props {
  page: string | EditorDocument
  save: (page: EditorDocument) => void
  people: EditorPerson[]
  me: string
  suggestions: EditorSuggestion[]
  simplify: (sentence: string) => Promise<{ new: string; why: string } | { note: string }>
  labels: EditorLabels
}

export function HelpPage({ page, save, people, me, suggestions, simplify, labels }: Props) {
  return (
    <div className="h-160">
      <Editor
        label="Returns and exchanges" defaultValue={page} onValueChange={save} people={people} me={me} suggestions={suggestions}
        asks={[{ label: "Simplify", by: "writer", run: simplify }]} labels={labels}
      />
    </div>
  )
}`,
    },
    {
      title: "Tools of its own above the text",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Editor, type EditorLabels } from "@/components/ui/editor"

export function HelpPage({ page, makeBold, labels }: { page: string; makeBold: () => void; labels: EditorLabels }) {
  return (
    <div className="h-160">
      <button onClick={makeBold}>B</button>
      <Editor label="Returns and exchanges" defaultValue={page} people={[]} me="ada" labels={labels} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: [
    "cn",
    "prosemirror-commands",
    "prosemirror-history",
    "prosemirror-inputrules",
    "prosemirror-keymap",
    "prosemirror-model",
    "prosemirror-schema-list",
    "prosemirror-state",
    "prosemirror-transform",
    "prosemirror-view",
  ],
  registryDependencies: ["avatar", "button", "suggestions", "switch", "theme"],
  lib: [
    "beds",
    "document",
    "document-authors",
    "document-html",
    "document-schema",
    "document-sentences",
    "editor-beds",
    "editor-blocks",
    "editor-paste",
    "editor-people",
    "editor-plugins",
    "editor-source",
    "editor-typing",
    "lift-block",
    "markdown",
    "mentions",
    "prose",
    "suggest",
    "words",
  ],
  screen: {
    unavailable:
      "The text belongs to the app and to the people who write it. An agent suggests through the app, and a person accepts.",
  },
  changelog: [
    {
      version: "0.2.0",
      notes:
        "Free. Takes and gives HTML as well as Markdown, shows and changes the source of a text, understands what is pasted, and turns Markdown into a look while it is typed.",
    },
    { version: "0.1.1", notes: "An agent keeps its own tone and cut." },
    { version: "0.1.0", notes: "First version." },
  ],
})
