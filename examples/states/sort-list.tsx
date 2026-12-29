"use client"

import * as React from "react"
import { SortList, type SortListItem, type SortListLabels, type SortListProps } from "@/registry/sedef/ui/sort-list"
import { type Language, languages, speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

function One({ language, items: first, ...props }: Partial<SortListProps> & { language: Language }) {
  const say = speak(language)
  const [items, setItems] = React.useState<SortListItem[]>(
    first ?? [
      {
        id: "a",
        name: say("Nordwerk Metall", "Nordwerk Metal Sanayi ve Dış Ticaret Anonim Şirketi", "نوردفيرك للمعادن"),
        note: say("Stops deliveries", "On dört gün içinde ödenmezse teslimatı durduruyor", "يوقف التسليم"),
        aside: say("€48,210", "48.210 €", "٤٨٬٢١٠ €"),
      },
      {
        id: "b",
        name: say("Anadolu Lojistik", "Anadolu Lojistik ve Depoculuk Hizmetleri Limited Şirketi", "الأناضول للنقل"),
        note: say("2% off until Wednesday", "Çarşambaya kadar yüzde iki indirim yapıyor", "خصم حتى الأربعاء"),
        aside: say("€21,400", "21.400 €", "٢١٬٤٠٠ €"),
      },
      {
        id: "c",
        name: say("Gulf Bearings", "Körfez Rulman", "محامل الخليج"),
        aside: say("€18,300", "18.300 €", "١٨٬٣٠٠ €"),
      },
    ],
  )
  const labels: SortListLabels = {
    row: (name, place, of) =>
      say(`${name}, place ${place} of ${of}`, `${name}, ${of} içinde ${place}. sırada`, `${name}، ${place} من ${of}`),
    how: say(
      "Space lifts it, the arrow keys move it.",
      "Boşluk kaldırır, ok tuşları taşır, Escape geri koyar.",
      "المسافة ترفعه، والأسهم تحركه.",
    ),
    lifted: (name) => say(`${name} is lifted`, `${name} kaldırıldı`, `رُفع ${name}`),
    moved: (_, place) => say(`Place ${place}`, `${place}. sıra`, `الموضع ${place}`),
    placed: (name, place) => say(`${name} stays in ${place}`, `${name} ${place}. sırada kaldı`, `${name} في ${place}`),
    back: (name) => say(`${name} is back`, `${name} eski yerinde`, `عاد ${name}`),
  }
  return (
    <SortList
      label={say("Who is paid first", "Önce kime ödenecek", "من يُدفع له أولًا")}
      items={items}
      onOrderChange={(ids) => setItems(ids.map((id) => items.find((one) => one.id === id)!))}
      locale={languages[language].locale}
      labels={labels}
      {...props}
    />
  )
}

/** With an end, only to read, and with nothing in it. */
export function SortListStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  return (
    <InLanguage language={language}>
      <div className="flex max-w-xl flex-col gap-10">
        <One
          language={language}
          limit={2}
          limitText={say(
            "The money is enough for the first 2.",
            "Hesaptaki para ilk 2 ödemeye yetiyor, sonrakiler gelecek ayın tahsilatını bekleyecek.",
            "يكفي المال لأول ٢.",
          )}
        />
        <One language={language} disabled />
        <One
          language={language}
          items={[]}
          empty={say("Nobody waits for money", "Ödeme bekleyen kimse yok", "لا أحد ينتظر الدفع")}
        />
      </div>
    </InLanguage>
  )
}
