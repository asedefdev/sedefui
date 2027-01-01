import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sidebar",
  title: "Sidebar",
  kind: "component",
  group: "Navigation",
  version: "0.2.1",
  tier: "free",
  summary:
    "The places of an app at its side. It says where agents work and what waits for the person, and folds to its icons.",
  keywords: [
    "side menu",
    "side nav",
    "navigation",
    "rail",
    "app menu",
    "workspace menu",
    "drawer",
    "navbar",
    "side navigation",
  ],
  useWhen: [
    "An app has five or more places that people go back and forth between.",
    "People should see from anywhere which place has something for them.",
  ],
  avoidWhen: [
    { when: "Two to five views belong to one page.", use: "Tabs." },
    { when: "It shows how deep a page lies.", use: "Breadcrumb." },
    { when: "The items hold others, and people fold them.", use: "Tree List." },
    { when: "The screen is a phone.", use: "The same Sidebar in an App Frame, or inside a Sheet." },
  ],
  parts: [
    {
      name: "Sidebar",
      description:
        "The bed. label names it. title stands at the top and footer at the bottom. With narrow and onNarrowChange people fold it to its icons. Then narrowLabel and widenLabel are needed, too.",
    },
    { name: "SidebarGroup", description: "A few items that belong together. label stands over them." },
    {
      name: "SidebarItem",
      description:
        'One place, a link. It needs an icon, because that is what is left of it when the sidebar is narrow. For a view without an address, pass render={<button type="button" />}.',
    },
  ],
  variants: [
    {
      prop: "narrow",
      value: "true",
      meaning: "Only the icons are shown. They stay where they were, and a hint says the name.",
    },
    {
      prop: "current",
      value: "true",
      meaning: "The place that is open. The plate goes there. Exactly one item has it.",
    },
    {
      prop: "attention",
      value: "true",
      meaning: "The aside waits for this person. Use it for the one or two items where that is so.",
    },
    { prop: "busy", value: "true", meaning: "An agent works there. Say it in the aside, too." },
  ],
  accessibility: [
    'label names the navigation, such as "Main". Do not write "navigation" in it, because screen readers already say that.',
    'The open place has aria-current="page".',
    'Give the aside words when a number alone does not say what it counts, such as "2 for you".',
    "The names stay readable for screen readers while the sidebar is narrow.",
  ],
  examples: [
    {
      title: "A workspace where agents work, too",
      kind: "good",
      code: `import * as React from "react"
import { FileIcon, UserIcon } from "@/lib/icons"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sidebar, SidebarGroup, SidebarItem } from "@/components/ui/sidebar"

export function Menu({ path, mine }: { path: string; mine: number }) {
  const [narrow, setNarrow] = React.useState(false)
  return (
    <Sidebar label="Main" title="Workshop" narrow={narrow} onNarrowChange={setNarrow} narrowLabel="Narrow the menu" widenLabel="Widen the menu">
      <SidebarGroup>
        <SidebarItem href="/mine" icon={<UserIcon />} current={path === "/mine"} aside={mine} attention={mine > 0}>My tasks</SidebarItem>
        <SidebarItem href="/files" icon={<FileIcon />} current={path === "/files"}>Files</SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Agents">
        <SidebarItem href="/agents/stock" icon={<Avatar kind="agent" size="sm" busy><AvatarFallback>S</AvatarFallback></Avatar>} current={path === "/agents/stock"} aside="at work" busy>Stock</SidebarItem>
      </SidebarGroup>
    </Sidebar>
  )
}`,
    },
    {
      title: "A menu with colors of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { FileIcon } from "@/lib/icons"
import { Sidebar, SidebarGroup, SidebarItem } from "@/components/ui/sidebar"

export function Menu() {
  return (
    <Sidebar label="Main" className="bg-[#1e293b]">
      <SidebarGroup><SidebarItem href="/files" icon={<FileIcon />} current>Files</SidebarItem></SidebarGroup>
    </Sidebar>
  )
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "tooltip", "theme"],
  screen: { unavailable: "It is the way through the app, which is the same whatever an agent shows." },
  changelog: [
    {
      version: "0.2.1",
      notes: "It is never wider than its place, so its button stays on a phone when text is much larger.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
