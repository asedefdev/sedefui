import type { OneTimeCodeLabels } from "@/registry/sedef/ui/one-time-code"
import type { PasswordLabels, PasswordRuleLabels } from "@/registry/sedef/ui/password"
import { type Language, languages, speak } from "./language"

/** What a password and a code from the phone say, wherever an app asks for them. */
export function signInWords(language: Language) {
  const t = speak(language)
  const count = (value: number) => value.toLocaleString(languages[language].locale)
  const password: PasswordLabels & PasswordRuleLabels = {
    show: t("Show the password", "Parolayı göster", "أظهر كلمة المرور"),
    hide: t("Cover the password", "Parolayı gizle", "أخفِ كلمة المرور"),
    capsLock: t("Caps Lock is on", "Caps Lock açık", "Caps Lock مفعّل"),
    needs: t("It needs", "Şunlar gerekiyor", "تحتاج إلى"),
    missing: (many) => t(`${count(many)} still missing`, `${count(many)} şey daha eksik`, `ما زال ينقص ${count(many)}`),
    met: t("Good. Nothing is missing", "Güzel. Eksik bir şey yok", "جيد. لا ينقص شيء"),
    ruleMet: t("met", "tamam", "تم"),
    ruleMissing: t("missing", "eksik", "ناقص"),
  }
  const code: OneTimeCodeLabels = {
    digit: (place, of) =>
      t(
        `Digit ${place} of ${of}`,
        `${count(of)} rakamın ${count(place)}. sırası`,
        `الرقم ${count(place)} من ${count(of)}`,
      ),
    help: t("It is checked when it is complete", "Tamamlanınca kendiliğinden denetlenir", "يُفحص حين يكتمل"),
    checking: t("Checking", "Denetleniyor", "جارٍ الفحص"),
    wrong: (tries = 0) =>
      t(
        `That code was not right. ${tries === 1 ? "1 try" : `${tries} tries`} left`,
        `Bu kod doğru değil. ${count(tries)} deneme kaldı`,
        `هذا الرمز غير صحيح. المحاولات الباقية: ${count(tries)}`,
      ),
    locked: t(
      "That was the last try. Ask for a new code",
      "Bu son denemeydi. Yeni bir kod isteyin",
      "كانت هذه آخر محاولة. اطلب رمزًا جديدًا",
    ),
    failed: t(
      "It could not be checked. Press Enter to try again",
      "Denetlenemedi. Yeniden denemek için Enter'a basın",
      "تعذّر الفحص. اضغط Enter للمحاولة من جديد",
    ),
    right: t("Right. You are in", "Doğru. İçeridesiniz", "صحيح. لقد دخلت"),
    resend: t("Send a new code", "Yeni kod gönder", "أرسل رمزًا جديدًا"),
    resendIn: (time) => t(`New code in ${time}`, `Yeni kod: ${time} sonra`, `رمز جديد بعد ${time}`),
  }
  return { password, code }
}
