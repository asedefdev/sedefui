"use client"

import * as React from "react"
import { cn } from "cn"

import { Choice } from "@/registry/sedef/lib/choice"
import { defineTheme, themeCss } from "@/registry/sedef/lib/define-theme"
import { RotateCcwIcon } from "@/registry/sedef/lib/icons"
import { passLight } from "@/registry/sedef/lib/motion"
import { dates } from "@/registry/sedef/lib/time"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { type StepLeft, StepsLeft, type StepsLeftLabels } from "@/registry/sedef/ui/steps-left"
import { toast } from "@/registry/sedef/ui/toast"
import { type Language, languages, speak } from "./language"

/** What follows from the country, until somebody says otherwise. */
interface Habits {
  currency: string
  tax: string
  dates: keyof typeof dateStyles
  paper: keyof typeof papers
}
type CountryId = "tr" | "de" | "fr" | "pt" | "ae"
/** Several countries write a date alike. */
const dateStyles = { dots: "de-DE", slashes: "fr-FR", dashes: "en-CA" }
const countries: Record<CountryId, Habits & { locale: string }> = {
  tr: { currency: "TRY", tax: "20", dates: "dots", paper: "tr", locale: "tr-TR" },
  de: { currency: "EUR", tax: "19", dates: "dots", paper: "de", locale: "de-DE" },
  fr: { currency: "EUR", tax: "20", dates: "slashes", paper: "fr", locale: "fr-FR" },
  pt: { currency: "EUR", tax: "23", dates: "slashes", paper: "pt", locale: "pt-PT" },
  ae: { currency: "AED", tax: "5", dates: "slashes", paper: "en", locale: "en-GB" },
}
/** What stands on the invoice, in its own language. */
const papers = {
  tr: {
    name: "Türkçe",
    invoice: "Fatura",
    to: "Sayın",
    date: "Tarih",
    due: "Son ödeme",
    items: ["Danışmanlık, 12 saat", "Yol"],
    net: "Ara toplam",
    tax: "KDV",
    total: "Toplam",
  },
  de: {
    name: "Deutsch",
    invoice: "Rechnung",
    to: "An",
    date: "Datum",
    due: "Zahlbar bis",
    items: ["Beratung, 12 Stunden", "Anfahrt"],
    net: "Netto",
    tax: "MwSt.",
    total: "Gesamt",
  },
  fr: {
    name: "Français",
    invoice: "Facture",
    to: "À",
    date: "Date",
    due: "Échéance",
    items: ["Conseil, 12 heures", "Déplacement"],
    net: "Total HT",
    tax: "TVA",
    total: "Total TTC",
  },
  pt: {
    name: "Português",
    invoice: "Fatura",
    to: "Para",
    date: "Data",
    due: "Vencimento",
    items: ["Consultoria, 12 horas", "Deslocação"],
    net: "Subtotal",
    tax: "IVA",
    total: "Total",
  },
  en: {
    name: "English",
    invoice: "Invoice",
    to: "To",
    date: "Date",
    due: "Due",
    items: ["Consulting, 12 hours", "Travel"],
    net: "Net",
    tax: "VAT",
    total: "Total",
  },
  ar: {
    name: "العربية",
    invoice: "فاتورة",
    to: "إلى",
    date: "التاريخ",
    due: "الاستحقاق",
    items: ["استشارات، 12 ساعة", "السفر"],
    net: "الصافي",
    tax: "الضريبة",
    total: "المجموع",
  },
}
/** The colors of a company are data, not part of the theme. The theme is made from them. */
const brands = new Map<string, string | undefined>([
  ["ink", undefined],
  ["blue", "#1d5fae"],
  ["green", "#0b6b50"],
  ["copper", "#b4532a"],
  ["plum", "#7a2f6b"],
])
/** The same amounts in every country, so that what changes is only how they are written. */
const amounts = [1800, 240]
const card = "min-w-0 rounded-3xl bg-card p-(--space-inset) shadow-raised"
const say = (date: string, style: Habits["dates"]) =>
  dates(dateStyles[style], { day: "2-digit", month: "2-digit", year: "numeric" }).format(Date.parse(date))

function wordsOf(language: Language) {
  const t = speak(language)
  const { locale } = languages[language]
  const count = (value: number) => value.toLocaleString(locale)
  const percent = (value: string) => (Number(value) / 100).toLocaleString(locale, { style: "percent" })
  const steps: StepLeft[] = [
    {
      id: "team",
      name: t("Invite those who work with it", "Birlikte çalışacaklarınızı davet edin", "ادعُ من سيعملون عليه"),
      minutes: 3,
      action: t("Invite", "Davet et", "ادعُ"),
    },
    {
      id: "list",
      name: t("Take in the open invoices", "Açık faturaları içeri alın", "أدخل الفواتير المفتوحة"),
      minutes: 6,
      action: t("Choose a file", "Dosya seç", "اختر ملفًا"),
    },
    {
      id: "bank",
      name: t("Connect the bank", "Bankayı bağlayın", "اربط المصرف"),
      waits: t("The bank answers by 30 December", "Banka 30 Aralık'a kadar cevap verecek", "يجيب المصرف حتى ٣٠ ديسمبر"),
      action: t("Ask again", "Yeniden sor", "اسأل مجددًا"),
    },
  ]
  const left: StepsLeftLabels = {
    left: (many, minutes) =>
      minutes
        ? t(
            `${many} ${many === 1 ? "step" : "steps"} left, about ${minutes} minutes`,
            `${count(many)} adım kaldı, yaklaşık ${count(minutes)} dakika`,
            `الخطوات الباقية: ${count(many)}، نحو ${count(minutes)} دقائق`,
          )
        : t(
            `${many} ${many === 1 ? "step" : "steps"} left, none of them yours`,
            `${count(many)} adım kaldı, sıra sizde değil`,
            `الخطوات الباقية: ${count(many)}، وليست عندك`,
          ),
    ready: t("Everything is in place", "Her şey yerinde", "كل شيء في مكانه"),
    minutes: (minutes) => t(`${minutes} min`, `${count(minutes)} dk`, `${count(minutes)} د`),
    done: t("Done", "Bitti", "تم"),
  }
  const currencies = [
    { value: "TRY", name: t("Turkish lira", "Türk lirası", "ليرة تركية") },
    { value: "EUR", name: t("Euro", "Euro", "يورو") },
    { value: "AED", name: t("Dirham", "Dirhem", "درهم") },
    { value: "USD", name: t("US dollar", "ABD doları", "دولار أمريكي") },
  ]
  const vat = t("VAT", "KDV", "الضريبة")
  return {
    steps,
    left,
    title: t("First setup", "İlk kurulum", "الإعداد الأول"),
    heading: t("Three answers, and it is yours", "Üç cevap, gerisi hazır", "ثلاث إجابات، ويصبح لك"),
    name: t("What is your company called?", "Şirketinizin adı ne?", "ما اسم شركتك؟"),
    where: t("Where does it pay its taxes?", "Vergisini nerede ödüyor?", "أين تدفع ضرائبها؟"),
    country: t("Country", "Ülke", "البلد"),
    countries: {
      tr: t("Türkiye", "Türkiye", "تركيا"),
      de: t("Germany", "Almanya", "ألمانيا"),
      fr: t("France", "Fransa", "فرنسا"),
      pt: t("Portugal", "Portekiz", "البرتغال"),
      ae: t("UAE", "BAE", "الإمارات"),
    } satisfies Record<CountryId, string>,
    /** The four that follow from the country. */
    lines: (tax: string): { key: keyof Habits; name: string; options: { value: string; name: string }[] }[] => [
      { key: "currency", name: t("Money in", "Para birimi", "العملة"), options: currencies },
      {
        key: "tax",
        name: tax === vat ? vat : t(`VAT, here ${tax}`, `KDV, orada ${tax}`, `الضريبة، هناك ${tax}`),
        options: ["0", "5", "19", "20", "23"].map((value) => ({ value, name: percent(value) })),
      },
      {
        key: "dates",
        name: t("Dates like", "Tarihler", "التواريخ"),
        options: (["dots", "slashes", "dashes"] as const).map((value) => ({ value, name: say("2026-12-28", value) })),
      },
      {
        key: "paper",
        name: t("Papers in", "Belgelerin dili", "لغة المستندات"),
        options: Object.entries(papers).map(([value, one]) => ({ value, name: one.name })),
      },
    ],
    usual: t("As usual", "Her zamanki", "كالمعتاد"),
    color: t("Which color is it?", "Rengi hangisi?", "ما لونها؟"),
    colors: {
      ink: t("Ink", "Mürekkep", "حبري"),
      blue: t("Blue", "Mavi", "أزرق"),
      green: t("Green", "Yeşil", "أخضر"),
      copper: t("Copper", "Bakır", "نحاسي"),
      plum: t("Plum", "Mürdüm", "برقوقي"),
    } as Record<string, string>,
    ready: t("That is us", "Bu biziz", "هذه نحن"),
    later: t("All of it can be changed later.", "Hepsi sonradan değiştirilebilir.", "يمكن تغيير كل ذلك لاحقًا."),
    noName: t("The name is still missing.", "Ad henüz yazılmadı.", "الاسم ما زال ناقصًا."),
    yours: t("Your company", "Şirketiniz", "شركتك"),
    canStart: (name: string) => t(`${name} can start`, `${name} başlayabilir`, `يمكن أن تبدأ ${name}`),
    soon: t("Not needed today, but soon", "Bugün gerekmiyor, ama yakında", "ليس مطلوبًا اليوم، لكن قريبًا"),
    asked: t("The bank was asked again", "Bankaya yeniden soruldu", "سُئل المصرف مجددًا"),
    askedText: t("It answers by 30 December.", "30 Aralık'a kadar cevap verecek.", "يجيب حتى ٣٠ ديسمبر."),
    write: t("Write the first invoice", "İlk faturayı yaz", "اكتب أول فاتورة"),
    opens: t("Your first invoice opens", "İlk faturanız açılıyor", "تُفتح أول فاتورة لك"),
    opensText: t("It looks like the one beside.", "Yandakine benziyor.", "تشبه التي بجانبها."),
    change: t("Change something", "Bir şeyi değiştir", "غيّر شيئًا"),
    preview: t("How your invoice looks", "Faturanız böyle görünür", "هكذا تبدو فاتورتك"),
  }
}

/** Two sides of one place. Only one of them is there. */
const pane = (isShown: boolean) =>
  cn(
    "flex min-w-0 flex-col gap-(--space-section) transition-opacity duration-300 motion-reduce:transition-none",
    !isShown && "opacity-0",
  )

/** The first quarter of an hour. One answer brings four others with it, and a real invoice shows what they mean. */
export function SetupScreen({ language = "en" }: { language?: Language }) {
  const words = React.useMemo(() => wordsOf(language), [language])
  const [name, setName] = React.useState("")
  const [country, setCountry] = React.useState<CountryId>("tr")
  const [own, setOwn] = React.useState<Partial<Habits>>({})
  const [color, setColor] = React.useState("ink")
  const [isAsked, setIsAsked] = React.useState(false)
  const [isDone, setIsDone] = React.useState(false)
  const [did, setDid] = React.useState<string[]>([])
  const id = React.useId()
  const paper = React.useRef<HTMLDivElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const headings = React.useRef<(HTMLHeadingElement | null)[]>([])

  const habits: Habits = { ...countries[country], ...own }
  const company = name.trim()
  const isShort = isAsked && !company
  const brand = brands.get(color)
  const css = React.useMemo(() => themeCss("first-setup", defineTheme({ brand, tint: brand ? 0.2 : 0 })), [brand])
  const change = (put: () => void) => {
    put()
    if (paper.current) passLight(paper.current)
  }
  const turn = (isNext: boolean) => {
    setIsDone(isNext)
    // The button that was pressed is gone now. The side comes into being with this change.
    requestAnimationFrame(() => headings.current[isNext ? 1 : 0]?.focus())
  }
  const heading = (index: number) => ({
    ref: (element: HTMLHeadingElement | null) => {
      headings.current[index] = element
    },
    tabIndex: -1,
    className: "text-2xl leading-tight font-medium tracking-tight text-pretty outline-hidden sm:text-3xl",
  })
  return (
    <section
      aria-label={words.title}
      className={cn(
        card,
        "grid grid-cols-1 gap-x-12 gap-y-(--space-section) text-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:p-2",
      )}
    >
      <div className="grid min-w-0 *:col-start-1 *:row-start-1 lg:p-8">
        <form
          noValidate
          inert={isDone}
          onSubmit={(event) => {
            event.preventDefault()
            setIsAsked(true)
            if (company) turn(true)
            else field.current?.focus()
          }}
          className={pane(!isDone)}
        >
          <h2 {...heading(0)}>{words.heading}</h2>
          <Field invalid={isShort}>
            <FieldLabel>{words.name}</FieldLabel>
            <Input
              ref={field}
              autoComplete="organization"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{words.where}</span>
              <Choice
                label={words.country}
                value={country}
                options={(Object.keys(countries) as CountryId[]).map((value) => ({
                  value,
                  name: words.countries[value],
                }))}
                onChange={(next) =>
                  change(() => {
                    setCountry(next)
                    setOwn({})
                  })
                }
              />
            </div>
            <dl className="mt-2 flex flex-col">
              {words.lines(papers[habits.paper].tax).map(({ key, name, options }) => {
                const isOwn = own[key] !== undefined && own[key] !== countries[country][key]
                return (
                  <div
                    key={key}
                    className="grid min-h-(--row-height) grid-cols-[min(6.5rem,35%)_minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto]"
                  >
                    <dt className="text-muted-foreground">
                      <RollingNumber>{name}</RollingNumber>
                    </dt>
                    <dd className="min-w-0">
                      <Choice
                        label={name}
                        value={habits[key]}
                        options={options as { value: string; name: string }[]}
                        onChange={(value) => change(() => setOwn({ ...own, [key]: value }))}
                      />
                    </dd>
                    <dd>
                      <Button
                        variant="ghost"
                        size="sm"
                        inert={!isOwn}
                        className={cn("transition-opacity duration-200", !isOwn && "opacity-0")}
                        onClick={() => change(() => setOwn({ ...own, [key]: countries[country][key] }))}
                      >
                        <RotateCcwIcon />
                        <span className="max-sm:sr-only">{words.usual}</span>
                      </Button>
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span id={`${id}-color`} className="font-medium">
              {words.color}
            </span>
            <SegmentedControl
              aria-labelledby={`${id}-color`}
              value={color}
              onValueChange={(next) => change(() => setColor(next as string))}
            >
              {[...brands].map(([one, ground]) => (
                <SegmentedControlItem key={one} value={one} aria-label={words.colors[one]}>
                  <span
                    style={{ backgroundColor: ground }}
                    className={cn("size-4 rounded-full", !ground && "bg-foreground")}
                  />
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <RollingNumber aria-hidden="true" className="text-muted-foreground">
              {words.colors[color]}
            </RollingNumber>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="lg">
              {words.ready}
            </Button>
            <p
              role="status"
              className={cn(
                "transition-colors duration-200 motion-reduce:transition-none",
                isShort ? "text-destructive" : "text-muted-foreground",
              )}
            >
              <RollingNumber>{isShort ? words.noName : words.later}</RollingNumber>
            </p>
          </div>
        </form>
        <div inert={!isDone} className={cn(pane(isDone), "justify-between")}>
          <div className="flex flex-col gap-(--space-section)">
            <h2 {...heading(1)}>
              <RollingNumber>{words.canStart(company || words.yours)}</RollingNumber>
            </h2>
            <StepsLeft
              title={words.soon}
              labels={words.left}
              steps={words.steps.map((one) => ({ ...one, isDone: did.includes(one.id) }))}
              onAction={(step) => {
                if (step === "bank") toast.add({ title: words.asked, description: words.askedText })
                else setDid([...did, step])
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" onClick={() => toast.add({ title: words.opens, description: words.opensText })}>
              {words.write}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => turn(false)}>
              {words.change}
            </Button>
          </div>
        </div>
      </div>
      {/* The invoice takes every answer at once, and only here the color of the company is the theme. */}
      <style>{css}</style>
      <div
        role="group"
        aria-label={words.preview}
        data-theme={brand && "first-setup"}
        className="flex min-w-0 items-center rounded-2xl bg-bed p-4 text-foreground transition-colors duration-300 motion-reduce:transition-none max-lg:-m-[calc(var(--space-inset)-0.5rem)] max-lg:mt-0 sm:p-9"
      >
        <Paper ref={paper} habits={habits} locale={countries[country].locale} company={company} empty={words.yours} />
      </div>
    </section>
  )
}

interface PaperProps {
  ref: React.Ref<HTMLDivElement>
  habits: Habits
  /** How the country writes its numbers. */
  locale: string
  company: string
  /** Stands there while the company has no name. */
  empty: string
}

/** The invoice as the customer gets it, in the language and with the numbers of the papers. */
function Paper({ ref, habits, locale, company, empty }: PaperProps) {
  const words = papers[habits.paper]
  const money = (value: number) => value.toLocaleString(locale, { style: "currency", currency: habits.currency })
  const net = amounts.reduce((sum, one) => sum + one, 0)
  const tax = (net * Number(habits.tax)) / 100
  const rate = (Number(habits.tax) / 100).toLocaleString(habits.paper, { style: "percent" })
  const facts = [
    [words.to, "Ege Ambalaj"],
    [words.date, say("2026-12-28", habits.dates)],
    [words.due, say("2027-01-27", habits.dates)],
  ]
  const sums = [
    [words.net, money(net)],
    [`${words.tax} ${rate}`, money(tax)],
  ]
  return (
    <div
      ref={ref}
      lang={habits.paper}
      dir={habits.paper === "ar" ? "rtl" : "ltr"}
      className="nacre relative flex w-full flex-col gap-7 rounded-xl bg-plate p-5 shadow-raised transition-colors duration-300 motion-reduce:transition-none sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-base font-medium text-brand-foreground transition-colors duration-300 motion-reduce:transition-none"
        >
          <RollingNumber>{[...company][0]?.toLocaleUpperCase(locale) ?? ""}</RollingNumber>
        </span>
        <span
          className={cn(
            "line-clamp-2 min-w-0 flex-1 text-sm/tight font-medium transition-colors duration-200 motion-reduce:transition-none sm:text-base/tight",
            !company && "text-muted-foreground",
          )}
        >
          <RollingNumber>{company || empty}</RollingNumber>
        </span>
        <RollingNumber className="text-base font-medium tracking-tight text-brand-text transition-colors duration-300 motion-reduce:transition-none sm:text-xl">
          {words.invoice}
        </RollingNumber>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {facts.map(([title, value], index) => (
          <div key={index} className="min-w-0">
            <dt className="text-xs text-muted-foreground">
              <RollingNumber>{title}</RollingNumber>
            </dt>
            <dd>
              <RollingNumber>{value}</RollingNumber>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3">
        {words.items.map((item, index) => (
          <p key={index} className="flex justify-between gap-4">
            <RollingNumber className="min-w-0 truncate">{item}</RollingNumber>
            <bdi>
              <RollingNumber>{money(amounts[index]!)}</RollingNumber>
            </bdi>
          </p>
        ))}
      </div>
      <dl className="flex flex-col gap-2 rounded-lg bg-brand/8 p-4 transition-colors duration-300 motion-reduce:transition-none">
        {sums.map(([title, value], index) => (
          <div key={index} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              <RollingNumber>{title}</RollingNumber>
            </dt>
            <dd>
              <bdi>
                <RollingNumber>{value}</RollingNumber>
              </bdi>
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 text-base font-medium tracking-tight sm:text-xl">
          <dt>
            <RollingNumber>{words.total}</RollingNumber>
          </dt>
          <dd>
            <bdi>
              <RollingNumber>{money(net + tax)}</RollingNumber>
            </bdi>
          </dd>
        </div>
      </dl>
    </div>
  )
}
