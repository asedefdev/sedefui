"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import {
  type Plan,
  PlanChoice,
  type PlanChoiceLabels,
  type PlanFeature,
  type PlanPeriod,
} from "@/registry/sedef/ui/plan-choice"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { type Language, languages, speak } from "./language"

export function planLabels(language: Language): PlanChoiceLabels {
  const t = speak(language)
  return {
    period: t("How often you pay", "Ödeme sıklığı", "دورة الدفع"),
    periods: { month: t("Monthly", "Aylık", "شهريًا"), year: t("Yearly", "Yıllık", "سنويًا") },
    per: { month: t("a month", "aylık", "في الشهر"), year: t("a year", "yıllık", "في السنة") },
    free: t("Free", "Ücretsiz", "مجاني"),
    inYear: (amount) => t(`${amount} in a year`, `Yılda ${amount}`, `${amount} في السنة`),
    saved: (less) =>
      less ? t(`${less} less than 12 months`, `12 aydan ${less} daha az`, `أقل بمقدار ${less} من ١٢ شهرًا`) : "",
    unlimited: t("No limit", "Sınırsız", "بلا حد"),
    yes: t("Yes", "Var", "نعم"),
    no: t("No", "Yok", "لا"),
    same: t("Every plan has", "Her planda var:", "في كل خطة:"),
    current: t("Your plan", "Planınız", "خطتك"),
    fits: t("Enough for you", "Size yeter", "تكفيك"),
    used: (amount) => t(`You use ${amount}`, `Kullandığınız: ${amount}`, `تستخدم ${amount}`),
    short: (plan, feature, used, limit) =>
      t(
        `${plan} is too small. ${feature}: you use ${used}, and it has ${limit}.`,
        `${plan} küçük kalır. ${feature}: ${used} kullanıyorsunuz, planda ${limit}.`,
        `${plan} صغيرة. ${feature}: تستخدم ${used}، وفيها ${limit}.`,
      ),
  }
}
export function planFeatures(language: Language): PlanFeature[] {
  const t = speak(language)
  const { locale } = languages[language]
  return [
    { id: "people", name: t("People", "Kişi", "الأشخاص") },
    { id: "space", name: t("Files", "Dosya", "الملفات"), format: (limit) => `${limit.toLocaleString(locale)} GB` },
    { id: "history", name: t("History", "Geçmiş", "السجل") },
    { id: "sso", name: t("Single sign-on", "Tek oturum açma", "تسجيل دخول موحد") },
    { id: "export", name: t("export of all data", "bütün verilerin dışa aktarımı", "تصدير كل البيانات") },
    { id: "mail", name: t("help by email within a day", "bir gün içinde e-posta desteği", "مساعدة بالبريد خلال يوم") },
  ]
}
export function plans(language: Language): Plan[] {
  const t = speak(language)
  const all = { export: true, mail: true }
  return [
    {
      id: "start",
      name: t("Start", "Başlangıç", "البداية"),
      note: t("To try it with a few", "Birkaç kişiyle denemek için", "للتجربة مع قلة"),
      price: { month: 0, year: 0 },
      values: { ...all, people: 3, space: 5, history: t("30 days", "30 gün", "٣٠ يومًا"), sso: false },
    },
    {
      id: "team",
      name: t("Team", "Ekip", "الفريق"),
      note: t("For one team", "Tek ekip için", "لفريق واحد"),
      price: { month: 29, year: 290 },
      values: { ...all, people: 25, space: 200, history: t("2 years", "2 yıl", "سنتان"), sso: false },
    },
    {
      id: "company",
      name: t("Company", "Şirket", "الشركة"),
      note: t("For several teams", "Birden çok ekip için", "لعدة فرق"),
      price: { month: 119, year: 1190 },
      values: { ...all, people: Infinity, space: 2000, history: t("10 years", "10 yıl", "١٠ سنوات"), sso: true },
    },
  ]
}

/** Go from monthly to yearly, and choose a plan. Whoever uses it already sees which one is enough. */
export function PlanChoiceExample() {
  const [labels, features, list] = React.useMemo(() => [planLabels("en"), planFeatures("en"), plans("en")] as const, [])
  const [value, setValue] = React.useState("team")
  const [period, setPeriod] = React.useState<PlanPeriod>("month")
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <PlanChoice
        label="Plan"
        plans={list}
        features={features}
        value={value}
        onValueChange={setValue}
        period={period}
        onPeriodChange={setPeriod}
        usage={{ people: 8, space: 42 }}
        terms="Prices are without VAT. You can change or end your plan at any time."
        action={
          <Button>
            <RollingNumber>{`Go on with ${list.find((plan) => plan.id === value)!.name}`}</RollingNumber>
          </Button>
        }
        currency="EUR"
        locale="en-GB"
        labels={labels}
      />
    </div>
  )
}
