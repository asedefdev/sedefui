import { type Language, languages, speak } from "./language"

/** Sales of a made-up company, the same on every visit: 104 weeks, last year and then this year. */
export const weeks = 52
const day = 86_400_000
const first = Date.UTC(2025, 11, 29)
export const monday = (week: number) => new Date(first + week * 7 * day)
const sunday = (week: number) => new Date(monday(week).getTime() + 6 * day)

export interface Place {
  id: string
  name: string
  inside?: Place[]
}
/** What lies inside what. The names are in the language of the screen. */
const inside: Record<string, string[]> = {
  all: ["eu", "tr", "gulf"],
  eu: ["de", "nl"],
  de: ["ber", "ham", "muc"],
  nl: ["ams", "rtm"],
  tr: ["ist", "ank", "izm"],
  gulf: ["dxb", "auh", "doh"],
}
const size: Record<string, number> = {
  ber: 9.5,
  ham: 7,
  muc: 9,
  ams: 8,
  rtm: 4.4,
  ist: 21,
  ank: 9,
  izm: 8,
  dxb: 11,
  auh: 6,
  doh: 5.6,
}
/** How often each city sends things back, against the others. */
const picky: Record<string, number> = {
  ber: 1.35,
  ham: 1.1,
  muc: 1.25,
  ams: 0.95,
  rtm: 0.8,
  ist: 0.9,
  ank: 0.7,
  izm: 0.75,
  dxb: 1.15,
  auh: 0.85,
  doh: 1,
}
const growth: Record<string, number> = {
  ber: 1.04,
  ham: 1.02,
  muc: 0.94,
  ams: 1.12,
  rtm: 1.05,
  ist: 1.21,
  ank: 1.1,
  izm: 1.16,
  dxb: 1.02,
  auh: 0.91,
  doh: 1.08,
}
export const leaves = Object.keys(size)
export const leavesOf = (place: Place): string[] => (place.inside ? place.inside.flatMap(leavesOf) : [place.id])

export type Field = "channel" | "product" | "customer"
export type Filter = Record<Field, number[]>
export const everything: Filter = { channel: [], product: [], customer: [] }
const shares = { channel: [0.46, 0.34, 0.2], product: [0.31, 0.27, 0.24, 0.18], customer: [0.38, 0.62] }
const prices = [140, 420, 60, 85]
const returned = [0.032, 0.026, 0.058, 0.035]

let seed = 7
const random = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
/** The week in which one partner ordered far more than ever. */
export const oddWeek = 38
/** Good and bad weeks that every city feels: holidays, sales, a slow August. Last year they fell a little differently. */
const mood = Array.from({ length: weeks * 2 }, (_, week) => {
  const at = week % weeks
  return (0.88 + random() * 0.24) * (at > 29 && at < 35 ? 0.8 : 1) * (at === 13 || at === 25 ? 1.22 : 1)
})
const cells = leaves.flatMap((leaf, place) =>
  shares.channel.flatMap((c, channel) =>
    shares.product.flatMap((p, product) =>
      shares.customer.map((k, customer) => {
        const [money, orders, back] = [
          new Float64Array(weeks * 2),
          new Float64Array(weeks * 2),
          new Float64Array(weeks * 2),
        ]
        const phase = random() * 6
        for (let week = 0; week < weeks * 2; week++) {
          const at = week % weeks
          const isNow = week >= weeks
          const season =
            1 +
            0.16 * Math.sin((at / weeks) * 6.28 - 1.9) +
            (at > 42 ? 0.5 * Math.exp(-((at - 47) ** 2) / 6) : 0) +
            0.05 * Math.sin(at / 2 + phase)
          let value =
            mood[week]! *
            5200 *
            size[leaf]! *
            c *
            p *
            k *
            season *
            (isNow ? 1 + (growth[leaf]! - 1) * (0.5 + at / weeks) : 1) *
            (0.86 + random() * 0.28)
          if (isNow && at === oddWeek && leaf === "ham" && channel === 2 && product === 1) value *= 78
          // Sines differ in the last digit from one machine to the next.
          value = Math.round(value)
          money[week] = value
          orders[week] = value / prices[product]!
          back[week] =
            orders[week]! *
            returned[product]! *
            picky[leaf]! *
            (channel === 0 ? 1.5 : 0.7) *
            (isNow && at > 40 && channel === 0 ? 1.5 : 1) *
            (0.8 + random() * 0.4)
        }
        return { place, channel, product, customer, money, orders, back }
      }),
    ),
  ),
)

export type Sums = { money: Float64Array; orders: Float64Array; back: Float64Array }[]
const fits = (chosen: number[], value: number) => chosen.length === 0 || chosen.includes(value)
/** One set of weeks for each city. */
export function sum(filter: Filter): Sums {
  const all: Sums = leaves.map(() => ({
    money: new Float64Array(weeks * 2),
    orders: new Float64Array(weeks * 2),
    back: new Float64Array(weeks * 2),
  }))
  for (const cell of cells) {
    if (
      !fits(filter.channel, cell.channel) ||
      !fits(filter.product, cell.product) ||
      !fits(filter.customer, cell.customer)
    )
      continue
    const to = all[cell.place]!
    for (let week = 0; week < weeks * 2; week++) {
      to.money[week]! += cell.money[week]!
      to.orders[week]! += cell.orders[week]!
      to.back[week]! += cell.back[week]!
    }
  }
  return all
}

const ways = {
  money: (m: number, _o: number, _b: number) => m,
  orders: (_m: number, o: number, _b: number) => o,
  average: (m: number, o: number, _b: number) => (o ? m / o : 0),
  back: (_m: number, o: number, b: number) => (o ? b / o : 0),
}
export type Measure = keyof typeof ways

/** A measure over some cities, from one week up to another, without the last. */
export function total(sums: Sums, inside: string[], measure: Measure, from: number, to: number) {
  let [m, o, b] = [0, 0, 0]
  for (const leaf of inside) {
    const one = sums[leaves.indexOf(leaf)]!
    for (let week = from; week < to; week++) {
      m += one.money[week]!
      o += one.orders[week]!
      b += one.back[week]!
    }
  }
  return ways[measure](m, o, b)
}

/** The words, names and numbers of a language. */
function say(language: Language) {
  const t = speak(language)
  // British English writes a million as a small m.
  const locale = language === "en" ? "en" : languages[language].locale
  const numbers = (options?: Intl.NumberFormatOptions) => {
    const one = new Intl.NumberFormat(locale, options)
    return (value: number) => one.format(value)
  }
  const compact = numbers({
    style: "currency",
    currency: "EUR",
    notation: "compact",
    minimumFractionDigits: 0,
    maximumSignificantDigits: 3,
  })
  const euro = numbers({ style: "currency", currency: "EUR", maximumFractionDigits: 0 })
  const plain = numbers({ maximumFractionDigits: 0 })
  const small = numbers({ notation: "compact", maximumSignificantDigits: 3 })
  const percent = numbers({ style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const whole = numbers({ style: "percent", maximumFractionDigits: 0 })
  const points = numbers({ minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const year = (value: number) => new Intl.NumberFormat(locale, { useGrouping: false }).format(value)

  const months = t(
    "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec",
    "Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara",
    "يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر",
  ).split(" ")
  const short = (date: Date) => `${plain(date.getUTCDate())} ${months[date.getUTCMonth()]}`
  const span = (from: number, to: number) => `${short(monday(from))}${t(" to ", " – ", " – ")}${short(sunday(to))}`
  const names: Record<string, string> = {
    all: t("Everywhere", "Her yer", "كل الأماكن"),
    eu: t("Europe", "Avrupa", "أوروبا"),
    de: t("Germany", "Almanya", "ألمانيا"),
    ber: t("Berlin", "Berlin", "برلين"),
    ham: t("Hamburg", "Hamburg", "هامبورغ"),
    muc: t("Munich", "Münih", "ميونخ"),
    nl: t("Netherlands", "Hollanda", "هولندا"),
    ams: t("Amsterdam", "Amsterdam", "أمستردام"),
    rtm: t("Rotterdam", "Rotterdam", "روتردام"),
    tr: t("Türkiye", "Türkiye", "تركيا"),
    ist: t("İstanbul", "İstanbul", "إسطنبول"),
    ank: t("Ankara", "Ankara", "أنقرة"),
    izm: t("İzmir", "İzmir", "إزمير"),
    gulf: t("Gulf", "Körfez", "الخليج"),
    dxb: t("Dubai", "Dubai", "دبي"),
    auh: t("Abu Dhabi", "Abu Dabi", "أبوظبي"),
    doh: t("Doha", "Doha", "الدوحة"),
  }
  const place = (id: string): Place => ({ id, name: names[id]!, inside: inside[id]?.map(place) })
  const count = (weeks: number) =>
    t(
      `${weeks} week${weeks === 1 ? "" : "s"}`,
      `${weeks} hafta`,
      weeks === 1 ? "أسبوع واحد" : weeks === 2 ? "أسبوعان" : `${plain(weeks)} ${weeks < 11 ? "أسابيع" : "أسبوعًا"}`,
    )
  const last = (weeks: number) => t(`Last ${count(weeks)}`, `Son ${count(weeks)}`, `آخر ${count(weeks)}`)

  return {
    months,
    span,
    count,
    last,
    names,
    world: place("all"),
    fields: {
      channel: {
        label: t("Channel", "Kanal", "القناة"),
        options: [
          t("Online", "İnternet", "الإنترنت"),
          t("Store", "Mağaza", "المتجر"),
          t("Partner", "İş ortağı", "شريك"),
        ],
      },
      product: {
        label: t("Product", "Ürün", "المنتج"),
        options: [
          t("Lamps", "Lamba", "مصابيح"),
          t("Tables", "Masa", "طاولات"),
          t("Textiles", "Tekstil", "منسوجات"),
          t("Ceramics", "Seramik", "خزف"),
        ],
      },
      customer: {
        label: t("Customer", "Müşteri", "العميل"),
        options: [t("New", "Yeni", "جديد"), t("Returning", "Tekrar gelen", "عائد")],
      },
    } satisfies Record<Field, { label: string; options: string[] }>,
    measures: {
      money: { label: t("Revenue", "Ciro", "الإيرادات"), format: compact, long: euro },
      orders: {
        label: t("Orders", "Sipariş", "الطلبات"),
        format: (value) => (value < 10_000 ? plain : small)(value),
        long: plain,
      },
      average: { label: t("Average order", "Ortalama sipariş", "متوسط الطلب"), format: euro, long: euro },
      back: { label: t("Returns", "İade", "المرتجعات"), format: percent, long: percent },
    } satisfies Record<Measure, { label: string; format: (value: number) => string; long: (value: number) => string }>,
    /** Against last year. Returns are compared in points, everything else in percent. */
    change: (by: number, isPoints: boolean) => {
      const size = isPoints ? `${points(Math.abs(by))} ${t("pt", "puan", "نقطة")}` : whole(Math.abs(by) / 100)
      return by < 0
        ? t(`${size} below 2025`, `${size} azaldı`, `أقل من ${year(2025)} بـ ${size}`)
        : t(`${size} above 2025`, `${size} arttı`, `أعلى من ${year(2025)} بـ ${size}`)
    },
    same: t("Same as 2025", "Değişmedi", `مثل ${year(2025)}`),
    limit: t("Over 5% limit", "%5 sınırını aştı", `فوق حد ${whole(0.05)}`),
    filters: t("Filters", "Filtreler", "المرشحات"),
    clearAll: t("Clear all filters", "Bütün filtreleri temizle", "مسح كل المرشحات"),
    clear: (label: string) => t(`Clear ${label.toLowerCase()}`, `${label} filtresini temizle`, `مسح ${label}`),
    time: t("Time", "Zaman", "الوقت"),
    wholeYear: t("Whole year", "Bütün yıl", "السنة كلها"),
    all: t("All", "Hepsi", "الكل"),
    shows: t("What the chart shows", "Grafiğin gösterdiği", "ما يعرضه الرسم"),
    places: t("Places", "Yerler", "الأماكن"),
    overTime: t("Over time", "Zaman içinde", "عبر الزمن"),
    byWeek: (label: string) =>
      t(`${label} by week`, `Haftalara göre ${label.toLocaleLowerCase("tr")}`, `${label} حسب الأسبوع`),
    byPlace: (label: string) =>
      t(`${label} by place`, `Yerlere göre ${label.toLocaleLowerCase("tr")}`, `${label} حسب المكان`),
    week: (week: number) => t(`Week ${week}`, `${week}. hafta`, `الأسبوع ${plain(week)}`),
    comma: t(", ", ", ", "، "),
    everywhere: t("everywhere", "her yer", "كل الأماكن"),
    chart: {
      now: t("This year", "Bu yıl", "هذا العام"),
      before: t("Last year", "Geçen yıl", "العام الماضي"),
      bar: t("Week", "Hafta", "الأسبوع"),
      from: t("First week", "İlk hafta", "الأسبوع الأول"),
      to: t("Last week", "Son hafta", "الأسبوع الأخير"),
      table: t("Show as table", "Tablo olarak göster", "عرض كجدول"),
    },
    noticed: (week: number) =>
      t(
        `Your agent noticed something in week ${week}`,
        `Ajanın ${week}. haftada bir şey fark etti`,
        `لاحظ وكيلك شيئًا في الأسبوع ${plain(week)}`,
      ),
    odd: {
      title: t("Hamburg made this week", "Bu haftayı Hamburg yükseltti", "هامبورغ رفعت هذا الأسبوع"),
      text: (sum: string, usual: string) =>
        t(
          `Partners in Hamburg ordered tables for ${sum}, against ${usual} in a usual week. Without them, it was a week like the others.`,
          `Hamburg'daki iş ortakları ${sum} tutarında masa sipariş etti. Olağan bir haftada bu ${usual}. Onlar olmasa öbürleri gibi bir haftaydı.`,
          `طلب الشركاء في هامبورغ طاولات بقيمة ${sum}، مقابل ${usual} في أسبوع عادي. لولاهم لكان أسبوعًا كغيره.`,
        ),
      show: t("Show only these orders", "Yalnızca bu siparişleri göster", "عرض هذه الطلبات فقط"),
    },
  }
}
export const sayings: Record<Language, ReturnType<typeof say>> = { en: say("en"), tr: say("tr"), ar: say("ar") }
