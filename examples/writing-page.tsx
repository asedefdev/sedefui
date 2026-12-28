"use client"

import * as React from "react"
import {
  Editor,
  type EditorDocument,
  type EditorHandle,
  type EditorProps,
  type EditorSuggestion,
  type EditorVersion,
  versionsOf,
} from "@/registry/sedef/ui/editor"
import { Versions } from "@/registry/sedef/ui/versions"
import { type Language, speak } from "./language"
import { faceOf, peopleOf } from "./writer"
import { pages } from "./writing"
import { labelsOf } from "./writing-labels"

type Day = EditorVersion & { id: string; who: string; when: string; note: string }

/** One page with its versions, to which an agent has left three suggestions. Its answers are prepared: a real app asks its own. */
export function useWritingPage(
  language: Language = "en",
  { source, onMention }: Pick<EditorProps, "source" | "onMention"> = {},
) {
  const t = speak(language)
  const page = pages[language]
  const [people] = React.useState(() => peopleOf(language))
  const [labels] = React.useState(() => labelsOf(language))
  const personOf = (id: string) => people.find((one) => one.id === id)!
  const [days, setDays] = React.useState<Day[]>(() =>
    versionsOf(page.versions.map(({ who, text }) => ({ who, text, ok: who === "writer" ? "nora" : undefined }))).map(
      (version, index) => ({ ...version, ...page.versions[index]!, id: `v${index}` }),
    ),
  )
  const [first] = React.useState(() => days.at(-1)!.document)
  const [day, setDay] = React.useState(days.at(-1)!.id)
  const suggestions = React.useMemo(
    () => page.changes.map((one, index): EditorSuggestion => ({ ...one, id: `s${index}`, by: "writer" })),
    [page],
  )
  const text = React.useRef<EditorDocument>(first)
  const editor = React.useRef<EditorHandle>(null)
  const isNow = day === days.at(-1)!.id
  const shown = days.find((one) => one.id === day)!
  /** Puts what the agent wrote at the end of the newest version. */
  const insert = (text: string) => {
    setDay(days.at(-1)!.id)
    editor.current!.insert(text, { who: "writer", ok: "you" })
  }
  const next = React.useRef(days.length)
  const restore = (id: string) => {
    const old = days.find((one) => one.id === id)!
    const before = { ...days.at(-1)!, when: t("Just now", "Az önce", "قبل قليل"), document: text.current }
    const now: Day = {
      id: `v${next.current++}`,
      who: "you",
      when: t("Now", "Şimdi", "الآن"),
      note: t(`went back to ${old.when}`, `${old.when} haline döndün`, `عدت إلى نسخة ${old.when}`),
      document: old.document,
    }
    editor.current!.replace(old.document)
    setDays([...days.slice(0, -1), before, now].slice(-6))
    setDay(now.id)
  }

  const paper = (
    <section
      aria-label={t("Page", "Sayfa", "الصفحة")}
      className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-clip rounded-3xl bg-card text-start shadow-raised"
    >
      <Editor
        ref={editor}
        label={t("Page", "Sayfa", "الصفحة")}
        defaultValue={first}
        people={people}
        me="you"
        labels={labels}
        suggestions={suggestions}
        version={isNow ? undefined : shown}
        onValueChange={(document) => {
          text.current = document
        }}
        onMention={onMention}
        source={source}
        asks={[
          {
            label: t("Simplify", "Sadeleştir", "بسّط"),
            by: "writer",
            run: async (sentence) => {
              await new Promise((resolve) => setTimeout(resolve, 1500))
              return (
                page.asked.find((one) => one.old === sentence) ?? {
                  note:
                    sentence.split(/\s+/).length < 8
                      ? t(
                          "This sentence is plain already, I left it alone",
                          "Bu cümle zaten sade, dokunmadım",
                          "هذه الجملة بسيطة، لم ألمسها",
                        )
                      : t(
                          "I have nothing prepared for this sentence here",
                          "Burada bu cümle için hazır bir önerim yok",
                          "لا اقتراح جاهز لهذه الجملة هنا",
                        ),
                }
              )
            },
          },
        ]}
      />
      <Versions
        className="px-3 pt-2 pb-3 sm:px-4 sm:pb-4"
        label={t("Versions", "Sürümler", "النسخ")}
        value={day}
        onValueChange={setDay}
        onRestore={restore}
        restoreLabel={t("Go back to this", "Bu hale dön", "العودة إلى هذه النسخة")}
        versions={days.map(({ id, who, when, note }) => ({
          id,
          when,
          note,
          name: personOf(who).name,
          face: faceOf(personOf(who)),
        }))}
      />
    </section>
  )
  return { paper, insert, people }
}
