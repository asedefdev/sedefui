import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "settings-list",
  title: "Settings List",
  kind: "component",
  group: "Input",
  version: "0.1.2",
  tier: "free",
  summary: "Settings in sections: a control, a value or a link at the end of each row, and who decided it.",
  keywords: [
    "settings",
    "preferences",
    "settings page",
    "settings row",
    "account settings",
    "toggle list",
    "options",
    "policy",
    "inherited settings",
    "locked setting",
    "admin settings",
    "configuration",
  ],
  useWhen: [
    "A page holds switches, choices and ways to other pages, each with a line that says what it does.",
    "A setting comes from the company or the team, and people ask who decided it and whether they can change it. Pass a SettingOrigin.",
    "The page has to work on a phone. The rows are as wide as their place.",
  ],
  avoidWhen: [
    { when: "Fields are filled in and saved together.", use: "Form Section with its SectionedForm." },
    { when: "One of several things is opened beside the list.", use: "Item List in a Split View." },
    { when: "Somebody decides what each role may do.", use: "Role Reach." },
    { when: "It is about how much an agent may do by itself.", use: "Agent Permissions." },
  ],
  parts: [
    {
      name: "SettingsList",
      description: "Settings one under the other, in sections. It fits a phone and a wide page alike.",
    },
    {
      name: "SettingsSection",
      description: "Settings that belong together, under one heading. Five to ten of them can be taken in at a glance.",
    },
    {
      name: "Setting",
      description: "One row: what is set, and at its end a control, a value, or the way to a page of its own.",
    },
    {
      name: "SettingOrigin",
      description: "Who decided a setting. A press shows what each of them chose, and who can change what is held.",
    },
  ],
  variants: [
    { prop: "render", value: '<a href="/settings/mail" />', meaning: "The row is a link, with a chevron at its end." },
    { prop: "onClick", value: "open", meaning: "The row is a button, such as one that opens a Sheet." },
    { prop: "value", value: '"Every morning"', meaning: "How it is set now, before the chevron." },
    {
      prop: "usage",
      value: '{ value: 62, label: "6.2 of 10 GB used" }',
      meaning: "A small bar under the text. Say the same in text, because the bar has no numbers.",
    },
    { prop: "variant", value: '"destructive"', meaning: "Red words, for a row that ends or deletes something." },
    {
      prop: "held",
      value: '{ by: "org", note: "Ada Yılmaz can change it." }',
      meaning:
        "Of SettingOrigin: somebody keeps the others from changing it. The row stays, and says whom to ask. Give the Setting disabled as well.",
    },
  ],
  accessibility: [
    "The title names the control at the end, and the text describes it, so neither needs a label of its own.",
    "A press on the title counts for the control, too.",
    "A setting that is held stays on the page. Hiding it would leave people looking for it.",
    "Change a setting at once and say so with a Toast when it failed. A page of settings has no Save button.",
    "While the settings are still loading, put a Skeleton in the place of the rows.",
  ],
  examples: [
    {
      title: "Settings of a mailbox",
      kind: "good",
      code: `import { Setting, SettingOrigin, SettingsList, SettingsSection } from "@/components/ui/settings-list"
import { Switch } from "@/components/ui/switch"

const labels = {
  decided: (setting: string, name: string) => \`\${setting} was decided by \${name}. See the others.\`,
  open: "left open",
  follow: (value: string) => \`Follow it again: \${value}\`,
  follows: "You follow it",
}

export function MailSettings({ mine, team, set }: { mine?: boolean; team: boolean; set: (value?: boolean) => void }) {
  const say = (value?: boolean) => (value === undefined ? undefined : value ? "On" : "Off")
  return (
    <SettingsList>
      <SettingsSection title="Mail">
        <Setting
          title="Morning summary"
          text="What waits for you, before the day begins"
          origin={<SettingOrigin levels={[{ id: "team", name: "Finance", value: say(team) }, { id: "you", name: "You", value: say(mine) }]} onFollow={() => set(undefined)} labels={labels} />}
        >
          <Switch aria-label="Morning summary" checked={mine ?? team} onCheckedChange={set} />
        </Setting>
        <Setting title="Signature" value="Short" render={<a href="/settings/signature" />} />
      </SettingsSection>
    </SettingsList>
  )
}`,
    },
    {
      title: "A raw select at the end of a row",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Setting, SettingsList, SettingsSection } from "@/components/ui/settings-list"

export function MailSettings({ time, setTime }: { time: string; setTime: (time: string) => void }) {
  return (
    <SettingsList>
      <SettingsSection title="Mail">
        <Setting title="Morning summary">
          <select value={time} onChange={(event) => setTime(event.target.value)}><option>07:00</option><option>08:30</option></select>
        </Setting>
      </SettingsSection>
    </SettingsList>
  )
}`,
    },
  ],
  checks: ["no-raw-element", "field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "popover", "rolling-number", "theme"],
  screen: { unavailable: "Settings belong to the person and the app. An agent asks for a change in a Decision Card." },
  changelog: [
    {
      version: "0.1.2",
      notes:
        "Where there is hardly any room, such as on a phone with much larger text, the value stands under the title.",
    },
    {
      version: "0.1.1",
      notes:
        "Beside a short title, a control or a value takes the room that is left, so that it is not cut off on a phone.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
