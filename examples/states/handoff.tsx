"use client"

import { Handoff, HandoffActions, HandoffNote, HandoffSentence, HandoffTerm } from "@/registry/sedef/ui/handoff"

const none = () => {}

export function HandoffStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const term = (label: string, text: string) => (
    <HandoffTerm label={label} options={[{ value: "one", label: text }]} value="one" onValueChange={none} />
  )
  const actions = (pending = false) => (
    <HandoffActions
      confirmLabel={t("İşi devret", "Hand over")}
      cancelLabel={t("Vazgeç", "Cancel")}
      onCancel={none}
      pending={pending}
    />
  )
  return (
    <div className="grid items-start gap-8 sm:grid-cols-2">
      <Handoff label="To an agent" onHandoff={none} onCancel={none}>
        <HandoffSentence>
          {long ? (
            <>
              Bu işi {term("Kim", "Stok")} yapsın:{" "}
              {term("Ne yapabilsin", "fiyatlara ve yayındaki sayfalara dokunmadan taslak hazırlasın")},{" "}
              {term("Ne zaman sorsun", "emin olmadığında")} bana sorsun ve {term("Ne zaman", "cumaya kadar")}{" "}
              tamamlasın.
            </>
          ) : (
            <>
              {term("Who", "Stock")} does this. It may {term("What", "prepare a draft")}, asks me{" "}
              {term("When", "when it is not sure")}, and is through {term("Due", "tomorrow")}.
            </>
          )}
        </HandoffSentence>
        <HandoffNote>
          {t(
            "Sen bakmadan hiçbir şey yayına çıkmaz. İşi istediğin an geri alırsın.",
            "Nothing goes live until you have looked. You can take it back at any time.",
          )}
        </HandoffNote>
        {actions()}
      </Handoff>
      <div className="rounded-3xl bg-card p-[max(0.375rem,calc(var(--radius-3xl)-var(--radius-2xl)))] shadow-raised">
        <Handoff variant="bed" label="To a person" onHandoff={none} onCancel={none}>
          <HandoffSentence>
            {long ? <>Bu işi {term("Kim", "Nora")} yapsın.</> : <>{term("Who", "Nora")} does this.</>}
          </HandoffSentence>
          <HandoffNote>
            {t("Nora haber alır, iş onun listesine geçer.", "Nora is told, and it goes to her list.")}
          </HandoffNote>
          {actions(true)}
        </Handoff>
      </div>
    </div>
  )
}
