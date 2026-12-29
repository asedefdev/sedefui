"use client"

import * as React from "react"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { type Mentionable, MentionInput, MentionText } from "@/registry/sedef/ui/mention"

const face = (letters: string, agent = false) => (
  <Avatar size="sm" kind={agent ? "agent" : "person"} tone={agent ? "sea" : undefined}>
    <AvatarFallback>{letters}</AvatarFallback>
  </Avatar>
)

export function MentionStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const people: (Mentionable & { href?: string })[] = [
    {
      id: "a",
      name: t("Şükriye Gülçiçek Karaosmanoğlu", "Lena Vogt", "سارة العتيبي"),
      note: t("Muhasebe ve mali işler", "Accounts", "الحسابات"),
      face: face(t("ŞK", "LV", "سع")),
      href: "#a",
    },
    { id: "b", name: t("Defter", "Ledger", "الدفتر"), face: face(t("D", "L", "د"), true), href: "#b" },
    {
      id: "c",
      name: t("İnci Işık", "Inês Duarte", "ليلى حداد"),
      blocked: t("faturaları göremiyor", "cannot see invoices", "لا ترى الفواتير"),
      face: face(t("İI", "ID", "لح")),
    },
    { id: "d", name: t("Stok", "Stock", "المخزون") },
  ]
  const [a, b, c, d] = people.map(({ name }) => name)
  const text = t(
    `@${a} plakalardan birinin köşesi eğilmiş, @${b} tutarı yeniden hesaplasın. @${c} fotoğrafları gönderdi, @${d} de saydı. @Kimse bu adı taşımıyor.`,
    `@${a} the corner of one plate is bent, @${b} should work out the amount again. @${c} has the photos, and @${d} has counted. @Nobody is called that.`,
    `@${a} زاوية إحدى الصفائح منحنية، وعلى @${b} إعادة حساب المبلغ. لدى @${c} الصور.`,
  )
  const [value, setValue] = React.useState(text)
  const [empty, setEmpty] = React.useState("")
  const status = (told: Mentionable[], blocked: Mentionable[]) =>
    t(
      `${told.length} kişi haber alacak, ${blocked.length} kişi almayacak`,
      `${told.length} will be told, ${blocked.length} will not`,
      `سيصل الخبر إلى ${told.length}، ولن يصل إلى ${blocked.length}`,
    )
  const list = t("Kişiler ve ajanlar", "People and agents", "الأشخاص والوكلاء")
  const same = { people, listLabel: list, "aria-label": t("Yorum", "Comment", "تعليق") }
  return (
    <div className="grid max-w-3xl items-start gap-8 text-sm sm:grid-cols-2">
      <MentionInput {...same} value={value} onValueChange={setValue} status={status} />
      <p className="leading-relaxed text-pretty">
        <MentionText text={text} people={people} />
      </p>
      <MentionInput
        {...same}
        value={empty}
        onValueChange={setEmpty}
        placeholder={t("Bir yorum yazın, @ ile birini çağırın", "Write a comment", "اكتب تعليقًا")}
        status={status}
      />
      <MentionInput {...same} value={text} onValueChange={() => {}} disabled />
      <p className="text-2xl leading-tight font-medium text-pretty">
        <MentionText text={text} people={people} />
      </p>
    </div>
  )
}
