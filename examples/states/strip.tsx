"use client"

import { Strip } from "@/registry/sedef/ui/strip"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** Many, all in view, none, and on a phone. */
export function StripStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const labels = {
    previous: say("Previous papers", "Önceki belgeler", "المستندات السابقة"),
    next: say("Next papers", "Sonraki belgeler", "المستندات التالية"),
    place: (from: string, to: string, all: string) =>
      from === to
        ? say(`${from} of ${all}`, `${all} belgeden ${from}.`, `${from} من ${all}`)
        : say(`${from} to ${to} of ${all}`, `${all} belgeden ${from}-${to}`, `${from} إلى ${to} من ${all}`),
  }
  const names = [
    say("Order", "Satın alma siparişi", "الطلب"),
    say("Delivery note", "İmzalı teslim belgesi", "إشعار التسليم"),
    say("Weighing slip", "Kantar fişi ve giriş kaydı", "إيصال الوزن"),
    say("Safety data sheet", "Güvenlik bilgi formu", "صحيفة السلامة"),
    say("Invoice", "Fatura", "الفاتورة"),
  ]
  const papers = (many: number) =>
    Array.from({ length: many }, (_, at) => (
      <div key={at} className="rounded-2xl bg-plate p-4 shadow-raised">
        <p className="font-medium text-pretty">{names[at % names.length]}</p>
        <p className="text-muted-foreground">{say(`Page ${at + 1}`, `Sayfa ${at + 1}`, `صفحة ${at + 1}`)}</p>
      </div>
    ))
  const label = say("Papers of the delivery", "Teslimatın bütün belgeleri", "مستندات التسليم")
  const same = { labels, locale: language }
  return (
    <InLanguage language={language}>
      <div className="flex max-w-3xl flex-col gap-10">
        <Strip {...same} label={label}>
          {papers(24)}
        </Strip>
        <Strip {...same} label={say("Two of them", "İki belge", "اثنان")}>
          {papers(2)}
        </Strip>
        <Strip
          {...same}
          label={say("None", "Belge yok", "لا شيء")}
          empty={say(
            "No papers yet. They come with the truck.",
            "Henüz belge yok. Kamyonla birlikte gelir.",
            "لا مستندات بعد.",
          )}
        />
        <div className="max-w-80">
          <Strip {...same} label={say("On a phone", "Telefonda, uzun bir başlıkla", "على الهاتف")}>
            {papers(6)}
          </Strip>
        </div>
      </div>
    </InLanguage>
  )
}
