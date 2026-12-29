"use client"

import * as React from "react"
import { Difference } from "@/registry/sedef/ui/difference"
import { contract, differenceLabels } from "../difference"
import { InLanguage, languageOf } from "../in-language"
import { speak } from "../language"

/** A contract, two price lists of 20,000 lines with 700 changes, and two texts that are the same. */
export function DifferenceStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const labels = differenceLabels(language)
  const prices = React.useMemo(() => {
    const list = (isNew: boolean) =>
      Array.from(
        { length: 20_000 },
        (_, at) => `KR-${10000 + at}; ${((at * 7) % 90) + (isNew && at % 29 === 3 ? 12 : 10)},50 EUR`,
      )
    return { before: list(false).join("\n"), after: list(true).join("\n") }
  }, [])
  const texts = {
    before: {
      name: t("Version 2", "2. sürüm, 19 Ekim 2026 tarihinde Deniz Kaya'nın gönderdiği", "الإصدار 2"),
      text: t(
        contract.before.text,
        "4. Ödeme\nFaturalar ulaştıktan sonra 30 gün içinde ödenir.\n10 gün içinde yapılan ödemede %2 indirim uygulanır.\n5. Teslimat\nMallar siparişte adı geçen şantiyeye teslim edilir.\n6. Gecikme\nHer gecikme haftası için sipariş tutarından %0,5, toplamda en çok %5 düşülür.",
        "4. الدفع\nتُدفع الفواتير خلال 30 يومًا من وصولها.\nيُمنح خصم 2% عند الدفع خلال 10 أيام.\n5. التسليم\nتُسلّم البضائع إلى الموقع المذكور في الطلب.",
      ),
    },
    after: {
      name: t("Version 3", "3. sürüm, 3 Kasım 2026 tarihinde Ada Yılmaz'ın düzelttiği", "الإصدار 3"),
      text: t(
        contract.after.text,
        "4. Ödeme\nFaturalar eksiksiz olarak ulaştıktan sonra 45 gün içinde ödenir.\n5. Teslimat\nMallar siparişte adı geçen şantiyeye teslim edilir.\n6. Gecikme\nHer gecikme haftası için sipariş tutarından %1, toplamda en çok %8 düşülür.\nSözleşme 31 Aralık 2028 tarihinde kendiliğinden sona erer.",
        "4. الدفع\nتُدفع الفواتير خلال 45 يومًا من وصولها كاملة.\n5. التسليم\nتُسلّم البضائع إلى الموقع المذكور في الطلب.\nينتهي العقد تلقائيًا في 31 ديسمبر 2028.",
      ),
    },
  }
  return (
    <InLanguage language={language}>
      <Difference label="Contract" {...texts} labels={labels} />
      <Difference label="Contract, stacked" {...texts} defaultView="stacked" labels={labels} />
      <Difference label="Same" before={texts.before} after={texts.before} labels={labels} />
      <div className="max-h-128 overflow-y-auto">
        <Difference
          label="Prices"
          before={{ name: t("Prices of 2026", "2026 fiyatları", "أسعار 2026"), text: prices.before }}
          after={{ name: t("Prices of 2027", "2027 fiyatları", "أسعار 2027"), text: prices.after }}
          labels={labels}
        />
      </div>
    </InLanguage>
  )
}
