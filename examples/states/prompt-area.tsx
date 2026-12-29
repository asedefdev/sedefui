"use client"

import { FileIcon, PlusIcon } from "@/registry/sedef/lib/icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Badge } from "@/registry/sedef/ui/badge"
import { Button } from "@/registry/sedef/ui/button"
import {
  PromptArea,
  PromptAttach,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptIdeas,
  PromptInput,
  PromptNote,
  PromptPanel,
  PromptPanelItem,
  PromptPanelList,
  PromptSend,
  PromptWays,
} from "@/registry/sedef/ui/prompt-area"

const none = () => {}
const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#cfe3ee"/><circle cx="28" cy="12" r="5" fill="#f3b35b"/><path d="M0 34 14 18l9 10 6-5 11 11v6H0Z" fill="#5f8c86"/></svg>')}`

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
  const line = (value: string, withFiles = false) => (
    <PromptArea row value={value} onValueChange={none} onSend={none}>
      {withFiles && (
        <PromptContext>
          {files.map((name) => (
            <PromptContextItem key={name} onRemove={none} removeLabel={`Remove ${name}`}>
              <FileIcon />
              <span className="truncate">{name}</span>
            </PromptContextItem>
          ))}
        </PromptContext>
      )}
      <PromptInput label="Message" placeholder={long ? "Ajana yazın" : "Write to the agent"} />
      <PromptBar>
        <Button variant="ghost" size="icon" aria-label="Add a file">
          <PlusIcon />
        </Button>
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
      {line("")}
      {line(words, true)}
      {[false, true].map((row) => {
        const bar = (
          <PromptBar>
            <PromptAttach label="Add a photo" wrongType="" onChoose={none} />
            <PromptSend label="Send" />
          </PromptBar>
        )
        const field = <PromptInput label="Message" placeholder={long ? "Ne değişsin?" : "What should change?"} />
        const buttons = (
          <>
            <Button variant="ghost">{long ? "Şimdi değil" : "Not yet"}</Button>
            <Button disabled={row}>{long ? "Yayınla" : "Publish"}</Button>
          </>
        )
        return (
          <div key={`${row}`} className="flex min-w-0 flex-col gap-10">
            <PromptArea row={row} onSend={none}>
              <PromptIdeas
                label="Ideas"
                ideas={
                  long
                    ? ["Çalışma saatlerini değiştir", "Yeni bir hizmet ekle", "Telefon numarasını daha görünür yap"]
                    : ["Change the opening hours", "Add a service", "Make the phone number easier to find"]
                }
              />
              {field}
              {bar}
            </PromptArea>
            <PromptArea
              row={row}
              onSend={none}
              problem={
                long ? "Bu fotoğraf çok büyük. En çok 15 MB olabilir." : "This photo is too large. 15 MB at most."
              }
            >
              <PromptNote
                open
                face={
                  <Avatar kind="agent" size="sm" tone="lagoon">
                    <AvatarFallback>Se</AvatarFallback>
                  </Avatar>
                }
                action={
                  <Button size="sm" variant="secondary">
                    {long ? "Göster" : "Show"}
                  </Button>
                }
                closeLabel="Close"
                onClose={none}
              >
                {long
                  ? "Çalışma saatlerini üç yerde değiştirdim: ana sayfada, iletişim sayfasında ve sayfanın en altında. Pazar günü kapalı yazıyor."
                  : "I changed the opening hours in 3 places."}
              </PromptNote>
              <PromptContext>
                <PromptContextItem picture={picture} onRemove={none} removeLabel="Remove the photo">
                  <span className="truncate">
                    {long ? "Dükkânın yeni vitrini, sabah ışığında.jpg" : "shop-window.jpg"}
                  </span>
                </PromptContextItem>
              </PromptContext>
              {field}
              {bar}
            </PromptArea>
            <PromptArea row={row} variant={row ? "bed" : undefined} onSend={none}>
              <PromptPanel
                open
                title={long ? "Yayınlanacaklar" : "Will be published"}
                count={3}
                reason={row && (long ? "Önce süren iş bitsin." : "One change is still being made.")}
                actions={buttons}
              >
                <PromptPanelList>
                  <PromptPanelItem onClick={none}>
                    {long
                      ? "Pazar günleri kapalı olduğumuzu ana sayfanın en üstüne ve iletişim sayfasına yaz, telefon numarasını da büyüt"
                      : "Say on the first page that we are closed on Sundays"}
                  </PromptPanelItem>
                  <PromptPanelItem onClick={none}>
                    {long ? "Vitrin fotoğrafını değiştir" : "Change the photo of the window"}
                  </PromptPanelItem>
                  <PromptPanelItem
                    mark={
                      <Badge bare variant="destructive">
                        {long ? "Kaldırılacak" : "Goes away"}
                      </Badge>
                    }
                  >
                    {long ? "Yaz kampanyasını kaldır" : "Take out the summer offer"}
                  </PromptPanelItem>
                </PromptPanelList>
                {row && (
                  <PromptPanelList title={long ? "Bunlar bekliyor" : "These wait"}>
                    <PromptPanelItem>{long ? "Yeni fiyat listesi" : "The new price list"}</PromptPanelItem>
                  </PromptPanelList>
                )}
              </PromptPanel>
              {field}
              {bar}
            </PromptArea>
          </div>
        )
      })}
    </div>
  )
}
