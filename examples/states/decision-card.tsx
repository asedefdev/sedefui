"use client"

import {
  DecisionActions,
  DecisionAgent,
  DecisionCard,
  DecisionChange,
  DecisionChanges,
  DecisionOptions,
  DecisionOutcome,
  DecisionReason,
  DecisionScope,
  type DecisionState,
  DecisionTitle,
} from "@/registry/sedef/ui/decision-card"

const none = () => {}

export function DecisionCardStates({ long }: { long: boolean }) {
  const text = long
    ? {
        title: "Vadesi geçen faturaların müşterilerine hatırlatma göndereyim mi?",
        reason: "Bu faturaların vadesi 14 günden fazla geçti ve müşterilerin hiçbiri henüz yanıt vermedi.",
        confirm: "3 hatırlatma gönder",
        decline: "Gönderme",
        scope: "Bu konuşmada bir daha sorma",
        undo: "Agent ayarlarından geri alabilirsiniz.",
      }
    : {
        title: "Send 3 payment reminders?",
        reason: "These invoices are more than 14 days late.",
        confirm: "Send 3 emails",
        decline: "Do not send",
        scope: "Do not ask again",
        undo: "Take it back in the settings.",
      }
  const outcomes: Partial<Record<DecisionState, string>> = long
    ? {
        approved: "3 hatırlatma gönderildi",
        declined: "Hiçbir şey gönderilmedi",
        answered: "Agent yanıtınızla devam ediyor",
        expired: "Müşteriler bu sırada ödeme yaptı",
        failed: "Posta sunucusu yanıt vermedi. Yeniden deneyebilirsiniz.",
      }
    : {
        approved: "3 reminders sent",
        declined: "Nothing was sent",
        answered: "The agent goes on",
        expired: "The customers have paid",
        failed: "The mail server did not answer",
      }
  const options = long
    ? [
        { value: "a", label: "Türkçe", description: "Üç müşteri de size Türkçe yazdı.", hint: "Önerilen" },
        { value: "b", label: "İngilizce" },
      ]
    : [
        { value: "a", label: "Turkish", hint: "Recommended" },
        { value: "b", label: "English" },
      ]
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {(["waiting", "sending", "failed", "approved", "declined", "expired"] as const).map((state) => (
        <DecisionCard key={state} kind="approve" state={state}>
          <DecisionAgent aside={long ? "2 dakika önce" : "2 min ago"}>
            {long ? "Tahsilat ajanı" : "Collections agent"}
          </DecisionAgent>
          <DecisionTitle level={2}>{text.title}</DecisionTitle>
          <DecisionReason>{text.reason}</DecisionReason>
          <DecisionChanges>
            <DecisionChange aside="3">{long ? "E-posta alan müşteriler" : "Customers who get an email"}</DecisionChange>
          </DecisionChanges>
          <DecisionActions confirmLabel={text.confirm} onConfirm={none} declineLabel={text.decline} onDecline={none} />
          <DecisionOutcome>{outcomes[state]}</DecisionOutcome>
        </DecisionCard>
      ))}
      {(
        [
          ["waiting", false],
          ["answered", true],
        ] as const
      ).map(([state, multiple]) => (
        <DecisionCard key={state} kind="choose" state={state}>
          <DecisionTitle level={2}>{long ? "Hangi dilde yazayım?" : "Which language?"}</DecisionTitle>
          <DecisionOptions multiple={multiple} options={options} value={["a"]} onValueChange={none} />
          <DecisionScope checked={!multiple} onCheckedChange={none} undo={text.undo}>
            {text.scope}
          </DecisionScope>
          <DecisionActions confirmLabel={long ? "Bu dili kullan" : "Use this language"} onConfirm={none} />
          <DecisionOutcome>{outcomes[state]}</DecisionOutcome>
        </DecisionCard>
      ))}
    </div>
  )
}
