"use client"

import { type Version, Versions } from "@/registry/sedef/ui/versions"
import { pages } from "../writing"
import { peopleOf } from "../writer"
import { faceOf } from "../writer"

const none = () => {}

export function VersionsStates({ long }: { long: boolean }) {
  const language = long ? "tr" : "en"
  const people = peopleOf(language)
  const versions = pages[language].versions.map(({ who, when, note }, index): Version => {
    const person = people.find((one) => one.id === who)!
    return { id: String(index), when, note, name: person.name, face: faceOf(person) }
  })
  const many = Array.from({ length: 16 }, (_, index): Version => ({ ...versions[index % 4]!, id: String(index) }))
  const box = "rounded-2xl bg-card p-(--space-inset) shadow-raised"
  const restore = long ? "Bu hale dön" : "Go back to this"
  return (
    <div className="flex flex-col gap-6" lang={long ? "tr" : undefined}>
      <div className={box}>
        <Versions
          label="Now"
          versions={versions}
          value="4"
          onValueChange={none}
          onRestore={none}
          restoreLabel={restore}
        />
      </div>
      <div className={box}>
        <Versions
          label="Another day"
          versions={versions}
          value="2"
          onValueChange={none}
          onRestore={none}
          restoreLabel={restore}
        />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className={box}>
          <Versions label="Two" versions={versions.slice(0, 2)} value="0" onValueChange={none} />
        </div>
        <div className={box}>
          <Versions label="Many" versions={many} value="9" onValueChange={none} />
        </div>
      </div>
    </div>
  )
}
