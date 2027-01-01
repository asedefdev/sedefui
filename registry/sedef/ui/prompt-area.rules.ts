import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "prompt-area",
  title: "Prompt Area",
  kind: "component",
  group: "Agent",
  version: "0.5.3",
  tier: "free",
  summary: "Where people write to an agent, also while it works. It says where the words will go before they are sent.",
  keywords: [
    "prompt input",
    "chat input",
    "composer",
    "message box",
    "steer",
    "ask ai",
    "mention",
    "at sign",
    "comment box",
    "one line composer",
    "mobile chat",
    "attach photo",
    "suggested prompts",
    "starter questions",
    "review before publishing",
  ],
  useWhen: [
    "People tell an agent in their own words what to do.",
    "People should be able to change an agent's course while it works.",
  ],
  avoidWhen: [
    { when: "People search or run a known command.", use: "Command." },
    { when: "Text belongs to a form.", use: "Textarea in a Field." },
    { when: "The answer is one of a few choices.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "PromptArea",
      description:
        'The form. onSend gets the words, and the field is empty at once. When its promise is rejected, the words come back. onFiles takes files that are pasted or dropped. problem opens under the field and says what went wrong. On a page it floats: put it over the end of the conversation with sticky bottom-0. Inside a card use variant="bed", because a plate never lies on a plate. With row, everything stands in one line.',
    },
    { name: "PromptContext", description: "What the agent gets along with the words." },
    {
      name: "PromptContextItem",
      description:
        "One record, file, picture or page. With onRemove it can be taken out. Then removeLabel is needed, too. picture shows the picture before its name.",
    },
    {
      name: "PromptInput",
      description:
        "Grows with the words. Enter sends, Shift and Enter starts a new line. On a phone, Enter starts a new line and the button sends. label names it. With mentions and mentionsLabel, an @ opens a list of those who can be called, and a name becomes a chip with its face. onCalledChange gives one id for each call. Show the sent words with MentionText.",
    },
    {
      name: "PromptBar",
      description:
        "The row under the field. With row in PromptArea its buttons stand around the field: PromptSend after it, all others before it.",
    },
    {
      name: "PromptWays",
      description:
        "Two or three places for the words while the agent works: the step at work, after the last step, or on their own.",
    },
    {
      name: "PromptGoal",
      description: 'Says in words where they will go, such as "Goes to: Send reminders". Required next to PromptWays.',
    },
    {
      name: "PromptAttach",
      description:
        "Chooses one picture, on a phone from its photos or its camera. One that is pasted or dropped on the area is taken as well. With onChooseMany it takes several files at once. Put it into PromptBar, and show what it gives as a PromptContextItem, a picture with picture. wrongType and tooLarge are said under the field, with several files for each one by its name.",
    },
    {
      name: "PromptIdeas",
      description:
        "Three to six sentences for a person who does not know how to begin. A press writes one into the field and never sends it. Words that are already there stay. Put it above PromptInput.",
    },
    {
      name: "PromptNote",
      description:
        "The last answer or question of the agent. It stays until the person closes it, and the next one takes its place. action takes one small Button. Leave it in PromptArea and use open.",
    },
    {
      name: "PromptPanel",
      description:
        "Something to look through before it happens, such as what will be published. It opens above the field with a title, a count, PromptPanelLists and its buttons, the main one last. reason says why the main one, in a Blocked, cannot be used. Leave it in PromptArea and use open.",
    },
    {
      name: "PromptPanelList",
      description: "The rows of a PromptPanel. title stands above a second list, such as what still waits.",
    },
    {
      name: "PromptPanelItem",
      description:
        "One row: a short text, and at its end a mark, such as a Badge with bare. With onClick a press goes to the place it is about.",
    },
    { name: "PromptSend", description: "Sends. It is quiet while the field is empty. label names it." },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "It floats over a page that passes under it." },
    {
      prop: "variant",
      value: "bed",
      meaning:
        "It lies in a card, flat and without a shadow. Keep it so far from the edge of the card that the corners run parallel.",
    },
    {
      prop: "row",
      value: "true",
      meaning:
        "One line, for a chat or a narrow page. It can come and go with the width of the page, and what is written stays. The field grows upwards, and PromptContext, PromptWays and PromptGoal stand above it.",
    },
    {
      prop: "disabled",
      value: "true",
      meaning: "PromptWays: there is no work to choose for. The words start a new run.",
    },
  ],
  accessibility: [
    "PromptNote and what goes wrong are read out when they come. Neither takes the focus from the field.",
    "What closes with the focus in it gives the focus back to the field.",
    "Give PromptInput a label. A placeholder is an example, not a name.",
    "PromptGoal is read out when it changes, so people hear where their words go.",
    "In the list of names the arrow keys move, Enter or Tab chooses and Escape closes. The focus stays in the field.",
    "The field stays open while the agent works. Do not disable it.",
  ],
  examples: [
    {
      title: "Say something to an agent at work",
      kind: "good",
      code: `import * as React from "react"
import { PromptArea, PromptBar, PromptContext, PromptContextItem, PromptGoal, PromptInput, PromptSend, PromptWays } from "@/components/ui/prompt-area"

type Way = "now" | "next" | "aside"
const ways = [{ value: "now", label: "Now" }, { value: "next", label: "Next" }, { value: "aside", label: "Aside" }]

export function Steer({ step, send }: { step?: string; send: (text: string, way: Way) => Promise<void> }) {
  const [way, setWay] = React.useState<Way>("now")
  const [withInvoices, setWithInvoices] = React.useState(true)
  const goal = !step ? "Starts a new run" : way === "now" ? \`Goes to: \${step}\` : way === "next" ? "Becomes the last step" : "Runs beside this work"
  return (
    <PromptArea onSend={(text) => send(text, way)}>
      <PromptContext>
        {withInvoices && <PromptContextItem onRemove={() => setWithInvoices(false)} removeLabel="Remove Overdue invoices">Overdue invoices</PromptContextItem>}
      </PromptContext>
      <PromptInput label="Message to the agent" placeholder="For example: be kinder to old customers" />
      <PromptBar>
        <PromptWays label="Where it goes" ways={ways} value={way} onValueChange={(next) => setWay(next as Way)} disabled={!step} />
        <PromptGoal>{goal}</PromptGoal>
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
}`,
    },
    {
      title: "One line, on a phone",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { PromptArea, PromptBar, PromptInput, PromptSend } from "@/components/ui/prompt-area"
import { PlusIcon } from "@/lib/icons"

export function Write({ narrow, attach, send }: { narrow: boolean; attach: () => void; send: (text: string) => Promise<void> }) {
  return (
    <PromptArea row={narrow} onSend={send}>
      <PromptInput label="Message" placeholder="Write to Desk" />
      <PromptBar>
        <Button variant="ghost" size="icon" aria-label="Add a file" onClick={attach}><PlusIcon /></Button>
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
}`,
    },
    {
      title: "Look through the changes before they are published",
      kind: "good",
      code: `import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Blocked, BlockedReason } from "@/components/ui/blocked"
import { Button } from "@/components/ui/button"
import { PromptArea, PromptAttach, PromptBar, PromptContext, PromptContextItem, PromptInput, PromptPanel, PromptPanelItem, PromptPanelList, PromptSend } from "@/components/ui/prompt-area"

interface Change { id: string; text: string; removes?: boolean }

export function EditSite({ changes, reason, show, publish, send }: { changes: Change[]; reason?: string; show: (id: string) => void; publish: () => Promise<void>; send: (text: string, photo?: File) => Promise<void> }) {
  const [open, setOpen] = React.useState(false)
  const [photo, setPhoto] = React.useState<{ file: File; src: string }>()
  return (
    <PromptArea onSend={(text) => send(text, photo?.file)}>
      <PromptPanel
        open={open}
        title="Will be published"
        count={changes.length}
        reason={reason}
        actions={<><Button variant="ghost" onClick={() => setOpen(false)}>Not yet</Button><Blocked when={!!reason} render={<Button onClick={publish}>Publish</Button>}><BlockedReason>{reason}</BlockedReason></Blocked></>}
      >
        <PromptPanelList>
          {changes.map(({ id, text, removes }) => <PromptPanelItem key={id} onClick={() => show(id)} mark={removes && <Badge bare variant="destructive">Goes away</Badge>}>{text}</PromptPanelItem>)}
        </PromptPanelList>
      </PromptPanel>
      <PromptContext>
        {photo && <PromptContextItem picture={photo.src} onRemove={() => setPhoto(undefined)} removeLabel="Remove the photo">{photo.file.name}</PromptContextItem>}
      </PromptContext>
      <PromptInput label="What should change" />
      <PromptBar>
        <PromptAttach label="Add a photo" accept="image/jpeg,image/png" maxSize={15_000_000} wrongType="Only JPG and PNG." tooLarge="At most 15 MB." onChoose={(file) => setPhoto({ file, src: URL.createObjectURL(file) })} />
        <Button variant="ghost" onClick={() => setOpen(!open)}>Look through</Button>
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
}`,
    },
    {
      title: "A prompt that does not say where the words go",
      kind: "bad",
      violates: "prompt-goal",
      code: `import { PromptArea, PromptBar, PromptInput, PromptSend, PromptWays } from "@/components/ui/prompt-area"

export function Steer({ way, setWay, send }: { way: string; setWay: (way: string) => void; send: (text: string) => void }) {
  return (
    <PromptArea onSend={send}>
      <PromptInput label="Message to the agent" />
      <PromptBar>
        <PromptWays label="Where it goes" ways={[{ value: "now", label: "Now" }, { value: "next", label: "Next" }]} value={way} onValueChange={setWay} />
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
}`,
    },
  ],
  checks: ["prompt-goal"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "rolling-number", "segmented-control", "theme"],
  lib: ["files", "mention-chip", "mention-field", "mentions"],
  screen: {
    unavailable: "It is how people reach the agent. The app places it, so an agent cannot put words in their mouth.",
  },
  changelog: [
    {
      version: "0.5.3",
      notes:
        "On a phone, Enter starts a new line, because its keyboard has no Shift and Enter. The button sends. In the list of names, Enter still chooses.",
    },
    {
      version: "0.5.2",
      notes:
        "With onChooseMany, PromptAttach takes several files at once. Those that are too large or of another kind are left out, and each is named under the field with its reason.",
    },
    { version: "0.5.1", notes: "A long text without spaces, such as an address or a code, no longer slows it down." },
    {
      version: "0.5.0",
      notes:
        "row puts the buttons, the field and the button that sends in one line. New are PromptAttach for one picture, PromptIdeas for how to begin, PromptNote for an answer that stays, PromptPanel for a look before something happens, and problem. No change in your code is needed.",
    },
    {
      version: "0.4.0",
      notes:
        "A name that is called is a chip with a face while somebody writes. onCalledChange tells two people with the same name apart, and undo also takes back a chosen name.",
    },
    { version: "0.3.0", notes: 'variant="bed" for a place inside a card.' },
    { version: "0.2.0", notes: "Call people and agents with an @." },
    { version: "0.1.0", notes: "First version." },
  ],
})
