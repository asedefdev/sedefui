"use client"

import {
  AnswerClaim,
  AnswerOpinion,
  type AnswerSource,
  AnswerSources,
  AnswerText,
  AnswerValue,
  SourcedAnswer,
} from "@/registry/sedef/ui/sourced-answer"

const none = () => {}

export function SourcedAnswerStates({ long }: { long: boolean }) {
  const show = (state: "fresh" | "changed" | "writing", value: string) => {
    const sources: AnswerSource[] = [
      {
        id: "list",
        name: long ? "Ödeme günü geçmiş faturalar, haziran" : "Invoice list",
        origin: long ? "Bugün 14.20’de okundu" : "Read today, 14:20",
        passage: long ? (
          <>
            42 faturanın ödeme günü geçmiş. <mark>Toplamları ₺318.400.</mark> En eskisi 61 gündür bekliyor.
          </>
        ) : (
          <>
            42 invoices are past their date. <mark>Together they are €31,840.</mark>
          </>
        ),
        changed:
          state === "fresh"
            ? undefined
            : long
              ? "Kaya Yapı Malzemeleri o zamandan beri ₺20.000 ödedi"
              : "€2,000 were paid since",
      },
      {
        id: "past",
        name: long ? "Ödeme geçmişi" : "Payment history",
        passage: long ? (
          <>
            <mark>38 müşteri hiçbir zaman 10 günden fazla gecikmemiş.</mark> 4 müşteri 30 günden uzun gecikmiş.
          </>
        ) : (
          <>
            <mark>38 were never more than 10 days late.</mark>
          </>
        ),
        origin: (
          <a href="#past" className="underline">
            {long ? "Kaydı aç" : "Open the record"}
          </a>
        ),
      },
    ]
    return (
      <SourcedAnswer
        key={state}
        sources={sources}
        value={value}
        onValueChange={none}
        refresh={{ label: long ? "Yanıtı güncelle" : "Write again", onClick: none, pending: state === "writing" }}
      >
        <AnswerText>
          <AnswerClaim source="list">
            {long ? "Bu ay 42 fatura gecikti, toplamı " : "42 invoices are late, "}
            <AnswerValue>{long ? "₺318.400" : "€31,840"}</AnswerValue>
            {long ? "." : " in all."}
          </AnswerClaim>{" "}
          <AnswerClaim source={["past", "list"]}>
            {long
              ? "Geciken 42 müşterinin 38’i geçen yıl hep 10 gün içinde ödemiş."
              : "38 of them have always paid within 10 days."}
          </AnswerClaim>{" "}
          <AnswerOpinion label={long ? "Ajanın yorumu" : "The agent’s view"}>
            {long ? "Kalan dördüne e-posta yerine telefon daha iyi gelebilir." : "Call the other four."}
          </AnswerOpinion>
        </AnswerText>
        <AnswerSources label={long ? "Kaynaklar" : "Sources"} />
      </SourcedAnswer>
    )
  }
  return (
    <div className="grid items-start gap-10 sm:grid-cols-2">
      {show("changed", "list")}
      {show("fresh", "past")}
      {show("writing", "list")}
    </div>
  )
}
