"use client"

import * as React from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/sedef/ui/select"
import {
  Setting,
  SettingOrigin,
  type SettingOriginLabels,
  SettingsList,
  SettingsSection,
} from "@/registry/sedef/ui/settings-list"
import { Switch } from "@/registry/sedef/ui/switch"

type Value = string | boolean
interface One {
  id: string
  title: string
  text: string
  options?: string[]
  org: Value
  team?: Value
  you?: Value
  held?: "org" | "team"
}
const sections: { title: string; settings: One[] }[] = [
  {
    title: "Signing in",
    settings: [
      {
        id: "two",
        title: "A second step when signing in",
        text: "A code from the phone, besides the password",
        org: true,
        held: "org",
      },
      {
        id: "out",
        title: "Sign out after",
        text: "When nothing is touched for this long",
        options: ["15 minutes", "30 minutes", "1 hour"],
        org: "1 hour",
        team: "30 minutes",
        held: "team",
      },
    ],
  },
  {
    title: "Numbers and mail",
    settings: [
      {
        id: "round",
        title: "Show amounts in thousands",
        text: "Only on screen, never in a file",
        org: false,
        team: true,
      },
      {
        id: "summary",
        title: "Morning summary",
        text: "What waits for you, before the day begins",
        options: ["Never", "At 07:00", "At 08:30"],
        org: "Never",
        team: "At 08:30",
        you: "At 07:00",
      },
      { id: "agent", title: "Let agents write drafts for you", text: "They wait until you say yes", org: true },
    ],
  },
]
const names = { org: "Marmara Group", team: "Finance", you: "You" }
const say = (value?: Value) => (typeof value === "boolean" ? (value ? "On" : "Off") : value)
export const settingOriginLabels: SettingOriginLabels = {
  decided: (setting, name) => `${setting} was decided by ${name}. See the others.`,
  open: "left open",
  follow: (value) => `Follow it again: ${value}`,
  follows: "You follow it",
}

/** Change a setting, and the name beside it turns into "You". Press the name to see what the others chose. */
export function SettingsListExample() {
  const [own, setOwn] = React.useState<Record<string, Value | undefined>>({ summary: "At 07:00" })
  return (
    <div className="w-full max-w-4xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <SettingsList>
        {sections.map((section) => (
          <SettingsSection key={section.title} title={section.title}>
            {section.settings.map(({ id, title, text, options, org, team, held }) => {
              const said = { org, team, you: held ? undefined : own[id] }
              const value = said.you ?? team ?? org
              const set = (next: Value) => setOwn({ ...own, [id]: next })
              return (
                <Setting
                  key={id}
                  title={title}
                  text={text}
                  disabled={held !== undefined}
                  origin={
                    <SettingOrigin
                      levels={(["org", "team", "you"] as const).map((level) => ({
                        id: level,
                        name: names[level],
                        value: say(said[level]),
                      }))}
                      held={held && { by: held, note: `${names[held]} holds it. Ada Yılmaz can change it.` }}
                      onFollow={() => setOwn({ ...own, [id]: undefined })}
                      labels={settingOriginLabels}
                    />
                  }
                >
                  {options ? (
                    <Select
                      items={options.map((one) => ({ value: one, label: one }))}
                      value={value as string}
                      onValueChange={(next) => set(next as string)}
                    >
                      <SelectTrigger aria-label={title}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {options.map((one) => (
                          <SelectItem key={one} value={one}>
                            {one}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Switch aria-label={title} checked={value as boolean} onCheckedChange={set} />
                  )}
                </Setting>
              )
            })}
          </SettingsSection>
        ))}
        <SettingsSection title="This account">
          <Setting
            title="Storage"
            text="6.2 of 10 GB used"
            usage={{ value: 62, label: "6.2 of 10 GB used" }}
            render={<a href="#storage" />}
          />
          <Setting title="Language" value="English" onClick={() => {}} />
        </SettingsSection>
      </SettingsList>
    </div>
  )
}
