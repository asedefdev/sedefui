import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "notice",
  title: "Notice",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "Something everybody here should know: what happened, whom it touches and what to do, always in this order.",
  keywords: [
    "banner",
    "alert",
    "announcement",
    "callout",
    "message bar",
    "maintenance",
    "outage",
    "incident",
    "system status",
    "warning",
  ],
  useWhen: [
    "Something has changed for everybody who opens this page, and they did not cause it.",
    "A service is slow or has stopped, and people should know before they begin.",
  ],
  avoidWhen: [
    { when: "It answers what the user has just done.", use: "Toast." },
    { when: "One field is wrong.", use: "FieldError." },
    { when: "The user has to decide before anything goes on.", use: "Alert Dialog." },
    { when: "It is for one person, and they come back to it later.", use: "Inbox." },
    { when: "There is nothing in a list yet.", use: "Empty." },
  ],
  parts: [
    {
      name: "Notice",
      description:
        "Something everybody here should know: what happened, whom it touches and what to do, always in this order. what, whom and todo are all required. action takes one Button, and close takes the notice away.",
    },
    {
      name: "NoticeLine",
      description:
        "One line for a whole form, window or section: what went wrong, or what was done. It keeps its place while it is empty, so nothing jumps. Leave it on the page and give it words or nothing.",
    },
  ],
  variants: [
    { prop: "tone", value: "news", meaning: "Good to know. It waits until a screen reader has finished." },
    { prop: "tone", value: "care", meaning: "Something works less well than usual, or will soon." },
    { prop: "tone", value: "stop", meaning: "Something does not work at all. Keep it for that." },
  ],
  accessibility: [
    "The icon alone carries the tone, so say in what how serious it is.",
    "care and stop are read out at once. news waits its turn.",
    "Show one notice at a time, the most serious first. Several of them are read by nobody.",
    "Say it when there is nothing to do. Otherwise everybody asks.",
    "Remember on the server who has closed it, so that it does not come back on every page.",
  ],
  examples: [
    {
      title: "A service that has stopped",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Notice } from "@/components/ui/notice"

export function PaymentsStopped({ follow, close }: { follow: () => void; close: () => void }) {
  return (
    <Notice
      tone="stop"
      what="Payments stopped at 09:12"
      whom="Every supplier in Germany, 31 invoices"
      todo="Do not send them again. Omar Haddad calls the bank."
      action={<Button variant="outline" onClick={follow}>Follow it</Button>}
      close={{ label: "Close", onClick: close }}
    />
  )
}`,
    },
    {
      title: "A notice that leaves people alone with it",
      kind: "bad",
      violates: "notice-parts",
      code: `import { Notice } from "@/components/ui/notice"

export function PaymentsStopped() {
  return <Notice tone="stop" what="An error has occurred" whom="" todo="" />
}`,
    },
  ],
  checks: ["notice-parts"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  screen: {
    parts: [
      {
        name: "Notice",
        props: {
          tone: { type: "choice", options: ["news", "care", "stop"], description: "How serious it is." },
          what: { type: "text", required: true, maxLength: 80, description: "What happened, in a few words." },
          whom: { type: "text", required: true, maxLength: 120, description: "Whom it touches, or how much work." },
          todo: {
            type: "text",
            required: true,
            maxLength: 160,
            description: "What to do, or that there is nothing to do.",
          },
        },
        children: "none",
        events: [],
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
