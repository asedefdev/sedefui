import { isValueCharacter, latinDigits, layInto } from "./masks"

/** The code of every country, and how a number begins there where several countries share one. The first of those has no beginning of its own. */
const codes =
  "AD376 AE971 AF93 AG1-268 AI1-264 AL355 AM374 AO244 AR54 AS1-684 AT43 AU61 AW297 AZ994 BA387 BB1-246 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BM1-441 BN673 BO591 BR55 BS1-242 BT975 BW267 BY375 BZ501 CA1-204,226,236,249,250,257,263,289,306,343,354,365,367,368,382,403,416,418,428,431,437,438,450,468,474,506,514,519,548,579,581,584,587,604,613,639,647,672,683,705,709,742,753,778,780,782,807,819,825,867,873,879,902,905,942 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CY357 CZ420 DE49 DJ253 DK45 DM1-767 DO1-809,829,849 DZ213 EC593 EE372 EG20 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1-473 GE995 GF594 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1-671 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IN91 IQ964 IR98 IS354 IT39 JM1-658,876 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1-869 KP850 KR82 KW965 KY1-345 KZ7-6,7 LA856 LB961 LC1-758 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1-670 MQ596 MR222 MS1-664 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NC687 NE227 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1-787,939 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SI386 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1-721 SY963 SZ268 TC1-649 TD235 TG228 TH66 TJ992 TL670 TM993 TN216 TO676 TR90 TT1-868 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VC1-784 VE58 VG1-284 VI1-340 VN84 VU678 WF681 WS685 XK383 YE967 YT262-269,639 ZA27 ZM260 ZW263"
const known = new Map(
  codes.split(" ").map((one) => {
    const [code = "", starts] = one.slice(2).split("-")
    return [one.slice(0, 2), { code, starts: starts?.split(",") ?? [] }]
  }),
)

/** How numbers are written in a country, without its code. */
interface Way {
  least: number
  most: number
  /** What people there write before a number, and what falls away behind the code. */
  trunk: string
  /** How a number begins, and its shape. A 0 is a digit. The first one stands there while the field is empty. */
  shapes: [start: RegExp, shape: string][]
}
/** Lengths are "10" or "6-11". A shape without a beginning is for all the others, so it comes last. */
const way = (lengths: string, trunk: string, ...shapes: (string | [start: RegExp, shape: string])[]): Way => {
  const [least = 0, most = least] = lengths.split("-").map(Number)
  return { least, most, trunk, shapes: shapes.map((one) => (typeof one === "string" ? [/^/, one] : one)) }
}
const northAmerica = way("10", "1", "000-000-0000")
const bigCities = /^(?:[2-9]\d1|20[238]|21[24]|228|234|335|34[05]|3[5-9]5|906)/

/** The countries whose way of writing is known. A number from anywhere else stays as it was typed. */
const ways: Record<string, Way> = {
  AE: way("8-9", "0", [/^5/, "00 000 0000"], "0 000 0000"),
  AT: way("7-13", "0", [/^6/, "000 0000000"], [/^1/, "0 0000000"], "0000 000000"),
  AU: way("9", "0", [/^4/, "000 000 000"], "0 0000 0000"),
  AZ: way("9", "0", "00 000 00 00"),
  BE: way("8-9", "0", [/^4[5-9]/, "000 00 00 00"], [/^[2349]/, "0 000 00 00"], "00 00 00 00"),
  BG: way("7-9", "0", [/^[89]/, "00 000 0000"], [/^2/, "0 000 0000"], "00 000 000"),
  BR: way("10-11", "0", [/^\d\d9/, "00 00000-0000"], "00 0000-0000"),
  CA: northAmerica,
  CH: way("9", "0", "00 000 00 00"),
  CN: way("10-11", "0", [/^1/, "000 0000 0000"], [/^2/, "00 0000 0000"], "000 0000 0000"),
  CY: way("8", "", "00 000000"),
  CZ: way("9", "", "000 000 000"),
  DE: way(
    "6-11",
    "0",
    [/^1[5-7]/, "000 00000000"],
    [/^(?:[34]0|69|89)/, "00 00000000"],
    [bigCities, "000 0000000"],
    "0000 000000",
  ),
  DK: way("8", "", "00 00 00 00"),
  EE: way("7-8", "", [/^5/, "0000 0000"], "000 0000"),
  EG: way("8-10", "0", [/^1/, "00 0000 0000"], [/^[23]/, "0 0000 0000"], "00 0000000"),
  ES: way("9", "", "000 00 00 00"),
  FI: way("6-10", "0", [/^(?:4|50)/, "00 0000000"], [/^9/, "0 00000000"], "00 0000000"),
  FR: way("9", "0", "0 00 00 00 00"),
  GB: way(
    "9-10",
    "0",
    [/^7/, "0000 000000"],
    [/^2/, "00 0000 0000"],
    [/^(?:1\d1|11|[389])/, "000 000 0000"],
    "0000 000000",
  ),
  GE: way("9", "0", "000 00 00 00"),
  GR: way("10", "", [/^2[2-8]/, "0000 000000"], [/^2/, "00 0000 0000"], "000 000 0000"),
  HK: way("8", "", "0000 0000"),
  HR: way("8-9", "0", [/^9/, "00 000 0000"], [/^1/, "0 0000 000"], "00 000 000"),
  HU: way("8-9", "06", [/^[2357]0/, "00 000 0000"], [/^1/, "0 000 0000"], "00 000 000"),
  IE: way("7-9", "0", [/^8/, "00 000 0000"], [/^1/, "0 000 0000"], "00 000 0000"),
  IL: way("8-9", "0", [/^[57]/, "00-000-0000"], "0-000-0000"),
  IN: way("10", "0", "00000 00000"),
  IS: way("7", "", "000 0000"),
  // The 0 of a landline belongs to the number there.
  IT: way("6-11", "", [/^3/, "000 000 0000"], [/^0[26]/, "00 0000 0000"], "000 000 0000"),
  JO: way("8-9", "0", [/^7/, "0 0000 0000"], "0 000 0000"),
  JP: way("9-10", "0", [/^[5-9]0/, "00-0000-0000"], [/^[36]/, "0-0000-0000"], "00-000-0000"),
  KR: way("8-10", "0", [/^1/, "00-0000-0000"], [/^2/, "0-0000-0000"], "00-000-0000"),
  KW: way("8", "", "0000 0000"),
  KZ: way("10", "8", "000 000 00 00"),
  LT: way("8", "0", "000 00000"),
  LU: way("6-9", "", [/^6/, "000 000 000"], "00 00 00 00"),
  LV: way("8", "", "00 000 000"),
  MA: way("9", "0", "000-000000"),
  MT: way("8", "", "0000 0000"),
  MX: way("10", "", [/^(?:33|55|56|81)/, "00 0000 0000"], "000 000 0000"),
  NL: way(
    "9",
    "0",
    [/^6/, "0 00000000"],
    [/^(?:1[035]|2[0346]|3[03568]|4[0356]|5[0358]|7\d|8[58])/, "00 000 0000"],
    "000 000 000",
  ),
  NO: way("8", "", [/^[49]/, "000 00 000"], "00 00 00 00"),
  PL: way("9", "", "000 000 000"),
  PT: way("9", "", "000 000 000"),
  QA: way("8", "", "0000 0000"),
  RO: way("9", "0", "000 000 000"),
  RS: way("8-9", "0", "00 0000000"),
  RU: way("10", "8", "000 000-00-00"),
  SA: way("9", "0", "00 000 0000"),
  SE: way("7-9", "0", [/^7/, "00 000 00 00"], [/^8/, "0 000 000 00"], "00 000 00 00"),
  SG: way("8", "", "0000 0000"),
  SI: way("8", "0", [/^[34567]/, "00 000 000"], "0 000 00 00"),
  SK: way("9", "0", "000 000 000"),
  TN: way("8", "", "00 000 000"),
  TR: way("10", "0", "000 000 00 00"),
  UA: way("9", "0", "00 000 0000"),
  US: northAmerica,
  ZA: way("9", "0", "00 000 0000"),
}

/** The letters of every country that has a code, such as "TR". Their names come from Intl.DisplayNames. */
export const phoneCountries: readonly string[] = [...known.keys()]
/** The code of a country without its plus, such as "90" for "TR". */
export const codeOf = (country: string) => known.get(country)?.code ?? ""
/** How many digits a number has there, without the code. Undefined where nobody told us. */
export const lengthsOf = (country: string) => {
  const { least, most } = ways[country] ?? {}
  return least && most ? { least, most } : undefined
}

/** What a phone number says about itself. */
export interface PhoneNumber {
  /** Undefined until the code is complete. */
  country?: string
  /** Its digits behind the code, without what is only written inside the country. */
  national: string
}

/** The country of a code and what follows it. Several share +1 and +7, and there chosen counts until the number says more. */
function countryOf(code: string, national: string, chosen?: string) {
  const all = [...known].filter(([, one]) => one.code === code)
  const told = all.find(([, { starts }]) => starts.some((start) => national.startsWith(start)))
  if (told) return told[0]
  if (national.length < 3 && all.some(([name]) => name === chosen)) return chosen
  return all.find(([, { starts }]) => starts.length === 0)?.[0]
}
/** Takes away what is written before a number only inside its country, such as the 0 of 0532. */
function withoutTrunk(digits: string, country: string) {
  const { trunk = "", most = 0 } = ways[country] ?? {}
  // In Russia a number may begin with 8 itself, so there it only falls away when there is one digit too many.
  const isWritten = trunk && digits.startsWith(trunk) && (trunk !== "8" || digits.length > most)
  return isWritten ? digits.slice(trunk.length) : digits
}

/** Reads a number in any form, such as "+49 (0)30 1234567", "0049 30…", "tel:+4930…" or "0532 123 45 67". One without a code belongs to the country in home. */
export function readPhone(text: string, home: string): PhoneNumber {
  const plain = latinDigits(text).replaceAll("\uff0b", "+").replace("(0)", "")
  // Behind the number an extension may follow, such as "ext. 12". It is no part of it.
  const number = /[+\d][^\p{L}#;,]*/u.exec(plain)?.[0] ?? ""
  const digits = number.replace(/\D/g, "")
  const isAbroad = number.startsWith("+") || digits.startsWith("00")
  if (!isAbroad) {
    const [code, { least = 0, most = 0 } = {}] = [codeOf(home), ways[home]]
    const national = withoutTrunk(digits, home)
    // Some write the code without its plus. It is one when the number is too long with it and right without it.
    const rest = withoutTrunk(digits.slice(code.length), home)
    if (most && national.length > most && digits.startsWith(code) && rest.length >= least && rest.length <= most)
      return { country: countryOf(code, rest, home), national: rest }
    return { country: countryOf(code, national, home) ?? home, national }
  }
  const all = number.startsWith("+") ? digits : digits.slice(2)
  const code = [1, 2, 3]
    .map((long) => all.slice(0, long))
    .find((start) => [...known.values()].some((one) => one.code === start))
  if (!code) return { national: all }
  const rest = all.slice(code.length)
  const country = countryOf(code, rest, home)!
  return { country, national: withoutTrunk(rest, country) }
}
/** As it is kept and sent, such as "+905321234567". Nothing while there is only a code. */
export const phoneValue = ({ country, national }: PhoneNumber) =>
  national && `+${country ? codeOf(country) : ""}${national}`

/** The shape of a number there, as far as its digits tell. Empty for a country whose way is not known. */
export function phoneShape({ country = "", national }: PhoneNumber) {
  const shapes = ways[country]?.shapes ?? []
  return (national ? (shapes.find(([start]) => start.test(national)) ?? shapes.at(-1)) : shapes[0])?.[1] ?? ""
}
/** The digits as they are written there, such as "532 123 45 67". */
export function phoneText(number: PhoneNumber) {
  const { national } = number
  const text = layInto(national, phoneShape(number))
  return text + national.slice([...text].filter(isValueCharacter).length)
}
/** Whether a number has as many digits as one there can have. Where that is not known, any number a phone network takes will do. */
export function isWhole({ country, national }: PhoneNumber) {
  const { least, most } = (country && lengthsOf(country)) || { least: 4, most: 14 }
  return country !== undefined && national.length >= least && national.length <= most
}
