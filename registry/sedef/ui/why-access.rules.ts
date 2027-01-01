import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "why-access",
  title: "Why Access",
  kind: "component",
  group: "Trust",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Why somebody can see something, as one sentence, with every way that leads there. A way can be cut at any link, and it is said what else ends with it.",
  keywords: [
    "effective permissions",
    "access path",
    "inherited access",
    "who has access",
    "permission graph",
    "group membership",
    "access explanation",
    "revoke access",
    "authorization",
  ],
  useWhen: [
    "Somebody can open something and nobody knows why.",
    "Access comes through teams, roles and shared folders, and taking it away in one place may not be enough.",
  ],
  avoidWhen: [
    { when: "It is decided what a whole role may do.", use: "Role Reach." },
    { when: "One page, record or file is given to people.", use: "Share." },
    { when: "The access of many people is looked at once or twice a year.", use: "Access Review." },
    { when: "It is what an agent may do alone.", use: "Agent Permissions." },
  ],
  parts: [
    {
      name: "WhyAccess",
      description:
        "The sentence, a line for each way, and below them what the chosen link means. It never cuts anything itself: cuts are what the person has chosen, and the app takes them over when they are saved.",
    },
  ],
  variants: [
    { prop: "people[].ways", value: "[]", meaning: "They have no access, and the sentence says so." },
    { prop: "people[].agent", value: "a tone", meaning: "It is an agent. Its ways are cut like those of a person." },
    {
      prop: "links[].id",
      value: "the same in several ways",
      meaning: "It is one link. Cut once, it is cut in all of them.",
    },
    {
      prop: "onCutsChange",
      value: "left out",
      meaning: "The ways are only shown, for somebody who may not change them.",
    },
    { prop: "people", value: "more than five", meaning: "They are chosen from a menu." },
  ],
  accessibility: [
    "Every link is a button that names itself and where it leads. The sentences are read out when they change.",
    "Cut is said in words, not only by the color and the open line.",
    "In little room the ways run from top to bottom.",
    "The server decides who may open what. What is shown here protects nothing.",
  ],
  examples: [
    {
      title: "Who can open the salaries",
      kind: "good",
      code: `import * as React from "react"
import { type AccessLink, type AccessPerson, WhyAccess, type WhyAccessLabels } from "@/components/ui/why-access"

export function SalaryAccess({ people, explain, save }: { people: AccessPerson[]; explain: (link: AccessLink) => string; save: (cuts: string[]) => void }) {
  const [person, setPerson] = React.useState(people[0]!.id)
  const [cuts, setCuts] = React.useState<string[]>([])
  const labels: WhyAccessLabels = {
    person: "Person", can: ({ name }, { because }) => \`\${name} can open the salaries because \${because}.\`,
    others: (count) => (count ? \`There are \${count} more ways.\` : "There is no other way."),
    cannot: ({ name }, wasOpen) => (wasOpen ? \`\${name} can no longer open the salaries.\` : \`\${name} cannot open the salaries.\`),
    link: (link, isCut) => (isCut ? "Cut, but not saved yet." : explain(link)), rest: (count) => (count ? \`\${count} links are cut.\` : "Press a link to see what ends when it is cut."),
    isCut: "cut", cut: "Cut here", join: "Join again",
  }
  return (
    <form onSubmit={(event) => { event.preventDefault(); save(cuts) }}>
      <WhyAccess label="Who can open the salaries" people={people} value={person} onValueChange={setPerson} cuts={cuts} onCutsChange={setCuts} labels={labels} />
    </form>
  )
}`,
    },
    {
      title: "Colors of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { WhyAccess, type WhyAccessProps } from "@/components/ui/why-access"

export function SalaryAccess(props: WhyAccessProps) {
  return <WhyAccess {...props} className="bg-red-50 text-[15px]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "button", "dropdown-menu", "rolling-number", "segmented-control"],
  lib: ["choice", "names", "who"],
  screen: {
    unavailable: "Why somebody has access comes from the rights in the app. An agent must not say it or change it.",
  },
  changelog: [
    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes:
        "The word that can be another one follows the corner of the theme, has an edge in high contrast, and is easier to reach with a finger.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
