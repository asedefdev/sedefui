"use client"

import * as React from "react"
import { type CodeFile, type CodeLines, CodeView, filesOfPatch } from "@/registry/sedef/ui/code-view"
import { codeFiles, codeLabels } from "../code-view"
import { InLanguage, languageOf } from "../in-language"
import { speak } from "../language"

const patch = `diff --git a/src/pages/contact.tsx b/src/pages/contact.tsx
index 4c1f0b2..9a7d3e1 100644
--- a/src/pages/contact.tsx
+++ b/src/pages/contact.tsx
@@ -8,7 +8,8 @@ export function Contact() {
   return (
     <Section title="Contact">
-      <p>Open Monday to Friday, 9:00 to 17:00</p>
+      <p>Open Monday to Thursday, 8:00 to 18:00</p>
+      <p>Friday until 13:00</p>
       <Phone number={phone} />
     </Section>
   )
diff --git a/src/hours.json b/src/hours.json
index 1111111..2222222 100644
--- a/src/hours.json
+++ b/src/hours.json
@@ -1,3 +1,3 @@
 {
-  "friday": "09:00-17:00"
+  "friday": "08:00-13:00"
 }
`
const changed = filesOfPatch(patch)

/** 100,000 lines of a log with a mark far below, a letter that is only read, and an empty text. */
export function CodeViewStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const labels = codeLabels(language)
  const [lines, setLines] = React.useState<CodeLines | undefined>([64_210, 64_212])
  const [open, setOpen] = React.useState(changed[0]!.id)
  const [some, setSome] = React.useState<CodeLines>()
  const log = React.useMemo<CodeFile>(
    () => ({
      id: "log",
      name: t("import.log", "faturalari-iceri-alma-gunlugu-2026-12-28.log", "الاستيراد.log"),
      plain: true,
      text: Array.from(
        { length: 100_000 },
        (_, at) =>
          `09:${String(Math.floor(at / 1700)).padStart(2, "0")} row ${at + 1} INV-${20000 + at} ${at % 97 ? "taken over" : "left out, the supplier has no tax number, so nobody can say in which country the invoice has to be booked and by whom"}`,
      ).join("\n"),
    }),
    // The words hang on the language only.
    // oxlint-disable-next-line react/exhaustive-deps
    [language],
  )
  const letter: CodeFile = {
    id: "letter",
    name: t("letter.txt", "mektup.txt", "رسالة.txt"),
    plain: true,
    text: t(
      "Dear Selin,\nonly 432 of 480 tiles were counted at the gate.\nPlease send a credit note for the missing 48.",
      "Merhaba Selin Hanım,\nkapıda 480 karodan yalnızca 432 tanesi sayıldı, geri kalan 48 karo teslimatta yoktu ve irsaliyede de yazmıyor.\nEksik karolar için alacak dekontu göndermenizi rica ederiz.",
      "عزيزتي سيلين،\nلم يُعدّ عند البوابة سوى 432 من 480 بلاطة.\nنرجو إرسال إشعار دائن بالباقي.",
    ),
  }
  return (
    <InLanguage language={language}>
      <CodeView label="Log" files={[log]} value="log" marked={lines} onMarkedChange={setLines} labels={labels} />
      <CodeView
        label="Texts"
        files={[letter, codeFiles[2]!]}
        value={"letter"}
        marked={some}
        onMarkedChange={setSome}
        rows={6}
        labels={labels}
      />
      <CodeView label="Changes" files={changed} value={open} onValueChange={setOpen} rows={10} labels={labels} />
      <CodeView label="Empty" files={[{ ...letter, text: "" }]} value="letter" rows={3} labels={labels} />
    </InLanguage>
  )
}
