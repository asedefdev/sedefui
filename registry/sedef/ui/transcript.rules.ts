import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "transcript",
  title: "Transcript",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "What was said, by whom and when. It goes along with the sound, and the decisions and tasks an agent has heard wait beside their sentence until a person takes them.",
  keywords: [
    "meeting notes",
    "minutes",
    "speech to text",
    "captions",
    "call recording",
    "action items",
    "speaker",
    "interview",
    "audio player",
  ],
  useWhen: [
    "A meeting, a call or an interview was recorded, and people read it, hear it and look for words in it.",
    "An agent listens for decisions and tasks, and a person says which of them are right.",
  ],
  avoidWhen: [
    { when: "Somebody speaks to fill in a form.", use: "Voice." },
    { when: "A person writes with an agent.", use: "Conversation." },
    { when: "An answer rests on several documents.", use: "Sourced Answer." },
  ],
  parts: [
    {
      name: "Transcript",
      description:
        "What was said, by whom and when. It goes along with the sound, and the decisions and tasks an agent has heard stand beside their sentence until a person takes them.",
    },
  ],
  variants: [
    { prop: "time", value: "17", meaning: "Where the sound is. Your app plays it, and this part goes along." },
    {
      prop: "onPlayingChange",
      value: "left out",
      meaning: "There is no button to play, only the text and the place in it.",
    },
    { prop: "findings", value: "taken left out", meaning: "A proposal. It is work only when a person has taken it." },
    {
      prop: "findings",
      value: "taken: false",
      meaning: "A person left it out. It stays there, pale, and can be brought back.",
    },
    { prop: "onFinding", value: "left out", meaning: "The proposals can be read and not answered." },
    {
      prop: "className",
      value: "h-128",
      meaning: "It scrolls inside this height. Without one it is as long as the text.",
    },
  ],
  accessibility: [
    "Tab reaches the sentence that is heard now. The up and down arrows, Home and End go through the others, and Enter goes to that place in the sound.",
    "All of its buttons are quiet, so that your page can have one main button, such as the one that sends the minutes.",
    "It scrolls along with the sound until somebody scrolls or looks for a word. A button goes back to the sound.",
    "In the search, Enter goes to the next place and Shift with Enter to the one before. How many there are is read out.",
    "The buttons of a proposal are described by its text, so that several of them can be told apart.",
  ],
  examples: [
    {
      title: "A meeting with the sound of the app",
      kind: "good",
      code: `import * as React from "react"
import { Transcript, type TranscriptFinding, type TranscriptLabels, type TranscriptTurn } from "@/components/ui/transcript"

const labels: TranscriptLabels = {
  play: "Play", pause: "Pause", position: "Place in the sound", search: "Find words", found: (at, count) => \`\${at} of \${count}\`,
  previous: "Previous place", next: "Next place", waiting: (count) => \`\${count} proposals wait for you\`, toWaiting: "Show the next one",
  follow: "Back to the sound", proposed: "proposed", take: "Take it", leave: "Leave it out", taken: "taken", left: "left out", undo: "Undo",
}

export function Meeting({ sound, turns, length, findings, onFinding }: { sound: string; turns: TranscriptTurn[]; length: number; findings: TranscriptFinding[]; onFinding: (id: string, taken: boolean | undefined) => void }) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const [time, setTime] = React.useState(0)
  const [isPlaying, setPlaying] = React.useState(false)
  return (
    <>
      <audio ref={audio} src={sound} onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <Transcript
        label="Production meeting" turns={turns} length={length} time={time}
        onTimeChange={(next) => { audio.current!.currentTime = next; setTime(next) }}
        isPlaying={isPlaying} onPlayingChange={(next) => void (next ? audio.current!.play() : audio.current!.pause())}
        findings={findings} onFinding={onFinding} locale="en-GB" labels={labels} className="h-128"
      />
    </>
  )
}`,
    },
    {
      title: "A color for each speaker",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Transcript, type TranscriptProps } from "@/components/ui/transcript"

export function Meeting(props: TranscriptProps) {
  return <Transcript {...props} className="[&_li:nth-child(odd)]:text-[#2563eb]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "input", "rolling-number", "slider", "theme"],
  lib: ["names", "plate", "speech", "who"],
  screen: {
    unavailable: "It needs a sound that plays in the app. An agent hands over what it has heard as findings instead.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
