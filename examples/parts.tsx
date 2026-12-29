"use client"

import * as React from "react"
import { Parts, type PartsLabels } from "@/registry/sedef/ui/parts"
import { type Language, languages, speak } from "./language"
import { short } from "./numbers"
import { spending } from "./spending"

export function partsLabels(language: Language): PartsLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  return {
    rest: (count) => t(`${say(count)} smaller ones`, `${say(count)} küçük kalem`, `${say(count)} أصغر`),
    back: (to) => t(`Back to ${to}`, `Geri: ${to}`, `العودة إلى ${to}`),
    share: ({ share, all }) => t(`${share} of ${all}`, `${all} içinde ${share}`, `${share} من ${all}`),
    largest: ({ name, share }) =>
      t(
        `The largest part is ${name}, ${share}.`,
        `En büyük pay ${name}, ${share}.`,
        `الجزء الأكبر هو ${name}، ${share}.`,
      ),
  }
}

const items = spending("en")

/** Where the money goes. A press on a part opens it on the plate, and the same place leads back. */
export function PartsExample() {
  const [path, setPath] = React.useState<string[]>([])
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <Parts
        label="All spending in 2026"
        items={items}
        format={short}
        locale="en-GB"
        labels={partsLabels("en")}
        value={path}
        onValueChange={setPath}
      />
    </div>
  )
}
