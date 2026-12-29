"use client"

import { digitsMask, ibanMask, turkishMobileMask } from "@/registry/sedef/lib/masks"
import { MaskedInput, type MaskedInputLabels } from "@/registry/sedef/ui/masked-input"

export function MaskedInputStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels: MaskedInputLabels = {
    left: (many) => t(`${many} kaldı`, `${many} left`, `بقي ${many}`),
    missing: (many) => t(`${many} hane eksik`, `${many} are missing`, `ينقص ${many}`),
    wrong: t(
      "Rakamlardan biri yanlış ya da iki rakam yer değiştirmiş",
      "A digit is wrong, or two are swapped",
      "أحد الأرقام خطأ",
    ),
    right: t("Kontrol basamakları tutuyor", "The check digits are right", "أرقام التحقق صحيحة"),
  }
  const same = { labels, locale: t("tr", "en", "ar"), inputMode: "text" as const }
  const iban = ibanMask("TR")
  return (
    <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
      <MaskedInput
        {...same}
        label={t("Paranın gideceği hesap", "Account", "الحساب")}
        mask={iban}
        help={t("Boşluklu ya da boşluksuz yapıştırın", "Paste it in any form", "الصقه بأي شكل")}
      />
      <MaskedInput {...same} label="IBAN" mask={iban} defaultValue="TR330006100519786457841326" />
      <MaskedInput {...same} label="IBAN" mask={iban} defaultValue="TR330006100519786457841362" />
      <MaskedInput
        {...same}
        label={t("Cep telefonu numarası", "Mobile number", "رقم الجوال")}
        mask={turkishMobileMask}
        lead="+90"
        defaultValue="53212"
      />
      <MaskedInput
        {...same}
        label="IBAN"
        mask={iban}
        defaultValue="NL91ABNA0417164300"
        error={t("Bu hesap 12 Aralık'ta kapatılmış", "This account was closed on 12 December", "هذا الحساب مغلق")}
      />
      <MaskedInput
        {...same}
        label={t("Dönem", "Period", "الفترة")}
        mask={digitsMask("00/0000")}
        defaultValue="122026"
        disabled
      />
    </div>
  )
}
