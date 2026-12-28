"use client"

import * as React from "react"
import { LinkIcon, MailIcon } from "@/registry/sedef/lib/more-icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import {
  DecisionActions,
  DecisionAgent,
  DecisionCard,
  DecisionChange,
  DecisionChanges,
  DecisionContent,
  DecisionOutcome,
  DecisionPicture,
  DecisionReason,
  type DecisionState,
  DecisionTitle,
} from "@/registry/sedef/ui/decision-card"
import { Usage } from "@/registry/sedef/ui/usage"
import { looks } from "./agents"
import { type Language, languages } from "./language"

export const wait = () => new Promise((resolve) => setTimeout(resolve, 700))
/** A drawing for the examples, as the address of a picture. */
export const svg = (width: number, height: number, inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="sans-serif">${inside}</svg>`)}`
/** The browser of the assistant, with a form that is filled in. */
const screen = svg(
  1280,
  800,
  `<rect width="1280" height="800" fill="#f4f5f7"/><rect width="1280" height="64" fill="#fff"/><circle cx="48" cy="32" r="12" fill="#2f5d62"/><text x="76" y="39" font-size="20" fill="#1d1f24">Marmara Tours</text><rect x="320" y="112" width="640" height="600" rx="20" fill="#fff"/><text x="368" y="176" font-size="30" font-weight="600" fill="#1d1f24">Request a group offer</text>${[
    "Name|Ada Lovelace",
    "People|14",
    "Date|18 January 2027",
  ]
    .map((line, index) => {
      const [label, value] = line.split("|")
      return `<text x="368" y="${236 + index * 104}" font-size="17" fill="#6b7078">${label}</text><rect x="368" y="${250 + index * 104}" width="544" height="54" rx="12" fill="#eceef1"/><text x="388" y="${284 + index * 104}" font-size="19" fill="#1d1f24">${value}</text>`
    })
    .join(
      "",
    )}<rect x="368" y="586" width="180" height="58" rx="29" fill="#2f5d62"/><text x="458" y="622" text-anchor="middle" font-size="19" fill="#fff">Send</text>`,
)

/** A personal assistant: what it is about to send, and how much of the month is used. */
export function useAssistant(language: Language = "en") {
  const t = (en: string, tr: string, ar: string) => ({ en, tr, ar })[language]
  const { locale } = languages[language]
  const face = (
    <Avatar kind="agent" {...looks.desk} size="sm">
      <AvatarFallback>De</AvatarFallback>
    </Avatar>
  )
  const name = t("Desk", "Masa", "مكتب")

  const [states, setStates] = React.useState<Record<string, DecisionState>>({})
  const email = t(
    "Hello Selin,\n\nthank you for the offer. We are 14 people and would like to come on 18 January, by bus, and leave on the evening of the 20th.\n\nThree things are still open:\n\n1. Two of us do not eat meat. Is there something for them on both evenings?\n2. We need a quiet room for three hours on the 19th, from 09:00 to 12:00, with a screen.\n3. Can we pay in two parts, the first one now and the second one when we leave?\n\nIf all of this works, please send the contract to this address. We will sign it on the same day.\n\nBest regards\nAda",
    "Merhaba Selin Hanım,\n\nteklifiniz için teşekkürler. 14 kişiyiz, 18 Ocak'ta otobüsle gelip 20'si akşamı ayrılmak istiyoruz.\n\nÜç konu hâlâ açık:\n\n1. İki kişi et yemiyor. İki akşam için de onlara uygun bir şey var mı?\n2. Ayın 19'unda 09.00 ile 12.00 arasında, ekranı olan sessiz bir odaya ihtiyacımız var.\n3. Ödemeyi iki parçada yapabilir miyiz, ilkini şimdi, ikincisini ayrılırken?\n\nHepsi uygunsa sözleşmeyi bu adrese gönderir misiniz? Aynı gün imzalarız.\n\nSaygılarımla\nAda",
    "مرحبًا سيلين،\n\nشكرًا على العرض. نحن 14 شخصًا ونود الوصول بالحافلة في 18 يناير والمغادرة مساء يوم 20.\n\nبقيت ثلاثة أمور:\n\n1. اثنان منا لا يأكلان اللحم. هل يوجد ما يناسبهما في المساءين؟\n2. نحتاج إلى غرفة هادئة فيها شاشة يوم 19 من الساعة 9 إلى 12.\n3. هل يمكننا الدفع على جزأين، الأول الآن والثاني عند المغادرة؟\n\nإذا كان كل ذلك مناسبًا فأرسلوا العقد إلى هذا العنوان وسنوقعه في اليوم نفسه.\n\nمع التحية\nآدا",
  )
  const decision = (kind: "email" | "form" | "command", first: DecisionState = "waiting", src = screen) => {
    const state = states[kind] ?? first
    const [title, reason, label, confirm, done] = {
      email: [
        t(
          "Send this email to Marmara Tours?",
          "Bu e-postayı Marmara Tur'a göndereyim mi?",
          "هل أرسل هذه الرسالة إلى مرمرة للسياحة؟",
        ),
        t("You asked me to answer their offer.", "Tekliflerine cevap vermemi istedin.", "طلبت مني الرد على عرضهم."),
        t("The email", "E-posta", "الرسالة"),
        t("Send the email", "E-postayı gönder", "أرسل الرسالة"),
        t("Sent", "Gönderildi", "أُرسلت"),
      ],
      form: [
        t("Send this form?", "Bu formu göndereyim mi?", "هل أرسل هذا النموذج؟"),
        t(
          "The offer needs a date and the number of people.",
          "Teklif için tarih ve kişi sayısı gerekiyor.",
          "يحتاج العرض إلى تاريخ وعدد الأشخاص.",
        ),
        t("What is in the form", "Formdakiler", "محتوى النموذج"),
        t("Send the form", "Formu gönder", "أرسل النموذج"),
        t("Sent", "Gönderildi", "أُرسل"),
      ],
      command: [
        t("Run this command?", "Bu komutu çalıştırayım mı?", "هل أشغّل هذا الأمر؟"),
        t("It makes the photos smaller.", "Fotoğrafları küçültür.", "يصغّر الصور."),
        t("The command", "Komut", "الأمر"),
        t("Run it", "Çalıştır", "شغّله"),
        t("Run", "Çalıştırıldı", "شُغّل"),
      ],
    }[kind]
    const decide = (next: DecisionState) => async () => {
      await wait()
      setStates((old) => ({ ...old, [kind]: next }))
    }
    return (
      <DecisionCard kind="approve" state={state}>
        <DecisionAgent face={face} aside={t("Just now", "Şimdi", "الآن")}>
          {name}
        </DecisionAgent>
        <DecisionTitle level={2}>{title}</DecisionTitle>
        <DecisionReason>{reason}</DecisionReason>
        {kind !== "command" && (
          <DecisionChanges>
            <DecisionChange icon={kind === "email" ? <MailIcon /> : <LinkIcon />}>
              {kind === "email" ? "offers@example.com" : "tours.example.com"}
            </DecisionChange>
          </DecisionChanges>
        )}
        {kind === "form" && (
          <DecisionPicture
            src={src}
            alt={t("The screen of the assistant", "Asistanın ekranı", "شاشة المساعد")}
            openLabel={t("Enlarge", "Büyüt", "تكبير")}
            closeLabel={t("Close", "Kapat", "إغلاق")}
            missingLabel={t("The picture could not be loaded.", "Resim yüklenemedi.", "تعذّر تحميل الصورة.")}
          />
        )}
        <DecisionContent label={label!} code={kind === "command"} moreLabel={t("More", "Devamı", "المزيد")}>
          {
            {
              email,
              form: t(
                "Name: Ada Lovelace\nPeople: 14\nDate: 18 January 2027",
                "Ad: Ada Lovelace\nKişi: 14\nTarih: 18 Ocak 2027",
                "الاسم: آدا لوفلايس\nالأشخاص: 14\nالتاريخ: 18 يناير 2027",
              ),
              command:
                "find ~/Pictures/2026 -name '*.jpg' -size +4M -print0 | xargs -0 mogrify -resize 2400x2400 -quality 85",
            }[kind]
          }
        </DecisionContent>
        <DecisionActions
          confirmLabel={confirm!}
          onConfirm={decide("approved")}
          declineLabel={t("Do not", "Yapma", "لا تفعل")}
          onDecline={decide("declined")}
        />
        <DecisionOutcome>
          {state === "declined" ? t("Nothing was done", "Hiçbir şey yapılmadı", "لم يحدث شيء") : done}
        </DecisionOutcome>
      </DecisionCard>
    )
  }

  const bots = [
    ["desk", name, "De"],
    ["news", t("Newsroom", "Haberler", "الأخبار"), "Ne"],
    ["home", t("Home", "Ev", "المنزل"), "Ho"],
    ["trips", t("Trips", "Geziler", "الرحلات"), "Tr"],
  ] as const
  const usage = (value: number, shares: number[]) => (
    <Usage
      period={t("This month", "Bu ay", "هذا الشهر")}
      reset={t("Starts again on the first of the month.", "Her ayın birinde sıfırlanır.", "يبدأ من جديد في أول الشهر.")}
      value={value}
      locale={locale}
      labels={{
        near: t("Almost used up", "Az kaldı", "أوشك على النفاد"),
        over: t("Used up", "Hakkın bitti", "نفد"),
        empty: t("Nothing used yet.", "Bu ay henüz kullanmadın.", "لم يُستخدم شيء بعد."),
      }}
      parts={shares.map((share, index) => {
        const bot = bots[index]
        return bot
          ? {
              id: bot[0],
              name: bot[1],
              face: (
                <Avatar kind="agent" {...looks[bot[0]]} size="sm">
                  <AvatarFallback>{bot[2]}</AvatarFallback>
                </Avatar>
              ),
              value: share,
            }
          : { id: "gone", name: t("Deleted assistants", "Silinen asistanlar", "مساعدون محذوفون"), value: share }
      })}
    />
  )
  return { t, locale, face, name, decision, usage }
}
