"use client"

import * as React from "react"
import { type Unit, UnitField, type UnitFieldProps } from "@/registry/sedef/ui/unit-field"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

function One({ first = "box", ...props }: Omit<UnitFieldProps, "unit" | "onUnitChange"> & { first?: string }) {
  const [unit, setUnit] = React.useState(first)
  return <UnitField {...props} unit={unit} onUnitChange={setUnit} />
}

/** Empty, one side and the other, what cannot be split, refused, many units and closed. */
export function UnitFieldStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const count =
    (one: string, more: string, turkish: string, arabic: string): Unit["say"] =>
    (written, many) =>
      `${written} ${say(many === 1 ? one : more, turkish, arabic)}`
  const units: Unit[] = [
    {
      value: "piece",
      name: say("Pieces", "Adet", "قطعة"),
      size: 1,
      whole: true,
      say: count("piece", "pieces", "adet", "قطعة"),
    },
    { value: "box", name: say("Boxes", "Koli", "صندوق"), size: 24, say: count("box", "boxes", "koli", "صندوق") },
    {
      value: "pallet",
      name: say("Pallets", "Palet", "منصة"),
      size: 960,
      say: count("pallet", "pallets", "palet", "منصة"),
    },
  ]
  const truck: Unit = {
    value: "truck",
    name: say("Trucks", "Kamyon yükü", "شاحنة"),
    size: 31680,
    say: count("truck", "trucks", "kamyon yükü", "شاحنة"),
  }
  const same = {
    units,
    locale: language,
    labels: {
      unit: say("Unit", "Birim", "الوحدة"),
      split: (name: string) => say(`${name} cannot be split`, `${name} bölünemez`, `لا يمكن تقسيم ${name}`),
    },
  }
  return (
    <InLanguage language={language}>
      <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
        <One {...same} label={say("Amount", "Depoya gelecek rulman miktarı", "الكمية")} />
        <One {...same} label={say("In pieces", "Adet olarak", "بالقطعة")} defaultValue={2000} first="piece" />
        <One {...same} label={say("In boxes", "Koli olarak", "بالصندوق")} defaultValue={2000} />
        <One {...same} label={say("Half a piece", "Bölünmüş", "مقسوم")} defaultValue={295.2} />
        <One
          {...same}
          label={say("Too much", "Fazla", "أكثر من المتاح")}
          defaultValue={96000}
          error={say(
            "Gulf Bearings has only 260 boxes",
            "Gulf Bearings deposunda bu üründen yalnızca 260 koli kaldı",
            "لم يتبق سوى 260 صندوقًا",
          )}
        />
        <One
          {...same}
          units={[...units, truck]}
          label={say("Many units", "Çok birim", "وحدات كثيرة")}
          defaultValue={2400}
        />
        <One {...same} label={say("Closed", "Değiştirilemez", "مغلق")} defaultValue={288} disabled />
      </div>
    </InLanguage>
  )
}
