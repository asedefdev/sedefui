"use client"

import * as React from "react"
import { SessionEnd } from "@/registry/sedef/ui/session-end"
import { Textarea } from "@/registry/sedef/ui/textarea"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { sessionLabels, wordsIn } from "../session-end"

/** Ten minutes left, the end long past, and a server that takes its time. */
export function SessionEndStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const [note, setNote] = React.useState(
    t(
      "The invoice names 480 tiles, but only 432 were counted at the gate.",
      "Faturada 480 karo yazıyor ama kapıda yalnızca 432 karo sayıldı. Tedarikçi eksik kalan 48 karo için alacak dekontu gönderecek.",
      "تذكر الفاتورة 480 بلاطة، لكن لم يُعدّ عند البوابة سوى 432.",
    ),
  )
  const [soon] = React.useState(() => Date.now() + 600_000)
  const [ends, setEnds] = React.useState<number | undefined>(0)
  const all = {
    name: "Lena Vogt",
    locale: languages[language].locale,
    labels: sessionLabels(language, wordsIn(note)),
    children: (
      <Textarea
        aria-label={t("What is wrong", "Sorun nedir", "ما المشكلة")}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className="min-h-32"
      />
    ),
  }
  return (
    <InLanguage language={language}>
      <div className="grid gap-14 lg:grid-cols-2">
        <SessionEnd {...all} end={soon} soon={900} onKeep={() => {}} />
        <SessionEnd {...all} end={ends} onKeep={() => setEnds(undefined)} />
        <SessionEnd {...all} end={0} onKeep={() => new Promise(() => {})} />
      </div>
    </InLanguage>
  )
}
