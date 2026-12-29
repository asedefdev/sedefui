"use client"

import { CalendarIcon } from "@/registry/sedef/lib/icons"
import { CartIcon, TrashIcon } from "@/registry/sedef/lib/more-icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import {
  DecisionActions,
  DecisionAgent,
  DecisionCard,
  DecisionChange,
  DecisionChanges,
  DecisionContent,
  DecisionDetails,
  DecisionFact,
  DecisionFacts,
  DecisionItem,
  DecisionNote,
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
    <div className="grid items-start gap-6 sm:grid-cols-2">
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
      {(["waiting", "approved", "declined"] as const).map((state) => (
        <DecisionCard
          key={state}
          kind="approve"
          state={state}
          compact
          openLabel={long ? "Siparişi göster" : "Show the order"}
          closeLabel={long ? "Siparişi gizle" : "Hide the order"}
        >
          <DecisionAgent
            face={
              <Avatar kind="agent" tone="lagoon" cut={8} size="lg">
                <AvatarFallback>D</AvatarFallback>
              </Avatar>
            }
            topic={long ? "Alışveriş ve ödeme" : "Shopping"}
            topicIcon={<CartIcon />}
          >
            Desk
          </DecisionAgent>
          <DecisionTitle level={2}>{long ? "Siparişi vereyim mi?" : "Place this order?"}</DecisionTitle>
          <DecisionItem icon={<CartIcon />} detail={long ? "Beyaz, 710 ml, iki yıl garantili" : "White, 710 ml"}>
            {long ? "Çift katmanlı çelik seyahat termosu" : "Travel mug"}
          </DecisionItem>
          <DecisionFacts>
            <DecisionFact name={long ? "Tahmini teslimat günü" : "Delivery"}>
              {long ? "30 Aralık Çarşamba, 09.00 ile 18.00 arası" : "Tomorrow"}
            </DecisionFact>
            <DecisionFact name={long ? "Toplam" : "Total"} strong>
              €42.90
            </DecisionFact>
          </DecisionFacts>
          <DecisionNote>{long ? "Mağaza açılmış ürünü geri almıyor." : "The shop takes nothing back."}</DecisionNote>
          <DecisionDetails
            source={long ? "alisveris.istanbul-magaza.example.com.tr" : "shop.example.com"}
            label={long ? "Ayrıntılar" : "Details"}
            closeLabel={long ? "Kapat" : "Close"}
          >
            €42.90
          </DecisionDetails>
          <DecisionActions
            large
            confirmLabel={long ? "Siparişi ver" : "Place the order"}
            onConfirm={none}
            declineLabel={long ? "Vazgeç" : "Do not buy"}
            onDecline={none}
          />
          <DecisionOutcome
            aside={state !== "waiting" && (long ? "Çift katmanlı çelik seyahat termosu" : "Travel mug")}
            time={state !== "waiting" && "14:02"}
          >
            {state === "approved" && (long ? "Sipariş verildi" : "Ordered")}
            {state === "declined" && (long ? "Sipariş verilmedi" : "Not ordered")}
          </DecisionOutcome>
        </DecisionCard>
      ))}
      <DecisionCard kind="approve" state="waiting">
        <DecisionTitle level={2}>{long ? "Bu dosyaları sileyim mi?" : "Delete these files?"}</DecisionTitle>
        <DecisionItem icon={<TrashIcon />} tone="danger" detail="1.2 GB">
          {long ? "2019 yılının 214 dosyası" : "214 files of 2019"}
        </DecisionItem>
        <DecisionItem
          icon={<CalendarIcon />}
          date={long ? { month: "Ağu", day: "28" } : { month: "Jan", day: "14" }}
          detail="10:30"
        >
          {long ? "Yıllık bakım randevusu" : "Yearly service"}
        </DecisionItem>
        <DecisionContent label={long ? "Mesaj" : "The message"} moreLabel={long ? "Devamı" : "More"} bubble>
          {long ? "Merhaba, randevumu bir saat sonraya alabilir misiniz?" : "Can we meet an hour later?"}
        </DecisionContent>
        <DecisionNote tone="danger">
          {long ? "Silinen dosyalar geri getirilemez." : "They cannot be brought back."}
        </DecisionNote>
        <DecisionActions
          large
          danger
          confirmLabel={long ? "214 dosyayı sil" : "Delete 214 files"}
          onConfirm={none}
          declineLabel={long ? "Vazgeç" : "Keep them"}
          onDecline={none}
        />
      </DecisionCard>
    </div>
  )
}
