"use client"

import { Field, FieldDescription, FieldLabel } from "@/registry/sedef/ui/field"
import {
  FieldOrigin,
  FieldOriginActions,
  FieldOriginLater,
  FieldOriginSource,
  FieldOriginSummary,
  type OriginState,
} from "@/registry/sedef/ui/field-origin"
import { Input } from "@/registry/sedef/ui/input"
import { Textarea } from "@/registry/sedef/ui/textarea"

const none = () => {}

export function FieldOriginStates({ long }: { long: boolean }) {
  const words: Record<OriginState, string> = long
    ? {
        suggested: "Agent önerdi, henüz bakılmadı",
        accepted: "Kabul edildi",
        edited: "Siz değiştirdiniz",
        reverted: "Önceki değere dönüldü",
      }
    : { suggested: "Suggested", accepted: "Accepted", edited: "Changed by you", reverted: "Reverted" }
  const [label, value, source, accept, revert] = long
    ? [
        "Uluslararası satın alma sözleşmesinin ödeme vadesi",
        "Fatura tarihinden itibaren 45 iş günü",
        "Sözleşme değerlendirme tutanağı, madde 4.2.1",
        "Kabul et",
        "Geri al",
      ]
    : ["Payment term", "45 days", "Contract, clause 4", "Accept", "Revert"]
  const actions = <FieldOriginActions acceptLabel={accept} revertLabel={revert} onAccept={none} onRevert={none} />
  return (
    <div className="flex max-w-md flex-col gap-6">
      <FieldOriginSummary count={3} action={{ label: long ? "Kalanları kabul et" : "Accept the rest", onClick: none }}>
        {long ? "Bakılmayı bekleyen 3 alan var" : "3 fields to look at"}
      </FieldOriginSummary>
      <FieldOriginSummary count={0} action={{ label: long ? "Kalanları kabul et" : "Accept the rest", onClick: none }}>
        {long ? "Bütün alanlara bakıldı" : "You have looked at every field"}
      </FieldOriginSummary>
      {(["suggested", "accepted", "edited", "reverted"] as const).map((state) => (
        <Field key={state}>
          <FieldLabel>{label}</FieldLabel>
          <FieldOrigin state={state} stateLabel={words[state]}>
            <Input defaultValue={value} />
            <FieldOriginSource href="#source">{source}</FieldOriginSource>
            {actions}
          </FieldOrigin>
        </Field>
      ))}
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <FieldOrigin state="suggested" stateLabel={long ? "Lütfen kontrol edin" : "Please check"} needsReview>
          <Textarea defaultValue={value} />
          <FieldOriginSource>{source}</FieldOriginSource>
          {actions}
        </FieldOrigin>
        <FieldDescription>
          {long ? "Belgede iki farklı vade geçiyor." : "The document names two terms."}
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <FieldOrigin state="edited" stateLabel={words.edited}>
          <Input defaultValue={value} />
          <FieldOriginSource>{source}</FieldOriginSource>
          {actions}
          <FieldOriginLater
            takeLabel={long ? "Bunu kullan" : "Use it"}
            dismissLabel={long ? "Kapat" : "Dismiss"}
            onTake={none}
            onDismiss={none}
          >
            {long ? "Yeni öneri: fatura tarihinden itibaren 60 iş günü" : "New suggestion: 60 days"}
          </FieldOriginLater>
        </FieldOrigin>
      </Field>
    </div>
  )
}
