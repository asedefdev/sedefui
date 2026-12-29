"use client"

import { HereAt, LookingOn, type PersonHere, WhoIsHere } from "@/registry/sedef/ui/who-is-here"

export function WhoIsHereStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels = {
    writing: (name: string) => t(`${name} yazıyor`, `${name} is writing`, `${name} يكتب`),
    more: (many: number) => `+${many}`,
  }
  const many: PersonHere[] = Array.from({ length: 14 }, (_, index) => ({
    id: `${index}`,
    name: `${t("Kişi", "Person", "شخص")} ${index + 1}`,
    letters: String.fromCharCode(65 + index),
    at: index > 8 ? "terms" : undefined,
  }))
  const one: PersonHere[] = [
    {
      id: "a",
      name: t("Şükriye Gülçiçek Karaosmanoğlu", "Lena Vogt", "سارة العتيبي"),
      letters: t("ŞK", "LV", "سع"),
      at: "terms",
      isWriting: true,
    },
    {
      id: "b",
      name: t("Defter", "Ledger", "الدفتر"),
      letters: t("D", "L", "د"),
      kind: "agent",
      tone: "sea",
      at: "limit",
      isWriting: true,
    },
  ]
  const rows = [
    { id: "terms", name: t("Ödeme koşulları", "Terms", "الشروط"), value: t("45 gün", "45 days", "45 يومًا") },
    { id: "limit", name: t("Kredi sınırı", "Limit", "الحد"), value: "€120,000" },
  ]
  return (
    <div className="grid max-w-3xl items-start gap-10 text-sm sm:grid-cols-2">
      {[many, one, []].map((people, index) => (
        <WhoIsHere key={index} people={people} labels={labels} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-medium">Marmara Seramik</span>
            <LookingOn />
          </div>
          <div className="rounded-2xl bg-bed p-(--plate-inset)">
            {rows.map(({ id, name, value }) => (
              <div
                key={id}
                className="grid min-h-(--row-height) grid-cols-[minmax(0,1fr)_auto_minmax(0,1.6fr)] items-center gap-3 px-3"
              >
                <span className="truncate text-muted-foreground">{name}</span>
                <span className="font-medium">{value}</span>
                <HereAt place={id} />
              </div>
            ))}
          </div>
        </WhoIsHere>
      ))}
    </div>
  )
}
