import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-trial",
  title: "Agent Trial",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "The same work done twice, with the old and with the new instructions. Only what came out different is shown, and people say which is better before they see which one is new.",
  keywords: [
    "evaluation",
    "evals",
    "a/b test",
    "prompt comparison",
    "regression",
    "blind test",
    "side by side",
    "prompt testing",
  ],
  useWhen: [
    "Somebody changes the instructions, the tools or the model of an agent that people rely on.",
    "It has to be judged on real work before it is used.",
  ],
  avoidWhen: [
    { when: "People go back to an earlier state of a text or a page.", use: "Versions." },
    { when: "An agent proposes changes to a text.", use: "Suggestions." },
    { when: "One action shows what it will change.", use: "Impact Preview." },
    { when: "People rate one answer.", use: "Rating." },
  ],
  parts: [
    {
      name: "AgentTrial",
      description:
        "The instructions with their change, one pearl for each piece of work, and the two results side by side. Pass only those that came out different as cases, and let tried grow while it runs. Put the decision into it as children, such as a Button that uses the new instructions.",
    },
  ],
  variants: [
    { prop: "choices[id]", value: "next", meaning: "The new one is better. Only now both say which one they are." },
    { prop: "choices[id]", value: "old", meaning: "The old one is better." },
    { prop: "choices[id]", value: "equal", meaning: "Neither is better." },
    { prop: "cases", value: "[]", meaning: "Nothing came out different, and labels.none says so." },
  ],
  accessibility: [
    "Both results are buttons, and a pressed one is the choice. What was chosen is also said in words.",
    "Which side the new one stands on changes from case to case. Do not tell it by an order, a color or a name before the choice.",
    "Do nothing for real while it is tried. No mail goes out, and no record changes.",
    "Say what else changes, such as the cost and the time of one answer, in facts.",
  ],
  examples: [
    {
      title: "Shorter answers for customers",
      kind: "good",
      code: `import { AgentTrial, type AgentTrialLabels, type TrialCase, type TrialChoice } from "@/components/ui/agent-trial"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

const labels: AgentTrialLabels = {
  title: "How does the site agent do with the new instructions?", about: "The old one and the new one answered the same 24 questions.", same: (count) => \`\${count} came out the same\`, differ: (count) => \`\${count} came out different\`, none: "All the answers came out the same.",
  from: "Customer", which: "Which one is better? You see which one is new once you have chosen.", equal: "No difference", following: "Next", first: "Back to the first", old: "Old one", next: "New one",
  tally: { next: "New is better", old: "Old is better", equal: "No difference", left: "Not looked at" }, again: "Try again", item: (index, state) => \`Question \${index}, \${state}\`,
}
interface Props { cases: TrialCase[]; tried: number; choices: Record<string, TrialChoice | undefined>; choose: (id: string, choice: TrialChoice) => void; run: () => void; use: () => void }

export function Answers({ cases, tried, choices, choose, run, use }: Props) {
  return (
    <AgentTrial
      face={<Avatar kind="agent" size="sm" busy={tried < 24}><AvatarFallback>Si</AvatarFallback></Avatar>} total={24} tried={tried} cases={cases} choices={choices} onChoose={choose} onAgain={run} locale="en-GB" labels={labels}
      before="Answer briefly. Begin with an apology." after="Answer briefly. Begin with the answer itself." facts={[{ label: "For each answer", old: "€0.031", next: "€0.022" }]}
    >
      <Button onClick={use}>Use the new one</Button>
    </AgentTrial>
  )
}`,
    },
    {
      title: "The new one in green",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AgentTrial, type AgentTrialLabels, type TrialCase } from "@/components/ui/agent-trial"

export function Answers({ cases, labels, act }: { cases: TrialCase[]; labels: AgentTrialLabels; act: () => void }) {
  return <AgentTrial className="bg-[#dcfce7] text-[13px]" face={null} before="Be kind." after="Be brief." total={24} tried={24} cases={cases} choices={{}} onChoose={act} onAgain={act} facts={[]} locale="en-GB" labels={labels}>{null}</AgentTrial>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["suggest", "words"],
  screen: { unavailable: "A person judges the work of the agent here. If the agent drew it, it would judge itself." },
  changelog: [
    { version: "0.1.1", notes: "The quiet button is as easy to read as the main one, on a plate in the dark, too." },
    { version: "0.1.0", notes: "First version." },
  ],
})
