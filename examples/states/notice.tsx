"use client"

import { Button } from "@/registry/sedef/ui/button"
import { Notice, NoticeLine } from "@/registry/sedef/ui/notice"

const none = () => {}

/** Each tone, without a way on, and in a narrow place. */
export function NoticeStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const close = { label: t("Kapat", "Close", "إغلاق"), onClick: none }
  const care = {
    what: t(
      "Bankanın ödeme hizmeti bugün öğleden sonraya kadar her zamankinden çok daha yavaş çalışıyor",
      "The bank is slow today",
      "البنك بطيء اليوم",
    ),
    whom: t(
      "Saat 14.00'te çıkacak 48 ödeme ve bu ödemeleri bekleyen bütün tedarikçiler",
      "48 payments that leave at 14:00",
      "٤٨ دفعة تخرج الساعة ١٤:٠٠",
    ),
    todo: t(
      "Acil olanları 12.30'dan önce gönderin, ötekiler kendiliğinden sıraya girer.",
      "Send urgent ones before 12:30.",
      "أرسلوا العاجل منها قبل ١٢:٣٠.",
    ),
  }
  return (
    <div dir={arabic ? "rtl" : undefined} className="flex flex-col gap-6">
      <Notice
        tone="news"
        what={t("1 Ocak'tan sonra iki imza gerekiyor", "Two signatures from 1 January", "توقيعان ابتداءً من ١ يناير")}
        whom={t(
          "250.000 avronun üstünde bir şey isteyen herkes",
          "Everyone who asks for more than €250,000",
          "كل من يطلب أكثر من ٢٥٠٬٠٠٠ يورو",
        )}
        todo={t(
          "Yapılacak bir şey yok. Onay yolu kendiliğinden değişir.",
          "Nothing to do. The path changes by itself.",
          "لا يلزم شيء. يتغير المسار تلقائيًا.",
        )}
      />
      <Notice
        tone="care"
        {...care}
        action={<Button variant="outline">{t("48 ödemeyi göster", "Show the 48", "عرض الدفعات")}</Button>}
        close={close}
      />
      <Notice
        tone="stop"
        what={t("Ödemeler 09.12'de durdu", "Payments stopped at 09:12", "توقفت المدفوعات الساعة ٠٩:١٢")}
        whom={t(
          "Almanya'daki bütün tedarikçiler, 31 fatura",
          "Every supplier in Germany, 31 invoices",
          "كل الموردين في ألمانيا، ٣١ فاتورة",
        )}
        todo={t(
          "Yeniden göndermeyin. Ömer Haddad bankayı arıyor.",
          "Do not send them again. Omar Haddad calls the bank.",
          "لا ترسلوها مرة أخرى. عمر حداد يتصل بالبنك.",
        )}
        close={close}
      />
      <div className="w-80 max-w-full">
        <Notice
          tone="care"
          {...care}
          action={<Button variant="outline">{t("48 ödemeyi göster", "Show the 48", "عرض الدفعات")}</Button>}
          close={close}
        />
      </div>
      <div className="flex max-w-80 flex-col gap-2">
        <NoticeLine tone="stop">
          {t(
            "Kaydedilemedi. Bağlantınız kesildi, yazdıklarınız duruyor.",
            "Not saved. You are offline.",
            "لم يُحفظ. انقطع الاتصال.",
          )}
        </NoticeLine>
        <NoticeLine>{t("Kaydedildi", "Saved", "تم الحفظ")}</NoticeLine>
        <NoticeLine lines={2} />
      </div>
    </div>
  )
}
