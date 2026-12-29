"use client"

import * as React from "react"
import { ReadBy } from "@/registry/sedef/ui/read-by"
import { InLanguage, languageOf } from "../in-language"
import { readByLabels, shift } from "../read-by"

/** Nobody, some, everybody, and a whole company. */
export function ReadByStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const [labels, people] = React.useMemo(() => [readByLabels(language), shift(language)] as const, [language])
  const many = Array.from({ length: 1240 }, (_, at) => ({
    ...people[at % people.length]!,
    id: `${at}`,
    read: at % 3 ? people[0]!.read : undefined,
  }))
  return (
    <InLanguage language={language}>
      <div className="flex flex-col items-start gap-6">
        <ReadBy people={people.map((one) => ({ ...one, read: undefined }))} onRemind={() => {}} labels={labels} />
        <ReadBy people={people} onRemind={() => {}} labels={labels} />
        <ReadBy people={people.map((one) => ({ ...one, read: people[0]!.read }))} labels={labels} />
        <ReadBy people={many} onRemind={() => {}} labels={labels} />
      </div>
    </InLanguage>
  )
}
