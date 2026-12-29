import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "vote",
  title: "Vote",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary:
    "A board decides. Whoever has voted goes to their side, empty places show how many votes are missing, and the result is said only when nobody can turn it any more.",
  keywords: [
    "voting",
    "ballot",
    "poll",
    "board resolution",
    "quorum",
    "majority",
    "committee",
    "secret ballot",
    "abstain",
    "motion",
  ],
  useWhen: [
    "A few people decide something together, and a rule says how many of them are enough.",
    "It has to be clear later who was for it, who was against it, and why.",
  ],
  avoidWhen: [
    { when: "People sign one after another.", use: "Approval Path." },
    { when: "Two people have to sign the same thing.", use: "Sign Off." },
    { when: "One person answers an agent.", use: "Decision Card." },
    { when: "Hundreds are asked what they like.", use: "Ranking, with the numbers of the answers." },
  ],
  parts: [
    {
      name: "Vote",
      description:
        "A few people decide. Whoever has voted goes to their side, and the empty places show how many votes are still missing. It is decided when nobody can turn it any more.",
    },
  ],
  variants: [
    {
      prop: "voters",
      value: "hasVoted without vote",
      meaning:
        "The votes are hidden. The app does not even send them to the page, and nothing is decided until it does.",
    },
    { prop: "voters", value: 'out: "owns a share"', meaning: "This one takes no part and is not counted." },
    { prop: "quorum", value: "4", meaning: "So many have to vote before it counts at all, whatever they say." },
    { prop: "closed", value: "true", meaning: "The time is over. Whoever has not voted no longer can." },
    {
      prop: "label",
      value: "another question",
      meaning: "The side that was picked and the reason are forgotten, because they belonged to the question before.",
    },
    { prop: "me and onVote", value: "left out", meaning: "Somebody who only looks on." },
  ],
  accessibility: [
    "The three sides are a radio group: Tab reaches it once, and the arrow keys go through them.",
    "Pressing a side only shows what the vote would lead to. The button casts it.",
    "Where the vote stands is a sentence that is read out when it changes.",
    "Whoever is against it or abstains is asked for a reason, and the button says so while it waits.",
  ],
  examples: [
    {
      title: "A board buys a machine",
      kind: "good",
      code: `import { Vote, type VoteChoice, type VoteLabels, type Voter } from "@/components/ui/vote"

const labels: VoteLabels = {
  sides: { for: "For", against: "Against", abstain: "Abstain" }, of: (count, needed) => \`\${count} of \${needed}\`, seat: "still needed",
  waiting: "Still to vote", missed: "Did not vote", voted: "has voted", hidden: "What they said shows when all have voted.",
  standing: ({ state, cast, members, toPass }) =>
    ({ adopted: "It is adopted.", rejected: "It is not adopted.", lapsed: "Nothing was decided.", open: \`\${cast} of \${members} have voted. \${toPass} more for it are needed.\` })[state],
  after: (_, { toPass }) => \`After your vote, \${toPass} more are needed.\`, choose: "Press the side you are on.",
  reason: () => "Your reason", needsReason: () => "Say why.", cast: (choice) => ({ for: "Vote for it", against: "Vote against it", abstain: "Abstain" })[choice],
}

export function NewPress({ voters, me, onVote }: { voters: Voter[]; me: string; onVote: (choice: VoteChoice, reason: string) => Promise<void> }) {
  return (
    <Vote
      label="Buy a second press for €412,000" rule="4 of 7 must be for it. Open until Friday."
      voters={voters} needed={4} me={me} onVote={onVote} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Green and red sides",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Vote, type VoteProps } from "@/components/ui/vote"

export function NewPress(props: VoteProps) {
  return <Vote {...props} className="[&_[role=radio]]:bg-[#dcfce7]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "blocked", "button", "rolling-number", "textarea", "theme", "unfold"],
  lib: ["names", "plate", "pull", "rove", "use-once", "votes"],
  screen: {
    unavailable: "Only the people at the table vote. An agent may prepare the question, and never answers it.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
