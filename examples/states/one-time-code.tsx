"use client"

import { OneTimeCode, type OneTimeCodeLabels } from "@/registry/sedef/ui/one-time-code"

const never = () => new Promise<boolean>(() => {})

export function OneTimeCodeStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels: OneTimeCodeLabels = {
    digit: (place, of) => t(`${of} haneden ${place}.`, `Digit ${place} of ${of}`, `الرقم ${place} من ${of}`),
    help: t("Kod tamamlanınca kendisi denetlenir", "It is checked when it is complete", "يُفحص عند اكتماله"),
    checking: t("Denetleniyor", "Checking", "جارٍ الفحص"),
    wrong: (tries) => t(`Bu kod doğru değildi. ${tries} deneme kaldı`, `Not right. ${tries} left`, `بقيت ${tries}`),
    locked: t(
      "Bu son denemeydi. Devam etmek için yeni bir kod isteyin",
      "That was the last try. Ask for a new code",
      "كانت هذه آخر محاولة. اطلب رمزًا جديدًا",
    ),
    failed: t("Denetlenemedi. Enter'a basın", "It could not be checked. Press Enter", "تعذّر الفحص"),
    right: t("Doğru. Girdiniz", "Right. You are in", "صحيح"),
    resend: t("Yeni bir kod gönderin", "Send a new code", "أرسل رمزًا جديدًا"),
    resendIn: (time) => t(`Yeni kod ${time} sonra`, `New code in ${time}`, `رمز جديد بعد ${time}`),
  }
  const same = { labels, label: t("Telefonunuza gelen kod", "Code from your phone", "الرمز"), onCheck: never }
  return (
    <div className="grid max-w-3xl items-start gap-10 sm:grid-cols-2">
      <OneTimeCode {...same} onResend={() => {}} />
      <OneTimeCode {...same} tries={0} onResend={() => {}} />
      <OneTimeCode {...same} groups={[4]} />
      <OneTimeCode {...same} groups={[4, 4]} disabled onResend={() => {}} />
    </div>
  )
}
