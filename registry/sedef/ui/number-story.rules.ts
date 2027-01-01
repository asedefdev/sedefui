import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "number-story",
  title: "Number Story",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Why a number is what it is. The sum, the words and the place each of them comes from stand together, and pressing any of them shows its source.",
  keywords: [
    "explain this number",
    "data lineage",
    "drill through",
    "kpi explanation",
    "narrative",
    "root cause",
    "commentary",
    "audit trail",
    "traceability",
    "variance comment",
  ],
  useWhen: [
    "An agent explains a number, and somebody has to stand behind the explanation.",
    "People ask where a number comes from before they pass it on.",
  ],
  avoidWhen: [
    { when: "The change is made of steps that add up.", use: "Bridge, with the note of each step beside it." },
    { when: "It is an answer to any question, not about one number.", use: "Sourced Answer." },
    { when: "The agent proposes to change something.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "NumberStory",
      description:
        "The number, how it is worked out, the sentences, and the sources. children stands below the sources, for the last change to what the number is made of.",
    },
  ],
  variants: [
    {
      prop: "sentences[].source",
      value: "left out",
      meaning:
        "The agent has nothing that says this. The sentence is lighter, and it has to be answered before the text can be kept.",
    },
    {
      prop: "sentences[].by",
      value: "a name",
      meaning: "A person has said it and is its source. Set it in onAnswer, from the session and not from the text.",
    },
    { prop: "sources[].lines", value: "left out", meaning: "They are still loading." },
    {
      prop: "pending",
      value: "true",
      meaning: "The agent is still writing. Add its sentences as they come. Nothing can be kept until it is through.",
    },
    { prop: "onRemove", value: "set", meaning: "A guess can also be taken out." },
    { prop: "kept", value: "true", meaning: "The text is the note of the number now, and can no longer be changed." },
  ],
  accessibility: [
    "Every sentence, every number and every source is a button, and says whether it is chosen.",
    "What a source says is read out when it opens.",
    "A guess is lighter, and the line above the text says in words how many there are.",
    "The agent writes, a person keeps. Never call onKeep for them.",
  ],
  examples: [
    {
      title: "The margin of a month",
      kind: "good",
      code: `import { NumberStory, type NumberStoryLabels, type StorySentence, type StorySource, type StoryTerm } from "@/components/ui/number-story"

const labels: NumberStoryLabels = {
  told: ({ guesses, isKept }) => (isKept ? "You kept it as the note of the month." : guesses ? \`Ledger explains it. \${guesses} without a source.\` : "Ledger explains it. Every sentence has a source."),
  keep: "Keep as note", kept: "Kept", keepNote: ({ guesses }) => (guesses ? "A guess has to be answered before the note can be kept." : "It will stand beside the number for everyone."),
  sources: "Sources", lines: "What stands there", ask: "Ledger found nothing that says this. Write what you know.", said: (by) => \`\${by} wrote this sentence and is its source.\`,
  answer: "What you know", answerHint: "It was, because", submit: "Say it so",
}

interface Props {
  terms: StoryTerm[]
  sentences: StorySentence[]
  sources: StorySource[]
  answer: (sentence: string, text: string) => void
  keep: () => void
  isKept: boolean
}

export function Margin({ terms, sentences, sources, answer, keep, isKept }: Props) {
  return (
    <NumberStory
      label="Gross margin in December" number="31.4%" change="2.1 points below November" terms={terms} sentences={sentences} sources={sources}
      labels={labels} onAnswer={answer} kept={isKept} onKeep={keep}
    />
  )
}`,
    },
    {
      title: "Yellow under what is not certain",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { NumberStory, type NumberStoryProps } from "@/components/ui/number-story"

export function Margin(props: NumberStoryProps) {
  return <NumberStory {...props} className="bg-yellow-100" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "input", "rolling-number", "skeleton"],
  lib: ["plate"],
  screen: {
    parts: [
      {
        name: "NumberStory",
        children: "none",
        events: ["answer", "keep"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What the number is, such as Gross margin in December.",
          },
          source: {
            type: "source",
            required: true,
            description:
              "The number, how it is worked out, and the places it comes from. The app reads them, and an agent cannot write them.",
          },
          sentences: {
            type: "list",
            required: true,
            description: "Why it is what it is, two to six sentences.",
            of: {
              text: { type: "text", required: true, maxLength: 200, description: "One sentence with one reason." },
              from: {
                type: "text",
                description:
                  "The id of the source that says so. Leave it out for a guess, which a person then has to answer.",
              },
            },
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})
