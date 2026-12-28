import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "versions",
  title: "Versions",
  kind: "component",
  group: "Agent",
  version: "0.2.0",
  tier: "free",
  summary:
    "The versions of one thing side by side on a bed. Pull the plate, and what stands above follows through the days.",
  keywords: ["history", "revisions", "version history", "restore", "time travel", "snapshots", "scrubber", "undo"],
  useWhen: [
    "People want to see how a text or a plan came to be, and who changed what.",
    "An older version should be brought back.",
  ],
  avoidWhen: [
    { when: "There are more than about twenty versions, or only what happened matters.", use: "Timeline." },
    { when: "People choose between a few views.", use: "Segmented Control." },
    { when: "New instructions of an agent have to be compared with the old ones.", use: "Agent Trial." },
    { when: "The steps are still to come.", use: "Stepper." },
  ],
  parts: [
    {
      name: "Versions",
      description:
        "The bed with one place for each version, and above it a line that says who did what. The last version is the one of now. onValueChange comes for every version the plate passes, so show it at once. With onRestore a button brings the shown version back: add it as a new version, so that nothing is lost.",
    },
  ],
  variants: [
    { prop: "value", value: "the last id", meaning: "How it is now. The button to bring it back is hidden." },
    {
      prop: "value",
      value: "an earlier id",
      meaning: "An older version is shown. Do not let people change it while they look.",
    },
  ],
  accessibility: [
    "It is a slider. The arrow keys go from version to version, Home to the first and End to the last.",
    "Screen readers hear when, who and note of each version, so write note as something that person did.",
    "Where there is no room for the times, only the faces stay, and where there is none for the faces, a dot for each. The line above still says the one that counts.",
  ],
  examples: [
    {
      title: "How a help page came to be",
      kind: "good",
      code: `import { type Version, Versions } from "@/components/ui/versions"

interface Props { versions: (Version & { text: string })[]; value: string; setValue: (id: string) => void; restore: (id: string) => void }

export function PageHistory({ versions, value, setValue, restore }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <p>{versions.find(({ id }) => id === value)?.text}</p>
      <Versions label="Versions of this page" versions={versions} value={value} onValueChange={setValue} onRestore={restore} restoreLabel="Go back to this" />
    </div>
  )
}`,
    },
    {
      title: "Bringing a version back with a button of its own",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { type Version, Versions } from "@/components/ui/versions"

export function PageHistory({ versions, value, setValue, restore }: { versions: Version[]; value: string; setValue: (id: string) => void; restore: () => void }) {
  return (
    <div>
      <Versions label="Versions of this page" versions={versions} value={value} onValueChange={setValue} />
      <button onClick={restore}>Go back to this</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  screen: {
    unavailable:
      "It only makes sense next to the thing whose versions it shows, and bringing one back is up to a person.",
  },
  changelog: [
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
