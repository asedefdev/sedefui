import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "app-frame",
  title: "App Frame",
  kind: "component",
  group: "Navigation",
  version: "0.2.0",
  tier: "free",
  summary:
    "Menu, page and, if there is one, agent panel of a whole app on one bed. When the panel opens, what people read keeps its lines.",
  keywords: [
    "app shell",
    "layout",
    "page layout",
    "side panel",
    "split view",
    "resizable",
    "copilot panel",
    "three columns",
    "workspace",
  ],
  useWhen: [
    "An app has a menu, and an agent that people talk to beside their work.",
    "The same app must work with a finger on a phone.",
    "An app has a menu and no agent. Leave out panel, panelOpen and onPanelOpenChange.",
  ],
  avoidWhen: [
    { when: "Something is looked at for a moment, over the page.", use: "Sheet." },
    { when: "The app keeps its own layout, and only a menu is missing.", use: "Sidebar next to the page." },
    { when: "It is a page for visitors, not an app.", use: "Your own layout." },
  ],
  parts: [
    {
      name: "AppFrame",
      description:
        "Fills the height it is given. The panel takes its room from the margins first, then from the menu, and from the page last. People pull its edge to make it wider, or shut. menu is a function, because the frame decides when the menu is narrow.",
    },
    {
      name: "AppPage",
      description:
        "One page. title, note and actions stand at its top. On a phone it also has the button for the menu. Give it a key for each page, so that a new one begins at its top.",
    },
    {
      name: "useAppFrame",
      description:
        'For a button somewhere in the frame: panelOpen, setPanelOpen, and show("menu" | "page" | "panel") for a phone.',
    },
  ],
  variants: [
    {
      prop: "column",
      value: "44",
      meaning:
        "How wide the text of a page is, in rem. A table with many columns wants more, a page to read wants less.",
    },
    {
      prop: "ground",
      value: "wash",
      meaning:
        "Menu and page lie on the light of the theme instead of its bed. It shows only in glass; in solid nothing changes. For an app that wears a brand.",
    },
    {
      prop: "heading",
      value: "h2",
      meaning: "On AppPage. Use it when the app stands inside a page that has a title of its own.",
    },
  ],
  accessibility: [
    "The button that opens the panel says so with aria-expanded. When the panel closes, the keyboard goes back to it.",
    "The edge of the panel is a separator: the arrow keys move it, and labels.edge names it.",
    "On a phone, only the part in view can be reached. Name the button for the menu with labels.menu.",
    "Escape closes the panel when it lies over the page.",
  ],
  examples: [
    {
      title: "An app with an agent at its side",
      kind: "good",
      code: `import * as React from "react"
import { FileIcon, UserIcon } from "@/lib/icons"
import { AppFrame, AppPage } from "@/components/ui/app-frame"
import { Button } from "@/components/ui/button"
import { Sidebar, SidebarGroup, SidebarItem } from "@/components/ui/sidebar"

export function App({ path, title, agent, children }: { path: string; title: string; agent: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <AppFrame
      className="h-dvh rounded-none" place={path} panel={agent} panelOpen={open} onPanelOpenChange={setOpen} labels={{ menu: "Menu", panel: "Agent", edge: "Width of the panel" }}
      menu={(narrow, onNarrowChange) => (
        <Sidebar label="Main" title="Workshop" narrow={narrow} onNarrowChange={onNarrowChange} narrowLabel="Narrow the menu" widenLabel="Widen the menu">
          <SidebarGroup>
            <SidebarItem href="/orders" icon={<FileIcon />} current={path === "/orders"}>Orders</SidebarItem>
            <SidebarItem href="/customers" icon={<UserIcon />} current={path === "/customers"}>Customers</SidebarItem>
          </SidebarGroup>
        </Sidebar>
      )}
    >
      <AppPage key={path} title={title} actions={<Button variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>Ask the agent</Button>}>{children}</AppPage>
    </AppFrame>
  )
}`,
    },
    {
      title: "A frame with colors and sizes of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import * as React from "react"
import { AppFrame, AppPage } from "@/components/ui/app-frame"

const labels = { menu: "Menu", panel: "Agent", edge: "Width of the panel" }

export function App({ menu, children }: { menu: React.ReactNode; children: React.ReactNode }) {
  return <AppFrame className="h-[873px] bg-[#0f172a]" place="/" panel={null} panelOpen={false} onPanelOpenChange={() => {}} labels={labels} menu={() => menu}><AppPage title="Orders">{children}</AppPage></AppFrame>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button"],
  lib: ["pull"],
  screen: { unavailable: "It is the app itself. An agent fills a page or the panel, not the frame around them." },
  changelog: [
    {
      version: "0.2.0",
      notes: "The panel can be left out. ground puts the app on the light of its theme.",
    },
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
