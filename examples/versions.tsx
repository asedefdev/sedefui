"use client"

import * as React from "react"
import { type Version, Versions } from "@/registry/sedef/ui/versions"
import { peopleOf } from "./writer"
import { faceOf } from "./writer"

const people = peopleOf("en")
const by = (id: string) => {
  const person = people.find((one) => one.id === id)!
  return { name: person.name, face: faceOf(person) }
}
const days: (Version & { text: string })[] = [
  {
    id: "1",
    ...by("nora"),
    when: "Mon 10:15",
    note: "wrote the first text",
    text: "A table made of oak. It is 180 cm long and seats six people.",
  },
  {
    id: "2",
    ...by("writer"),
    when: "Mon 16:40",
    note: "put first what people ask first",
    text: "Seats six, and eight if you like company. A table made of solid oak, 180 cm long.",
  },
  {
    id: "3",
    ...by("tom"),
    when: "Tue 09:05",
    note: "added the care",
    text: "Seats six, and eight if you like company. A table made of solid oak, 180 cm long. Oil it once a year and it will outlive you.",
  },
  {
    id: "4",
    ...by("you"),
    when: "Now",
    note: "made the end friendlier",
    text: "Seats six, and eight if you like company. A table made of solid oak, 180 cm long. Oil it once a year and your grandchildren will eat at it.",
  },
]

/** Pull the plate through the days, and go back to one of them. */
export function VersionsExample() {
  const [versions, setVersions] = React.useState(days)
  const [value, setValue] = React.useState("4")
  const shown = versions.find((one) => one.id === value)!
  const restore = () => {
    const id = String(versions.length + 1)
    setVersions(
      [
        ...versions.slice(0, -1),
        { ...versions.at(-1)!, when: "Just now" },
        { id, ...by("you"), when: "Now", note: `went back to ${shown.when}`, text: shown.text },
      ].slice(-6),
    )
    setValue(id)
  }
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-3xl bg-card p-(--space-inset) text-start shadow-raised">
      <p
        key={value}
        className="min-h-28 px-1.5 pt-1 text-lg text-pretty transition-opacity duration-250 motion-reduce:transition-none starting:opacity-0"
      >
        {shown.text}
      </p>
      <Versions
        label="Versions"
        versions={versions}
        value={value}
        onValueChange={setValue}
        onRestore={restore}
        restoreLabel="Go back to this"
      />
    </div>
  )
}
