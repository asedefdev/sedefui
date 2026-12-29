import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "item-list",
  title: "Item List",
  kind: "component",
  group: "Display",
  version: "0.2.0",
  tier: "free",
  summary: "Things one under the other: a mark, a name, a line about it, and what matters at the end.",
  keywords: [
    "list",
    "list item",
    "list view",
    "file list",
    "contact list",
    "selectable list",
    "master list",
    "rows with actions",
    "conversation list",
    "chat list",
    "inbox list",
    "unread badge",
  ],
  useWhen: [
    "Files, people or accounts are listed, and one line about each is enough.",
    "Conversations are listed on a phone, with a face, the time, the last message and what is unread.",
    "One is chosen, and the rest of the page shows it. Pass value and onValueChange.",
  ],
  avoidWhen: [
    { when: "People compare numbers down a column, or sort them.", use: "Table or Data Table." },
    { when: "There are more than about two hundred.", use: "Data Table. It only draws the rows in view." },
    { when: "Several can be chosen for one action.", use: "Data Table with its selection." },
    { when: "The page itself has nothing to show yet.", use: "Empty. For the list alone, pass empty." },
  ],
  parts: [
    {
      name: "ItemList",
      description:
        "Things one under the other. With value and onValueChange, one is chosen by a press or the arrow keys, and the plate slides to it.",
    },
    {
      name: "ItemListSection",
      description:
        "Some of the items under a heading of their own. The plate and the arrow keys go through all of them.",
    },
    {
      name: "Item",
      description:
        "One of them: what it is, a line about it, and what matters at the end. Its actions wait behind that until the row is reached.",
    },
  ],
  variants: [
    {
      prop: "activateOnFocus",
      value: "false",
      meaning:
        "For a choice that starts something, such as connecting a website. The arrow keys only move the focus, and Enter or the space bar chooses.",
    },
    {
      prop: "lines",
      value: "2",
      meaning:
        "A name may take two lines, and the note as well. For names that people wrote themselves, such as wishes. 1 to 3.",
    },
    {
      prop: "pending",
      value: "id",
      meaning:
        "The app is working on the one that was chosen. Light passes over it, the others step back, and nothing else can be chosen.",
    },
    {
      prop: "unread",
      value: '{ count: 3, label: "3 unread messages" }',
      meaning: "How many are new. The number rolls, and the label is read with the name.",
    },
    { prop: "empty", value: '"No conversations yet"', meaning: "Stands in the list while nothing is in it." },
    {
      prop: "render",
      value: '<a href="/files/12" />',
      meaning: "The row opens a page. When its value is that of the list, it is marked as the open one.",
    },
    {
      prop: "actions",
      value: '<Button size="icon-sm" … />',
      meaning:
        "One to three buttons. They take the place of aside, so nothing moves. On a touch screen they show on the chosen row.",
    },
  ],
  accessibility: [
    "label names the list, and the title names each row.",
    "The arrow keys, Home and End go from row to row. A choice goes along, so it must be cheap to change. Where it is not, pass activateOnFocus={false}. A link waits for Enter. Tab goes on to the actions of the row.",
    'Name an action after its row, such as "Copy the link of Contract 2026".',
  ],
  examples: [
    {
      title: "The files of a case",
      kind: "good",
      code: `import { FileIcon, XIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { Item, ItemList } from "@/components/ui/item-list"

type File = { id: string; name: string; about: string; size: string }

export function Files({ files, open, setOpen, remove }: { files: File[]; open: string; setOpen: (id: string) => void; remove: (id: string) => void }) {
  return (
    <ItemList label="Files of this case" value={open} onValueChange={setOpen}>
      {files.map((file) => (
        <Item
          key={file.id}
          value={file.id}
          media={<FileIcon />}
          title={file.name}
          note={file.about}
          aside={file.size}
          actions={<Button variant="ghost" size="icon-sm" aria-label={\`Take away \${file.name}\`} onClick={() => remove(file.id)}><XIcon /></Button>}
        />
      ))}
    </ItemList>
  )
}`,
    },
    {
      title: "Conversations on a phone",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Item, ItemList, ItemListSection } from "@/components/ui/item-list"

type Talk = { id: string; name: string; letters: string; last: string; time: string; unread: number }

export function Talks({ people, rooms, open }: { people: Talk[]; rooms: Talk[]; open?: string }) {
  const row = (talk: Talk) => (
    <Item
      key={talk.id}
      value={talk.id}
      render={<a href={\`/talks/\${talk.id}\`} />}
      media={<Avatar className="size-12"><AvatarFallback>{talk.letters}</AvatarFallback></Avatar>}
      title={talk.name}
      note={talk.last}
      aside={talk.time}
      unread={{ count: talk.unread, label: \`\${talk.unread} unread messages\` }}
    />
  )
  return (
    <ItemList label="Conversations" value={open}>
      <ItemListSection label="People">{people.map(row)}</ItemListSection>
      <ItemListSection label="Rooms">{rooms.map(row)}</ItemListSection>
    </ItemList>
  )
}`,
    },
    {
      title: "An action without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { XIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { Item, ItemList } from "@/components/ui/item-list"

export function Files({ names, remove }: { names: string[]; remove: (name: string) => void }) {
  return (
    <ItemList label="Files of this case">
      {names.map((name) => (
        <Item key={name} title={name} actions={<Button variant="ghost" size="icon-sm" onClick={() => remove(name)}><XIcon /></Button>} />
      ))}
    </ItemList>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  lib: ["plate"],
  screen: {
    parts: [
      {
        name: "ItemList",
        children: ["Item"],
        events: ["change"],
        props: {
          label: { type: "text", required: true, maxLength: 60, description: "Names the list." },
          value: { type: "text", description: "The item that is chosen at the start." },
        },
      },
      {
        name: "Item",
        children: "none",
        events: [],
        props: {
          value: { type: "text", description: "Which item it is, for a list that can be chosen from." },
          title: { type: "text", required: true, maxLength: 80, description: "The name of the thing." },
          note: { type: "text", maxLength: 120, description: "One line about it." },
          aside: { type: "text", maxLength: 24, description: "What matters at the end, such as a size or an amount." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.0",
      notes:
        "lines gives long names more than one line. activateOnFocus={false} lets the arrow keys only move the focus.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
