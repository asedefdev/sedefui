import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "access-review",
  title: "Access Review",
  kind: "component",
  group: "Trust",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Access that is looked at once or twice a year. People who are alike are one question, and what nobody uses comes first.",
  keywords: [
    "access certification",
    "recertification",
    "entitlement review",
    "user access review",
    "unused permissions",
    "least privilege",
    "attestation",
    "periodic review",
    "compliance",
  ],
  useWhen: [
    "Somebody has to say for many people whether they still need what they may do.",
    "It is known how much each right was used, so that most of the work is already done.",
  ],
  avoidWhen: [
    { when: "Somebody asks why one person can see something.", use: "Why Access." },
    { when: "It is decided what a role may do.", use: "Role Reach." },
    { when: "The questions have nothing to do with each other.", use: "Decision Card for each of them." },
  ],
  parts: [
    {
      name: "AccessReview",
      description:
        "One question at a time, with the people in it and how much they used it, and a strip of all questions, each as wide as its people. value holds the answers, so somebody can stop and go on another day. takenOf says who loses something after an answer.",
    },
  ],
  variants: [
    {
      prop: "value[].apart",
      value: "the ids of some people",
      meaning: "They get the other answer than the rest of the question.",
    },
    {
      prop: "questions",
      value: "sorted by the app",
      meaning: "Put what nobody uses first. Whoever stops halfway has then done what matters.",
    },
    {
      prop: "onFinish",
      value: "a promise",
      meaning: "Nobody loses anything before it is pressed. Tell those who do why, and let them ask for it back.",
    },
  ],
  accessibility: [
    "Everything is a button. The question is read out when the next one comes.",
    "Each step of the strip says its team, what it is about, and what was answered.",
    "What the bars show is also said in one sentence, the fact.",
    "Somebody who is left out is struck through and says so to a screen reader.",
  ],
  examples: [
    {
      title: "The review of a company",
      kind: "good",
      code: `import { AccessReview, type AccessReviewLabels, type ReviewAnswer, type ReviewQuestion } from "@/components/ui/access-review"

const labels: AccessReviewLabels = {
  progress: (done, total) => \`\${done} of \${total} looked at, until 15 January\`, ask: ({ team, what }, count) => \`Should \${count} people in \${team} still be able to \${what}?\`,
  apart: (count) => (count ? \`\${count} left out. They get the other answer.\` : "Press somebody to answer for them apart."), months: ["Jan", "Dec"],
  take: (count) => \`Take it from \${count} people\`, keep: "They still need it", said: (is) => (is === "take" ? "You said to take it" : "You said they need it"),
  end: (count) => \`\${count} people will lose access they do not use.\`, endNote: "It ends tonight at 23:00. They are told why, and can ask for it back.",
  finish: "End the review", again: "Look again", questions: "Questions", empty: "There is nothing to look at.",
}
interface Props { questions: ReviewQuestion[]; answers: Record<string, ReviewAnswer>; keep: (answers: Props["answers"]) => void; finish: () => Promise<void> }

export function Review({ questions, answers, keep, finish }: Props) {
  return <AccessReview title="Access review, second half of 2026" questions={questions} value={answers} onValueChange={keep} onFinish={finish} labels={labels} />
}`,
    },
    {
      title: "Green and red answers",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AccessReview, type AccessReviewProps } from "@/components/ui/access-review"

export function Review(props: AccessReviewProps) {
  return <AccessReview {...props} className="[&_button]:bg-[#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "button", "rolling-number"],
  lib: ["in-sight", "names", "use-once"],
  screen: {
    unavailable: "Who keeps access is decided by a person who answers for it. An agent may only prepare the facts.",
  },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
