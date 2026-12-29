"use client"

import { Progress, type ProgressLabels } from "@/registry/sedef/ui/progress"
import { languages, speak } from "../language"
import { progressLabels } from "../progress"
import { InLanguage, languageOf } from "../in-language"

const tr: ProgressLabels = {
  count: (done, total) => (total ? `${total} faturanın ${done} tanesi okundu` : `şimdiye kadar ${done} fatura`),
  waiting: (total) => `${total} fatura sırada`,
  failed: (failed) => `${failed} tanesi okunamadığı için bir kişinin bakmasını bekliyor`,
}
const ar: ProgressLabels = {
  count: (done, total) => (total ? `${done} من ${total} فاتورة` : `${done} فاتورة حتى الآن`),
  waiting: (total) => `${total} فاتورة`,
  failed: (failed) => `تعذرت قراءة ${failed}`,
}

/** Not begun, at work without a total, at work, paused, over with some that failed, and nothing to do. */
export function ProgressStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const say = speak(language)
  const usual = {
    label: say("Reading invoices", "Faturalar okunuyor", "قراءة الفواتير"),
    locale: languages[language].locale,
    labels: { en: progressLabels, tr, ar }[language],
  }
  return (
    <InLanguage language={language}>
      <div className="flex max-w-lg flex-col gap-10">
        <Progress
          {...usual}
          done={0}
          total={12400}
          state="waiting"
          note={say(
            "It begins when the file is here.",
            "Dosyanın tamamı yüklendiğinde kendiliğinden başlayacak.",
            "تبدأ عند وصول الملف.",
          )}
        />
        <Progress
          {...usual}
          done={3100}
          note={say("The file is still coming in.", "Dosyanın geri kalanı hâlâ geliyor.", "لا يزال الملف يصل.")}
        />
        <Progress
          {...usual}
          done={3100}
          total={12400}
          failed={10}
          note={say(
            "About 47 seconds left. You can close this page.",
            "Yaklaşık 47 saniye kaldı. Bu sayfayı kapatabilirsin, bittiğinde sana haber verilecek.",
            "بقي نحو ٤٧ ثانية. يمكنك إغلاق الصفحة.",
          )}
        />
        <Progress
          {...usual}
          done={8200}
          total={12400}
          failed={28}
          state="paused"
          note={say(
            "Stopped. What was read stays.",
            "Durduruldu. Şimdiye kadar okunanlar olduğu gibi kalır.",
            "متوقفة. ما قُرئ يبقى.",
          )}
        />
        <Progress
          {...usual}
          done={12400}
          total={12400}
          failed={1860}
          state="done"
          note={say("1,860 invoices wait for you.", "1.860 fatura sana kaldı.", "١٬٨٦٠ فاتورة بانتظارك.")}
        />
        <Progress {...usual} done={0} total={0} state="done" />
      </div>
    </InLanguage>
  )
}
