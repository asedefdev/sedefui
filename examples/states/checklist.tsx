"use client"

import * as React from "react"
import {
  Checklist,
  type ChecklistAnswer,
  type ChecklistEntry,
  type ChecklistItem,
  type ChecklistLabels,
  type ChecklistProps,
} from "@/registry/sedef/ui/checklist"
import { type Language, languages, speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

function One({
  language,
  start = {},
  ...props
}: Partial<ChecklistProps> & { language: Language; start?: Record<string, ChecklistEntry> }) {
  const say = speak(language)
  const { locale } = languages[language]
  const count = (value: number) => value.toLocaleString(locale)
  const [value, setValue] = React.useState(start)
  const answers: ChecklistAnswer[] = [
    { id: "yes", name: say("Yes", "Uygun", "نعم") },
    { id: "no", name: say("No", "Uygun değil", "لا"), isBad: true, needs: ["photo", "note"] },
    { id: "none", name: say("Not here", "Burada yok", "غير موجود") },
  ]
  const items: ChecklistItem[] = [
    {
      id: "a",
      question: say(
        "Is the floor dry and free?",
        "Rampanın zemini kuru mu ve forkliftin geçeceği yolda takılabileceği bir şey var mı?",
        "هل الأرضية جافة وخالية؟",
      ),
    },
    {
      id: "b",
      question: say("Are all pallets strapped?", "Paletlerin hepsi bağlanmış mı?", "هل كل المنصات مربوطة؟"),
      note: say("33 pallets", "Nordwerk Metal Sanayi ve Dış Ticaret Anonim Şirketinden gelen 33 palet", "٣٣ منصة"),
      todo: say(
        "Leave the pallet where it is.",
        "Paleti olduğu yerde bırakın. Yeniden bağlanmadan forklift almasın.",
        "اترك المنصة في مكانها.",
      ),
    },
    {
      id: "c",
      question: say("How warm is it inside?", "Kasanın içi kaç derece?", "كم درجة الحرارة في الداخل؟"),
      note: say("Between 2 and 8 °C", "2 ile 8 °C arasında olmalı", "بين ٢ و٨ درجات"),
      number: { min: 2, max: 8, format: { style: "unit", unit: "celsius" }, needs: ["note"] },
      todo: say("Close the doors.", "Kapıları kapatın ve vardiya sorumlusunu arayın.", "أغلق الأبواب."),
    },
  ]
  const labels: ChecklistLabels = {
    open: (open) =>
      open
        ? say(`${count(open)} still open`, `${count(open)} soru cevap bekliyor`, `${count(open)} أسئلة مفتوحة`)
        : say("Everything is answered", "Bütün sorular cevaplandı", "أُجيب عن كل شيء"),
    unsent: (some) =>
      say(
        `${count(some)} only on this phone`,
        `${count(some)} cevap yalnızca bu telefonda duruyor, bağlantı gelince gönderilecek`,
        `${count(some)} على هذا الهاتف فقط`,
      ),
    next: say("Next open one", "Sıradaki açık soru", "السؤال التالي"),
    notSent: say("Not sent", "Gönderilmedi", "لم يُرسل"),
    number: say("Write the number", "Dereceyi yazın", "اكتب الرقم"),
    photo: say("Photo", "Fotoğraf", "صورة"),
    removePhoto: (name) => say(`Take away ${name}`, `${name} fotoğrafını kaldır`, `أزل ${name}`),
    note: say("What did you see?", "Ne gördünüz?", "ماذا رأيت؟"),
    missing: (needs) =>
      needs.length > 1
        ? say("A photo and a note are missing", "Fotoğraf ve not eksik", "تنقص صورة وملاحظة")
        : needs[0] === "photo"
          ? say("A photo is missing", "Fotoğraf eksik", "تنقص صورة")
          : say("A note is missing", "Not eksik", "تنقص ملاحظة"),
    clear: say("Take the answer back", "Cevabı geri al", "اسحب الجواب"),
  }
  return (
    <Checklist
      label={say("Check at gate 4", "4 numaralı kapıda kontrol", "فحص البوابة ٤")}
      items={items}
      answers={answers}
      value={value}
      onValueChange={(id, entry) =>
        setValue((old) => ({ ...old, [id]: { ...entry, by: say("Selin", "Selin", "سيلين"), at: "09:50" } }))
      }
      onPhotos={() => {}}
      locale={locale}
      labels={labels}
      {...props}
    />
  )
}

/** Half done and not sent, closed, and without a question. */
export function ChecklistStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const by = say("Marek", "Muhammed Emin", "عمر")
  return (
    <InLanguage language={language}>
      <div className="flex max-w-3xl flex-col gap-14">
        <One
          language={language}
          start={{
            a: { answer: "yes", by, at: "09:38" },
            b: { answer: "no", at: "09:41", isUnsent: true },
          }}
        />
        <One
          language={language}
          disabled
          start={{
            a: { answer: "yes", by, at: "09:38" },
            b: { answer: "none", by, at: "09:41" },
            c: {
              number: 11.5,
              by,
              at: "09:44",
              note: say("The door stood open.", "Kapı açık kalmış, on dakikadır kapalı.", "كان الباب مفتوحًا."),
            },
          }}
        />
        <One
          language={language}
          items={[]}
          empty={say("There is nothing to check", "Kontrol edilecek bir şey yok", "لا شيء للفحص")}
        />
      </div>
    </InLanguage>
  )
}
