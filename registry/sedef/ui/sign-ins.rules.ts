import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sign-ins",
  title: "Sign-ins",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Where a person is signed in, agents that work in their name too, next to the person's own usual day. What does not fit that day asks whether it was them, and says what was done there.",
  keywords: [
    "active sessions",
    "sessions",
    "devices",
    "signed in devices",
    "security settings",
    "suspicious login",
    "sign out everywhere",
    "login history",
    "account security",
  ],
  useWhen: [
    "A person looks after their own account, and wants to know who is in it.",
    "The app has seen a sign-in that does not fit, and only the person can say whether it was them.",
  ],
  avoidWhen: [
    { when: "A program reaches the app, not a person.", use: "Access Keys." },
    { when: "It is about everything that has happened, one after another.", use: "Timeline." },
    { when: "An administrator looks at the sign-ins of everybody.", use: "Data Table." },
    { when: "A session is about to end.", use: "Time Left." },
  ],
  parts: [
    {
      name: "SignIns",
      description:
        "The list, and the chosen one next to the usual day of the person. A doubt is chosen first. It keeps nothing itself: change the state when the server has done it.",
    },
  ],
  variants: [
    { prop: "signIns[].state", value: "here", meaning: "The one that shows this. It cannot be signed out from here." },
    {
      prop: "signIns[].state",
      value: "doubt",
      meaning: "Asks, in amber. Give why in one sentence, with what the app has really seen.",
    },
    {
      prop: "signIns[].state",
      value: "known or out",
      meaning:
        "The answer was yes, or no. out leaves the list, and its panel stays until another one is chosen, with after in it.",
    },
    {
      prop: "signIns[].kind",
      value: "agent",
      meaning: "Works in the name of the person. Say in when until what time.",
    },
    {
      prop: "signIns[].short, tone and cut",
      value: "as on Avatar",
      meaning: "The face of an agent, the same one as everywhere else in the app, so that its owner knows it at once.",
    },
    {
      prop: "usual",
      value: "48 numbers",
      meaning:
        "How often the person was here in each half hour, for example out of the last 60 days. Count on the server, and show it to nobody else.",
    },
  ],
  accessibility: [
    "The picture of the day is read out with labels.open, with the hours of the chosen sign-in.",
    "What the answer has done is read out, and stands where the question was.",
    'Say what is known, not what is feared: "I have never seen this computer", not "You were hacked".',
    "After No, sign it out at once and only then offer a new password.",
    "An agent never answers for the person, and never signs anybody out.",
  ],
  examples: [
    {
      title: "One that does not fit",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { SignIns, type SignIn, type SignInsLabels } from "@/components/ui/sign-ins"

const labels: SignInsLabels = {
  title: "Who is in as you", usual: "Your usual day", open: (hours) => \`Your usual day. This one was open \${hours}.\`, did: "What happened there", me: "That was me", notMe: "Not me", signOut: "Sign out there", stop: "Stop it",
  known: "Good. I will know it next time.", out: "It is out", outText: "It cannot come back with this password. Choose a new one, so that nobody can.", everywhere: (count, value) => (value === 1 ? "Sign out in the other place" : \`Sign out in \${count} other places\`), only: "Only this computer is in.",
}
const signIns: SignIn[] = [
  { id: "a", title: "This computer", when: "Izmir, now", kind: "computer", state: "here", says: "You are here", why: "Open since 08:40, as on most days.", did: ["Looked at 14 orders"], hours: [[8.5, 14.5]] },
  { id: "b", title: "Unknown computer", when: "Warsaw, last night 03:12", kind: "computer", state: "doubt", says: "Was this you?", why: "You are never here at this hour, and I have never seen this computer.", did: ["Opened 3 customer reports", "Changed nothing"], hours: [[3, 4]] },
]

export function Security({ usual, answer, signOut }: { usual: number[]; answer: (id: string, isMe: boolean) => void; signOut: (ids: string[]) => void }) {
  return <SignIns signIns={signIns} usual={usual} onAnswer={answer} onSignOut={signOut} after={<Button>Choose a new password</Button>} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "An alarm for a doubt",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { SignIns, type SignIn, type SignInsLabels } from "@/components/ui/sign-ins"

export function Security({ signIns, labels }: { signIns: SignIn[]; labels: SignInsLabels }) {
  return <SignIns className="bg-red-100 text-[17px]" signIns={signIns} usual={[]} onAnswer={() => {}} onSignOut={() => {}} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "button", "rolling-number"],
  lib: ["time"],
  screen: {
    unavailable: "It is the account of a person. An agent works in their name, and must not decide who else does.",
  },
  changelog: [
    { version: "0.1.1", notes: "An agent shows its own letters, tone and cut." },
    { version: "0.1.0", notes: "First version." },
  ],
})
