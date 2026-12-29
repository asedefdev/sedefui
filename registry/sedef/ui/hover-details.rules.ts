import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "hover-details",
  title: "Hover Details",
  kind: "component",
  group: "Overlay",
  version: "0.1.1",
  tier: "free",
  summary: "Shows what is behind a name without leaving the page.",
  keywords: ["hover card", "preview card", "link preview", "profile card", "peek", "popover on hover"],
  useWhen: [
    "A text or a list names people, companies or records, and a few facts help to go on reading.",
    "Many names share one card. Then make a handle, and the card goes from name to name.",
  ],
  avoidWhen: [
    { when: "It explains a control in a few words.", use: "Tooltip." },
    { when: "There is something to press or to fill in.", use: "Popover." },
    { when: "Somebody needs the facts to decide.", use: "Show them on the page." },
  ],
  parts: [
    {
      name: "HoverDetails",
      description:
        "Holds one name and its card. With a handle it is the one card of many names, and its children are a function of what the name carries.",
    },
    {
      name: "HoverDetailsTrigger",
      description:
        "A name with more behind it. It is a link that still opens its page. A first tap on a touch screen opens the card, and a second one the page.",
    },
    {
      name: "HoverDetailsContent",
      description:
        "The card. Put in it what is read, and nothing to press. It goes from name to name, and takes side, align and sideOffset.",
    },
  ],
  variants: [],
  accessibility: [
    "Give the name an href. Everything in the card must also be on that page, because not everybody can hover.",
    "The card opens with the keyboard focus too, and describes the name. Keep it to four or five facts.",
    "Escape closes it.",
  ],
  examples: [
    {
      title: "One card for all names of a text",
      kind: "good",
      code: `import { createHoverDetails, HoverDetails, HoverDetailsContent, HoverDetailsTrigger } from "@/components/ui/hover-details"

type Supplier = { name: string; city: string; open: string }
const details = createHoverDetails<Supplier>()

export function Delay({ first, second }: { first: Supplier; second: Supplier }) {
  return (
    <p>
      <HoverDetailsTrigger handle={details} payload={first} href="/suppliers/1">{first.name}</HoverDetailsTrigger> was late, so{" "}
      <HoverDetailsTrigger handle={details} payload={second} href="/suppliers/2">{second.name}</HoverDetailsTrigger> had to wait.
      <HoverDetails handle={details}>
        {({ payload }) => <HoverDetailsContent>{payload?.name}, {payload?.city}. Open: {payload?.open}</HoverDetailsContent>}
      </HoverDetails>
    </p>
  )
}`,
    },
    {
      title: "A button in the card, without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { MailIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { HoverDetails, HoverDetailsContent, HoverDetailsTrigger } from "@/components/ui/hover-details"

export function Person({ name, write }: { name: string; write: () => void }) {
  return (
    <HoverDetails>
      <HoverDetailsTrigger href="/people/1">{name}</HoverDetailsTrigger>
      <HoverDetailsContent><Button size="icon" onClick={write}><MailIcon /></Button></HoverDetailsContent>
    </HoverDetails>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "What an agent has to say belongs on the screen, where everybody sees it." },
  changelog: [
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
