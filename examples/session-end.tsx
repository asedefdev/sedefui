"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SessionEnd, type SessionEndLabels } from "@/registry/sedef/ui/session-end"
import { Textarea } from "@/registry/sedef/ui/textarea"
import { type Language, languages, speak } from "./language"
import { plural } from "./numbers"

export const wordsIn = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
export function sessionLabels(language: Language, words: number): SessionEndLabels {
  const t = speak(language)
  const say = words.toLocaleString(languages[language].locale)
  return {
    soon: t(
      "until you are signed out. What you wrote stays.",
      "sonra oturumunuz kapanacak. Yazdıklarınız kalır.",
      "حتى تسجيل خروجك. ما كتبته يبقى.",
    ),
    stay: t("I am here", "Buradayım", "أنا هنا"),
    over: t("The session has ended", "Oturum sona erdi", "انتهت الجلسة"),
    kept: t(
      `Your ${plural(words, "word")} ${words === 1 ? "is" : "are"} kept on this computer.`,
      `Yazdığınız ${say} kelime bu bilgisayarda duruyor.`,
      `كلماتك (${say}) محفوظة على هذا الجهاز.`,
    ),
    back: t("Go on as Lena Vogt", "Lena Vogt olarak devam et", "المتابعة باسم Lena Vogt"),
  }
}

/** Somebody writes and is called away. Click into the text, leave it for 15 minutes, and come back to the same letter. */
export function SessionEndExample() {
  const [note, setNote] = React.useState(
    "The invoice names 480 tiles, but only 432 were counted at the gate. Marmara Seramik was called on 21 December and will send a credit note for the missing 48.",
  )
  const [end, setEnd] = React.useState<number>()
  const words = wordsIn(note)
  return (
    <div className="w-full max-w-xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <SessionEnd
        name="Lena Vogt"
        end={end}
        soon={12}
        onKeep={() => setEnd(undefined)}
        locale="en-GB"
        labels={sessionLabels("en", words)}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <RollingNumber className="text-muted-foreground">
              {plural(words, "word")} written, not saved yet
            </RollingNumber>
            <Button variant="outline" onClick={() => setEnd(Date.now() + 12_000)}>
              Leave it for 15 minutes
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-(--space-stack)">
          <Field>
            <FieldLabel>Objection to</FieldLabel>
            <Input defaultValue="INV-20902, Marmara Seramik" />
          </Field>
          <Field>
            <FieldLabel>What is wrong</FieldLabel>
            <Textarea value={note} onChange={(event) => setNote(event.target.value)} className="min-h-32" />
          </Field>
        </div>
      </SessionEnd>
    </div>
  )
}
