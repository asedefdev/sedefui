import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-spending",
  title: "Agent Spending",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "pro",
  summary:
    "What agents have spent this month, and where it leads. When people pull the limit down, they see which job stops on which day, and they decide by its place who gets the money first.",
  keywords: ["cost", "tokens", "usage", "credits", "monthly budget", "spending cap", "billing", "forecast", "quota"],
  useWhen: [
    "Agents cost money by the piece, and one limit holds for all of them.",
    "People have to decide what may stop when the money does not last.",
  ],
  avoidWhen: [
    { when: "One action of an agent has a limit of its own.", use: "Agent Permissions." },
    { when: "People only read numbers over time.", use: "Chart." },
    { when: "The product sets the allowance, and people only see how much of it is left.", use: "Usage." },
    { when: "It is one number with a goal.", use: "Indicators." },
  ],
  parts: [
    {
      name: "AgentSpending",
      description:
        "The curve with the limit over it, and the jobs below it in the order in which they get the money. It works out by itself from past, rate and limit when each one stops. Save in onLimitChange and onOrderChange, not too often while somebody pulls.",
    },
  ],
  variants: [
    {
      prop: "past",
      value: "one sum for each day",
      meaning: "What was spent on every day until today. Its length says which day today is.",
    },
    {
      prop: "jobs[].rate",
      value: "number",
      meaning: "What the job costs on one day, such as the average of the last two weeks.",
    },
    { prop: "step", value: "number", meaning: "How far the limit moves at once. Without it, one hundredth of max." },
  ],
  accessibility: [
    "The limit is a slider: the arrow keys change it by one step, and format says the value in words. It cannot go below what is already spent.",
    "The arrow keys on the grip of a job give it another place.",
    "What the curve shows is also a sentence, and every job says in words how long it goes on.",
    "Enforce the limit on the server, and stop a job between two pieces of work, never in the middle of one.",
  ],
  examples: [
    {
      title: "Two jobs and one limit",
      kind: "good",
      code: `import { AgentSpending, type AgentSpendingLabels } from "@/components/ui/agent-spending"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const labels: AgentSpendingLabels = {
  title: "Spending", of: (limit) => \`this month, limit \${limit}\`, limit: "Limit", end: (sum) => \`The month ends at \${sum}.\`, enough: "Enough for all of them.", short: (sum) => \`Keeping all of them going takes \${sum} more.\`,
  order: "The money goes to the upper ones first. Pull them into another order.", toEnd: "All month", stops: (day) => \`Stops on \${day}\`, stopsNow: "Stops today", move: "Change its place", today: "Today",
}
const jobs = {
  questions: { title: "Customer questions", note: "€0.03 for each question", rate: 3.4, letters: "Si" },
  watch: { title: "Watching other shops", note: "€0.05 for each product", rate: 2.9, letters: "Pr" },
}
interface Props { past: number[]; limit: number; order: (keyof typeof jobs)[]; saveLimit: (limit: number) => void; saveOrder: (ids: string[]) => void }

export function Spending({ past, limit, order, saveLimit, saveOrder }: Props) {
  return (
    <AgentSpending
      month="2026-12" past={past} limit={limit} max={500} onLimitChange={saveLimit} onOrderChange={saveOrder} locale="en-GB" labels={labels}
      format={(sum) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(sum)}
      jobs={order.map((id) => ({ id, ...jobs[id], face: <Avatar kind="agent" size="sm"><AvatarFallback>{jobs[id].letters}</AvatarFallback></Avatar> }))}
    />
  )
}`,
    },
    {
      title: "Red as soon as it is much",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AgentSpending, type AgentSpendingLabels, type SpendingJob } from "@/components/ui/agent-spending"

export function Spending({ past, jobs, labels, save }: { past: number[]; jobs: SpendingJob[]; labels: AgentSpendingLabels; save: () => void }) {
  return <AgentSpending className="bg-[#fecaca] p-[13px]" month="2026-12" past={past} jobs={jobs} limit={350} max={500} onLimitChange={save} onOrderChange={save} format={String} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["reorder"],
  screen: {
    unavailable: "Only a person sets what agents may spend. An agent that needs more asks with a Decision Card.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes:
        "With very large text on a phone, the name of each job has a line of its own. The first or last day of the month no longer lies under today.",
    },

    { version: "0.1.1", notes: "Says when to use Usage instead. Nothing looks different." },
    { version: "0.1.0", notes: "First version." },
  ],
})
