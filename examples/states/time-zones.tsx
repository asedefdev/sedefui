"use client"

import * as React from "react"
import { TimeZones } from "@/registry/sedef/ui/time-zones"
import { InLanguage, languageOf } from "../in-language"
import { timeZonesWords, zonePlaces } from "../time-zones"

/** A working day, the day on which the clocks of Berlin change, a winter's day in the far north, and places that never meet. */
export function TimeZonesStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const words = timeZonesWords(language)
  const places = zonePlaces(language)
  const [values, setValues] = React.useState([
    "2027-03-24T08:00:00.000Z",
    "2027-03-28T09:00:00.000Z",
    "2027-12-21T11:30:00.000Z",
    "2027-03-24T01:00:00.000Z",
  ])
  const at = (index: number) => ({
    ...words,
    value: values[index]!,
    onValueChange: (value: string) => setValues((old) => old.with(index, value)),
  })
  return (
    <InLanguage language={language}>
      <TimeZones {...at(0)} places={places} />
      <TimeZones {...at(1)} places={[places[1]!, places[0]!]} />
      <TimeZones
        {...at(2)}
        minutes={90}
        places={[{ id: "tromso", name: "Tromsø", zone: "Europe/Oslo", at: [69.65, 18.96] }, places[2]!]}
      />
      <TimeZones
        {...at(3)}
        awake={["08:00", "20:00"]}
        places={[places[0]!, places[4]!, { id: "auckland", name: "Auckland", zone: "Pacific/Auckland" }]}
      />
    </InLanguage>
  )
}
