"use client"

import * as React from "react"
import { QrCode } from "@/registry/sedef/ui/qr-code"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** With an end, ended, being made, without an end, a long link and one that is too long. */
export function QrCodeStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const [end, setEnd] = React.useState("2026-01-01T09:00")
  const link = "https://sedefui.dev/s/8f2c"
  const same = {
    locale: language,
    labels: {
      code: say("QR code", "Karekod", "رمز الاستجابة السريعة"),
      making: say("Making the code", "Kod hazırlanıyor", "يجري إعداد الرمز"),
      until: (when: string) =>
        say(
          `Works until ${when}`,
          `${when} saatine kadar geçerli, sonra yenisini isteyebilirsiniz`,
          `صالح حتى ${when}`,
        ),
      ended: say("This code has ended", "Bu kodun süresi doldu", "انتهت صلاحية هذا الرمز"),
      renew: say("New code", "Yeni kod oluştur", "رمز جديد"),
      tooLong: say("This link is too long for a code", "Bu bağlantı bir koda sığmıyor", "الرابط طويل جدًا"),
    },
  }
  const sign = say("Sign on your phone", "Teslim belgesini telefonunuzda imzalayın", "وقّع على هاتفك")
  return (
    <InLanguage language={language}>
      <div className="grid max-w-3xl items-start gap-10 sm:grid-cols-2">
        <QrCode {...same} label={sign} value={link} until="2090-01-12T14:30" />
        <QrCode
          {...same}
          label={say("Ended", "Süresi dolmuş", "منتهٍ")}
          value={link}
          until={end}
          onRenew={async () => {
            await new Promise((done) => setTimeout(done, 900))
            setEnd("2090-01-12T14:30")
          }}
        />
        <QrCode {...same} label={say("Being made", "Hazırlanıyor", "قيد الإعداد")} value={undefined} />
        <QrCode {...same} label={say("Without an end", "Süresiz", "بلا نهاية")} value={link} />
        <QrCode
          {...same}
          label={say("A long link", "Uzun bir bağlantı", "رابط طويل")}
          value={`https://sedefui.dev/s/${"8f2c1e740b7d4a51".repeat(18)}`}
        />
        <QrCode {...same} label={say("Too long", "Çok uzun", "طويل جدًا")} value={"a".repeat(3000)} />
      </div>
    </InLanguage>
  )
}
