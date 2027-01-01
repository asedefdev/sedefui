import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "page-header",
  title: "Page Header",
  kind: "component",
  group: "Navigation",
  version: "0.1.3",
  tier: "free",
  summary:
    "The name of a record, its state and the one thing to do next. It gets thin where it stands when the page is scrolled.",
  keywords: [
    "title bar",
    "record header",
    "detail header",
    "sticky header",
    "toolbar",
    "page title",
    "heading",
    "top bar",
    "back button",
    "actions bar",
    "hero",
    "status headline",
  ],
  useWhen: [
    "A page is about one record, such as a request, an order or a customer.",
    "People scroll a long page and must not lose which record it is and what they can do.",
    "A page is about how one thing stands right now, such as a site that is being built. Then it begins with PageState.",
  ],
  avoidWhen: [
    { when: "It is the frame of the whole app, with its menu.", use: "App Frame." },
    { when: "Only the place in the app has to be shown.", use: "Breadcrumb." },
    { when: "Several records are chosen in a table.", use: "DataTableSelectionBar." },
    { when: "It heads a card or a section of a page.", use: "A heading." },
    { when: "There is nothing yet to show in a list.", use: "Empty." },
    { when: "Everybody has to know something that is not about this page alone.", use: "Notice." },
  ],
  parts: [
    {
      name: "PageHeader",
      description:
        'The name of a record, its state and the one thing to do next. It gets thin where it stands when the page is scrolled. Put it first in what scrolls. action takes one Button, and everything else goes into more as DropdownMenuItems. With size="small" it is the low row at the top of a page on a phone: back, face, a name that is cut, a state under it, and tools at the end.',
    },
    {
      name: "PageHeaderBack",
      description:
        'The way back from a page. Pass render for a link, and className="md:hidden" to show it on narrow screens only. label is required and says where it goes.',
    },
    {
      name: "PageState",
      description:
        'Where the whole page stands, as a large sentence with what it means and what can be done now. When that changes, it is read out. Its title says how things are, "Your site is ready", while that of PageHeader says what the record is called. It scrolls away with the page, so on a long one PageHeader stands above it, and its title gets level={2}. actions takes one to three Buttons, the main one first.',
    },
  ],
  variants: [
    { prop: "size", value: "default", meaning: "The head of a record or of a page." },
    { prop: "size", value: "small", meaning: "One low row, such as over a conversation on a phone." },
    { prop: "tone", value: "plain", meaning: "The record is on its way and nobody waits for it." },
    { prop: "tone", value: "waiting", meaning: "Somebody has to do something." },
    { prop: "tone", value: "good", meaning: "It is approved, paid or done." },
    { prop: "thin", value: "true", meaning: "Thin at once, for a small window. false never gets thin." },
  ],
  accessibility: [
    "The title is the h1 of the page. Pass level when the page has another one.",
    "Keep PageState on the page and give it new words. One that is taken away and put back is not read out.",
    "state says in words what the dot shows.",
    "While it is thin, the path cannot be reached with Tab. It comes back at the top of the page.",
    "It keeps its room when it gets thin, so nothing below it moves.",
    "Pass moreLabel whenever there is more.",
    "The arrow of PageHeaderBack points the other way from right to left. Every one of the tools needs an aria-label.",
  ],
  examples: [
    {
      title: "The header of a purchase request",
      kind: "good",
      code: `import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { PageHeader } from "@/components/ui/page-header"

export function RequestHeader({ approve, copy }: { approve: () => void; copy: () => void }) {
  return (
    <PageHeader
      path={
        <Breadcrumb aria-label="Where it lies">
          <BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/purchasing">Purchasing</BreadcrumbLink></BreadcrumbItem></BreadcrumbList>
        </Breadcrumb>
      }
      title="Supplies for the Bilecik kiln"
      state="Waits for approval"
      tone="waiting"
      facts="PR-3291, €48,210, needed by 15 January"
      action={<Button onClick={approve}>Approve</Button>}
      more={<DropdownMenuItem onClick={copy}>Copy it</DropdownMenuItem>}
      moreLabel="More"
    />
  )
}`,
    },
    {
      title: "The top of a conversation on a phone",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PageHeader, PageHeaderBack } from "@/components/ui/page-header"

export function ConversationHeader({ name, isTyping }: { name: string; isTyping: boolean }) {
  return (
    <PageHeader
      size="small"
      back={<PageHeaderBack label="Back to messages" render={<a href="/messages" />} className="md:hidden" />}
      face={<Avatar><AvatarFallback>{name[0]}</AvatarFallback></Avatar>}
      title={name}
      state={isTyping ? "is writing" : "here now"}
      tone="good"
    />
  )
}`,
    },
    {
      title: "A page about how one thing stands",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { PageState } from "@/components/ui/page-header"

export function SiteState({ isReady, look, publish }: { isReady: boolean; look: () => void; publish: () => void }) {
  return (
    <PageState
      title={isReady ? "Your site is ready" : "Your site is being prepared"}
      text={isReady ? "Have a look, and put it online when you like it." : "You can close this page. We will write to you."}
      actions={isReady && <><Button onClick={publish}>Put it online</Button><Button variant="secondary" onClick={look}>Have a look</Button></>}
    />
  )
}`,
    },
    {
      title: "Everything is the main thing",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"

export function RequestHeader({ approve, copy }: { approve: () => void; copy: () => void }) {
  return (
    <PageHeader
      title="Supplies for the Bilecik kiln"
      action={<div><Button onClick={approve}>Approve</Button><Button onClick={copy}>Copy it</Button></div>}
    />
  )
}`,
    },
  ],
  checks: ["single-primary", "icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "dropdown-menu", "rolling-number", "theme"],
  screen: { unavailable: "It belongs to the page of a record, and what can be done with it is up to the app." },
  changelog: [
    { version: "0.1.3", notes: "In PageState, actions that do not fit side by side each get a line of their own." },
    {
      version: "0.1.2",
      notes: "It keeps its room from the first frame on, so a page that opens further down no longer jumps.",
    },
    {
      version: "0.1.1",
      notes:
        "On a phone the name has the whole width: the tools and the three dots stand beside the main button, a long name takes fewer lines, and the state is no longer cut.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
