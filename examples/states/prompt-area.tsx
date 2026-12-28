"use client"

import { FileIcon } from "@/registry/sedef/lib/icons"
import {
  PromptArea,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptInput,
  PromptSend,
  PromptWays,
} from "@/registry/sedef/ui/prompt-area"

const none = () => {}

export function PromptAreaStates({ long }: { long: boolean }) {
  const ways = (long ? ["Şimdi", "Sıraya", "Ayrı"] : ["Now", "Next", "Aside"]).map((label, index) => ({
    label,
    value: ["now", "next", "aside"][index]!,
  }))
  const words = long
    ? "Eski müşterilere daha nazik yaz, son uyarıyı kimseye bana sormadan gönderme ve cumaya kadar ödeyeceğini söyleyenleri dışarıda bırak."
    : "Be kinder to old customers"
  const files = long ? ["Ödeme günü geçmiş faturalar ve bütün ekleri, haziran.pdf", "Müşteriler"] : ["Overdue invoices"]
  const area = (
    value: string,
    goal: string,
    more: { files?: string[]; way?: string; idle?: boolean; variant?: "bed" } = {},
  ) => (
    <PromptArea variant={more.variant} value={value} onValueChange={none} onSend={none}>
      {more.files && (
        <PromptContext>
          {more.files.map((name, index) => (
            <PromptContextItem key={name} onRemove={index ? undefined : none} removeLabel={`Remove ${name}`}>
              <FileIcon />
              <span className="truncate">{name}</span>
            </PromptContextItem>
          ))}
        </PromptContext>
      )}
      <PromptInput
        label={goal}
        placeholder={long ? "Örneğin: eski müşterilere daha nazik yaz" : "For example: be kinder to old customers"}
      />
      <PromptBar>
        <PromptWays label={goal} ways={ways} value={more.way ?? "now"} onValueChange={none} disabled={more.idle} />
        <PromptGoal>{goal}</PromptGoal>
        <PromptSend label="Send" />
      </PromptBar>
    </PromptArea>
  )
  return (
    <div className="grid items-start gap-10 sm:grid-cols-2">
      {area(
        "",
        long ? "Şu adıma gider: Her müşteriye geçmişine uygun bir hatırlatma gönder" : "Goes to: Send the reminders",
        { files },
      )}
      {area(words, long ? "Bütün adımlar bitince yapılır" : "Becomes the last step", { files, way: "next" })}
      {area("", long ? "Yeni bir iş başlatır" : "Starts a new run", { idle: true })}
      <PromptArea onSend={none}>
        <PromptInput label="Message" placeholder={long ? "Ajana yazın" : "Write to the agent"} />
        <PromptBar>
          <PromptSend label="Send" />
        </PromptBar>
      </PromptArea>
      <div className="rounded-3xl bg-card p-[max(0.375rem,calc(var(--radius-3xl)-var(--radius-2xl)))] shadow-raised">
        {area("", long ? "Yeni bir iş başlatır" : "Starts a new run", { files, variant: "bed" })}
      </div>
    </div>
  )
}
