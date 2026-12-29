"use client"

import { ColorField, type ColorFieldLabels } from "@/registry/sedef/ui/color-field"
import { speak } from "../language"
import { type Asked, InLanguage, languageOf } from "./in-language"

/** Empty, readable, hard to read, dark words, refused and closed. */
export function ColorFieldStates(asked: Asked) {
  const language = languageOf(asked)
  const say = speak(language)
  const labelsFor = (words: string): ColorFieldLabels => ({
    pick: say("Pick a color", "Renk seçin", "اختر لونًا"),
    area: say("Strength and lightness", "Doygunluk ve açıklık", "القوة والسطوع"),
    areaAt: (strength, lightness) =>
      say(
        `Strength ${strength}, lightness ${lightness}`,
        `Doygunluk ${strength}, açıklık ${lightness}`,
        `القوة ${strength}، السطوع ${lightness}`,
      ),
    hue: say("Hue", "Renk tonu", "درجة اللون"),
    readable: (ratio) =>
      say(
        `${words} words can be read on it, ${ratio} to 1`,
        `Üzerindeki ${words} yazı rahatça okunur, oran ${ratio}`,
        `يمكن قراءة النص ${words} عليه، ${ratio}`,
      ),
    unreadable: (ratio) =>
      say(
        `${words} words are hard to read on it, ${ratio} to 1`,
        `Üzerindeki ${words} yazı zor okunur, oran ${ratio}`,
        `تصعب قراءة النص ${words} عليه، ${ratio}`,
      ),
    readableArea: say(`${words} words can be read here`, `Burada ${words} yazı okunur`, `النص ${words} مقروء هنا`),
    wrong: say(
      "This is not a color such as #1d5fae",
      "Bu bir renk değil. #1d5fae gibi bir değer yazın",
      "هذا ليس لونًا",
    ),
  })
  const same = { labels: labelsFor(say("White", "beyaz", "الأبيض")), locale: language }
  return (
    <InLanguage language={language}>
      <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
        <ColorField
          {...same}
          label={say("No color yet", "Kurumunuzun rengi", "لا لون بعد")}
          help={say("As in your logo", "Logonuzdaki gibi, mektupların başında durur", "كما في شعارك")}
        />
        <ColorField {...same} label={say("Readable", "Okunur", "مقروء")} defaultValue="#1d5fae" />
        <ColorField {...same} label={say("Hard to read", "Zor okunur", "صعب القراءة")} defaultValue="#f0a020" />
        <ColorField
          {...same}
          label={say("Dark words", "Koyu yazı için", "نص داكن")}
          labels={labelsFor(say("Dark", "koyu", "الداكن"))}
          words="#14161b"
          defaultValue="#7a4dc4"
        />
        <ColorField
          {...same}
          label={say("Refused", "Uygun değil", "مرفوض")}
          defaultValue="#b3122b"
          error={say(
            "In your letters red means a reminder",
            "Mektuplarınızda kırmızı hatırlatma anlamına geliyor, başka bir renk seçin",
            "الأحمر في رسائلكم يعني تذكيرًا",
          )}
        />
        <ColorField {...same} label={say("Closed", "Değiştirilemez", "مغلق")} defaultValue="#2f6b4f" disabled />
      </div>
    </InLanguage>
  )
}
