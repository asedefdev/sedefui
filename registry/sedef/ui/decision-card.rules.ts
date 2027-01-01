import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "decision-card",
  title: "Decision Card",
  kind: "component",
  group: "Agent",
  version: "0.5.6",
  tier: "free",
  summary:
    "Asks a person to approve what an agent wants to do, or to answer its question, and keeps the result in place.",
  keywords: [
    "approval",
    "human in the loop",
    "confirm agent action",
    "permission",
    "clarifying question",
    "inbox",
    "exact text",
    "screenshot",
    "order",
    "collapse decided",
  ],
  useWhen: [
    "An agent needs a yes before it does something.",
    "An agent cannot go on without an answer, and the answers are known.",
    "Many similar decisions wait, and a person can judge them as one.",
  ],
  avoidWhen: [
    { when: "The user started the action themselves.", use: "Alert Dialog, only when it is hard to undo." },
    { when: "Many records change at once.", use: "Impact Preview, on its own or inside this card." },
    { when: "The agent filled in a form.", use: "Field Origin." },
  ],
  parts: [
    {
      name: "DecisionCard",
      description:
        "One decision. Takes kind and state. A decided card stays, and shows its outcome. With compact it becomes one line, which opens again.",
    },
    {
      name: "DecisionAgent",
      description:
        "Who asks. Comes first. aside stands at the end, such as when it was asked, and face takes the Avatar of an agent that has one, the same as everywhere in the app. Without it stands a round mark, whose picture icon replaces. topic says below the name what it is about, in a word or two, and wants a face of size lg.",
    },
    {
      name: "DecisionTitle",
      description: "What the agent wants or asks, in one sentence. Takes level for the heading, 3 by default.",
    },
    { name: "DecisionReason", description: "Why, in one or two sentences." },
    {
      name: "DecisionItem",
      description:
        "The one thing it is about, such as what will be bought: its picture, its name and a detail. Without a picture it takes an icon, or date for a leaf of the calendar. tone is danger when it will be gone afterwards.",
    },
    {
      name: "DecisionFacts",
      description: "What a person needs to know to decide, as names and values, such as the amount and the day.",
    },
    {
      name: "DecisionFact",
      description:
        "One line of DecisionFacts. strong is for the one that decides, such as the total. It stands last, and larger.",
    },
    {
      name: "DecisionNote",
      description:
        "One sentence that a person must not miss, such as that it cannot be undone. tone is warning or danger.",
    },
    {
      name: "DecisionDetails",
      description:
        "A row that says where it goes, and opens all that will be sent. source is never cut, because the end of a long address says whose it is. It stays open when the decision comes from elsewhere.",
    },
    {
      name: "DecisionChanges",
      description:
        "What will be different afterwards, one line each. Required when kind is approve, unless DecisionContent shows the thing itself.",
    },
    {
      name: "DecisionChange",
      description:
        "One line of DecisionChanges, with an icon before it. aside shows it at the end, such as the people it is about, or the old and the new value.",
    },
    {
      name: "DecisionContent",
      description:
        "Exactly what will be sent or run, as plain text, such as an email or a command. A long one scrolls in its place, and moreLabel says that it goes on. Pass the text that the app really sends, never a summary by the agent. Characters that nobody would see are spelled out. code is for commands, and bubble for a message to a person.",
    },
    {
      name: "DecisionPicture",
      description:
        "What the agent sees, such as its browser, in 8:5. A click makes it large. Without src nothing is drawn, and missingLabel stands in its place when it cannot be loaded.",
    },
    {
      name: "DecisionOptions",
      description:
        "The answers to a question. One can be chosen, or several with multiple. Preselect what the agent recommends and say so in hint.",
    },
    {
      name: "DecisionScope",
      description:
        "Lets the agent go on without asking. Only when the app really allows it. It starts off, and undo says how to take it back.",
    },
    {
      name: "DecisionActions",
      description:
        "The buttons. confirmLabel says what happens. large makes them easy to touch, and danger is for what cannot be undone. A double click decides once. When onConfirm returns a promise, the button waits for it, so let the promise end once the new state is there. blockedReason says why the person cannot confirm yet.",
    },
    {
      name: "DecisionOutcome",
      description:
        "What came of it, in the place of the buttons. After failed the buttons stay. aside names the thing it was about and time says when, which a compact card needs.",
    },
    {
      name: "DecisionQueue",
      description:
        "The list of decisions. Those with the same groupKey become one card, which can be opened and taken apart. renderGroup gets the ids that card decides for, without those a person has already decided about. Act on exactly these.",
    },
  ],
  variants: [
    {
      prop: "kind",
      value: "approve",
      meaning: "The agent wants to do something. Needs DecisionChanges or DecisionContent.",
    },
    { prop: "kind", value: "choose", meaning: "The agent asks something. Use DecisionOptions or a field of your own." },
    {
      prop: "compact",
      value: "true",
      meaning:
        "For a conversation with many decisions. Once decided, one line stays. Needs openLabel and closeLabel, and an aside in DecisionOutcome.",
    },
    { prop: "state", value: "waiting", meaning: "Nobody has decided. The only state with the agent mark." },
    { prop: "state", value: "sending", meaning: "Decided and on its way." },
    { prop: "state", value: "approved", meaning: "A person said yes." },
    { prop: "state", value: "declined", meaning: "A person said no." },
    { prop: "state", value: "answered", meaning: "A person answered the question." },
    { prop: "state", value: "expired", meaning: "Too late, or no longer needed. Say why in DecisionOutcome." },
    { prop: "state", value: "failed", meaning: "It did not work. The person can try again." },
  ],
  accessibility: [
    "The card never takes the focus when it arrives. Tell people about new decisions with a count, not by moving them.",
    "After a decision the focus moves to the next card that waits.",
    'Write the action into confirmLabel, such as "Send 3 emails". "OK" says nothing.',
    "When an answer can be missing, pass blockedReason, so that nobody sends an empty one.",
    "People must judge the thing itself, not what the agent says about it. When something leaves the app, show it in DecisionContent. It stays in the card after the decision.",
    "Give declining the same weight in words as confirming.",
  ],
  examples: [
    {
      title: "An agent wants to send reminders",
      kind: "good",
      code: `import { DecisionActions, DecisionAgent, DecisionCard, DecisionChange, DecisionChanges, DecisionOutcome, DecisionReason, type DecisionState, DecisionTitle } from "@/components/ui/decision-card"

const outcome: Partial<Record<DecisionState, string>> = { approved: "3 reminders sent", declined: "Nothing was sent", failed: "The mail server did not answer" }

export function Reminders({ state, send, decline }: { state: DecisionState; send: () => Promise<void>; decline: () => void }) {
  return (
    <DecisionCard kind="approve" state={state}>
      <DecisionAgent aside="2 min ago">Collections agent</DecisionAgent>
      <DecisionTitle>Send 3 payment reminders?</DecisionTitle>
      <DecisionReason>These invoices are more than 14 days late.</DecisionReason>
      <DecisionChanges>
        <DecisionChange aside="3">Customers who get an email</DecisionChange>
        <DecisionChange aside="Reminded">New status of their invoices</DecisionChange>
      </DecisionChanges>
      <DecisionActions confirmLabel="Send 3 emails" onConfirm={send} declineLabel="Do not send" onDecline={decline} />
      <DecisionOutcome>{outcome[state]}</DecisionOutcome>
    </DecisionCard>
  )
}`,
    },
    {
      title: "An assistant wants to send an email",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DecisionActions, DecisionAgent, DecisionCard, DecisionContent, DecisionOutcome, DecisionPicture, DecisionReason, type DecisionState, DecisionTitle } from "@/components/ui/decision-card"

interface Props { state: DecisionState; email: string; screen?: string; send: () => Promise<void>; decline: () => Promise<void> }

export function SendEmail({ state, email, screen, send, decline }: Props) {
  return (
    <DecisionCard kind="approve" state={state}>
      <DecisionAgent face={<Avatar kind="agent" tone="lagoon" cut={8} size="sm"><AvatarFallback>De</AvatarFallback></Avatar>}>Desk</DecisionAgent>
      <DecisionTitle>Send this email to Marmara Tours?</DecisionTitle>
      <DecisionReason>You asked me to answer their offer.</DecisionReason>
      <DecisionPicture src={screen} alt="The screen of the assistant" openLabel="Enlarge" closeLabel="Close" missingLabel="The picture could not be loaded." />
      <DecisionContent label="The email" moreLabel="More">{email}</DecisionContent>
      <DecisionActions confirmLabel="Send the email" onConfirm={send} declineLabel="Do not send" onDecline={decline} />
      <DecisionOutcome>{state === "approved" ? "Sent" : "Nothing was sent"}</DecisionOutcome>
    </DecisionCard>
  )
}`,
    },
    {
      title: "An assistant wants to buy something, in a conversation",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DecisionActions, DecisionAgent, DecisionCard, DecisionContent, DecisionDetails, DecisionFact, DecisionFacts, DecisionItem, DecisionNote, DecisionOutcome, type DecisionState, DecisionTitle } from "@/components/ui/decision-card"
import { CartIcon } from "@/lib/more-icons"

interface Props { state: DecisionState; time?: string; form: string; order: () => Promise<void>; decline: () => Promise<void> }

export function Order({ state, time, form, order, decline }: Props) {
  return (
    <DecisionCard kind="approve" state={state} compact openLabel="Show the order" closeLabel="Hide the order">
      <DecisionAgent topic="Shopping" topicIcon={<CartIcon />} face={<Avatar kind="agent" tone="lagoon" cut={8} size="lg"><AvatarFallback>De</AvatarFallback></Avatar>}>Desk</DecisionAgent>
      <DecisionTitle>Place this order?</DecisionTitle>
      <DecisionItem picture="/thermos.jpg" icon={<CartIcon />} detail="White, 710 ml">Travel mug</DecisionItem>
      <DecisionFacts>
        <DecisionFact name="Delivery">Tomorrow</DecisionFact>
        <DecisionFact name="Total" strong>€42.90</DecisionFact>
      </DecisionFacts>
      <DecisionNote>The shop takes nothing back.</DecisionNote>
      <DecisionDetails source="shop.example.com" label="Details" closeLabel="Close"><DecisionContent label="The form" moreLabel="More">{form}</DecisionContent></DecisionDetails>
      <DecisionActions large confirmLabel="Place the order" onConfirm={order} declineLabel="Do not buy" onDecline={decline} />
      <DecisionOutcome aside="Travel mug" time={time}>{state === "approved" ? "Ordered" : "Not ordered"}</DecisionOutcome>
    </DecisionCard>
  )
}`,
    },
    {
      title: "An agent asks which contract counts",
      kind: "good",
      code: `import { DecisionActions, DecisionCard, DecisionOptions, DecisionOutcome, DecisionQueue, DecisionScope, type DecisionState, DecisionTitle } from "@/components/ui/decision-card"

const options = [
  { value: "main", label: "Main contract", description: "Signed last.", hint: "Recommended" },
  { value: "draft", label: "Draft of March" },
]
interface Props { state: DecisionState; value: string[]; choose: (value: string[]) => void; always: boolean; setAlways: (always: boolean) => void; answer: () => void }

export function Questions({ state, value, choose, always, setAlways, answer }: Props) {
  return (
    <DecisionQueue
      decisions={[{ id: "contract", state }]}
      renderDecision={() => (
        <DecisionCard kind="choose" state={state}>
          <DecisionTitle>Which contract counts?</DecisionTitle>
          <DecisionOptions options={options} value={value} onValueChange={choose} />
          <DecisionScope checked={always} onCheckedChange={setAlways} undo="You can change this in the settings of the agent.">Always take the contract signed last</DecisionScope>
          <DecisionActions confirmLabel="Use this contract" onConfirm={answer} blockedReason={value.length === 0 ? "Choose a contract first." : undefined} />
          <DecisionOutcome>{state === "answered" && "The agent goes on with your answer"}</DecisionOutcome>
        </DecisionCard>
      )}
      renderGroup={(ids) => \`\${ids.length} questions\`}
      openLabel={(count) => \`Show \${count} questions\`}
      separateLabel="Decide separately"
    />
  )
}`,
    },
    {
      title: "An approval that does not say what changes",
      kind: "bad",
      violates: "decision-changes",
      code: `import { DecisionActions, DecisionCard, DecisionTitle } from "@/components/ui/decision-card"

export function Reminders({ send }: { send: () => void }) {
  return (
    <DecisionCard kind="approve" state="waiting">
      <DecisionTitle>May I go on?</DecisionTitle>
      <DecisionActions confirmLabel="OK" onConfirm={send} />
    </DecisionCard>
  )
}`,
    },
  ],
  checks: ["decision-changes"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["blocked", "button", "checkbox", "dialog", "radio-group", "theme", "rolling-number"],
  lib: ["use-once"],
  screen: {
    parts: [
      {
        name: "DecisionCard",
        children: ["ImpactPreview"],
        events: ["confirm", "decline"],
        props: {
          kind: {
            type: "choice",
            options: ["approve", "choose"],
            required: true,
            description: "approve when you want to do something, choose when you ask something.",
          },
          title: {
            type: "text",
            required: true,
            maxLength: 120,
            description: "What you want or ask, in one sentence.",
          },
          reason: { type: "text", maxLength: 300, description: "Why." },
          changes: {
            type: "list",
            description: "What will be different afterwards. Required when kind is approve.",
            of: { text: { type: "text", required: true, maxLength: 120, description: "One change." } },
          },
          options: {
            type: "list",
            description: "The answers, when kind is choose.",
            of: {
              value: {
                type: "text",
                required: true,
                maxLength: 60,
                description: "The name of the answer in your data.",
              },
              label: { type: "text", required: true, maxLength: 60, description: "The answer as the person reads it." },
              description: { type: "text", maxLength: 120, description: "What choosing it means." },
            },
          },
          multiple: { type: "boolean", description: "Whether several answers can be chosen." },
          confirmLabel: {
            type: "text",
            required: true,
            maxLength: 40,
            description: 'Says what happens, such as "Send 3 emails".',
          },
          declineLabel: { type: "text", maxLength: 40, description: "Says what declining means." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.5.6",
      notes:
        "In a folded card with very large text on a phone, a word no longer breaks before its last letter. The arrow goes up to the mark, and the words get the whole width.",
    },
    {
      version: "0.5.5",
      notes:
        "A folded card keeps its outcome in sight with very large text on a phone, and the time no longer lies under the arrow. The name of the agent, the item and the source have room as well: what does not fit beside them goes below.",
    },
    { version: "0.5.4", notes: "A button with long words goes on in a second line the way every button does now." },
    {
      version: "0.5.3",
      notes:
        "With very large text on a narrow screen, the words of a button go on in a second line. Before, the button could stick out of the card.",
    },
    {
      version: "0.5.2",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.5.1", notes: "The pictures of a folded card are loaded when it is opened." },
    {
      version: "0.5.0",
      notes:
        "For cards in a conversation: compact leaves one line of a decided card, and DecisionItem, DecisionFacts, DecisionNote and DecisionDetails say at a glance what it is about. DecisionAgent takes a topic, DecisionActions large and danger, DecisionContent bubble, DecisionOutcome aside and time. The hint of DecisionScope takes no room while it is off. No change in your code is needed.",
    },
    { version: "0.4.1", notes: "The chosen answer stands out from the others: nothing dims its plate any more." },
    { version: "0.4.0", notes: "DecisionAgent takes the face of the agent." },
    { version: "0.3.1", notes: "Characters that are spelled out can be read well in every theme." },
    {
      version: "0.3.0",
      notes: "DecisionContent shows exactly what will be sent or run, and DecisionPicture what the agent sees.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
