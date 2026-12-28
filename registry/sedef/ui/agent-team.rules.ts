import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-team",
  title: "Agent Team",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Who works on what, and who waits for whom. A person is one of the team: what waits for an answer lies in their bed, and the answer lets the next job begin.",
  keywords: [
    "orchestration",
    "multi-agent",
    "swarm",
    "delegation",
    "workload",
    "assignment",
    "dependencies",
    "queue",
    "bottleneck",
  ],
  useWhen: [
    "Several agents share the work, and one can only begin when another has finished.",
    "People must see at once whether it is stuck, and whether it is stuck with them.",
  ],
  avoidWhen: [
    { when: "One agent goes through steps.", use: "Agent Run." },
    { when: "Work goes through stages, no matter who does it.", use: "Board." },
    { when: "One job is given to an agent, with its goal and its limits.", use: "Handoff." },
    { when: "It matters on which day or hour something is done.", use: "Schedule." },
  ],
  parts: [
    {
      name: "AgentTeam",
      description:
        "One bed for each member, and the jobs in it. An agent does the first of its jobs that waits for nobody, and that one is a plate. The others lie flat. It starts and ends nothing by itself: onGive tells the app who gets a job, and the app changes jobs when one is finished.",
    },
  ],
  variants: [
    {
      prop: "jobs[].waitsFor",
      value: "id",
      meaning:
        "It cannot begin before that job is gone from the list. Whoever holds it up is named, and a click on the job shows the whole chain. Nothing else changes when the pointer rests on it.",
    },
    {
      prop: "jobs[].fixed",
      value: "true",
      meaning: "It cannot be given to somebody else, such as a question to a person or a finished result.",
    },
    {
      prop: "jobs[].refused",
      value: "{ member: reason }",
      meaning: "Why somebody cannot take it. The reason stands in their bed while the job is held over the team.",
    },
    {
      prop: "members[].kind",
      value: "person",
      meaning: "What lies in this bed is always a plate, and actions say what the person can do with it.",
    },
  ],
  accessibility: [
    "Everything the pull does is also in the panel of a job, which opens with Enter or a tap: what it waits for, and who else can take it.",
    "On a touch screen a finger scrolls the page. Jobs are given away in the panel there.",
    "Say why somebody cannot take a job, in words. A bed that only turns pale is no reason.",
    "Bring a finished job to the person as a new one with fixed and an action. An agent never says that something is settled.",
  ],
  examples: [
    {
      title: "Two agents and one question",
      kind: "good",
      code: `import { AgentTeam, type AgentTeamLabels, type TeamJob, type TeamMember } from "@/components/ui/agent-team"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

interface Props { matched: number; isAnswered: boolean; answer: (raise: boolean) => void; give: (id: string, who: string) => void }

const agent = (letters: string) => (isBusy?: boolean) => <Avatar kind="agent" size="sm" busy={isBusy}><AvatarFallback>{letters}</AvatarFallback></Avatar>
const members: TeamMember[] = [
  { id: "you", name: "You", note: "Waiting for your answer", kind: "person", face: () => <Avatar size="sm"><AvatarFallback>Y</AvatarFallback></Avatar> },
  { id: "stock", name: "Stock agent", note: "Matches products", kind: "agent", face: agent("St") },
  { id: "price", name: "Price agent", note: "Works out prices", kind: "agent", face: agent("Pr") },
]
const labels: AgentTeamLabels = {
  title: "Team", running: (count) => \`\${count} at work\`, waiting: (count) => \`\${count} waiting\`, free: "Nothing to do", nothing: "Nothing waits for you", waitsFor: (name) => \`Waits for: \${name}\`,
  hold: (count) => \`\${count} jobs wait for this\`, takesNow: "Starts at once", takesNext: "Takes it next", give: "Give to someone else", why: "What does it wait for?",
}

export function Crew({ matched, isAnswered, answer, give }: Props) {
  const question: TeamJob = { id: "ask", who: "you", title: "Kaya raised 4 prices. Do ours go up, too?", fixed: true, actions: <><Button size="sm" onClick={() => answer(true)}>Yes, by the same</Button><Button size="sm" variant="ghost" onClick={() => answer(false)}>No</Button></> }
  const jobs: TeamJob[] = [
    { id: "match", who: "stock", title: "Match the new list", progress: \`\${matched} / 900 products\`, share: matched / 900 },
    { id: "prices", who: "price", title: "Work out the new prices", waitsFor: "ask", refused: { stock: "Cannot change prices" } },
  ]
  return <AgentTeam members={members} jobs={isAnswered ? jobs : [question, ...jobs]} onGive={give} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "A color for each agent",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AgentTeam, type AgentTeamLabels, type TeamJob, type TeamMember } from "@/components/ui/agent-team"

export function Crew({ members, jobs, labels, give }: { members: TeamMember[]; jobs: TeamJob[]; labels: AgentTeamLabels; give: () => void }) {
  return <AgentTeam className="w-[913px] bg-[#ede9fe]" members={members} jobs={jobs} onGive={give} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "popover", "rolling-number"],
  lib: ["pull"],
  screen: {
    unavailable:
      "It shows all agents of a person at once, so none of them draws it. An agent sends its question or its result to the app, which puts it into the bed of the person.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
