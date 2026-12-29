"use client"

import * as React from "react"
import { DataTree } from "@/registry/sedef/ui/data-tree"
import { dataTreeLabels } from "../data-tree"
import { InLanguage, languageOf } from "../in-language"
import { speak } from "../language"

/** A record with 10,000 fields, data that is very deep and has long values, and nothing at all. */
export function DataTreeStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const labels = dataTreeLabels(language)
  const large = React.useMemo(
    () => ({
      [t("accounts", "hesaplar", "الحسابات")]: Object.fromEntries(
        Array.from({ length: 10_000 }, (_, at) => [`${100_000 + at}`, { balance: at * 13.5, open: at % 7 !== 0 }]),
      ),
      [t("read at", "okunduğu an", "وقت القراءة")]: "2026-12-28T04:00:00Z",
    }),
    // The words hang on the language only.
    // oxlint-disable-next-line react/exhaustive-deps
    [language],
  )
  const deep = React.useMemo(
    () => ({
      a: { b: { c: { d: { e: { f: { g: { h: { i: { j: "10" } } } } } } } } },
      [t("reason", "reddedilme gerekçesi ve açıklaması", "السبب")]: t(
        "The account is closed, so the bank sent the money back on the same day and asks for another one.",
        "Alıcının hesabı kapatılmış olduğu için banka tutarı aynı gün geri gönderdi ve ödemenin yeniden yapılabilmesi için güncel bir hesap numarası istiyor.",
        "الحساب مغلق، فأعاد البنك المبلغ في اليوم نفسه ويطلب حسابًا آخر.",
      ),
      list: [],
      nothing: null,
      text: "",
      right: false,
    }),
    // oxlint-disable-next-line react/exhaustive-deps
    [language],
  )
  const [first] = Object.keys(large)
  const reason = Object.keys(deep)[1]!
  return (
    <InLanguage language={language}>
      <DataTree
        label={t("Many", "Çok", "كثير")}
        data={large}
        defaultOpen={[first!]}
        value={undefined}
        rows={8}
        labels={labels}
      />
      <DataTree
        label={t("Deep", "Derin", "عميق")}
        data={deep}
        defaultOpen={[
          "a",
          "a.b",
          "a.b.c",
          "a.b.c.d",
          "a.b.c.d.e",
          "a.b.c.d.e.f",
          "a.b.c.d.e.f.g",
          "a.b.c.d.e.f.g.h",
          "a.b.c.d.e.f.g.h.i",
        ]}
        value={reason.includes(" ") ? `[${JSON.stringify(reason)}]` : reason}
        rows={16}
        labels={labels}
      />
      <DataTree
        label={t("Nothing", "Boş", "فارغ")}
        data={{}}
        rows={4}
        empty={t("The bank sent nothing.", "Banka hiçbir şey göndermedi.", "لم يرسل البنك شيئًا.")}
        labels={labels}
      />
    </InLanguage>
  )
}
