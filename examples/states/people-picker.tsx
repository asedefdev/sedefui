"use client"

import * as React from "react"
import { PeoplePicker, type PeoplePickerProps, type Pickable } from "@/registry/sedef/ui/people-picker"

function One({ first, ...props }: Omit<PeoplePickerProps, "value" | "onValueChange"> & { first: string[] }) {
  const [value, setValue] = React.useState(first)
  return (
    <div className="overflow-hidden rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <PeoplePicker value={value} onValueChange={setValue} {...props} />
    </div>
  )
}

/** Several are chosen, nobody is, only one can be, and the app still reads who there is. */
export function PeoplePickerStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels: PeoplePickerProps["labels"] = {
    placeholder: t("Bir kişi, bir ekip ya da bir agent yazın", "A person, a team or an agent", "شخص أو فريق أو وكيل"),
    another: t("Bir kişi daha ekleyin", "Somebody else", "شخص آخر"),
    chosen: t("seçildi", "chosen", "تم الاختيار"),
    ask: t("Bu seferlik yetki iste", "Ask for the right", "اطلب الصلاحية"),
    remove: (name) => t(`${name} çıksın`, `Remove ${name}`, `إزالة ${name}`),
    able: (able, all) =>
      t(
        `${all} kişiden ${able} kişi bu tutarı imzalayabilir`,
        `${able} of ${all} can sign this`,
        `${able} من ${all} يمكنهم التوقيع`,
      ),
    none: t("Bu adda çalışan kimse yok", "Nobody by that name works here", "لا أحد بهذا الاسم"),
    loading: t("Kimlerin çalıştığına bakılıyor", "Reading who works here", "جارٍ قراءة القائمة"),
  }
  const options: Pickable[] = [
    {
      id: "a",
      name: t("Muhammed Abdurrahman Karaosmanoğlu", "Omar Haddad", "عمر حداد"),
      kind: "person",
      note: t("Avrupa ve Orta Doğu bölgelerinden sorumlu finans müdürü", "Finance director", "المدير المالي"),
      may: t("250.000 €'ya kadar", "up to €250,000", "حتى ٢٥٠٬٠٠٠ يورو"),
    },
    {
      id: "b",
      name: t("Kurumsal finans denetim kurulu", "Finance control", "الرقابة المالية"),
      kind: "team",
      members: [t("Ömer H", "Omar H", "عمر ح"), t("Deniz K", "Deniz K", "دنيز ك"), "Maya B"],
      note: t("5 kişi, ikisi onaylamalı", "5 people, two have to agree", "٥ أشخاص، يكفي اثنان"),
      may: t("250.000 €'ya kadar", "up to €250,000", "حتى ٢٥٠٬٠٠٠ يورو"),
    },
    {
      id: "c",
      name: "Lena Vogt",
      kind: "person",
      note: t("Satın alma ekibi lideri", "Team lead", "قائدة الفريق"),
      blocked: t("yalnızca 10.000 €'ya kadar imzalar", "signs up to €10,000 only", "حتى ١٠٬٠٠٠ يورو فقط"),
      canAsk: true,
    },
    {
      id: "d",
      name: t("Defter", "Ledger", "دفتر"),
      kind: "agent",
      tone: "lagoon",
      note: t("Faturaları siparişlerle karşılaştırır", "Checks invoices", "يراجع الفواتير"),
      blocked: t("bir agent imza atamaz", "an agent cannot sign", "لا يمكن للوكيل التوقيع"),
    },
  ]
  const shared = {
    label: t("Bu satın alma talebini kim onaylasın?", "Who should approve it?", "من يوافق عليه؟"),
    purpose: t("84.000 € için", "for €84,000", "٨٤٬٠٠٠ يورو"),
    locale: arabic ? "ar-EG" : long ? "tr-TR" : "en-GB",
    labels,
    options,
  }
  return (
    <div dir={arabic ? "rtl" : undefined} className="grid items-start gap-6 lg:grid-cols-2">
      <One {...shared} first={["a", "b", "d"]} />
      <One {...shared} first={[]} />
      <One {...shared} first={["a"]} max={1} />
      <One {...shared} first={[]} options={[]} loading />
    </div>
  )
}
