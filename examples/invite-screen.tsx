"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, MinusIcon } from "@/registry/sedef/lib/icons"
import { passLight } from "@/registry/sedef/lib/motion"
import { lettersOf, plainOf } from "@/registry/sedef/lib/names"
import { Avatar, AvatarFallback, type AvatarTone } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { Password, type PasswordRule } from "@/registry/sedef/ui/password"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { toast } from "@/registry/sedef/ui/toast"
import { type Language, languages, speak } from "./language"
import { signInWords } from "./sign-in-words"

type State = "open" | "in" | "gone"
interface Seat {
  name: string
  does: string
  agent?: AvatarTone
}
const card = "min-w-0 rounded-3xl bg-card p-(--space-inset) shadow-raised"
const partsOf = (name: string) => name.trim().split(/\s+/).filter(Boolean)

function wordsOf(language: Language) {
  const t = speak(language)
  const { locale } = languages[language]
  const count = (value: number) => value.toLocaleString(locale)
  const lena = t("Lena Vogt", "Lena Vogt", "لينا فوغت")
  const team: Seat[] = [
    { name: lena, does: t("leads the team", "ekibi yönetir", "تقود الفريق") },
    {
      name: t("Deniz Kaya", "Deniz Kaya", "دنيز كايا"),
      does: t("checks the books", "defterleri denetler", "تراجع الدفاتر"),
    },
    { name: t("Omar Haddad", "Ömer Haddad", "عمر حداد"), does: t("signs", "imzalar", "يوقّع") },
    { name: "Ledger", does: t("matches invoices", "faturaları eşleştirir", "يطابق الفواتير"), agent: "lagoon" },
    {
      name: t("Selin Aras", "Selin Aras", "سيلين أراس"),
      does: t("takes goods in", "malları teslim alır", "تستلم البضائع"),
    },
  ]
  return {
    locale,
    team,
    passwordLabels: signInWords(language).password,
    title: t("Invitation", "Davet", "الدعوة"),
    heading: (state: State, first: string) =>
      ({
        open: t(
          `${lena} keeps a place for you at Northgate.`,
          `${lena} Northgate'te size bir yer ayırdı.`,
          `${lena} تحجز لك مكانًا في Northgate.`,
        ),
        in: t(
          `Welcome, ${first}. ${lena} has been told.`,
          `Hoş geldiniz, ${first}. ${lena} haberdar edildi.`,
          `أهلًا بك يا ${first}. أُبلغت ${lena}.`,
        ),
        gone: t(
          `All right. ${lena} will hear that it was not for you.`,
          `Peki. Davetin size olmadığını ${lena} öğrenecek.`,
          `حسنًا. ستعلم ${lena} أن الدعوة لم تكن لك.`,
        ),
      })[state],
    see: t("From your place you see", "Yerinizden görürsünüz", "من مكانك ترى"),
    sees: [
      t("Invoices and suppliers", "Faturalar ve tedarikçiler", "الفواتير والموردين"),
      t("What the team is working on", "Ekibin üzerinde çalıştıkları", "ما يعمل عليه الفريق"),
    ],
    hidden: t("You do not see", "Görmezsiniz", "لا ترى"),
    hides: [
      t("Salaries", "Maaşlar", "الرواتب"),
      t("Whole bank numbers", "Tam banka numaraları", "أرقام الحسابات الكاملة"),
    ],
    name: t("First and last name", "Adınız ve soyadınız", "الاسم الأول والأخير"),
    password: t("A password of your own", "Kendi parolanız", "كلمة مرور خاصة بك"),
    long: t("12 characters", "12 karakter", "١٢ حرفًا"),
    notName: t("Not your name", "Adınız geçmesin", "بلا اسمك"),
    take: t("Take the place", "Yerimi alıyorum", "آخذ المكان"),
    leave: t("It is not for me", "Bu davet bana değil", "ليست لي"),
    rulesOpen: t(
      "The password does not meet both rules yet.",
      "Parola henüz iki kurala da uymuyor.",
      "كلمة المرور لا تستوفي القاعدتين بعد.",
    ),
    bothNames: t(
      "Both names, please. The others see them.",
      "Adınızı ve soyadınızı yazın lütfen. Diğerleri bunu görür.",
      "الاسمان من فضلك. فالآخرون يرونهما.",
    ),
    until: t(
      "For mira.solak@northgate.example, until 4 January.",
      "Davet mira.solak@northgate.example adresine, 4 Ocak'a kadar geçerli.",
      "إلى \u2068mira.solak@northgate.example\u2069، حتى ٤ يناير.",
    ),
    gone: t(
      "Nothing was kept, neither the name nor the password. The invitation ends now.",
      "Hiçbir şey saklanmadı, ne ad ne parola. Davet şimdi sona eriyor.",
      "لم يُحفظ شيء، لا الاسم ولا كلمة المرور. تنتهي الدعوة الآن.",
    ),
    waiting: t(
      "Two things wait for you: the invoices of Ege Ambalaj, which were Lena's, and a short round through the books with Deniz Kaya tomorrow at 10:00.",
      "Sizi iki şey bekliyor: şimdiye kadar Lena'nın baktığı Ege Ambalaj faturaları ve yarın 10.00'da Deniz Kaya ile defterlere kısa bir bakış.",
      "ينتظرك أمران: فواتير Ege Ambalaj التي كانت لدى لينا، وجولة قصيرة في الدفاتر مع دنيز كايا غدًا في العاشرة صباحًا.",
    ),
    begin: t("Go to the first invoice", "İlk faturaya git", "إلى أول فاتورة"),
    begins: t(
      "The first invoice of Ege Ambalaj opens",
      "Ege Ambalaj'ın ilk faturası açılıyor",
      "تُفتح أول فاتورة من Ege Ambalaj",
    ),
    beginsText: t(
      "€12,460 for boxes, due on 30 January.",
      "Kutular için €12.460, son ödeme 30 Ocak.",
      "١٢٬٤٦٠ يورو للصناديق، تستحق في ٣٠ يناير.",
    ),
    afterAll: t("It was for me after all", "Aslında banaydı", "بل كانت لي"),
    table: t("Accounts payable", "Borç hesapları", "الحسابات الدائنة"),
    many: (people: number) =>
      t(`${count(people)} people and an agent`, `${count(people)} kişi ve bir agent`, `${count(people)} أشخاص ووكيل`),
    free: t("Still free", "Hâlâ boş", "ما زال شاغرًا"),
    place: t("Your place", "Sizin yeriniz", "مكانك"),
    now: t("new today", "bugün geldi", "جديد اليوم"),
    nearly: t("almost here", "az kaldı", "على وشك"),
    empty: t("is free", "boş", "شاغر"),
  }
}
type Words = ReturnType<typeof wordsOf>

/** The team around its table, with one place free. It is taken while the name is typed. */
function TeamTable({ words, name, state }: { words: Words; name: string; state: State }) {
  const seat = React.useRef<HTMLSpanElement>(null)
  const has = name.trim() !== "" && state !== "gone"
  React.useEffect(() => {
    if (state === "in" && seat.current) passLight(seat.current)
  }, [state])
  const seats = [undefined, ...words.team]
  const people = words.team.filter(({ agent }) => !agent).length
  return (
    <div className="@container mx-auto w-full max-w-md">
      <div className="relative aspect-[1/1.12] @sm:aspect-square">
        <div className="absolute inset-x-[33%] top-[33%] grid aspect-square place-items-center rounded-full bg-bed text-center @sm:inset-x-[29%] @sm:top-[29%]">
          <div className="px-3">
            <p className="text-base/tight font-medium tracking-tight">{words.table}</p>
            <RollingNumber className="mt-1 block text-xs text-muted-foreground">
              {words.many(state === "in" ? people + 1 : people)}
            </RollingNumber>
          </div>
        </div>
        <ul aria-label={words.table}>
          {seats.map((one, index) => {
            const turn = Math.PI / 2 + (index / seats.length) * Math.PI * 2
            return (
              <li
                key={index}
                style={{ left: `${50 + Math.cos(turn) * 39}%`, top: `${48 + Math.sin(turn) * 38}%` }}
                className="absolute flex w-28 -translate-x-1/2 -translate-y-5.5 flex-col items-center text-center @sm:-translate-y-7"
              >
                {one ? (
                  <Avatar
                    kind={one.agent ? "agent" : "person"}
                    tone={one.agent}
                    cut={3}
                    className="size-11 shadow-raised @sm:size-14"
                  >
                    <AvatarFallback className="text-base">
                      {one.agent ? [...one.name][0] : lettersOf(one.name)}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <span
                    ref={seat}
                    aria-hidden="true"
                    className={cn(
                      "nacre relative grid size-11 place-items-center rounded-full text-base font-medium transition-[background-color,color] duration-300 motion-reduce:transition-none @sm:size-14",
                      state === "in" ? "bg-foreground text-background" : has ? "bg-foreground/16" : "bg-foreground/8",
                    )}
                  >
                    <RollingNumber>{has ? lettersOf(name).toLocaleUpperCase(words.locale) : ""}</RollingNumber>
                  </span>
                )}
                <span
                  className={cn(
                    "mt-1.5 max-w-full truncate font-medium transition-colors duration-200 motion-reduce:transition-none",
                    !one && !has && "text-muted-foreground",
                  )}
                >
                  {one ? (
                    one.name
                  ) : (
                    <RollingNumber>{has ? name.trim() : state === "gone" ? words.free : words.place}</RollingNumber>
                  )}
                </span>
                <span className="text-xs text-muted-foreground @max-sm:sr-only">
                  {one ? (
                    one.does
                  ) : (
                    <RollingNumber>
                      {state === "in" ? words.now : has ? words.nearly : state === "gone" ? "" : words.empty}
                    </RollingNumber>
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/** Both keep their place beside the table. Above it, on a phone, the one that is not there takes none. */
const pane = (isShown: boolean) =>
  cn(
    "grid grid-cols-1 transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none",
    isShown ? "grid-rows-[1fr]" : "opacity-0 max-lg:grid-rows-[0fr] lg:grid-rows-[1fr]",
  )
const inPane =
  "flex min-h-0 max-w-xl flex-col gap-(--space-section) max-lg:-mx-2 max-lg:overflow-hidden max-lg:px-2 max-lg:pb-4"

/** An invitation, taken up. Who asks, who is there already, and what can be seen from this place, before anything is signed. */
export function InviteScreen({ language = "en" }: { language?: Language }) {
  const words = React.useMemo(() => wordsOf(language), [language])
  const [name, setName] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [isAsked, setIsAsked] = React.useState(false)
  const [state, setState] = React.useState<State>("open")
  const heading = React.useRef<HTMLHeadingElement>(null)
  const parts = partsOf(name)
  const rules: PasswordRule[] = [
    { name: words.long, isMet: (text) => text.length >= 12 },
    {
      name: words.notName,
      isMet: (text) => text !== "" && !parts.some((part) => part.length > 2 && plainOf(text).includes(plainOf(part))),
    },
  ]
  const hasName = parts.length > 1
  const isReady = hasName && rules.every(({ isMet }) => isMet(password))
  const isShort = isAsked && !isReady
  const turnTo = (next: State) => {
    setState(next)
    setIsAsked(false)
    // The button that was pressed is gone now.
    heading.current?.focus()
  }
  const seeing = [
    { title: words.see, items: words.sees, Mark: CheckIcon },
    { title: words.hidden, items: words.hides, Mark: MinusIcon },
  ]
  return (
    <section
      aria-label={words.title}
      className={cn(
        card,
        "grid items-center gap-x-14 gap-y-10 text-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:p-10",
      )}
    >
      <div className="flex min-w-0 flex-col gap-(--space-section)">
        <h2
          ref={heading}
          tabIndex={-1}
          className="min-h-20 max-w-xl text-2xl leading-tight font-medium tracking-tight text-pretty outline-hidden sm:text-3xl"
        >
          <RollingNumber>{words.heading(state, parts[0] ?? "")}</RollingNumber>
        </h2>
        <div className="grid grid-cols-1 *:col-start-1 *:row-start-1">
          <div inert={state !== "open"} className={pane(state === "open")}>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                if (isReady) turnTo("in")
                else setIsAsked(true)
              }}
              className={inPane}
            >
              <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
                {seeing.map(({ title, items, Mark }) => (
                  <div key={title}>
                    <dt className="text-muted-foreground">{title}</dt>
                    {items.map((item) => (
                      <dd key={item} className="mt-1.5 flex items-start gap-2">
                        <Mark aria-hidden="true" className="h-lh w-3.5 shrink-0 text-muted-foreground" />
                        {item}
                      </dd>
                    ))}
                  </div>
                ))}
              </dl>
              <div className="grid items-start gap-(--space-stack) sm:grid-cols-2">
                <Field invalid={isAsked && !hasName}>
                  <FieldLabel>{words.name}</FieldLabel>
                  <Input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
                </Field>
                <Password
                  label={words.password}
                  labels={words.passwordLabels}
                  autoComplete="new-password"
                  rules={rules}
                  value={password}
                  onValueChange={setPassword}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Button type="submit" size="lg">
                  {words.take}
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => {
                    setName("")
                    setPassword("")
                    turnTo("gone")
                  }}
                >
                  {words.leave}
                </Button>
                <p
                  role="status"
                  className={cn(
                    "min-w-0 basis-full text-pretty transition-colors duration-200 motion-reduce:transition-none",
                    isShort ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  <RollingNumber>{isShort ? (hasName ? words.rulesOpen : words.bothNames) : words.until}</RollingNumber>
                </p>
              </div>
            </form>
          </div>
          <div inert={state === "open"} className={pane(state !== "open")}>
            <div className={cn(inPane, "items-start")}>
              <p className="min-h-18 text-base text-pretty">
                <RollingNumber>{state === "gone" ? words.gone : words.waiting}</RollingNumber>
              </p>
              <Button
                size="lg"
                variant={state === "in" ? "default" : "outline"}
                onClick={() =>
                  state === "in" ? toast.add({ title: words.begins, description: words.beginsText }) : turnTo("open")
                }
              >
                <RollingNumber>{state === "gone" ? words.afterAll : words.begin}</RollingNumber>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <TeamTable words={words} name={name} state={state} />
    </section>
  )
}
