"use client"

import { type LevelOption, LevelSelect, type LevelSelectLabels } from "@/registry/sedef/ui/level-select"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** Empty, chosen, refused, closed, and one with a hundred thousand accounts. */
export function LevelSelectStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const options: LevelOption[] = [
    { id: "1", name: say("Current assets", "Bir yıl içinde paraya dönecek dönen varlıklar", "الأصول المتداولة") },
    { id: "10", name: say("Cash and banks", "Kasa, bankalar ve eldeki çekler", "النقد والبنوك"), parent: "1" },
    { id: "102", name: say("Banks", "Bankalardaki vadesiz hesaplar", "البنوك"), parent: "10", note: "102" },
    {
      id: "102.01",
      name: say("Rhein Bank, euro", "Rhein Bank Mannheim şubesi, avro hesabı", "بنك الراين، يورو"),
      parent: "102",
      note: "102.01",
    },
    {
      id: "102.02",
      name: say("Loire Crédit", "Loire Crédit Nantes şubesi", "لوار كريدي"),
      parent: "102",
      note: "102.02",
      blocked: say("closed in March", "Mart ayında kapatıldı", "أُغلق في مارس"),
    },
    { id: "7", name: say("Costs", "Giderler", "التكاليف") },
    { id: "770", name: say("Audit", "Denetim ve danışmanlık", "التدقيق"), parent: "7", note: "770" },
  ]
  const many: LevelOption[] = Array.from({ length: 100_000 }, (_, at) => ({
    id: `a${at + 1}`,
    name: say(`Account ${at + 1}`, `Hesap ${at + 1}`, `حساب ${at + 1}`),
    parent: at < 10 ? undefined : `a${Math.floor(at / 10)}`,
  }))
  const labels: LevelSelectLabels = {
    placeholder: say("Choose an account", "Hesap seçin", "اختر حسابًا"),
    top: say("All accounts", "Bütün hesaplar", "كل الحسابات"),
    search: say("Name or number", "Hesap adı ya da numarası", "الاسم أو الرقم"),
    inside: (many) => many,
    found: (many) => say(`${many} found in all levels`, `Bütün katlarda ${many} hesap bulundu`, `وُجد ${many}`),
    none: say("No account has this name", "Bu ad ya da numarayla hesap yok", "لا يوجد حساب بهذا الاسم"),
    lowest: say(
      "Only an account at the lowest level can be booked on",
      "Yalnızca en alttaki hesaplara kayıt yapılabilir, üsttekiler toplam gösterir",
      "يمكن القيد على أدنى مستوى فقط",
    ),
  }
  const same = { options, labels, locale: language }
  return (
    <InLanguage language={language}>
      <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
        <LevelSelect
          {...same}
          label={say("Account", "Faturanın işleneceği hesap", "الحساب")}
          help={say("Where the invoice is booked", "Fatura onaylanınca buraya işlenir", "حيث تُقيَّد الفاتورة")}
        />
        <LevelSelect {...same} label={say("Chosen", "Seçilmiş", "تم الاختيار")} defaultValue="102.01" />
        <LevelSelect
          {...same}
          label={say("Refused", "Uygun değil", "مرفوض")}
          defaultValue="102.02"
          error={say(
            "This account was closed in March",
            "Bu hesap mart ayında kapatıldı, başka bir hesap seçin",
            "أُغلق هذا الحساب في مارس",
          )}
        />
        <LevelSelect {...same} label={say("Closed", "Değiştirilemez", "مغلق")} defaultValue="770" disabled />
        <LevelSelect {...same} label={say("100,000 accounts", "100.000 hesap", "100,000 حساب")} options={many} />
        <LevelSelect {...same} label={say("Nothing there", "Hesap yok", "لا شيء")} options={[]} />
      </div>
    </InLanguage>
  )
}
