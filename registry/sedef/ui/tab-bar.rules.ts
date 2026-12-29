import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "tab-bar",
  title: "Tab Bar",
  kind: "component",
  group: "Navigation",
  version: "0.1.3",
  tier: "free",
  summary:
    "The three to five places of an app, under the thumb on a phone. On a tablet or an open foldable they stand at the side.",
  keywords: [
    "tab bar",
    "bottom navigation",
    "bottom bar",
    "navigation rail",
    "mobile menu",
    "app tabs",
    "thumb",
    "foldable",
    "dock",
  ],
  useWhen: [
    "People use the app on a phone every day, and go back and forth between a few places.",
    "The same page has to work on a phone, a tablet and a device that folds.",
  ],
  avoidWhen: [
    { when: "There are more than five places, or they stand in groups.", use: "Sidebar, in an App Frame." },
    { when: "It changes what is shown inside one page.", use: "Tabs or Segmented Control." },
    { when: "It does something instead of leading somewhere.", use: "Button." },
  ],
  parts: [
    {
      name: "TabBarFrame",
      description:
        "The page with its TabBar. It fills its parent, and the page scrolls by itself under the bar. From 40rem on the bar stands at the side, and nothing on the page is built again.",
    },
    {
      name: "TabBar",
      description:
        "Three to five places of an app, under the thumb. The plate lies on the open one, and goes along to the next. A name that does not fit takes two lines, and where that is not enough, only the open place shows its name.",
    },
    {
      name: "TabBarItem",
      description:
        'One place. It is a link. For the link of a router, pass render={<Link href="…" />}. The name is one short word.',
    },
  ],
  variants: [
    {
      prop: "hidden",
      value: "true",
      meaning:
        "For a page inside one of the places, such as a conversation with a field at its end. The bar slides away on a phone, and stays at the side of a wide screen.",
    },
    { prop: "count", value: '3 | "99+"', meaning: "How much waits there. It rolls to its new value." },
  ],
  accessibility: [
    "The items are links, and the open one is marked with aria-current. Set current from the address, not from a click.",
    "Say the count in countLabel, in words. The mark alone is not read.",
    "It keeps clear of the bar at the bottom of an iPhone. The page needs viewport-fit=cover for that.",
    "Every place keeps its name for screen readers, also where only the open one shows it. For people who see the bar the icon has to be clear by itself then, so test it with your longest language at 320 px.",
    "A hidden bar cannot be reached with the keyboard. Give such a page a way back, for example with a Page Header.",
  ],
  examples: [
    {
      title: "The places of an app",
      kind: "good",
      code: `import { CircleCheckIcon, UserIcon } from "@/lib/icons"
import { MessageIcon } from "@/lib/more-icons"
import { TabBar, TabBarFrame, TabBarItem } from "@/components/ui/tab-bar"

export function App({ path, waiting, isInside, children }: { path: string; waiting: number; isInside: boolean; children: React.ReactNode }) {
  return (
    <TabBarFrame
      className="h-dvh"
      bar={
        <TabBar label="Main" hidden={isInside}>
          <TabBarItem href="/talks" current={path === "/talks"} icon={<MessageIcon />}>Talks</TabBarItem>
          <TabBarItem
            href="/approvals"
            current={path === "/approvals"}
            icon={<CircleCheckIcon />}
            count={waiting > 99 ? "99+" : waiting || undefined}
            countLabel={\`\${waiting} are waiting\`}
          >
            Approvals
          </TabBarItem>
          <TabBarItem href="/account" current={path === "/account"} icon={<UserIcon />}>Account</TabBarItem>
        </TabBar>
      }
    >
      {children}
    </TabBarFrame>
  )
}`,
    },
    {
      title: "Places without a name",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { UserIcon } from "@/lib/icons"

export function App({ go }: { go: (place: string) => void }) {
  return <nav><button onClick={() => go("account")}><UserIcon /></button></nav>
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "It is the menu of the app itself, and its places are pages of the app." },
  changelog: [
    {
      version: "0.1.3",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    {
      version: "0.1.2",
      notes:
        "No name is cut any more: a long one takes two lines, and where five long names do not fit, only the open place shows its own.",
    },
    { version: "0.1.1", notes: "At the side of a wide screen, a bar that a class hides leaves no room behind." },
    { version: "0.1.0", notes: "First version." },
  ],
})
