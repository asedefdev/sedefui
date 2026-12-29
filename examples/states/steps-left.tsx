"use client"

import { type StepLeft, StepsLeft, type StepsLeftLabels } from "@/registry/sedef/ui/steps-left"

/** Stays busy for ever, so that the waiting button can be seen. */
const never = () => new Promise<void>(() => {})

export function StepsLeftStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels: StepsLeftLabels = {
    left: (steps, minutes) =>
      t(
        `${steps} adım kaldı, ${minutes ? `yaklaşık ${minutes} dakika` : "hiçbiri sizde değil"}`,
        `${steps} left, ${minutes ? `about ${minutes} minutes` : "none of them yours"}`,
        `بقيت ${steps} خطوات، ${minutes ? `نحو ${minutes} دقائق` : "ليست عندك"}`,
      ),
    ready: t("Her şey hazır", "Everything is ready", "كل شيء جاهز"),
    minutes: (minutes) => t(`${minutes} dk`, `${minutes} min`, `${minutes} د`),
    done: t("Bitti", "Done", "تم"),
  }
  const steps: StepLeft[] = [
    {
      id: "1",
      name: t(
        "Şirketin ticaret sicilindeki tam unvanı ve vergi numarası",
        "Company and tax number",
        "الشركة والرقم الضريبي",
      ),
      minutes: 2,
      isDone: true,
      action: t("Doldurun", "Fill in", "املأ"),
    },
    {
      id: "2",
      name: t(
        "Ödemelerin çıkacağı banka hesabını bağlayın ve bankanın izin sayfasında onaylayın",
        "Connect a bank account",
        "اربط حسابًا مصرفيًا",
      ),
      minutes: 4,
      action: t("Hesabı bağlayın", "Connect", "اربط"),
    },
    {
      id: "3",
      name: t("Şirket hesabıyla giriş", "Sign in with your company account", "الدخول بحساب الشركة"),
      waits: t(
        "Ömer Haddad'ın izin vermesi gerekiyor, dün saat 16.40'ta soruldu",
        "Omar Haddad has to allow it",
        "على عمر حداد أن يسمح بذلك",
      ),
      action: t("Hatırlatın", "Remind", "ذكّره"),
    },
  ]
  const title = t("İlk ödemeden önce yapılacaklar", "Before the first payment", "قبل أول دفعة")
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <StepsLeft title={title} steps={steps} onAction={never} labels={labels} />
      <StepsLeft
        title={title}
        steps={steps.map((one) => (one.waits ? one : { ...one, isDone: true }))}
        onAction={never}
        labels={labels}
      />
      <StepsLeft
        title={title}
        steps={steps.map((one) => ({ ...one, isDone: true }))}
        onAction={never}
        labels={labels}
      />
    </div>
  )
}
