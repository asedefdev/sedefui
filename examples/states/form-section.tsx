"use client"

import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { FormNeed, FormSection, SectionedForm, type SectionedFormLabels } from "@/registry/sedef/ui/form-section"
import { Input } from "@/registry/sedef/ui/input"
import { Switch } from "@/registry/sedef/ui/switch"

const none = () => {}

/** Something is missing, it is being sent, it is done in a narrow place, and a section alone with nothing to save. */
export function FormSectionStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const locale = arabic ? "ar-EG" : long ? "tr-TR" : "en-GB"
  const number = new Intl.NumberFormat(locale)
  const labels: SectionedFormLabels = {
    sections: t("Bölümler", "Sections", "الأقسام"),
    complete: t("tamam", "complete", "مكتمل"),
    missing: (fields, sections) =>
      t(
        `${number.format(sections)} bölümde ${number.format(fields)} zorunlu alan henüz doldurulmadı`,
        `${fields} missing in ${sections} sections`,
        `ينقص ${number.format(fields)} في ${number.format(sections)}`,
      ),
    ready: t("Eksik bir şey kalmadı, gönderebilirsiniz", "Nothing is missing", "لا ينقص شيء"),
    next: t("Sıradaki eksik alana git", "Next missing one", "التالي الناقص"),
    save: t("Onaya gönder", "Send it in", "إرسال"),
    saved: t("Gönderildi", "Sent", "أُرسل"),
    after: t(
      "Gönderildi. Önce Lena Vogt bakıyor, sonra finans müdürüne gidiyor.",
      "Sent. Lena Vogt looks at it first.",
      "أُرسل. تراجعه لينا أولًا.",
    ),
  }
  const one = (name: string, label: string, value?: string, optional = false) => (
    <Field>
      <FieldLabel>
        {label}{" "}
        <FormNeed
          name={name}
          optional={t("isterseniz", "if you like", "اختياري")}
          missing={t("eksik", "is missing", "ناقص")}
        />
      </FieldLabel>
      <Input name={name} required={!optional} defaultValue={value} />
    </Field>
  )
  const sections = (isFull: boolean) => [
    {
      id: "who",
      name: t("Şirketin kimlik bilgileri", "Company", "الشركة"),
      text: t(
        "Ticaret sicilinde nasıl yazıyorsa öyle. Sözleşmeler bu ada düzenleniyor.",
        "As it stands in the trade register.",
        "كما في السجل التجاري.",
      ),
      children: (
        <>
          {one("name", t("Ticaret unvanı", "Name", "الاسم"), "Rhein Technik GmbH")}
          {one("tax", t("Vergi dairesi ve vergi numarası", "Tax number", "الرقم الضريبي"), isFull ? "DE1" : undefined)}
          {one("since", t("Kuruluş yılı", "Founded", "التأسيس"), undefined, true)}
        </>
      ),
    },
    {
      id: "money",
      name: t("Ödeme koşulları", "Payment", "الدفع"),
      children: one("iban", "IBAN", isFull ? "DE89 3704" : undefined),
    },
  ]
  const form = { label: t("Yeni tedarikçi", "New supplier", "مورد جديد"), locale, labels, onSave: none }
  const card = "rounded-3xl bg-card p-(--space-inset) shadow-raised"
  return (
    <div dir={arabic ? "rtl" : undefined} className="flex flex-col gap-6">
      <div className={card}>
        <SectionedForm {...form} className="h-88" sections={sections(false)} />
      </div>
      <div className={card}>
        <SectionedForm {...form} className="h-88" state="saving" sections={sections(true)} />
      </div>
      <div className={`w-88 max-w-full ${card}`}>
        <SectionedForm {...form} state="saved" sections={sections(true)} />
      </div>
      <div className={card}>
        <FormSection
          title={t("Siz yokken gelen postalar", "Mail", "البريد")}
          text={t(
            "Uygulamada olmadığınız zaman size neyi, ne sıklıkla gönderelim. Her değişiklik hemen geçerli olur.",
            "What we send you when you are not here.",
            "ما نرسله إليك حين لا تكون هنا.",
          )}
        >
          <Field orientation="horizontal">
            <FieldLabel>
              {t("Haftada bir kez, nelerin değiştiğini anlatan özet", "Once a week, what has changed", "ملخص أسبوعي")}
            </FieldLabel>
            <Switch defaultChecked />
          </Field>
          <Field orientation="horizontal">
            <FieldLabel>{t("Biri adımı andığında", "When somebody names me", "حين يذكرني أحد")}</FieldLabel>
            <Switch />
          </Field>
        </FormSection>
      </div>
    </div>
  )
}
