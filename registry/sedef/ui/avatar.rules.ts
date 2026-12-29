import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "avatar",
  title: "Avatar",
  kind: "component",
  group: "Display",
  version: "0.4.0",
  tier: "free",
  summary:
    "A small picture or the initials of who did something. People are round, agents are a tile, in ink or in a tone of their own.",
  keywords: [
    "profile picture",
    "user image",
    "initials",
    "photo",
    "user icon",
    "agent",
    "bot avatar",
    "agent color",
    "bot face",
    "group chat picture",
    "room avatar",
    "large avatar",
  ],
  useWhen: [
    "A person appears in a list, a comment or a menu.",
    "People and agents work side by side, and it must be clear who is which.",
  ],
  avoidWhen: [{ when: "It is a logo or a product picture.", use: "An img element." }],
  parts: [
    {
      name: "Avatar",
      description:
        "The circle, or the tile of an agent. Pass aria-label with the name when no visible name is beside it.",
    },
    { name: "AvatarImage", description: "The picture. Pass src." },
    { name: "AvatarFallback", description: "Initials, shown until the picture has loaded or when it fails." },
    {
      name: "AvatarGroup",
      description: "Overlaps a few people. Agents stand beside them, whole. Needs an aria-label.",
    },
    {
      name: "AvatarTeam",
      description:
        "Up to four Avatars in the place of one, for a room, a team or a group chat. It takes the sizes of Avatar, and leaves out letters that would be too small to read. Without a name beside it, it needs an aria-label.",
    },
  ],
  variants: [
    {
      prop: "kind",
      value: "agent",
      meaning: "It stands for an agent. A tile, in ink until it gets a tone, with one or two letters of its name.",
    },
    {
      prop: "tone",
      value: "pearl | sea | lagoon | moss | shell | sunset | rose | lilac",
      meaning:
        "Only for agents: the tone of the shell its tile is cut from, so agents with the same letter are told apart. It never means a status. Without it the tile is ink. avatarTones lists them all, for a new agent that takes one by chance or for a choice.",
    },
    {
      prop: "cut",
      value: "1 to 8",
      meaning:
        "Which part of the star the tile shows. Only with a tone. Keep both with the agent, so that it looks the same everywhere.",
    },
    { prop: "size", value: "sm", meaning: "For a line of text, a card or a comment." },
    { prop: "size", value: "lg", meaning: "For a list on a phone, or the head of a card or a page." },
    {
      prop: "size",
      value: "xl",
      meaning:
        "For a page about one of them. For a size in between give className a size, such as size-14. The letters grow with it.",
    },
    { prop: "busy", value: "true", meaning: "The agent is at work. Light passes over it. Say it in words, too." },
  ],
  accessibility: [
    "Beside a visible name, leave aria-label out, so the name is not read twice.",
    "Always add AvatarFallback.",
    "For a button, name the Button and leave the avatar without a label.",
  ],
  examples: [
    {
      title: "Person in a list",
      kind: "good",
      code: `import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function Person({ name, initials, photo }: { name: string; initials: string; photo?: string }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar><AvatarImage src={photo} /><AvatarFallback>{initials}</AvatarFallback></Avatar>
      {name}
    </div>
  )
}`,
    },
    {
      title: "Agents with a face of their own",
      kind: "good",
      code: `import { Avatar, AvatarFallback, type AvatarTone } from "@/components/ui/avatar"

export interface Agent { name: string; tone: AvatarTone; cut: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; isWorking: boolean }

export function AgentName({ agent }: { agent: Agent }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar kind="agent" tone={agent.tone} cut={agent.cut} busy={agent.isWorking}><AvatarFallback>{agent.name[0]}</AvatarFallback></Avatar>
      {agent.name}
    </div>
  )
}`,
    },
    {
      title: "The room of a team",
      kind: "good",
      code: `import { Avatar, AvatarFallback, AvatarTeam, type AvatarTone } from "@/components/ui/avatar"

interface Agent { id: string; name: string; tone: AvatarTone; cut: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 }

export function Room({ name, members }: { name: string; members: Agent[] }) {
  return (
    <div className="flex items-center gap-3">
      <AvatarTeam size="lg">{members.map((agent) => <Avatar key={agent.id} kind="agent" tone={agent.tone} cut={agent.cut}><AvatarFallback>{agent.name[0]}</AvatarFallback></Avatar>)}</AvatarTeam>
      <h2>{name}</h2>
    </div>
  )
}`,
    },
    {
      title: "Account button without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

export function Account() {
  return <Button variant="ghost" size="icon"><Avatar><AvatarFallback>AL</AvatarFallback></Avatar></Button>
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "It needs the picture and name of a real person, which come from the app." },
  changelog: [
    {
      version: "0.4.0",
      notes:
        "Two larger sizes, lg and xl. The letters grow with the size, also when a className sets it. AvatarTeam shows up to four in the place of one.",
    },
    {
      version: "0.3.0",
      notes:
        "Agents can have a tone and a cut, so two with the same letter are told apart. The light of an agent at work is also seen over a picture, and in a group a tile covers nobody.",
    },
    { version: "0.2.0", notes: "Agents: kind and busy. A small size." },
    { version: "0.1.0", notes: "First version." },
  ],
})
