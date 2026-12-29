"use client"

import * as React from "react"
import { type HealthService, ServiceHealth } from "@/registry/sedef/ui/service-health"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { serviceHealthLabels } from "../service-health"

/** Two systems that stood still at the same time, many days without any trouble, and one that is watched since yesterday. */
export function ServiceHealthStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const labels = serviceHealthLabels(language)
  const [day, setDay] = React.useState("2026-12-28")
  const [calm, setCalm] = React.useState("2026-12-20")
  const [young, setYoung] = React.useState("2026-12-28")
  const all: HealthService[] = [
    {
      id: "a",
      name: t("Payments to the bank", "Bankaya giden toplu ödeme talimatları", "المدفوعات إلى البنك"),
      now: t("Out since 09:05", "09.05'ten beri duruyor, bankayla görüşülüyor", "متوقف منذ ٩:٠٥"),
      isTrouble: true,
      events: [
        {
          id: "1",
          from: "2026-12-28T09:05",
          is: "out",
          why: t(
            "The bank does not answer. We are on the phone with them.",
            "Banka yanıt vermiyor. Kendileriyle telefonda görüşüyoruz, bugünkü ödemeler sırada bekliyor ve kaybolmuyor.",
            "البنك لا يستجيب، ونحن على اتصال به.",
          ),
        },
        {
          id: "2",
          from: "2026-11-08T23:00",
          to: "2026-11-10T04:00",
          is: "out",
          why: t("A flood", "Su baskını", "فيضان"),
        },
      ],
    },
    {
      id: "b",
      name: t("Approvals", "Satın alma onayları ve vekâletler", "الموافقات"),
      now: t("Slow since 09:10", "09.10'dan beri yavaş", "بطيء منذ ٩:١٠"),
      isTrouble: true,
      events: [
        {
          id: "3",
          from: "2026-12-28T09:10",
          is: "slow",
          why: t("It waits for the bank.", "Bankanın yanıtını bekliyor.", "ينتظر البنك."),
        },
      ],
    },
    {
      id: "c",
      name: t("Reports", "Raporlar", "التقارير"),
      now: t("Slow since 10:00", "10.00'dan beri yavaş", "بطيء منذ ١٠:٠٠"),
      isTrouble: true,
      events: [
        { id: "4", from: "2026-12-28T10:00", is: "slow", why: t("It waits, too.", "O da bekliyor.", "ينتظر أيضًا.") },
      ],
    },
  ]
  const shared = { now: "2026-12-28T11:40", locale: languages[language].locale, labels }
  return (
    <InLanguage language={language}>
      <ServiceHealth
        label={t("Trouble", "Sorun", "مشكلة")}
        state={t(
          "No payments leave since 09:05. Two others wait for them.",
          "09.05'ten beri hiçbir ödeme çıkmıyor. İki sistem daha bu yüzden bekliyor.",
          "لا تخرج أي مدفوعات منذ ٩:٠٥، ونظامان آخران ينتظران.",
        )}
        services={all}
        value={day}
        onValueChange={setDay}
        {...shared}
      />
      <ServiceHealth
        label={t("Calm", "Sakin", "هادئ")}
        state={t("Everything works.", "Her şey çalışıyor.", "كل شيء يعمل.")}
        services={all.map((one) => ({ ...one, now: t("Works", "Çalışıyor", "يعمل"), isTrouble: false, events: [] }))}
        days={30}
        value={calm}
        onValueChange={setCalm}
        {...shared}
      />
      <ServiceHealth
        label={t("New", "Yeni", "جديد")}
        state={t(
          "The archive is watched since yesterday.",
          "Arşiv dünden beri izleniyor.",
          "الأرشيف تحت المراقبة منذ أمس.",
        )}
        services={[
          {
            id: "d",
            name: t("Archive", "Arşiv", "الأرشيف"),
            now: t("Works", "Çalışıyor", "يعمل"),
            since: "2026-12-27",
            events: [],
          },
        ]}
        value={young}
        onValueChange={setYoung}
        {...shared}
      />
    </InLanguage>
  )
}
