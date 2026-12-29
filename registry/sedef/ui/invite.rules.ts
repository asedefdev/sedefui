import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "invite",
  title: "Invite",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "An invitation as one sentence over the names that were pasted: who, as what, and for how long. It finds slips, guests and those who are in already, and then shows everybody on their way in.",
  keywords: [
    "invite members",
    "invite team",
    "team invitation",
    "pending invites",
    "add members",
    "bulk invite",
    "onboard team",
    "email invite",
    "seats",
  ],
  useWhen: [
    "Somebody asks several people into a team or workspace, often from a list in a mail.",
    "It matters who has not answered yet, and an invitation can be sent again or taken back.",
  ],
  avoidWhen: [
    { when: "Everybody is in already, and one of them gets a right to one thing.", use: "Share." },
    { when: "The addresses are only recipients of a mail.", use: "Values Input." },
    { when: "Hundreds of people come from a file.", use: "Column Match and Row Check." },
    { when: "Agents join, not people.", use: "Agent Trial, before it gets work." },
  ],
  parts: [
    {
      name: "Invite",
      description:
        "The field, the sentence, and three beds for those on their way: sent, opened, in. onInvite gives the people, the role and the days. Add them to invited, and change their stage when the server says so.",
    },
  ],
  variants: [
    {
      prop: "home",
      value: "example.com",
      meaning: "The domain of the team. Another one makes a guest, and one that is a letter away is asked about.",
    },
    {
      prop: "invited[].stage",
      value: "sent, opened, in",
      meaning: "Whoever changes it glides to the next bed. Keep those who came in for some days, not for ever.",
    },
    { prop: "invited[].left", value: "days", meaning: "How long the link still works. 0 stands in amber." },
    {
      prop: "labels.sentence",
      value: "function",
      meaning: "Puts the three parts into the order of the language. Write a sentence, not a row of fields.",
    },
  ],
  accessibility: [
    "Enter, a comma and a space read an address. Backspace in the empty field takes the last name back.",
    "The words that can be another are buttons with a menu, and their names say what they set.",
    "What is wrong is said below the sentence, and read out. A slip is never corrected without a yes.",
    "Every link works once and ends by itself. The server checks the role again when somebody comes in.",
    "An agent may put addresses into value. Only a person sends.",
  ],
  examples: [
    {
      title: "People for the sales team",
      kind: "good",
      code: `import * as React from "react"
import { Invite, type Invitation, type InvitedPerson, type InviteLabels, type InviteProps } from "@/components/ui/invite"

const labels: InviteLabels = {
  field: "Who is coming? Type or paste addresses", sentence: (people, role, days) => <>Invite {people} as {role}, with {days} to answer.</>,
  people: (count, value) => (value === 1 ? "1 person" : \`\${count} people\`), days: (count, value) => (value === 1 ? "1 day" : \`\${count} days\`), role: "role", length: "how long it stays open", send: "Invite",
  calm: "Each gets a link of their own. It works once.", outside: (names, home) => \`From outside \${home}, and so a guest: \${names}.\`, unread: "There is no address in it.", meant: (home) => \`Did you mean \${home}?\`, known: "is here already",
  remove: (name) => \`Remove \${name}\`, stages: { sent: "On the way", opened: "Has opened it", in: "Is here" }, left: (count, value) => (value === 0 ? "ended" : value === 1 ? "1 day left" : \`\${count} days left\`),
  title: ({ name, stage }) => (stage === "sent" ? \`\${name} has not opened it yet\` : \`\${name} has opened it\`), text: () => "The link ends by itself.", again: "Send again", back: "Take it back",
}

interface Props { invited: InvitedPerson[]; members: InviteProps["members"]; send: (invitation: Invitation) => void; again: (address: string) => void; takeBack: (address: string) => void }

export function TeamInvite({ invited, members, send, again, takeBack }: Props) {
  const [people, setPeople] = React.useState<InviteProps["value"]>([])
  return (
    <Invite
      value={people} onValueChange={setPeople} roles={[{ id: "sales", title: "Sales" }, { id: "stock", title: "Warehouse" }]} home="example.com" members={members} invited={invited}
      onInvite={send} onAgain={again} onTakeBack={takeBack} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "A red field for a slip",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Invite, type InviteLabels } from "@/components/ui/invite"

export function TeamInvite({ labels }: { labels: InviteLabels }) {
  return <Invite className="bg-red-50 p-[13px]" value={[]} onValueChange={() => {}} roles={[]} invited={[]} onInvite={() => {}} onAgain={() => {}} onTakeBack={() => {}} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "button", "dropdown-menu", "popover", "rolling-number"],
  lib: ["addresses", "pull"],
  screen: {
    unavailable:
      "Whoever comes in is up to a person. An agent can hand addresses to the app, which puts them into the field, and never sends an invitation itself.",
  },
  changelog: [
    { version: "0.1.1", notes: "A long text that holds no address no longer stops the page when it is pasted." },
    { version: "0.1.0", notes: "First version." },
  ],
})
