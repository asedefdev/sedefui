"use client"

import * as React from "react"
import { cn } from "cn"

import { ArrowLeftIcon } from "@/registry/sedef/lib/more-icons"
import { passLight, smoothHeight } from "@/registry/sedef/lib/motion"
import { Blocked, BlockedReason } from "@/registry/sedef/ui/blocked"
import { Button } from "@/registry/sedef/ui/button"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { OneTimeCode } from "@/registry/sedef/ui/one-time-code"
import { Password } from "@/registry/sedef/ui/password"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { toast } from "@/registry/sedef/ui/toast"
import { type Language, languages, speak } from "./language"
import { WayStop } from "./sign-in-way"
import { signInWords } from "./sign-in-words"

/** "own" has a page of its own to sign in on, "here" signs in here. */
type Way = "none" | "own" | "here" | "unknown"
const companies: [domain: string, name: string, way: Way][] = [
  ["northgate.example", "Northgate", "own"],
  ["meridian.example", "Meridian", "here"],
]
/** What the address says about the way in. An app asks its server for this. */
function wayOf(address: string): { way: Way; company: string; domain: string } {
  const domain = /^[^@\s]+@([^@\s]+\.[a-z]{2,})$/i.exec(address.trim())?.[1]?.toLowerCase() ?? ""
  if (!domain) return { way: "none", company: "", domain }
  const known = companies.find(([one]) => one === domain)
  return known ? { way: known[2], company: known[1], domain } : { way: "unknown", company: domain, domain }
}
/** Every step but the first can be left with "in" or back to the address. */
type Step = "address" | "away" | "password" | "code" | "in"
const card = "min-w-0 rounded-3xl bg-card p-(--space-inset) shadow-raised"
const tries = { password: 4, code: 3 }

function wordsOf(language: Language) {
  const t = speak(language)
  const { locale } = languages[language]
  const count = (value: number) => value.toLocaleString(locale)
  return {
    ...signInWords(language),
    title: t("Sign in", "Giriş", "تسجيل الدخول"),
    app: t("Payments", "Ödemeler", "المدفوعات"),
    greetings: (company: string): Record<Step, string> => ({
      address: t("Good to see you", "Hoş geldiniz", "أهلًا بك"),
      away: t(`Over to ${company}`, `Sıra ${company} sayfasında`, `إلى صفحة ${company}`),
      password: t("Your password", "Parolanız", "كلمة مرورك"),
      code: t("The code from your phone", "Telefonunuza gelen kod", "الرمز من هاتفك"),
      in: t("You are in", "İçeridesiniz", "لقد دخلت"),
    }),
    address: t("Work e-mail", "İş e-postanız", "بريد العمل"),
    unknown: (company: string) =>
      t(`${company} is not known here`, `${company} burada tanınmıyor`, `${company} غير معروف هنا`),
    notWhole: t("This is not a whole address yet", "Bu henüz tam bir adres değil", "هذا ليس عنوانًا كاملًا بعد"),
    goOn: t("Go on", "Devam", "تابع"),
    goOnTo: (company: string) => t(`Go on to ${company}`, `${company} sayfasına geç`, `تابع إلى ${company}`),
    away: t(
      "Their page opens in this window. When you are done there, you come back here, to where you left off.",
      "Sayfaları bu pencerede açılıyor. Oradaki işiniz bitince buraya, kaldığınız yere dönersiniz.",
      "تُفتح صفحتهم في هذه النافذة. وحين تنتهي هناك تعود إلى هنا، إلى حيث توقفت.",
    ),
    waiting: (company: string) => t(`Waiting for ${company}`, `${company} bekleniyor`, `في انتظار ${company}`),
    /** The address stands in it, so it is told apart from other passwords. */
    passwordFor: (address: string) => t(`For ${address}`, `${address} için`, `للعنوان \u2068${address}\u2069`),
    missing: t("The password is missing", "Parola eksik", "كلمة المرور ناقصة"),
    wrong: (left: number) =>
      t(
        `That is not the password. ${left} ${left === 1 ? "try" : "tries"} left`,
        `Parola bu değil. ${count(left)} deneme kaldı`,
        `هذه ليست كلمة المرور. المحاولات الباقية: ${count(left)}`,
      ),
    closed: t(
      "That was the last try. It opens again in 15 minutes.",
      "Bu son denemeydi. 15 dakika sonra yeniden açılır.",
      "كانت هذه آخر محاولة. يُفتح من جديد بعد ١٥ دقيقة.",
    ),
    stay: t("Stay signed in here for 30 days", "Bu cihazda 30 gün açık kalsın", "أبقني مسجلًا هنا ٣٠ يومًا"),
    other: t("Another address", "Başka bir adres", "عنوان آخر"),
    signIn: t("Sign in", "Giriş yap", "ادخل"),
    sent: t(
      "It was sent to the phone that ends in 44.",
      "Sonu 44 ile biten telefona gönderildi.",
      "أُرسل إلى الهاتف المنتهي بـ 44.",
    ),
    fromPhone: t("Code from your phone", "Telefonunuza gelen kod", "الرمز من هاتفك"),
    resent: t("A new code is on its way", "Yeni kod yolda", "رمز جديد في الطريق"),
    opens: t(
      "The payment run of 28 December opens where you left it: 48 payments, 3 still to look at.",
      "28 Aralık ödemeleri bıraktığınız yerde açılıyor: 48 ödeme, bakılacak 3 tane kaldı.",
      "تُفتح دفعات ٢٨ ديسمبر حيث تركتها: ٤٨ دفعة، بقي منها ٣ للنظر.",
    ),
    signOut: t("Sign out again", "Yeniden çıkış yap", "اخرج من جديد"),
    trouble: t("It does not work", "Giremiyorum", "لا أستطيع الدخول"),
    keeper: t("Tell the person who looks after it", "Bununla ilgilenen kişiye yazın", "أخبر من يعتني به"),
    keeperText: t(
      "Deniz Kaya answers for Payments, on extension 140.",
      "Ödemeler'den Deniz Kaya sorumlu, dahili 140.",
      "دنيز كايا مسؤولة المدفوعات، التحويلة 140.",
    ),
    way: t("The way in", "Giriş yolu", "طريق الدخول"),
    done: t("done", "tamam", "تم"),
    you: t("You", "Siz", "أنت"),
    first: (way: Way, company: string) =>
      ({
        none: t("Start with your address", "Adresinizle başlayın", "ابدأ بعنوانك"),
        unknown: t(
          "A whole address, but not one of ours",
          "Adres tam, ama bizde kayıtlı değil",
          "عنوان كامل، لكنه ليس من عناويننا",
        ),
        own: t(`You work at ${company}`, `${company} çalışanısınız`, `تعمل في ${company}`),
        here: t(`You work at ${company}`, `${company} çalışanısınız`, `تعمل في ${company}`),
      })[way],
    second: (way: Way, company: string, domain: string): [title: string, text: string] =>
      ({
        none: [
          t("Your way in", "Nasıl gireceğiniz", "كيف تدخل"),
          t(
            "Some companies let their people in through a page of their own. The address tells us.",
            "Bazı şirketlerin çalışanları kendi sayfalarından girer. Bunu adresten anlarız.",
            "بعض الشركات تُدخل موظفيها عبر صفحة خاصة بها. العنوان يخبرنا بذلك.",
          ),
        ],
        own: [
          t(`The page of ${company}`, `${company} sayfası`, `صفحة ${company}`),
          t(
            `login.${domain}. ${company} wants all its people to sign in there. We never see that password.`,
            `login.${domain}. ${company} bütün çalışanlarının oradan girmesini istiyor. O parolayı biz hiç görmeyiz.`,
            `\u2068login.${domain}\u2069. تريد ${company} أن يدخل كل موظفيها من هناك. نحن لا نرى كلمة المرور تلك أبدًا.`,
          ),
        ],
        here: [
          t("Your password, then a code", "Parolanız, sonra bir kod", "كلمة مرورك، وبعدها رمز"),
          t(
            `${company} has no page of its own. The code comes to your phone.`,
            `${company} için ayrı bir sayfa yok. Kod telefonunuza gelir.`,
            `ليس لدى ${company} صفحة خاصة. يصل الرمز إلى هاتفك.`,
          ),
        ],
        unknown: [
          t("No way in from here", "Buradan giriş yok", "لا دخول من هنا"),
          t(
            `Nobody from ${company} works here yet. Try the address that got the invitation.`,
            `${company} adresiyle çalışan kimse yok. Davetin geldiği adresi deneyin.`,
            `لا أحد من \u2068${company}\u2069 يعمل هنا بعد. جرّب العنوان الذي وصلته الدعوة.`,
          ),
        ],
      })[way] as [string, string],
    back: t("Back where you were", "Kaldığınız yer", "إلى حيث كنت"),
    run: t("The payment run of 28 December", "28 Aralık ödemeleri", "دفعات ٢٨ ديسمبر"),
  }
}

/** One field first. The address decides the way in, and the way is told before it is taken. */
export function SignInScreen({ language = "en" }: { language?: Language }) {
  const words = React.useMemo(() => wordsOf(language), [language])
  const [address, setAddress] = React.useState("")
  const [step, setStep] = React.useState<Step>("address")
  const [password, setPassword] = React.useState("")
  const [problem, setProblem] = React.useState<"missing" | "wrong">()
  const [left, setLeft] = React.useState(tries)
  const [resendAt, setResendAt] = React.useState<number>()
  /** Nothing is called wrong before it was sent once. */
  const [isAsked, setIsAsked] = React.useState(false)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const light = React.useRef<HTMLDivElement>(null)
  const { way, company, domain } = wayOf(address)
  const isKnown = way === "own" || way === "here"
  const isPast = step !== "address"
  const isClosed = left.password === 0

  React.useEffect(() => {
    if (step === "away" || step === "in") heading.current?.focus()
    if (step === "in" && light.current) passLight(light.current)
    if (step !== "away") return
    // The other page. An app leaves here, and comes back by its address.
    const timer = setTimeout(() => setStep("in"), 2600)
    return () => clearTimeout(timer)
  }, [step])
  const back = () => {
    setStep("address")
    setPassword("")
    setProblem(undefined)
    setIsAsked(false)
    // The button that was pressed is gone now.
    heading.current?.focus()
  }
  const askForCode = () => {
    setLeft(tries)
    setResendAt(Date.now() + 30_000)
  }
  const goOn = (event: React.FormEvent) => {
    event.preventDefault()
    setIsAsked(true)
    if (step === "address") {
      if (way === "own") setStep("away")
      if (way === "here") setStep("password")
      return
    }
    if (isClosed) return
    if (!password) return setProblem("missing")
    // Here any long one is right. An app asks its server, which also counts the tries.
    if (password.length >= 8) {
      askForCode()
      return setStep("code")
    }
    setProblem("wrong")
    setLeft({ ...left, password: left.password - 1 })
  }
  const error = isClosed
    ? words.closed
    : problem === "wrong"
      ? words.wrong(left.password)
      : problem === "missing"
        ? words.missing
        : undefined
  const [secondTitle, secondText] = words.second(way, company, domain)
  return (
    <section
      aria-label={words.title}
      className={cn(card, "mx-auto grid max-w-4xl text-sm md:min-h-124 md:grid-cols-[minmax(0,1fr)_20rem] md:p-2")}
    >
      <div className="flex min-w-0 flex-col justify-between gap-8 md:p-9">
        <p className="flex items-center gap-2.5 font-medium">
          <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-brand">
            <span className="size-2 rounded-full bg-brand-foreground" />
          </span>
          {words.app}
        </p>
        <div ref={smoothHeight} className="min-w-0 flex-1 md:pt-10">
          <h2
            ref={heading}
            tabIndex={-1}
            className="mb-6 text-3xl font-medium tracking-tight text-pretty outline-hidden"
          >
            <RollingNumber>{words.greetings(company)[step]}</RollingNumber>
          </h2>
          <div key={step} className="transition-opacity duration-250 motion-reduce:transition-none starting:opacity-0">
            {step === "address" && (
              <form noValidate onSubmit={goOn} className="flex flex-col gap-(--space-stack)">
                <Field>
                  <FieldLabel>{words.address}</FieldLabel>
                  <Input
                    type="email"
                    dir="ltr"
                    autoComplete="username"
                    placeholder="lena@northgate.example"
                    value={address}
                    onChange={(event) => {
                      setAddress(event.target.value)
                      // The tries belong to an address. Going back and forth does not bring them back.
                      setLeft(tries)
                    }}
                  />
                </Field>
                <p
                  role="status"
                  className={cn(
                    "min-h-lh text-destructive transition-opacity duration-200 motion-reduce:transition-none",
                    (!isAsked || isKnown) && "opacity-0",
                  )}
                >
                  <RollingNumber>
                    {isAsked && !isKnown ? (way === "unknown" ? words.unknown(company) : words.notWhole) : ""}
                  </RollingNumber>
                </p>
                <Button type="submit" size="lg">
                  <RollingNumber>{way === "own" ? words.goOnTo(company) : words.goOn}</RollingNumber>
                </Button>
              </form>
            )}
            {step === "away" && (
              <div className="flex min-h-40 flex-col justify-between gap-6">
                <p className="text-base text-pretty">{words.away}</p>
                <Button size="lg" pending className="w-full">
                  {words.waiting(company)}
                </Button>
              </div>
            )}
            {step === "password" && (
              <form noValidate onSubmit={goOn} className="flex flex-col gap-(--space-stack)">
                {/* For the password manager of the browser. */}
                <Input
                  hidden
                  readOnly
                  aria-label={words.address}
                  type="email"
                  autoComplete="username"
                  value={address.trim()}
                />
                <Password
                  label={words.passwordFor(address.trim())}
                  value={password}
                  error={error}
                  disabled={isClosed}
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- they have just gone on to this one field
                  autoFocus
                  labels={words.password}
                  onValueChange={(value) => {
                    setPassword(value)
                    setProblem(undefined)
                  }}
                />
                <Field orientation="horizontal">
                  <Checkbox />
                  <FieldLabel>{words.stay}</FieldLabel>
                </Field>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={words.other}
                    onClick={back}
                    className="size-[calc(var(--control-height)+0.25rem)]"
                  >
                    <ArrowLeftIcon className="rtl:rotate-180" />
                  </Button>
                  <Blocked
                    when={isClosed}
                    render={
                      <Button type="submit" size="lg" className="flex-1">
                        {words.signIn}
                      </Button>
                    }
                  >
                    <BlockedReason>{words.closed}</BlockedReason>
                  </Blocked>
                </div>
              </form>
            )}
            {step === "code" && (
              <div className="flex flex-col gap-(--space-section)">
                <p className="text-pretty text-muted-foreground">{words.sent}</p>
                <OneTimeCode
                  label={words.fromPhone}
                  labels={words.code}
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- they have just gone on to this one field
                  autoFocus
                  tries={left.code}
                  resendAt={resendAt}
                  // Here every code but 000000 is right.
                  onCheck={async (code) => {
                    await new Promise((resolve) => setTimeout(resolve, 700))
                    const isRight = code !== "000000"
                    if (isRight) setTimeout(() => setStep("in"), 700)
                    else setLeft((old) => ({ ...old, code: old.code - 1 }))
                    return isRight
                  }}
                  onResend={() => {
                    askForCode()
                    toast.add({ title: words.resent })
                  }}
                />
              </div>
            )}
            {step === "in" && (
              <div
                ref={light}
                className="nacre relative -m-2 flex min-h-40 flex-col justify-between gap-6 rounded-xl p-2"
              >
                <p className="text-base text-pretty">{words.opens}</p>
                <Button size="lg" variant="outline" className="w-full" onClick={back}>
                  {words.signOut}
                </Button>
              </div>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          className="-ms-3 self-start"
          onClick={() => toast.add({ title: words.keeper, description: words.keeperText })}
        >
          {words.trouble}
        </Button>
      </div>
      <div className="rounded-2xl bg-bed p-6 max-md:-m-[calc(var(--space-inset)-0.5rem)] max-md:mt-8 md:p-9">
        <ol aria-label={words.way} className="flex h-full flex-col justify-center">
          <WayStop
            title={address.trim() || words.you}
            text={words.first(way, company)}
            state={isPast || isKnown ? "done" : "now"}
            done={words.done}
            className="min-h-24"
          />
          <WayStop
            title={secondTitle}
            text={secondText}
            state={step === "in" ? "done" : isPast || isKnown ? "now" : "open"}
            done={words.done}
            className="min-h-32"
          />
          <WayStop
            title={words.back}
            text={words.run}
            state={step === "in" ? "done" : "open"}
            done={words.done}
            isLast
            className="min-h-12"
          />
        </ol>
      </div>
    </section>
  )
}
