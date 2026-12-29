"use client"

import { Password } from "@/registry/sedef/ui/password"

export function PasswordStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels = {
    show: t("Parolayı göster", "Show the password", "أظهر كلمة المرور"),
    hide: t("Parolayı ört", "Cover the password", "أخفِ كلمة المرور"),
    capsLock: t("Caps Lock açık", "Caps Lock is on", "Caps Lock مفعّل"),
    needs: t("Şunlar gerekiyor", "It needs", "تحتاج إلى"),
    missing: (many: number) => t(`${many} şey daha eksik`, `${many} still missing`, `ينقص ${many}`),
    met: t("Güzel. Eksik bir şey kalmadı", "Good. Nothing is missing", "جيد، لا ينقص شيء"),
    ruleMet: t("tamam", "met", "تم"),
    ruleMissing: t("eksik", "missing", "ناقص"),
  }
  const rules = [
    { name: t("En az 12 karakter", "12 characters", "12 حرفًا"), isMet: (text: string) => text.length >= 12 },
    {
      name: t("Harf olmayan bir işaret ya da bir rakam", "A digit or a sign", "رقم أو علامة"),
      isMet: (text: string) => /[^\p{L}\s]/u.test(text),
    },
    {
      name: t("Adınız, soyadınız ve şirketinizin adı geçmesin", "Not your name", "بدون اسمك"),
      isMet: (text: string) => text !== "" && !/lena/i.test(text),
    },
  ]
  const label = t("Yeni parola", "New password", "كلمة مرور جديدة")
  return (
    <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
      <Password label={label} rules={rules} labels={labels} autoComplete="new-password" />
      <Password label={label} rules={rules} labels={labels} autoComplete="new-password" defaultValue="mavi-7" />
      <Password
        label={label}
        rules={rules}
        labels={labels}
        autoComplete="new-password"
        defaultValue="mavi-kapi-7-deniz"
      />
      <Password
        label={t("Parola", "Password", "كلمة المرور")}
        labels={labels}
        defaultValue="mavi"
        aside={
          <a href="#forgot" className="underline underline-offset-3">
            {t("Parolanızı mı unuttunuz?", "Forgot it?", "نسيتها؟")}
          </a>
        }
        error={t(
          "Parola bu değil. 3 denemeniz kaldı, sonra hesap yarım saat kapanır",
          "That is not the password. 3 tries left",
          "كلمة المرور غير صحيحة",
        )}
      />
      <Password label={t("Parola", "Password", "كلمة المرور")} labels={labels} defaultValue="mavi" disabled />
    </div>
  )
}
