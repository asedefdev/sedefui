"use client"

import * as React from "react"
import { cn } from "cn"

import { Choice } from "@/registry/sedef/lib/choice"
import { passLight, smoothHeight } from "@/registry/sedef/lib/motion"
import { lettersOf } from "@/registry/sedef/lib/names"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { Item, ItemList } from "@/registry/sedef/ui/item-list"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { toast } from "@/registry/sedef/ui/toast"
import { type Language, languages, speak } from "./language"
import { WayStop } from "./sign-in-way"

type Stage = "shut" | "asked" | "read" | "open"
type KeeperId = "ines" | "ada"
type Until = "today" | "week" | "always"
const reached: Record<Stage, number> = { shut: 0, asked: 1, read: 2, open: 3 }
const card = "min-w-0 rounded-3xl bg-card p-(--space-inset) shadow-raised"
/** Widths of the pale lines, in percent. They say nothing about what stands there. */
const pale = [
  [64, 44, 60],
  [52, 56, 60],
  [70, 38, 60],
  [48, 50, 60],
  [60, 46, 60],
  [56, 40, 60],
  [66, 52, 60],
  [40, 0, 60],
]

function wordsOf(language: Language) {
  const t = speak(language)
  const { locale } = languages[language]
  const money = (value: number) =>
    value.toLocaleString(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
  const production = t("Production", "Üretim", "الإنتاج")
  const logistics = t("Logistics", "Lojistik", "اللوجستيات")
  /** What the server gives out once somebody may see it. */
  const people: [name: string, area: string, gross: number][] = [
    ["Aylin Demir", production, 3950],
    ["Bruno Costa", logistics, 3420],
    ["Clara Weiss", t("Finance", "Finans", "المالية"), 5180],
    ["Emre Tan", production, 3610],
    ["Farah Nasser", t("IT", "BT", "تقنية المعلومات"), 4740],
    ["Goran Ilic", logistics, 3300],
    ["Hanna Lund", t("Marketing", "Pazarlama", "التسويق"), 4100],
  ]
  const total = people.reduce((sum, [, , gross]) => sum + gross, 0)
  const keepers: { id: KeeperId; name: string; first: string; ask: string; note: string; isHere: boolean }[] = [
    {
      id: "ines",
      name: "Inês Duarte",
      first: "Inês",
      ask: t("Ask Inês", "Inês'e sor", "اسأل Inês"),
      note: t("is here, answers within the hour", "burada, bir saat içinde cevaplar", "موجودة، تجيب خلال ساعة"),
      isHere: true,
    },
    {
      id: "ada",
      name: "Ada Yılmaz",
      first: "Ada",
      ask: t("Ask Ada", "Ada'ya sor", "اسأل Ada"),
      note: t("away until 4 January", "4 Ocak'a kadar yok", "غائبة حتى ٤ يناير"),
      isHere: false,
    },
  ]
  const says: Record<Until, string> = {
    today: t("until tonight", "bu geceye kadar", "حتى الليلة"),
    week: t("until 8 January", "8 Ocak'a kadar", "حتى ٨ يناير"),
    always: t("from now on", "bundan sonra hep", "من الآن فصاعدًا"),
  }
  return {
    rows: [...people, [t("Total", "Toplam", "المجموع"), "", total] as const].map(([name, area, gross]) => [
      name,
      area,
      money(gross),
    ]),
    keepers,
    says,
    title: t("Payroll, December 2026", "Maaşlar, Aralık 2026", "الرواتب، ديسمبر ٢٠٢٦"),
    heading: (stage: Stage, first: string, until: Until) =>
      ({
        shut: t(
          "Payroll is open to four people, and you are not one of them yet.",
          "Maaşları dört kişi görebiliyor, siz henüz onlardan biri değilsiniz.",
          "الرواتب متاحة لأربعة أشخاص، ولست منهم بعد.",
        ),
        asked: t(`${first} has been asked.`, `${first} haberdar edildi.`, `سُئلت ${first}.`),
        read: t(`${first} is reading what you wrote.`, `${first} yazdığınızı okuyor.`, `تقرأ ${first} ما كتبته.`),
        open: t(
          `${first} let you in, ${says[until]}.`,
          `${first} izin verdi, ${says[until]}.`,
          `سمحت لك ${first} بالدخول ${says[until]}.`,
        ),
      })[stage],
    signedIn: t(
      "You are signed in as Deniz Kaya, Controller. It takes the role",
      "Deniz Kaya (Kontrolör) olarak giriş yaptınız. Gereken rol:",
      "دخلت باسم دنيز كايا، المراقبة المالية. المطلوب هو دور",
    ),
    role: t("Payroll reader", "Maaş okuyucu", "قارئ الرواتب"),
    twoGive: t("Two people can give it.", "Bunu iki kişi verebilir.", "يمكن لشخصين منحه."),
    whom: t("Whom to ask", "Kime sorulsun", "من تسأل"),
    why: t("What do you need it for?", "Ne için gerekiyor?", "لماذا تحتاج إليه؟"),
    example: t("One sentence is enough", "Bir cümle yeter", "تكفي جملة واحدة"),
    how: t("For how long", "Ne kadar süreyle", "إلى متى"),
    untils: [
      { value: "today" as const, name: t("today", "bugün", "اليوم") },
      { value: "week" as const, name: says.week },
      { value: "always" as const, name: says.always },
    ],
    missing: t("The reason is missing", "Nedeni yazılmadı", "السبب ناقص"),
    way: t("The way in", "İzin yolu", "طريق الدخول"),
    done: t("done", "tamam", "تم"),
    you: t("You asked", "Siz sordunuz", "أنت سألت"),
    quote: (text: string) => t(`“${text}”`, `“${text}”`, `«${text}»`),
    reads: (first: string) => t(`${first} reads it`, `${first} okuyor`, `تقرؤه ${first}`),
    shorter: t(
      "They can also say yes for a shorter time",
      "Daha kısa bir süre için de izin verebilir",
      "يمكنها أيضًا أن توافق لمدة أقصر",
    ),
    onTop: t(
      "Away until 4 January. The question waits on top",
      "4 Ocak'a kadar yok. Soru en üstte bekliyor",
      "غائبة حتى ٤ يناير. ينتظر السؤال في الأعلى",
    ),
    opens: t("The page opens", "Sayfa açılır", "تُفتح الصفحة"),
    itself: t(
      "By itself. You need not stay here",
      "Kendiliğinden. Burada beklemeniz gerekmez",
      "من تلقاء نفسها. لا حاجة لأن تبقى هنا",
    ),
    opened: (until: Until) =>
      t(
        `By itself, ${says[until]}. Every look is written down`,
        `Kendiliğinden, ${says[until]}. Her bakış kaydedilir`,
        `من تلقاء نفسها، ${says[until]}. تُسجَّل كل نظرة`,
      ),
    giveBack: t("Give it back", "İzni geri ver", "أعد الإذن"),
    takeBack: t("Take the question back", "Soruyu geri al", "اسحب السؤال"),
    paper: t("Payroll, December", "Maaşlar, Aralık", "الرواتب، ديسمبر"),
    many: t("7 people", "7 kişi", "٧ أشخاص"),
    shut: t("closed", "kapalı", "مغلقة"),
    free: t(
      "Open to you without asking: what each area costs, without names.",
      "Size sormadan açık: her bölümün maliyeti, isimsiz.",
      "متاح لك دون سؤال: تكلفة كل قسم، بلا أسماء.",
    ),
    byArea: t("Cost by area", "Bölüm maliyetleri", "التكلفة حسب القسم"),
    areaOpens: t(
      "Staff cost by area opens",
      "Bölümlere göre personel maliyeti açılıyor",
      "تُفتح تكلفة الموظفين حسب القسم",
    ),
    areaText: t(
      "Five areas, no names and no single salaries.",
      "Beş bölüm, isim ve tek tek maaş yok.",
      "خمسة أقسام، بلا أسماء ولا رواتب مفردة.",
    ),
  }
}

/** A door that is shut, with its reason, its keeper, and the way to ask. When the answer comes, the page fills where it stands. */
export function NoAccessScreen({ language = "en" }: { language?: Language }) {
  const words = React.useMemo(() => wordsOf(language), [language])
  const [keeper, setKeeper] = React.useState<KeeperId>("ines")
  const [until, setUntil] = React.useState<Until>("week")
  const [why, setWhy] = React.useState("")
  const [isAsked, setIsAsked] = React.useState(false)
  const [stage, setStage] = React.useState<Stage>("shut")
  const heading = React.useRef<HTMLHeadingElement>(null)
  const page = React.useRef<HTMLDivElement>(null)
  const { first, isHere, ask } = words.keepers.find(({ id }) => id === keeper)!
  const isOpen = stage === "open"
  const isShort = isAsked && !why.trim()
  React.useEffect(() => {
    if (!isHere || stage === "shut" || stage === "open") return
    // Somebody reads it and says yes. An app hears this from its server.
    const timer = setTimeout(
      () => {
        setStage(stage === "asked" ? "read" : "open")
        if (stage === "read" && page.current) passLight(page.current)
      },
      stage === "asked" ? 2200 : 2600,
    )
    return () => clearTimeout(timer)
  }, [stage, isHere])
  const turnTo = (next: Stage) => {
    setStage(next)
    setIsAsked(false)
    // The button that was pressed is gone now.
    heading.current?.focus()
  }
  const stateOf = (index: number) => (index < reached[stage] ? "done" : index === reached[stage] ? "now" : "open")
  return (
    <section
      aria-label={words.title}
      className={cn(card, "grid text-sm lg:min-h-140 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:p-2")}
    >
      <div className="flex min-w-0 flex-col gap-(--space-section) lg:p-8 lg:pe-12">
        <h2
          ref={heading}
          tabIndex={-1}
          className="min-h-24 text-2xl leading-tight font-medium tracking-tight text-pretty outline-hidden sm:text-3xl lg:min-h-28"
        >
          <span role="status">
            <RollingNumber>{words.heading(stage, first, until)}</RollingNumber>
          </span>
        </h2>
        <div ref={smoothHeight}>
          {stage === "shut" ? (
            <form
              key="ask"
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                if (why.trim()) turnTo("asked")
                else setIsAsked(true)
              }}
              className="flex flex-col gap-(--space-section) transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <p className="text-base text-pretty text-muted-foreground">
                {words.signedIn} <span className="text-foreground">{words.role}</span>. {words.twoGive}
              </p>
              <ItemList label={words.whom} value={keeper} onValueChange={(next) => setKeeper(next as KeeperId)}>
                {words.keepers.map(({ id, name, note }) => (
                  <Item
                    key={id}
                    value={id}
                    title={name}
                    note={note}
                    media={
                      <Avatar>
                        <AvatarFallback>{lettersOf(name)}</AvatarFallback>
                      </Avatar>
                    }
                  />
                ))}
              </ItemList>
              <Field invalid={isShort}>
                <FieldLabel>{words.why}</FieldLabel>
                <Input value={why} placeholder={words.example} onChange={(event) => setWhy(event.target.value)} />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" size="lg">
                  <RollingNumber>{ask}</RollingNumber>
                </Button>
                <Choice label={words.how} value={until} options={words.untils} onChange={setUntil} />
                <p role="status" className="min-h-lh text-destructive">
                  <RollingNumber>{isShort ? words.missing : ""}</RollingNumber>
                </p>
              </div>
            </form>
          ) : (
            <div
              key="wait"
              className="flex flex-col gap-(--space-section) transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <ol aria-label={words.way} className="flex flex-col">
                <WayStop
                  title={words.you}
                  text={words.quote(why.trim())}
                  state={stateOf(0)}
                  done={words.done}
                  className="min-h-18"
                />
                <WayStop
                  title={words.reads(first)}
                  text={isHere ? words.shorter : words.onTop}
                  state={stateOf(1)}
                  done={words.done}
                  className="min-h-18"
                />
                <WayStop
                  title={words.opens}
                  text={isOpen ? words.opened(until) : words.itself}
                  state={stateOf(2)}
                  done={words.done}
                  isLast
                  className="min-h-16"
                />
              </ol>
              <Button size="lg" variant="outline" className="self-start" onClick={() => turnTo("shut")}>
                <RollingNumber>{isOpen ? words.giveBack : words.takeBack}</RollingNumber>
              </Button>
            </div>
          )}
        </div>
      </div>
      {/* The page itself. While it is shut, only its shape is there. */}
      <div className="flex min-w-0 flex-col rounded-2xl bg-bed p-5 max-lg:-m-[calc(var(--space-inset)-0.5rem)] max-lg:mt-8 sm:p-8">
        <div ref={page} className="nacre relative -m-4 flex flex-1 flex-col rounded-xl p-4">
          <p className="flex items-baseline justify-between gap-4 pb-4">
            <span className="text-xl font-medium tracking-tight">{words.paper}</span>
            <RollingNumber className="text-muted-foreground">{isOpen ? words.many : words.shut}</RollingNumber>
          </p>
          <div
            role="table"
            aria-label={words.paper}
            aria-hidden={!isOpen}
            className="flex flex-1 flex-col justify-between"
          >
            {words.rows.map((row, index) => (
              <div
                key={index}
                role="row"
                className={cn(
                  "grid min-h-(--row-height) grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_5rem] items-center gap-4",
                  index === words.rows.length - 1 && "font-medium",
                )}
              >
                {row.map((text, column) => (
                  <span
                    key={column}
                    role="cell"
                    className={cn("grid items-center *:col-start-1 *:row-start-1", column === 2 && "justify-items-end")}
                  >
                    <span
                      aria-hidden="true"
                      style={{ width: `${pale[index]![column]}%`, transitionDelay: `${index * 45}ms` }}
                      className={cn(
                        "h-2.5 rounded-full bg-foreground/10 transition-opacity duration-300 motion-reduce:transition-none",
                        isOpen && "opacity-0",
                      )}
                    />
                    <span
                      style={{ transitionDelay: `${index * 45}ms` }}
                      className={cn(
                        "min-w-0 truncate transition-opacity duration-300 motion-reduce:transition-none",
                        !isOpen && "opacity-0",
                        column === 1 && "text-muted-foreground",
                      )}
                    >
                      {/* What may not be seen is not in the page either. */}
                      <RollingNumber>{isOpen ? text : ""}</RollingNumber>
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="min-w-0 flex-1 basis-52 text-pretty text-muted-foreground">{words.free}</span>
          <Button variant="outline" onClick={() => toast.add({ title: words.areaOpens, description: words.areaText })}>
            {words.byArea}
          </Button>
        </div>
      </div>
    </section>
  )
}
