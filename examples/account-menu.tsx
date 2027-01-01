"use client"

import * as React from "react"
import {
  AccountMenu,
  type AccountDensity,
  type AccountMenuLabels,
  type AccountTheme,
  type StandIn,
} from "@/registry/sedef/ui/account-menu"
import { Button } from "@/registry/sedef/ui/button"
import { toast } from "@/registry/sedef/ui/toast"

const labels: AccountMenuLabels = {
  places: "Workspace",
  waiting: (count) => `${count} waiting for you`,
  ask: "Who do agents ask?",
  mine: "Questions come to you",
  answers: (name) => `${name} answers for you`,
  theirs: (name) => `questions go to ${name}`,
  change: "Change how long",
  theme: "Theme",
  themes: { light: "Light", dark: "Dark", device: "Like the device" },
  density: "Density",
  densities: { dense: "Dense", compact: "Compact", cozy: "Cozy", standard: "Standard", comfortable: "Comfortable" },
}
const places = [
  { id: "shop", name: "Marmara Shop", letters: "MS", note: "12 people, 3 agents", waiting: 3 },
  { id: "test", name: "Playground", letters: "Pl", note: "Agents are free here", waiting: 0 },
]
const others = [
  { id: "elif", name: "Elif Kaya", letters: "E" },
  { id: "mert", name: "Mert Demir", letters: "M" },
]
const untils = [
  { id: "today", label: "Today" },
  { id: "back", label: "Until you are back" },
]

/** Let somebody else answer your agents, and see it on your own face. */
export function AccountMenuExample({ narrow }: { narrow?: boolean }) {
  const [place, setPlace] = React.useState("shop")
  const [standIn, setStandIn] = React.useState<StandIn>()
  const [theme, setTheme] = React.useState<AccountTheme>("device")
  const [density, setDensity] = React.useState<AccountDensity>("standard")
  return (
    <div className={narrow ? undefined : "w-60 max-w-full rounded-2xl bg-bed p-(--plate-inset)"}>
      <AccountMenu
        person={{ id: "selin", name: "Selin Acar", letters: "S" }}
        narrow={narrow}
        labels={labels}
        locale="en-GB"
        places={places}
        place={place}
        onPlaceChange={setPlace}
        others={others}
        untils={untils}
        standIn={standIn}
        onStandInChange={setStandIn}
        theme={theme}
        onThemeChange={setTheme}
        density={density}
        onDensityChange={setDensity}
      >
        <Button variant="ghost" onClick={() => toast.add({ title: "This is an example. You are still here." })}>
          Sign out
        </Button>
      </AccountMenu>
    </div>
  )
}
