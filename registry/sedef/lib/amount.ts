import { latinDigits, minuses, numberIn } from "./masks"

/** Digits as people in every country type them, with the marks of a language between them. */
const plainOf = (locale: string, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale, { ...options, numberingSystem: "latn" })

/** How amounts of a currency are written and typed in a language. With negative, they can also be below zero. */
export function amountsOf(locale: string, currency: string, { negative = false }: { negative?: boolean } = {}) {
  const { maximumFractionDigits: cents = 2 } = plainOf(locale, { style: "currency", currency }).resolvedOptions()
  const point = plainOf(locale)
    .formatToParts(1.5)
    .find(({ type }) => type === "decimal")!.value
  // Some languages write a mark of direction in front of it.
  const minus = plainOf(locale)
    .formatToParts(-1)
    .find(({ type }) => type === "minusSign")!
    .value.slice(-1)
  const whole = plainOf(locale, { useGrouping: "always", maximumFractionDigits: 0 })
  /** Marks between the thousands, and only as many digits behind the point as the currency has. */
  const shape = (text: string) => {
    const [before = "", ...rest] = latinDigits(text)
      .replace(new RegExp(`[^\\d${point}]`, "g"), "")
      .split(point)
    const digits = before.slice(0, 13)
    // A second minus takes the first one away.
    const isNegative = negative && (text.match(minuses)?.length ?? 0) % 2 === 1
    return (
      (isNegative ? minus : "") +
      (digits && whole.format(Number(digits))) +
      (rest.length && cents ? point + rest.join("").slice(0, cents) : "")
    )
  }
  return {
    point,
    /** Such as "-". */
    minus,
    shape,
    valueOf: (text: string) => {
      const plain = text.replace(new RegExp(`[^\\d${point}]`, "g"), "").replace(point, ".")
      if (!/\d/.test(plain)) return null
      // Without a zero that is below zero.
      return Number(plain) * (negative && text.includes(minus) ? -1 : 1) || 0
    },
    /** A price has all its cents, or none. */
    textOf: (value: number | null) =>
      value === null ? "" : shape((Number.isInteger(value) ? String(value) : value.toFixed(cents)).replace(".", point)),
    /** "12.500,50", "12,500.50" and "€ 12 500" are all read right, whatever the language. */
    read: (pasted: string) => {
      const found = numberIn(pasted, point, cents === 3)
      if (!found) return ""
      const { isBelow, whole, part } = found
      // A field holds no more than 13 digits. Cut off, it would be another amount.
      if (whole.replace(/^0+/, "").length > 13) return ""
      return shape((negative && isBelow ? minus : "") + whole + (part === undefined ? "" : point + part))
    },
    /** Such as "€". */
    sign: plainOf(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
      .formatToParts(0)
      .find(({ type }) => type === "currency")!.value,
    /** Such as "Euro". */
    name: new Intl.DisplayNames(locale, { type: "currency" }).of(currency) ?? currency,
  }
}

/** The small parts of the currencies that have a thousand of them. */
const thousandths = (fils: string, baisa: string, millime: string) => ({
  KWD: fils,
  BHD: fils,
  JOD: fils,
  OMR: baisa,
  TND: millime,
})
const alone: Record<string, string> = { cents: "cent", pence: "penny", millimes: "millime" }
const words = {
  en: {
    small:
      "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
        " ",
      ),
    tens: "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" "),
    cents: { TRY: "kuruş", GBP: "pence", ...thousandths("fils", "baisa", "millimes") } as Record<string, string>,
    cent: "cents",
    minus: "minus",
  },
  tr: {
    small: "sıfır bir iki üç dört beş altı yedi sekiz dokuz".split(" "),
    tens: "- on yirmi otuz kırk elli altmış yetmiş seksen doksan".split(" "),
    cents: { TRY: "kuruş", GBP: "peni", ...thousandths("fils", "baisa", "milim") } as Record<string, string>,
    cent: "sent",
    minus: "eksi",
  },
}
function inEnglish(value: number): string {
  const { small, tens } = words.en
  if (value < 20) return small[value]!
  if (value < 100) return tens[Math.floor(value / 10)]! + (value % 10 ? `-${small[value % 10]}` : "")
  for (const [size, name] of [
    [1e12, "trillion"],
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
    [100, "hundred"],
  ] as const) {
    if (value < size) continue
    const rest = value % size
    return `${inEnglish(Math.floor(value / size))} ${name}${rest ? ` ${rest < 100 ? "and " : ""}${inEnglish(rest)}` : ""}`
  }
  return ""
}
function inTurkish(value: number): string {
  const { small, tens } = words.tr
  if (value < 10) return small[value]!
  if (value < 100) return tens[Math.floor(value / 10)]! + (value % 10 ? ` ${small[value % 10]}` : "")
  for (const [size, name] of [
    [1e12, "trilyon"],
    [1e9, "milyar"],
    [1e6, "milyon"],
    [1e3, "bin"],
    [100, "yüz"],
  ] as const) {
    if (value < size) continue
    const [many, rest] = [Math.floor(value / size), value % size]
    // One hundred and one thousand have no "one" before them.
    return `${many === 1 && size <= 1e3 ? "" : `${inTurkish(many)} `}${name}${rest ? ` ${inTurkish(rest)}` : ""}`
  }
  return ""
}

/** A noun as Arabic counts it: دينار واحد, ديناران, ثلاثة دنانير, أحد عشر دينارًا. Where none is given, the first form stays. */
interface Counted {
  one: string
  two: string
  few: string
  many: string
  isFeminine?: boolean
}
const counted = (forms: string, isFeminine = false): Counted => {
  const [one = "", two = one, few = one, many = one] = forms.split(", ")
  return { one, two, few, many, isFeminine }
}
const dinar = (of: string) => counted(`دينار ${of}, ديناران ${of}ان, دنانير ${of}ة, دينارًا ${of}ًا`)
const riyal = (of: string) => counted(`ريال ${of}, ريالان ${of}ان, ريالات ${of}ة, ريالًا ${of}ًا`)
const pound = (of: string) => counted(`جنيه ${of}, جنيهان ${of}ان, جنيهات ${of}ة, جنيهًا ${of}ًا`)
const fils = counted("فلس, فلسان, فلوس, فلسًا")
const hundredth = counted("سنت, سنتان, سنتات, سنتًا")
const piastre = counted("قرش, قرشان, قروش, قرشًا")
/** A currency and its small parts. Only those whose forms are sure stand here. The others get their number. */
const arabicMoney: Record<string, [Counted, Counted]> = {
  KWD: [dinar("كويتي"), fils],
  BHD: [dinar("بحريني"), fils],
  JOD: [dinar("أردني"), fils],
  SAR: [riyal("سعودي"), counted("هللة, هللتان, هللات, هللة", true)],
  QAR: [riyal("قطري"), counted("درهم, درهمان, دراهم, درهمًا")],
  OMR: [riyal("عماني"), counted("بيسة, بيستان, بيسات, بيسة", true)],
  AED: [counted("درهم إماراتي, درهمان إماراتيان, دراهم إماراتية, درهمًا إماراتيًا"), fils],
  EGP: [pound("مصري"), piastre],
  GBP: [pound("إسترليني"), counted("بنس, بنسان, بنسات, بنسًا")],
  USD: [counted("دولار أمريكي, دولاران أمريكيان, دولارات أمريكية, دولارًا أمريكيًا"), hundredth],
  EUR: [counted("يورو, يوروان"), hundredth],
  TRY: [counted("ليرة تركية, ليرتان تركيتان, ليرات تركية, ليرة تركية", true), piastre],
}
const arabicUnits = {
  // A number from three to ten takes the other gender than what it counts.
  masculine: "- - - ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة".split(" "),
  feminine: "- - - ثلاث أربع خمس ست سبع ثماني تسع عشر".split(" "),
}
const arabicTens = "- - عشرون ثلاثون أربعون خمسون ستون سبعون ثمانون تسعون".split(" ")
const arabicHundreds = "- مئة مئتان ثلاثمئة أربعمئة خمسمئة ستمئة سبعمئة ثمانمئة تسعمئة".split(" ")
const arabicSizes: [number, Counted][] = [
  [1e12, counted("تريليون, تريليونان, تريليونات, تريليونًا")],
  [1e9, counted("مليار, ملياران, مليارات, مليارًا")],
  [1e6, counted("مليون, مليونان, ملايين, مليونًا")],
  [1e3, counted("ألف, ألفان, آلاف, ألفًا")],
]
const joined = (parts: string[]) => parts.filter(Boolean).join(" و")

/** From 3 to 99, for something of this gender. */
function belowHundred(value: number, isFeminine = false) {
  const units = isFeminine ? arabicUnits.feminine : arabicUnits.masculine
  if (value <= 10) return units[value]!
  const [ten, one] = [Math.floor(value / 10), value % 10]
  // With ten, one and two agree with what they count, and the others do not. Ten itself always agrees.
  const first = isFeminine ? ["", "إحدى", "اثنتا"] : ["", "أحد", "اثنا"]
  if (ten === 1) return `${first[one] ?? units[one]} ${isFeminine ? "عشرة" : "عشر"}`
  const lead = isFeminine ? ["", "إحدى", "اثنتان"] : ["", "واحد", "اثنان"]
  return joined([lead[one] ?? (isFeminine && one === 8 ? "ثمانٍ" : units[one]!), arabicTens[ten]!])
}
/** From 1 to 999 of something. isHeld: a noun follows at once and holds on to it, so the dual and the accusative lose their end. */
function countArabic(value: number, noun: Counted, isHeld = false) {
  const [hundreds, rest] = [Math.floor(value / 100), value % 100]
  const held = (dual: string) => (isHeld ? dual.replace(/ن$/, "") : dual)
  // Two hundred is held by the noun itself.
  if (rest === 0) return `${hundreds === 2 ? "مئتا" : arabicHundreds[hundreds]} ${noun.one}`
  const last =
    rest === 1
      ? noun.one
      : rest === 2
        ? held(noun.two)
        : `${belowHundred(rest, noun.isFeminine)} ${rest <= 10 ? noun.few : isHeld ? noun.one : noun.many}`
  // A hundred thousand and one thousand: said shorter, it could also be eleven hundred.
  return joined([hundreds ? arabicHundreds[hundreds]! + (rest <= 2 && isSize(noun) ? ` ${noun.one}` : "") : "", last])
}
const isSize = (noun: Counted) => arabicSizes.some(([, one]) => one === noun)
function inArabic(value: number, noun: Counted) {
  if (value === 0) return `صفر ${noun.one}`
  const parts: string[] = []
  let left = value
  for (const [size, name] of arabicSizes) {
    const many = Math.floor(left / size)
    left %= size
    if (many) parts.push(countArabic(many, name, left === 0))
  }
  if (left === 0) return `${joined(parts)} ${noun.one}`
  // One is said for the sake of clearness, since the noun alone would do.
  return joined([...parts, countArabic(left, noun)]) + (left % 100 === 1 ? (noun.isFeminine ? " واحدة" : " واحد") : "")
}

/** An amount in words, such as "Twelve thousand four hundred euros", so that a zero too many is seen. English, Turkish and Arabic are spelled out, Arabic for the currencies it is mostly used with. Other languages get the number with the name of the currency. */
export function amountInWords(value: number, currency: string, locale: string) {
  const { language } = new Intl.Locale(locale)
  const named = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "name" })
  const { maximumFractionDigits: many = 2 } = named.resolvedOptions()
  const size = 10 ** many
  const all = Math.round(Math.abs(value) * size)
  const [whole, part] = [Math.floor(all / size), all % size]
  const isNegative = value < 0 && all > 0
  if (language === "ar" && arabicMoney[currency]) {
    const [money, small] = arabicMoney[currency]
    const text = joined([whole || !part ? inArabic(whole, money) : "", part ? inArabic(part, small) : ""])
    return isNegative ? `سالب ${text}` : text
  }
  if (language !== "en" && language !== "tr") return named.format(value)
  const { cents, cent, minus } = words[language]
  const say = language === "tr" ? inTurkish : inEnglish
  const unit =
    language === "tr"
      ? // Turkish has one form for one and for many. A name of a single word is an ordinary word.
        amountsOf(locale, currency).name.replace(/^\S+$/, (word) => word.toLocaleLowerCase("tr"))
      : new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
          currencyDisplay: "name",
          maximumFractionDigits: 0,
        })
          .formatToParts(whole)
          .find(({ type }) => type === "currency")!.value
  const parts = cents[currency] ?? (many === 2 ? cent : `/ ${size}`)
  const text = `${isNegative ? `${minus} ` : ""}${say(whole)} ${unit}${part ? ` ${language === "tr" ? "" : "and "}${say(part)} ${part === 1 ? (alone[parts] ?? parts) : parts}` : ""}`
  return text[0]!.toLocaleUpperCase(locale) + text.slice(1)
}
