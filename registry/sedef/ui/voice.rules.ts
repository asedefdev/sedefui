import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "voice",
  title: "Voice",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Speech becomes a record. Each word goes to the field it belongs to, and everything is read back before it is saved.",
  keywords: [
    "speech to text",
    "dictation",
    "microphone",
    "voice input",
    "hands free",
    "warehouse",
    "voice form",
    "transcription",
    "speech recognition",
  ],
  useWhen: [
    "People have their hands full, such as at a gate or in a warehouse.",
    "What is said always fills in the same few fields.",
  ],
  avoidWhen: [
    { when: "People write a longer text and only want to speak instead of typing.", use: "Prompt Area." },
    { when: "The values come from a paper.", use: "Document Check." },
    { when: "There are more than seven fields.", use: "Form Section." },
  ],
  parts: [{ name: "Voice", description: "What was heard, the fields it goes to, and the button that listens." }],
  variants: [
    {
      prop: "state",
      value: "ready, listening, reading, check, saved",
      meaning: "It never goes from listening to saved. Everything is read back, and a person says that it is right.",
    },
    {
      prop: "heard",
      value: "words with a field",
      meaning: "Words that belong to a field are dark and go there. Give each group of words its own id.",
    },
    {
      prop: "level",
      value: "0 to 1",
      meaning: "How loud it is, so that people see that they are heard. Take it from the microphone.",
    },
    {
      prop: "onSpeak",
      value: "called in check",
      meaning: "The person says what was wrong. Change only the fields that were named.",
    },
  ],
  accessibility: [
    "All of it can be done without speaking: in check, each field can be written in.",
    "What was heard is read out for screen readers, and so is what it does at the moment.",
    "The button says whether it begins or stops to listen.",
    "When the browser does not allow the microphone, say so in status and let people write.",
  ],
  examples: [
    {
      title: "What came in at a gate",
      kind: "good",
      code: `import { Voice, type VoiceField, type VoiceLabels, type VoiceState, type VoiceWords } from "@/components/ui/voice"

const labels: VoiceLabels = { speak: "Speak", stop: "Stop", save: "Save", nothing: "Nothing was said yet", fields: "What came in" }
const says: Record<VoiceState, string> = {
  ready: "Press and say what came in",
  listening: "Listens",
  reading: "Reads it back to you",
  check: "Is that right? Say what is not, or save it.",
  saved: "Saved. The next one can come.",
}

export function GoodsIn({ speech, write, save }: {
  speech: { state: VoiceState; heard: VoiceWords[]; fields: VoiceField[]; at?: string; level: number; start: () => void; stop: () => void }
  write: (field: string, value: string) => void
  save: () => void
}) {
  const missing = speech.fields.filter((field) => !field.value)
  return (
    <Voice
      state={speech.state}
      heard={speech.heard}
      fields={speech.fields}
      at={speech.at}
      level={speech.level}
      onSpeak={speech.start}
      onStop={speech.stop}
      onValueChange={write}
      onSave={save}
      canSave={missing.length === 0}
      status={says[speech.state]}
      note={missing.length ? \`\${missing.map((field) => field.name).join(", ")} still empty\` : undefined}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A microphone without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { Button } from "@/components/ui/button"
import { MicIcon } from "@/lib/icons"

export function Speak({ listen }: { listen: () => void }) {
  return (
    <Button size="icon" onClick={listen}>
      <MicIcon />
    </Button>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["plate"],
  screen: { unavailable: "It needs the microphone, which the app has to ask for." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
