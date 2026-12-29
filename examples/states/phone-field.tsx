"use client"

import { PhoneField, type PhoneFieldLabels } from "@/registry/sedef/ui/phone-field"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** Empty, complete, from a country whose way is not known, too short, refused and closed. */
export function PhoneFieldStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const labels: PhoneFieldLabels = {
    country: (name) => say(`Country, ${name}`, `Ülke, ${name}`, `البلد، ${name}`),
    search: say("Country or code", "Ülke adı ya da kodu", "البلد أو الرمز"),
    none: say("No country has this name or code", "Bu ad ya da kodla bir ülke yok", "لا يوجد بلد بهذا الاسم"),
    wrong: (country, least, most) => {
      const digits =
        least === most ? String(least) : say(`${least} to ${most}`, `${least} ile ${most} arası`, `${least}-${most}`)
      return say(
        `Numbers in ${country} have ${digits} digits`,
        `${country} numaraları ${digits} hanelidir`,
        `أرقام ${country} مكونة من ${digits} أرقام`,
      )
    },
    unknown: say("No country has this code", "Bu kodla bir ülke yok", "لا يوجد بلد بهذا الرمز"),
  }
  const same = { labels, locale: language, home: "TR", autoComplete: "off" }
  return (
    <InLanguage language={language}>
      <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
        <PhoneField
          {...same}
          label={say("Phone", "Teslimat günü aranacak kişinin telefonu", "الهاتف")}
          help={say("For the code when you pay", "Ödeme kodunu bu numaraya göndeririz", "نرسل رمز الدفع إلى هذا الرقم")}
        />
        <PhoneField {...same} label={say("Mobile", "Cep telefonu", "الجوال")} defaultValue="+971501234567" />
        <PhoneField {...same} label={say("Warehouse", "Depo", "المستودع")} defaultValue="+254712345678" />
        <PhoneField {...same} label={say("Office", "Merkez ofis", "المكتب")} defaultValue="+9021255501" />
        <PhoneField
          {...same}
          label={say("Contact", "Yetkili kişi", "جهة الاتصال")}
          defaultValue="+4915123456789"
          error={say(
            "This number belongs to Rhein Chemie Handel",
            "Bu numara Rhein Chemie Handel şirketinin yetkilisine kayıtlı",
            "هذا الرقم مسجل لشركة أخرى",
          )}
        />
        <PhoneField {...same} label={say("Closed", "Değiştirilemez", "مغلق")} defaultValue="+12125550142" disabled />
      </div>
    </InLanguage>
  )
}
