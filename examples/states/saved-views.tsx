"use client"

import * as React from "react"
import { SavedViews, type SavedViewsLabels, type SavedViewsProps } from "@/registry/sedef/ui/saved-views"
import { type Language, languages, speak } from "../language"
import { savedViewsLabels } from "../saved-views"
import { InLanguage, languageOf } from "../in-language"

const tr: SavedViewsLabels = {
  views: "Kayıtlı görünümler",
  changed: (count, names) => `Kayıtlı olandan ${count} farkı var: ${names}`,
  none: "Henüz kayıtlı bir görünüm yok",
  save: "Kaydet",
  saveAs: "Yeni görünüm olarak kaydet",
  reset: "Kayıtlı hâline dön",
}
const ar: SavedViewsLabels = {
  views: "طرق العرض المحفوظة",
  changed: (count, names) => `${count} تغييرات عن المحفوظ: ${names}`,
  none: "لا يوجد عرض محفوظ بعد",
  save: "حفظ",
  saveAs: "حفظ كعرض جديد",
  reset: "رجوع",
}
const none = () => {}

function wordsOf(language: Language) {
  const say = speak(language)
  const team = say("Everyone in Finance", "Finans bölümünde çalışan herkes görüyor", "كل من في المالية")
  const views = [
    {
      id: "a",
      name: say("Due this week", "Bu hafta vadesi gelenler", "مستحق هذا الأسبوع"),
      note: say("Only you", "Yalnız sen görüyorsun", "أنت فقط"),
    },
    { id: "b", name: say("Germany", "Almanya'daki tedarikçiler", "ألمانيا"), note: team },
    { id: "c", name: say("Disputes", "İtiraz edilen faturalar", "النزاعات"), note: team, locked: true },
  ]
  const changes = [say("country", "ülke", "البلد"), say("order", "sıralama", "الترتيب")]
  const many = Array.from({ length: 24 }, (_, index) => ({
    id: String(index),
    name: `${say("Region", "Satış bölgesi", "المنطقة")} ${(index + 1).toLocaleString(languages[language].locale)}`,
    note: team,
  }))
  return { views, changes, many }
}

function One({ language, value: start = "a", ...props }: Partial<SavedViewsProps> & { language: Language }) {
  const { views } = wordsOf(language)
  const [value, setValue] = React.useState(start)
  return (
    <SavedViews
      views={views}
      value={value}
      onValueChange={setValue}
      changes={[]}
      onSave={none}
      onSaveAs={none}
      onReset={none}
      locale={languages[language].locale}
      labels={{ en: savedViewsLabels, tr, ar }[language]}
      {...props}
    />
  )
}

/** As saved, changed, a view of others, more than there is room for, and none at all. */
export function SavedViewsStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const { changes, many } = wordsOf(language)
  return (
    <InLanguage language={language}>
      <One language={language} />
      <One language={language} changes={changes} />
      <One language={language} value="c" changes={changes} />
      <One language={language} views={many} value="19" changes={changes.slice(0, 1)} />
      <One language={language} views={[]} />
      <One language={language} views={[]} changes={changes} />
    </InLanguage>
  )
}
