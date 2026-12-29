/** The shape of a number that is always written in the same way. */
export interface Mask {
  /** Keeps only what belongs in it, without spaces. Whatever people paste has to come out right. */
  clean: (text: string) => string
  /** All of it, such as "000 000 00 00". A 0 is a place that is still empty, and everything that is no letter and no digit stands between. It may depend on what is there. */
  shape: (value: string) => string
  /** Whether it is right, once it is complete. Most numbers carry a digit for that. */
  check?: (value: string) => boolean
  /** The country it belongs to, such as "DE", as soon as that is known. */
  country?: (value: string) => string | undefined
}

/** Whether a character is part of the value, and not of the shape. */
export const isValueCharacter = (character: string) => /[\p{L}\p{N}]/u.test(character)
/** Lays a value into its shape, as far as it goes. */
export function layInto(value: string, shape: string) {
  let [text, at] = ["", 0]
  for (const place of shape) {
    if (at >= value.length) break
    text += isValueCharacter(place) ? value[at++] : place
  }
  return text
}

/** Digits in groups, such as "000 000 00 00" or "00/0000". clean may take away what people write before them. */
export function digitsMask(shape: string, more: Pick<Mask, "check"> & { clean?: (digits: string) => string } = {}) {
  const many = shape.replace(/\D/g, "").length
  return {
    clean: (text) => {
      const digits = latinDigits(text).replace(/\D/g, "")
      return (more.clean?.(digits) ?? digits).slice(0, many)
    },
    shape: () => shape,
    check: more.check,
  } satisfies Mask
}
/** Arabic and Persian keyboards have digits of their own. */
export const latinDigits = (text: string) =>
  text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) & 15))

/** A minus, as keyboards and programs write it. */
export const minuses = /[-\u2212\u2010-\u2013\ufe63\uff0d]/g
/** Whether a number is below zero: "-1.250", "EUR-1.250", "(1.250)" and "1.250-" are. In "1.250,-" the dash stands for the cents, in "e-ticket 1.250" for nothing, and in "1.250 - rent" it parts two things. */
const isBelow = (text: string) =>
  /^[^\d(]*\([^()\d]*\d[^()]*\)\D*$/.test(text) ||
  /^\D*(?:(?<!\p{L})-|-(?!\p{L}))\D*\d/u.test(text) ||
  /\d-(?!\p{Ll})\D*$/u.test(text) ||
  /\d\s+-\s*(?:\p{Sc}|\p{Lu}{2,3})?\s*$/u.test(text)

/**
 * Finds the one number in what somebody typed or copied, whatever the marks between its digits are. All fields for amounts read with it,
 * so that the same text is the same amount everywhere. point is the mark that the language puts before the cents. isFine says that three
 * digits can stand behind it, as with a dinar, or with a number that is no money. Nothing is found in two numbers, such as "2 x 1,250".
 */
export function numberIn(text: string, point: string, isFine: boolean) {
  const all = latinDigits(text).replace(minuses, "-").trim()
  const start = all.search(/\d/)
  if (start < 0) return undefined
  const gaps = all.split(/\d+/).slice(1, -1)
  if (
    gaps.some((gap) =>
      /[^.,\u066b\u066c\u060c'\u2019`\u00b4_ \u00a0\u2000-\u200f\u202a-\u202f\u061c\u2066-\u2069]/.test(gap),
    )
  )
    return undefined
  // The point in "Fr. 1250" ends a word, and the one in "€.50" stands before cents.
  const hasNoWhole = /(?:^|[\s\p{Sc}(+-])[.,\u066b]$/u.test(all.slice(0, start))
  const body = all
    .slice(hasNoWhole ? start - 1 : start)
    .replace(/[^\d.,\u066b]/g, "")
    // A comma or a point that stands at the end parts nothing yet.
    .replace(/(?<![.,\u066b])[.,\u066b]+$/, "")
  // The Arabic mark says itself that it stands before the cents.
  const isSure = body.includes("\u066b")
  const digits = isSure ? body.replace(/[.,]/g, "").replace("\u066b", ".") : body
  const last = Math.max(digits.lastIndexOf("."), digits.lastIndexOf(","))
  const [before, behind] = [digits.slice(0, last), digits.slice(last + 1)]
  const mark = digits[last]
  const isPoint =
    last >= 0 &&
    (isSure ||
      // The same mark twice parts thousands, and two kinds of marks leave no doubt.
      (!before.includes(mark!) &&
        (/[.,]/.test(before) ||
          // One mark before three digits is what the language makes of it, if so many can stand there. If not, it parts thousands.
          !(/^[1-9]\d{0,2}$/.test(before) && behind.length === 3) ||
          (isFine && mark === point))))
  const plain = (some: string) => some.replace(/\D/g, "")
  return {
    isBelow: isBelow(all),
    whole: plain(isPoint ? before : digits),
    /** Nothing where no point is. */
    part: isPoint ? plain(behind) : undefined,
  }
}

/** How long an IBAN is in each country of the registry. */
const lengths: Record<string, number> = Object.fromEntries(
  "AD24 AE23 AL28 AT20 AZ28 BA20 BE16 BG22 BH22 BR29 BY28 CH21 CR22 CY28 CZ24 DE22 DK18 DO28 EE20 EG29 ES24 FI18 FO18 FR27 GB22 GE22 GI23 GL18 GR27 GT28 HR21 HU28 IE22 IL23 IQ23 IS26 IT27 JO30 KW30 KZ20 LB28 LC32 LI21 LT20 LU20 LV21 LY25 MC27 MD24 ME22 MK19 MR27 MT31 MU30 NL18 NO15 PK24 PL28 PS29 PT25 QA29 RO24 RS22 SA24 SC31 SE24 SI19 SK24 SM27 ST25 SV28 TL23 TN24 TR26 UA29 VA22 VG24 XK20"
    .split(" ")
    .map((one) => [one.slice(0, 2), Number(one.slice(2))]),
)
const countryOf = (value: string) => (value.slice(0, 2) in lengths ? value.slice(0, 2) : undefined)

/** An IBAN. Its length follows from the country, and its two check digits find a wrong digit and two that were swapped. home is the country whose shape stands there before anything is typed. */
export const ibanMask = (home: string): Mask => ({
  clean: (text) => {
    const all = latinDigits(text)
      .toUpperCase()
      .replace(/^\s*IBAN[\s:]*/, "")
      .replace(/[^A-Z0-9]/g, "")
    const letters = all.slice(0, 2).replace(/\d/g, "")
    return (letters + (letters.length === 2 ? all.slice(2) : "")).slice(0, lengths[countryOf(letters) ?? ""] ?? 34)
  },
  shape: (value) => {
    const country = countryOf(value) ?? home
    return country.padEnd(lengths[country] ?? 34, "0").replace(/(.{4})(?=.)/g, "$1 ")
  },
  country: countryOf,
  check: (value) => {
    if (!countryOf(value)) return false
    let rest = 0
    const moved = value.slice(4) + value.slice(0, 4)
    for (const digit of moved.replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55)))
      rest = (rest * 10 + Number(digit)) % 97
    return rest === 1
  },
})

/** A mobile number of Türkiye, without what stands before it: "+90 532", "0532" and "532" are the same. */
export const turkishMobileMask: Mask = digitsMask("000 000 00 00", {
  clean: (digits) => digits.replace(/^(?:0090|90|0)(?=5)/, ""),
  check: (value) => value.startsWith("5"),
})
/** The identity number of a person in Türkiye. Its last two digits are worked out from the others. */
export const turkishIdentityMask: Mask = digitsMask("000 000 000 00", {
  check: (value) => {
    const all = [...value].map(Number)
    const sum = (from: number) =>
      all.slice(0, 9).reduce((total, one, index) => total + (index % 2 === from ? one : 0), 0)
    const tenth = (((sum(0) * 7 - sum(1)) % 10) + 10) % 10
    return all[0] !== 0 && tenth === all[9] && all.slice(0, 10).reduce((total, one) => total + one, 0) % 10 === all[10]
  },
})
