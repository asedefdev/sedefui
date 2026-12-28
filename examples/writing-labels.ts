import type { EditorLabels } from "@/registry/sedef/ui/editor"
import { type Language, speak } from "./language"

export function labelsOf(language: Language): EditorLabels {
  const t = speak(language)
  const number = new Intl.NumberFormat({ en: "en", tr: "tr", ar: "ar-EG" }[language]).format
  const count = (count: number) =>
    t(
      count === 1 ? "1 suggestion" : `${count} suggestions`,
      `${count} öneri`,
      count === 1 ? "اقتراح واحد" : count === 2 ? "اقتراحان" : `${number(count)} اقتراحات`,
    )
  return {
    bold: t("Bold", "Kalın", "غامق"),
    italic: t("Italic", "İtalik", "مائل"),
    heading: t("Heading", "Başlık", "عنوان"),
    list: t("List", "Liste", "قائمة"),
    tools: t("Selected words", "Seçili metin", "النص المحدد"),
    people: t("People", "Kişiler", "الأشخاص"),
    move: t(
      "Move. Alt and the arrow keys move it, too",
      "Taşı. Alt ve ok tuşlarıyla da taşınır",
      "انقل. يمكن النقل أيضًا بمفتاح Alt والأسهم",
    ),
    written: t("Written by agents", "Agent'ın yazdıkları", "ما كتبه الوكيل"),
    wrote: (author, approvedBy) =>
      t(
        `${author.name} wrote this sentence${approvedBy ? `, ${approvedBy.id === "you" ? "you" : approvedBy.name} approved it` : ""}`,
        `Bu cümleyi ${author.id === "you" ? "sen yazdın" : `${author.name} yazdı`}${approvedBy ? `, ${approvedBy.id === "you" ? "sen onayladın" : `${approvedBy.name} onayladı`}` : ""}`,
        `كتب هذه الجملة: ${author.name}${approvedBy ? `، ووافق: ${approvedBy.name}` : ""}`,
      ),
    open: (all) => (all ? count(all) : t("No suggestions", "Öneri yok", "لا اقتراحات")),
    accepted: t("Accepted", "Kabul ettin", "قبلت الاقتراح"),
    refused: t("Refused", "Geri çevirdin", "رفضت الاقتراح"),
    undo: t("Undo", "Geri al", "تراجع"),
    looking: t("Looking at the sentence", "Cümleye bakıyor", "ينظر في الجملة"),
    failed: t(
      "I could not look at it. Please try again",
      "Bakamadım, bir daha dener misin?",
      "لم أتمكن من النظر فيها، حاول مرة أخرى",
    ),
    suggestions: {
      title: count,
      accept: t("Accept", "Kabul et", "قبول"),
      refuse: t("Refuse", "Geri çevir", "رفض"),
      previous: t("Previous", "Önceki", "السابق"),
      next: t("Next", "Sonraki", "التالي"),
      position: (at, all) => `${number(at)} / ${number(all)}`,
      change: (old, next) => t(`“${old}” becomes “${next}”`, `“${old}” yerine “${next}”`, `«${next}» بدلًا من «${old}»`),
    },
  }
}
