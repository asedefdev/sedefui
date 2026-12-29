"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, ClockIcon } from "@/registry/sedef/lib/icons"
import { BellIcon } from "@/registry/sedef/lib/more-icons"
import { sayLength, sayTime } from "@/registry/sedef/lib/time"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Slider } from "@/registry/sedef/ui/slider"
import { toast } from "@/registry/sedef/ui/toast"
import { type Language, languages, speak } from "./language"

/** Minutes of the night. The work begins at two. */
const begin = 120
const dawn = 275
/** From this minute on it is known that it takes longer, and by how much. */
const learned = 190
const more = 25
const card = "min-w-0 rounded-3xl bg-card p-(--space-inset) shadow-raised"

type StepId = "copy" | "move" | "count" | "open"
const stepsOf = (isLate: boolean): { id: StepId; from: number; to: number }[] => {
  const extra = isLate ? more : 0
  return [
    { id: "copy", from: begin, to: 145 },
    { id: "move", from: 145, to: 205 + extra },
    { id: "count", from: 205 + extra, to: 230 + extra },
    { id: "open", from: 230 + extra, to: 240 + extra },
  ]
}

function wordsOf(language: Language) {
  const t = speak(language)
  const { locale } = languages[language]
  /** At night an hour goes to 24 in every language. */
  const time = (minute: number) => sayTime(minute, `${locale}-u-hc-h23`)
  const long = (minutes: number) => sayLength(minutes, locale)
  const records = (3104882).toLocaleString(locale)
  const things: { name: string; closed: string; open: string; isShut?: boolean }[] = [
    {
      name: t("Reading", "Okumak", "القراءة"),
      closed: t(
        `Everything up to ${time(begin)} can be read`,
        `Saat ${time(begin)} öncesindeki her şey okunabilir`,
        `يمكن قراءة كل ما قبل ${time(begin)}`,
      ),
      open: t(
        "All of it, also what came in meanwhile",
        "Bu arada gelenler dahil hepsi",
        "كل شيء، حتى ما وصل في هذه الأثناء",
      ),
    },
    {
      name: t("Reports", "Raporlar", "التقارير"),
      closed: t(
        `They run on the copy of ${time(begin)}`,
        `Saat ${time(begin)} kopyasıyla çalışıyorlar`,
        `تعمل على نسخة ${time(begin)}`,
      ),
      open: t("They run on the records of now", "Şimdiki kayıtlarla çalışıyorlar", "تعمل على سجلات الآن"),
    },
    {
      name: t("Writing", "Yazmak", "الكتابة"),
      closed: t("Closed. What you had begun is kept", "Kapalı. Başladıklarınız saklandı", "مغلقة. ما بدأته محفوظ"),
      open: t(
        "Your three drafts are where you left them",
        "Üç taslağınız bıraktığınız yerde",
        "مسوداتك الثلاث حيث تركتها",
      ),
      isShut: true,
    },
    {
      name: t("Payments", "Ödemeler", "المدفوعات"),
      closed: t(
        `12 wait. None of them is due before ${time(540)}`,
        `12 ödeme bekliyor. Hiçbirinin saati ${time(540)} öncesinde değil`,
        `تنتظر ١٢ دفعة. لا تستحق أي منها قبل ${time(540)}`,
      ),
      open: t(
        `12 leave at ${time(540)}, as planned`,
        `12 ödeme planlandığı gibi ${time(540)} saatinde çıkıyor`,
        `تخرج ١٢ دفعة في ${time(540)} كما هو مخطط`,
      ),
      isShut: true,
    },
  ]
  return {
    time,
    things,
    title: t("Closed for work", "Bakım arası", "مغلق للصيانة"),
    closed: t("Closed for work. Open again at", "Bakımdayız. Yeniden açılış", "مغلق للصيانة. يُفتح من جديد في"),
    openSince: t("Open again since", "Yeniden açık, saat", "مفتوح من جديد منذ"),
    /** What the reader wants to know first, and after it the reason. */
    first: {
      inTime: (left: number) =>
        t(
          `In ${long(left)}, and so far on time.`,
          `${long(left)} sonra. Şimdilik zamanında.`,
          `بعد ${long(left)}، وفي الموعد حتى الآن.`,
        ),
      late: t(
        `${more} minutes later than we had said.`,
        `Söylediğimizden ${more} dakika geç.`,
        "متأخر ٢٥ دقيقة عما قلناه.",
      ),
      open: (took: number) =>
        t(
          `It took ${long(took)}, ${more} minutes more than we had said.`,
          `${long(took)} sürdü, söylediğimizden ${more} dakika fazla.`,
          `استغرق ${long(took)}، أي أكثر بـ ٢٥ دقيقة مما قلناه.`,
        ),
    },
    reason: {
      inTime: t(
        "We move to larger machines, so that the end of the month does not make you wait.",
        "Ay sonunda beklemeyin diye daha büyük makinelere geçiyoruz.",
        "ننتقل إلى أجهزة أكبر كي لا تنتظر في نهاية الشهر.",
      ),
      late: t(
        `Moving the records is slower than in the rehearsal. We have known since ${time(learned)}.`,
        `Kayıtları taşımak provadakinden yavaş. Bunu ${time(learned)} saatinde öğrendik.`,
        `نقل السجلات أبطأ مما كان في التجربة. عرفنا ذلك في ${time(learned)}.`,
      ),
      open: t(
        `${records} records were moved, and as many were counted afterwards.`,
        `${records} kayıt taşındı, ardından bir o kadarı sayıldı.`,
        `نُقل ${records} سجل، وعُدّ العدد نفسه بعد ذلك.`,
      ),
    },
    tell: t("Tell me when it is open", "Açılınca haber ver", "أخبرني حين يُفتح"),
    told: t("You will be told", "Haber vereceğiz", "سنخبرك"),
    back: t("Back to where you were", "Kaldığınız yere dönün", "عد إلى حيث كنت"),
    run: t("The payment run of 28 December opens", "28 Aralık ödemeleri açılıyor", "تُفتح دفعات ٢٨ ديسمبر"),
    runText: t("It is where you left it.", "Bıraktığınız yerde.", "هي حيث تركتها."),
    work: t("What is being done", "Yapılanlar", "ما يجري"),
    steps: {
      copy: t("Copy everything", "Her şeyi kopyala", "نسخ كل شيء"),
      move: t("Move the records", "Kayıtları taşı", "نقل السجلات"),
      count: t("Count and compare", "Say ve karşılaştır", "العد والمقارنة"),
      open: t("Open the doors", "Kapıları aç", "فتح الأبواب"),
    } satisfies Record<StepId, string>,
    stepEnd: (minute: number, isDone: boolean) =>
      isDone
        ? t(`done at ${time(minute)}`, `bitti, ${time(minute)}`, `انتهى في ${time(minute)}`)
        : t(`until ${time(minute)}`, `bitiş ${time(minute)}`, `حتى ${time(minute)}`),
    now: {
      inTime: (end: number) => t(`Open at ${time(end)}`, `Açılış ${time(end)}`, `يُفتح في ${time(end)}`),
      late: (end: number) =>
        t(
          `Later than said. Open at ${time(end)}`,
          `Söylenenden geç. Açılış ${time(end)}`,
          `متأخر. يُفتح في ${time(end)}`,
        ),
      open: t("Open again", "Yeniden açık", "مفتوح من جديد"),
    },
    tryIt: t("To try it out, move the night on", "Denemek için geceyi ilerletin", "للتجربة، قدّم الليل"),
    marks: [
      { value: 145, label: t("in time", "zamanında", "في الموعد") },
      { value: learned, label: t("late", "gecikme", "تأخر") },
      { value: 265, label: t("open", "açık", "مفتوح") },
    ],
  }
}

/** Closed for work. The largest thing on it is when it opens again, and it says so at once when that changes. */
export function MaintenanceScreen({ language = "en" }: { language?: Language }) {
  const words = React.useMemo(() => wordsOf(language), [language])
  const { time } = words
  const [now, setNow] = React.useState(168)
  const [isTold, setIsTold] = React.useState(false)
  const isLate = now >= learned
  const steps = stepsOf(isLate)
  const end = steps.at(-1)!.to
  const isOpen = now >= end
  const state = isOpen ? "open" : isLate ? "late" : "inTime"
  const current = steps.find(({ to }) => now < to)
  React.useEffect(() => {
    // A minute passes in four seconds, so that something can be seen here. An app takes the time of its server.
    const timer = setInterval(
      () => document.visibilityState === "visible" && setNow((old) => Math.min(dawn, old + 1)),
      4000,
    )
    return () => clearInterval(timer)
  }, [])
  const first =
    state === "open"
      ? words.first.open(end - begin)
      : state === "late"
        ? words.first.late
        : words.first.inTime(end - now)
  return (
    <div className="flex flex-col gap-6 text-sm">
      <section aria-label={words.title} className={cn(card, "@container/work flex flex-col gap-10 lg:p-10")}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2>
            <RollingNumber className="block text-base text-muted-foreground">
              {isOpen ? words.openSince : words.closed}
            </RollingNumber>
            <RollingNumber
              dir="ltr"
              className="mt-1 block w-fit text-8xl leading-none font-medium tracking-tighter @3xl/work:text-9xl"
            >
              {time(end)}
            </RollingNumber>
          </h2>
          <div className="flex max-w-sm min-w-0 flex-col items-start gap-4 @3xl/work:pb-4">
            <p className="min-h-24 text-base text-pretty">
              <RollingNumber className={cn(state === "late" && "font-medium")}>{first}</RollingNumber>{" "}
              <RollingNumber className="text-muted-foreground">{words.reason[state]}</RollingNumber>
            </p>
            <Button
              size="lg"
              variant={isOpen ? "default" : "outline"}
              aria-pressed={isOpen ? undefined : isTold}
              onClick={() =>
                isOpen ? toast.add({ title: words.run, description: words.runText }) : setIsTold(!isTold)
              }
            >
              {!isOpen && (isTold ? <CheckIcon /> : <BellIcon />)}
              <RollingNumber>{isOpen ? words.back : isTold ? words.told : words.tell}</RollingNumber>
            </Button>
          </div>
        </div>
        <ol aria-label={words.work} className="flex gap-1.5 @max-2xl/work:flex-col">
          {steps.map(({ id, from, to }) => {
            const share = Math.max(0, Math.min(1, (now - from) / (to - from)))
            const isNow = id === current?.id
            return (
              <li
                key={id}
                aria-current={isNow ? "step" : undefined}
                // As wide as it takes long, and still wide enough for its name.
                style={{ flexGrow: Math.max(18, to - from) }}
                className="min-w-0 basis-0 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none @max-2xl/work:grid @max-2xl/work:grid-cols-[minmax(0,1fr)_40%] @max-2xl/work:items-center @max-2xl/work:gap-3"
              >
                <span
                  aria-hidden="true"
                  className="block h-3 overflow-hidden rounded-full bg-bed @max-2xl/work:order-1"
                >
                  <span
                    data-busy={isNow ? "" : undefined}
                    style={{ width: `${share * 100}%` }}
                    className="nacre-wait relative block h-full rounded-full bg-foreground transition-[width] duration-500 ease-out [--nacre:var(--nacre-on-ink)] motion-reduce:transition-none"
                  />
                </span>
                <span className="mt-2.5 block min-w-0 @max-2xl/work:mt-0">
                  <span
                    className={cn(
                      "block truncate transition-colors duration-200 motion-reduce:transition-none",
                      isNow ? "font-medium" : "text-muted-foreground",
                    )}
                  >
                    {words.steps[id]}
                  </span>
                  <RollingNumber className="block text-xs text-muted-foreground">
                    {words.stepEnd(to, share === 1)}
                  </RollingNumber>
                </span>
              </li>
            )
          })}
        </ol>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 @4xl/work:grid-cols-4">
          {words.things.map(({ name, closed, open, isShut }) => {
            const isOn = isOpen || !isShut
            return (
              <div key={name}>
                <dt className="flex items-center gap-2 font-medium">
                  <span
                    aria-hidden="true"
                    className="relative size-4 *:absolute *:inset-0 *:size-4 *:transition-opacity *:duration-300 motion-reduce:*:transition-none"
                  >
                    <CheckIcon strokeWidth={2.5} className={cn(!isOn && "opacity-0")} />
                    <ClockIcon className={cn("text-muted-foreground", isOn && "opacity-0")} />
                  </span>
                  {name}
                </dt>
                <dd className="mt-1 text-pretty text-muted-foreground">
                  <RollingNumber>{isOpen ? open : closed}</RollingNumber>
                </dd>
              </div>
            )
          })}
        </dl>
        <p role="status" className="sr-only">
          {state === "open" ? words.now.open : words.now[state](end)}
        </p>
      </section>
      {/* Only for trying it out. It does not belong to the page. */}
      <div className="mx-auto grid w-full max-w-2xl items-start gap-x-5 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)]">
        <span className="text-muted-foreground sm:leading-(--control-height)">{words.tryIt}</span>
        <Slider
          aria-label={words.tryIt}
          value={now}
          min={begin}
          max={dawn}
          format={time}
          onValueChange={setNow}
          marks={words.marks}
        />
      </div>
    </div>
  )
}
