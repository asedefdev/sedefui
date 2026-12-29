"use client"

import * as React from "react"
import { WorkPlan, type WorkPlanDoer, type WorkPlanLabels, type WorkPlanStep } from "@/registry/sedef/ui/work-plan"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"

/** A plan that cannot work, one that is under way, one without steps, and one in a narrow place. */
export function WorkPlanStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const labels: WorkPlanLabels = {
    move: (step) => t(`Move ${step}`, `${step} adımını taşı`, `نقل ${step}`),
    takeOut: (step) => t(`Take ${step} out`, `${step} adımını çıkar`, `حذف ${step}`),
    putBack: (step) => t(`Do ${step} after all`, `${step} adımını geri koy`, `إعادة ${step}`),
    doer: (step, doer) => t(`${step}: ${doer}`, `${step} işini ${doer} yapıyor`, `${step}: ${doer}`),
    trouble: (needed, why) =>
      why === "out"
        ? t(
            `Needs “${needed}”, which is out`,
            `Çıkarılan “${needed}” adımına ihtiyacı var`,
            `يحتاج إلى «${needed}» المحذوفة`,
          )
        : t(`Needs “${needed}” first`, `Önce “${needed}” yapılmalı`, `يحتاج إلى «${needed}» أولًا`),
    out: t("Will not be done", "Yapılmayacak", "لن تُنفَّذ"),
    add: t("Add a step of your own", "Kendi adımınızı ekleyin", "أضف خطوة من عندك"),
    start: t("Start", "Başlat", "ابدأ"),
    stop: t("Stop and change", "Durdur ve değiştir", "أوقف وعدّل"),
  }
  const doers: WorkPlanDoer[] = [
    { id: "you", name: t("You", "Siz", "أنت") },
    { id: "deniz", name: t("Deniz Kaya", "Deniz Kayaoğullarından", "دنيز كايا") },
    { id: "ledger", name: "Ledger", agent: "sea" },
  ]
  const start: WorkPlanStep[] = [
    {
      id: "read",
      title: t("Read the open invoices", "Vadesi gelen bütün tedarikçi faturalarını oku", "قراءة الفواتير المفتوحة"),
      note: t("214 of them", "31 Aralık’a kadar ödenecek 214 fatura", "٢١٤ فاتورة"),
      doer: "ledger",
      time: t("3 min", "3 dk", "٣ د"),
    },
    {
      id: "match",
      title: t("Match them with arrivals", "Faturaları depoya girenlerle karşılaştır", "مطابقتها مع البضائع"),
      note: t("From the goods-in book", "Mal kabul defterinden", "من دفتر الاستلام"),
      doer: "ledger",
      time: t("4 min", "4 dk", "٤ د"),
      needs: ["read"],
      out: true,
    },
    {
      id: "look",
      title: t("Look at the mismatches", "Birbirini tutmayanlara bak", "مراجعة الاختلافات"),
      note: t("Usually about ten", "Genellikle on kadar", "عشرة عادةً"),
      doer: "deniz",
      time: t("15 min", "15 dk", "١٥ د"),
      needs: ["match"],
    },
  ]
  const one = (props: { first: WorkPlanStep[]; at?: string; pending?: boolean }) => (
    <Plan
      {...props}
      doers={doers}
      locale={languages[language].locale}
      labels={labels}
      title={t(
        "Get the December payments ready",
        "Aralık ayının tedarikçi ödemelerini hazırla",
        "تجهيز مدفوعات ديسمبر",
      )}
      status={
        props.at
          ? t("It has begun", "İş başladı", "بدأ العمل")
          : t("Nothing has been done yet", "Henüz hiçbir şey yapılmadı", "لم يُنفَّذ شيء بعد")
      }
      summary={t("2 steps, about 18 minutes", "2 adım, yaklaşık 18 dakika sürer", "خطوتان، نحو ١٨ دقيقة")}
    />
  )
  return (
    <InLanguage language={language}>
      {one({ first: start })}
      {one({ first: start, at: "read", pending: true })}
      {one({ first: [] })}
      <div className="w-88 max-w-full">{one({ first: start })}</div>
    </InLanguage>
  )
}
function Plan({
  first,
  ...props
}: { first: WorkPlanStep[] } & Pick<
  React.ComponentProps<typeof WorkPlan>,
  "doers" | "labels" | "locale" | "title" | "status" | "summary" | "at" | "pending"
>) {
  const [steps, setSteps] = React.useState(first)
  return (
    <div className="rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <WorkPlan
        steps={steps}
        onStepsChange={setSteps}
        onAdd={(title) => setSteps([...steps, { id: title, title, doer: "you" }])}
        onStart={() => {}}
        onStop={() => {}}
        {...props}
      />
    </div>
  )
}
