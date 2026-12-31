import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "account-menu",
  title: "Account Menu",
  kind: "component",
  group: "Navigation",
  version: "0.2.0",
  tier: "free",
  summary:
    "The person at the foot of the menu. A click shows their workspaces, who answers their agents while they are away, the color, the theme and the density. Each of them can be left out.",
  keywords: [
    "user menu",
    "profile menu",
    "workspace switcher",
    "team switcher",
    "organization switcher",
    "theme switcher",
    "dark mode",
    "out of office",
    "delegate",
    "sign out",
  ],
  useWhen: [
    "People sign in, and work in more than one workspace or with agents that ask them.",
    "People choose the color, the theme or the density themselves.",
  ],
  avoidWhen: [
    { when: "There are many settings.", use: "A page of settings, which this menu leads to." },
    { when: "A few actions belong to one thing.", use: "Dropdown Menu." },
    { when: "It decides what an agent may do.", use: "Agent Permissions." },
    { when: "It shows where the person is signed in.", use: "Sign-ins, on that page of settings." },
  ],
  parts: [
    {
      name: "AccountMenu",
      description:
        'The row with the face of the person, and what opens from it. It keeps nothing itself: the app gets each choice and applies it. Settings and sign out are its children, usually two Buttons with variant ghost. It carries data-help="account" and data-help="stand-in", so that App Help can show both.',
    },
  ],
  variants: [
    {
      prop: "standIn",
      value: "{ id, until }",
      meaning:
        "Somebody else answers the agents. Their letter stands on the face of the person, so nobody forgets it. The app ends it when the time is over.",
    },
    { prop: "others", value: "[]", meaning: "Nobody can stand in. The question does not appear." },
    { prop: "places", value: "[]", meaning: "Everybody has one account. The list does not appear." },
    {
      prop: "colors",
      value: "[{ id, name }]",
      meaning:
        "Themes to choose from, by the name they have in data-theme. Each stone wears its theme. The app puts the chosen one into data-theme, and the open menu follows.",
    },
    { prop: "theme, density", value: "undefined", meaning: "People cannot choose it here. The row does not appear." },
    { prop: "narrow", value: "true", meaning: "Only the face is left. Pass on what the Sidebar around it has." },
    {
      prop: "places[].waiting",
      value: "number",
      meaning: "How many things wait for the person there, so that they need not look into each workspace.",
    },
  ],
  accessibility: [
    "The row says the name, and who answers, also while it is narrow.",
    "Workspaces, people, color, theme and density are radio groups: Tab goes from one to the next, and the arrow keys choose.",
    "labels.themes and labels.densities name what is drawn only as an icon.",
  ],
  examples: [
    {
      title: "At the foot of a Sidebar",
      kind: "good",
      code: `import { AccountMenu, type AccountMenuLabels, type AccountTheme, type StandIn } from "@/components/ui/account-menu"
import { Button } from "@/components/ui/button"

const labels: AccountMenuLabels = {
  places: "Workspace", waiting: (count) => \`\${count} waiting for you\`, ask: "Who do agents ask?", mine: "Questions come to you", answers: (name) => \`\${name} answers for you\`, theirs: (name) => \`questions go to \${name}\`, change: "Change how long",
  theme: "Theme", themes: { light: "Light", dark: "Dark", device: "Like the device" }, density: "Density", densities: { dense: "Dense", compact: "Compact", cozy: "Cozy", standard: "Standard", comfortable: "Comfortable" },
}
interface Props { narrow: boolean; place: string; setPlace: (id: string) => void; standIn?: StandIn; setStandIn: (standIn?: StandIn) => void; theme: AccountTheme; setTheme: (theme: AccountTheme) => void; signOut: () => void }

export function Account({ narrow, place, setPlace, standIn, setStandIn, theme, setTheme, signOut }: Props) {
  return (
    <AccountMenu
      person={{ id: "selin", name: "Selin Acar", letters: "S" }} narrow={narrow} labels={labels} locale="en-GB"
      places={[{ id: "shop", name: "Shop", letters: "Sh", note: "12 people, 3 agents", waiting: 3 }, { id: "test", name: "Playground", letters: "Pl", waiting: 0 }]} place={place} onPlaceChange={setPlace}
      others={[{ id: "elif", name: "Elif Kaya", letters: "E" }]} untils={[{ id: "today", label: "Today" }, { id: "back", label: "Until you are back" }]} standIn={standIn} onStandInChange={setStandIn}
      theme={theme} onThemeChange={setTheme}
    >
      <Button variant="ghost" onClick={signOut}>Sign out</Button>
    </AccountMenu>
  )
}`,
    },
    {
      title: "One account, no agents, and a choice of colors",
      kind: "good",
      code: `import { AccountMenu, type AccountMenuLabels, type AccountTheme } from "@/components/ui/account-menu"
import { Button } from "@/components/ui/button"

const labels: AccountMenuLabels = {
  color: "Color", theme: "Light", themes: { light: "Light", dark: "Dark", device: "Like the device" },
  density: "Density", densities: { dense: "Dense", compact: "Compact", cozy: "Cozy", standard: "Standard", comfortable: "Comfortable" },
}
interface Props { color: string; setColor: (color: string) => void; theme: AccountTheme; setTheme: (theme: AccountTheme) => void; signOut: () => void }

export function Account({ color, setColor, theme, setTheme, signOut }: Props) {
  return (
    <AccountMenu
      person={{ id: "selin", name: "Selin Acar", letters: "S" }} labels={labels} locale="en-GB"
      colors={[{ id: "north", name: "North" }, { id: "harbor", name: "Harbor" }]} color={color} onColorChange={setColor}
      theme={theme} onThemeChange={setTheme}
    >
      <Button variant="ghost" onClick={signOut}>Sign out</Button>
    </AccountMenu>
  )
}`,
    },
    {
      title: "A color that stands for the workspace",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AccountMenu, type AccountMenuLabels, type AccountPlace } from "@/components/ui/account-menu"

export function Account({ places, labels, setPlace }: { places: AccountPlace[]; labels: AccountMenuLabels; setPlace: (id: string) => void }) {
  return <AccountMenu className="bg-[#7c3aed]" person={{ id: "selin", name: "Selin Acar", letters: "S" }} places={places} place="shop" onPlaceChange={setPlace} labels={labels} locale="en-GB" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "avatar", "popover", "rolling-number", "segmented-control"],
  screen: {
    unavailable:
      "It belongs to the whole app. An agent must not change the workspace of a person, or who answers for them.",
  },
  changelog: [
    {
      version: "0.2.0",
      notes: "A choice of colors, each a theme of your own. Workspaces and agents can be left out.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
