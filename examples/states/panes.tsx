"use client"

import { Panes } from "@/registry/sedef/ui/panes"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** With room for all, with room for some, two of them, and on a phone. */
export function PanesStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const text = (en: string, tr: string, ar: string) => (
    <p className="p-2 leading-relaxed text-pretty">{say(en, tr, ar)}</p>
  )
  const panes = [
    {
      id: "views",
      name: say("Views", "Kaydedilmiş görünümler ve klasörler", "طرق العرض"),
      min: 130,
      size: 20,
      content: text("Mine, open, late", "Bana ait olanlar, açık olanlar, gecikmiş olanlar", "لي، مفتوح، متأخر"),
    },
    {
      id: "case",
      name: say("Case", "Müşterinin anlattıkları", "الحالة"),
      min: 200,
      size: 50,
      content: text(
        "Two of the eight pallets came with torn film. The drums inside are clean.",
        "Sekiz paletin ikisinin filmi yırtılmış olarak geldi. İçindeki variller temiz, ancak bu hâliyle müşterilerimize gönderemiyoruz.",
        "وصلت منصتان من أصل ثماني بغلاف ممزق. البراميل في الداخل نظيفة.",
      ),
    },
    {
      id: "files",
      name: say("Files", "Ekler ve teslim belgeleri", "الملفات"),
      min: 150,
      size: 30,
      content: text("Delivery note, two photos", "Teslim belgesi ve iki fotoğraf", "إشعار التسليم وصورتان"),
    },
  ]
  const divider = (before: string, after: string) =>
    say(`Between ${before} and ${after}`, `${before} ile ${after} arası`, `بين ${before} و${after}`)
  const cases = [
    [say("Room for all", "Hepsine yer var", "مساحة للجميع"), "max-w-3xl", panes],
    [say("Room for some", "Bazılarına yer var", "مساحة لبعضها"), "max-w-[33.5rem]", panes],
    [say("Two of them", "İki alan", "اثنان"), "max-w-3xl", panes.slice(1)],
    [say("On a phone", "Telefonda", "على الهاتف"), "max-w-80", panes],
  ] as const
  return (
    <InLanguage language={language}>
      <div className="flex max-w-3xl flex-col gap-8">
        {cases.map(([title, width, shown]) => (
          <section key={title}>
            <h3 className="mb-3 text-sm text-muted-foreground">{title}</h3>
            <div className={`${width} rounded-3xl bg-card p-(--space-inset) shadow-raised`}>
              <Panes panes={shown} divider={divider} className="h-64 min-h-64" />
            </div>
          </section>
        ))}
      </div>
    </InLanguage>
  )
}
