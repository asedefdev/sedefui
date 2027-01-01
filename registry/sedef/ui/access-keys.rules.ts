import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "access-keys",
  title: "Access Keys",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "pro",
  summary:
    "The keys of programs and agents, each as long as it lives. The past shows how much it was used, the end is pulled, and a renewed key works together with the old one until nothing needs that any more.",
  keywords: [
    "api keys",
    "api tokens",
    "access tokens",
    "personal access token",
    "credentials",
    "secret",
    "key rotation",
    "revoke key",
    "expiry",
    "developer settings",
  ],
  useWhen: [
    "Programs or agents reach the app with keys that a person makes, renews and closes.",
    "It matters which key ends soon, which has no end, and which nobody uses any more.",
  ],
  avoidWhen: [
    { when: "People are signed in, not programs.", use: "Sign-ins." },
    { when: "It is about what an agent may do with its access.", use: "Agent Permissions." },
    { when: "There are hundreds of keys.", use: "Data Table, with the keys that end soon first." },
    { when: "Something else has a beginning and an end.", use: "Schedule." },
  ],
  parts: [
    {
      name: "AccessKeys",
      description:
        "The strip with today on it, and the chosen key below, with what it does and its buttons. It keeps nothing itself: the callbacks tell the app what to change.",
    },
  ],
  variants: [
    {
      prop: "keys[].doubt",
      value: "text",
      meaning:
        "Why it looks wrong, such as that nobody has used it for 62 days. It stands in amber, and closing becomes the first button.",
    },
    {
      prop: "keys[].to",
      value: "a day, or nothing",
      meaning: "Without an end the key runs off the strip, in amber. Pulling gives it one.",
    },
    {
      prop: "keys[].next",
      value: "{ from, to, secret }",
      meaning: "The key that takes its place. Let the old one work for some more days, so that nothing stops.",
    },
    {
      prop: "keys[].next.secret",
      value: "text, once",
      meaning: "Shown until it is copied. Remove it in onCopied. Never keep it, log it or send it again.",
    },
    {
      prop: "past, ahead",
      value: "days",
      meaning: "How much of the time around today can be seen. 90 and 150 if nothing is given.",
    },
  ],
  accessibility: [
    "The end of every key is a slider: the arrow keys move it by a day, Page Up and Page Down by 30.",
    "The chosen key is said in words below, so nobody has to read the strip.",
    "When the browser does not let the app copy, the key stays, is selected, and labels.byHand says what to do.",
    "Closing can be undone for a day. Keep the key on the server until then, and refuse it at once.",
    "An agent never sees a key. It works through the app, which holds it.",
  ],
  examples: [
    {
      title: "Two keys, and one that ends soon",
      kind: "good",
      code: `import { AccessKeys, type AccessKey, type AccessKeysLabels } from "@/components/ui/access-keys"

const labels: AccessKeysLabels = {
  title: "Keys", today: "Today", left: (count, value) => (value === 1 ? "1 day" : \`\${count} days\`), endless: "no end", closed: "closed", end: (title) => \`End of \${title}\`,
  until: (day) => \`Works until \${day}.\`, always: "Works until somebody closes it.", both: (day) => \`Both work until \${day}, so nothing stops.\`, undoable: "It has just stopped working. For 24 hours you can still bring it back.",
  renew: "Renew", close: "Close now", undo: "Undo", copy: "Copy", copied: "Copied", once: "This is the only time you can see it.", gone: "It is with you now. We cannot show it again.", byHand: "The browser did not copy it. It is selected, so copy it yourself.",
}
const keys: AccessKey[] = [
  { id: "till", title: "Till program", does: "Reads prices and writes sales.", use: "Used 4,210 times yesterday.", from: "2026-10-06", to: "2027-01-05", uses: [5, 6, 6, 7, 6, 8, 9, 8, 9, 10, 9, 10] },
  { id: "old", title: "Old report script", does: "Reads everything.", use: "Last used in October.", doubt: "Nobody has used it for 62 days, and it has no end.", from: "2026-08-09", uses: [4, 3, 1, 0, 0, 0] },
]

interface Props { change: (id: string, day: string, isNext: boolean) => void; renew: (id: string) => Promise<unknown>; close: (id: string) => void; undo: (id: string) => void; forget: (id: string) => void }

export function Keys({ change, renew, close, undo, forget }: Props) {
  return <AccessKeys keys={keys} today="2026-12-27" onEndChange={change} onRenew={renew} onClose={close} onUndo={undo} onCopied={forget} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "A strip that shouts",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AccessKeys, type AccessKeysLabels } from "@/components/ui/access-keys"

export function Keys({ labels }: { labels: AccessKeysLabels }) {
  return <AccessKeys className="bg-yellow-100 text-[15px]" keys={[]} today="2026-12-27" onEndChange={() => {}} onRenew={() => {}} onClose={() => {}} onUndo={() => {}} onCopied={() => {}} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["pull", "time"],
  screen: {
    unavailable:
      "Keys open the app, so an agent never sees, makes or closes one. It can tell the app that a key looks wrong, and a person decides.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.1", notes: "A plate lies under the key that is shown below." },
    { version: "0.1.0", notes: "First version." },
  ],
})
