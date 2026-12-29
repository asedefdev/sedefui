"use client"

import { Button } from "@/registry/sedef/ui/button"
import { Certainty, type CertaintyLevel } from "@/registry/sedef/ui/certainty"
import { InLanguage, languageOf } from "../in-language"
import { speak } from "../language"

/** All four levels, one inside a sentence, and one that is cut off where there is no room. */
export function CertaintyStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const all: [CertaintyLevel, string, string][] = [
    [
      "read",
      t("in the document", "belgenin ikinci sayfasında yazıyor", "مكتوب في المستند"),
      t(
        "Page 2, last line.",
        "İkinci sayfanın son satırında, toplam tutarın hemen yanında.",
        "الصفحة ٢، السطر الأخير.",
      ),
    ],
    [
      "guessed",
      t("like the last 14", "son on dört faturaya bakılarak tahmin edildi", "مثل آخر ١٤"),
      t("The last 14 were booked there.", "Aynı tedarikçinin son 14 faturası bu hesaba işlendi.", "سُجّلت آخر ١٤ هناك."),
    ],
    [
      "unsure",
      t("not sure", "emin değil, bakmanız gerekiyor", "غير متأكد"),
      t(
        "There are two projects with that name.",
        "Bu adı taşıyan iki ayrı proje var: depo ve mağaza.",
        "يوجد مشروعان بهذا الاسم.",
      ),
    ],
    [
      "checked",
      t("checked by Lena", "Lena Vogt baktı ve onayladı", "راجعته Lena"),
      t("Today at 09:12.", "Bugün saat 09.12'de, belgeyle karşılaştırarak.", "اليوم في ٩:١٢."),
    ],
  ]
  const one = ([level, word, reason]: (typeof all)[number]) => (
    <Certainty
      key={level}
      level={level}
      reason={reason}
      action={
        level === "unsure" && (
          <Button size="sm" variant="outline">
            {t("It is right", "Bu doğru", "هذا صحيح")}
          </Button>
        )
      }
    >
      {word}
    </Certainty>
  )
  return (
    <InLanguage language={language}>
      <div className="flex flex-col items-start gap-4">{all.map(one)}</div>
      <p className="max-w-md text-sm text-pretty">
        {t("The invoice is due on 17 January", "Faturanın son ödeme günü 17 Ocak", "تستحق الفاتورة في ١٧ يناير")}{" "}
        {one(all[0]!)} {t("and belongs to the warehouse in Porto", "ve Porto'daki depoya ait", "وتخص مستودع بورتو")}{" "}
        {one(all[2]!)}.
      </p>
      <div className="flex w-32 flex-col items-start gap-4">{all.map(one)}</div>
    </InLanguage>
  )
}
