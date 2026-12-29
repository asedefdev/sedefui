"use client"

import * as React from "react"
import { EllipsisIcon, FileIcon } from "@/registry/sedef/lib/icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { Item, ItemList, ItemListSection } from "@/registry/sedef/ui/item-list"

const face = (letters: string) => (
  <Avatar size="sm">
    <AvatarFallback>{letters}</AvatarFallback>
  </Avatar>
)

const link = <a href="#show=item-list" />

export function ItemListStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const [value, setValue] = React.useState("b")
  const [count, setCount] = React.useState(8)
  const unread = (many: number) => ({
    count: many,
    label: t(`${many} okunmamış ileti`, `${many} unread messages`),
  })
  const big = (letters: string, isBusy = false) => (
    <Avatar className="size-12" kind={isBusy ? "agent" : "person"} busy={isBusy}>
      <AvatarFallback>{letters}</AvatarFallback>
    </Avatar>
  )
  return (
    <div className="grid max-w-4xl items-start gap-8 sm:grid-cols-2">
      <ItemList label={t("Bir dosya seçin", "Choose a file")} value={value} onValueChange={setValue}>
        <Item
          value="a"
          media={<FileIcon />}
          title={t("Teslim edilen malların sayım tutanağı", "Delivery note")}
          note={t("Tarandı, Ledger okudu, Selin Aras kontrol etti", "Scan, read by Ledger")}
          aside="1.2 MB"
        />
        <Item
          value="b"
          media={<FileIcon />}
          title={arabic ? "عقد التوريد 2026" : t("Sözleşme", "Contract")}
          aside="2.1 MB"
        />
        <Item
          value="c"
          media={<FileIcon />}
          title={t("Kilitli dosya", "A locked file")}
          note={t("Açmak için yetkiniz yok", "You cannot open it")}
          disabled
        />
      </ItemList>
      <div className="flex w-full max-w-90 min-w-0 flex-col gap-3">
        <ItemList label={t("Konuşmalar", "Conversations")} value="lena">
          <ItemListSection label={t("Kişiler", "People")}>
            <Item
              value="lena"
              media={big("LV")}
              title={arabic ? "ليلى منصور" : "Lena Vogt"}
              note={
                arabic
                  ? "وصلت الألواح، لكن سند تسليم المنصة الثانية ناقص"
                  : t(
                      "Levhalar geldi, ama ikinci paletin irsaliyesi eksik görünüyor",
                      "The plates are here, but one note is missing",
                    )
              }
              aside="09:40"
              unread={unread(0)}
              render={link}
            />
            <Item
              value="ledger"
              media={big("L", true)}
              title="Ledger"
              note={t("Kasım faturalarını okuyor", "Reading the invoices of November")}
              aside={t("Şimdi", "Now")}
              unread={unread(count)}
              render={link}
            />
          </ItemListSection>
          <ItemListSection label={t("Odalar", "Rooms")}>
            <Item
              value="dock"
              media={big("LD")}
              title={t("Yükleme alanı ve gümrük işlemleri", "Loading dock")}
              note={t("Omar: Yarın sabah 7'de iki kamyon var", "Omar: Two trucks at 7 tomorrow")}
              aside={t("Pazartesi", "Monday")}
              unread={unread(128)}
              render={link}
            />
          </ItemListSection>
        </ItemList>
        <Button variant="secondary" className="self-start" onClick={() => setCount(count ? 0 : 12)}>
          {count ? t("Hepsini okundu yap", "Mark as read") : t("Yeni ileti gelsin", "Let new ones come")}
        </Button>
      </div>
      <ItemList
        label={t("Konuşmalar", "Conversations")}
        empty={t("Henüz bir konuşma yok. İlk iletiyi siz yazın.", "No conversations yet")}
      />
      <ItemList label={t("Kişiler", "People")}>
        <Item
          media={face("LV")}
          title="Lena Vogt"
          note={t("Muhasebe, Hamburg", "Accounts, Hamburg")}
          aside={t("Bugün burada", "Here today")}
          render={<a href="#show=item-list" />}
          actions={
            <Button variant="ghost" size="icon-sm" aria-label={t("Lena Vogt için işlemler", "Actions for Lena Vogt")}>
              <EllipsisIcon />
            </Button>
          }
        />
        <Item
          media={face("DK")}
          title="Deniz Kaya"
          note={t("Satın alma, Bilecik", "Purchasing, Bilecik")}
          render={<a href="#show=item-list" />}
        />
      </ItemList>
      <ItemList label={t("Yalnızca okunur", "Only read")}>
        <Item title={t("Son ödeme", "Last payment")} aside="€48,210" />
        <Item title={t("Ödeme süresi", "Paid within")} aside={t("30 gün", "30 days")} />
      </ItemList>
      <ItemList label={t("Bağlanıyor", "Connecting")} pending="b" activateOnFocus={false} onValueChange={() => {}}>
        <Item value="a" title="nordwerk/website" note={t("3 gün önce değişti", "Changed 3 days ago")} />
        <Item value="b" title="nordwerk/shop" note={t("Dün değişti", "Changed yesterday")} />
        <Item value="c" title="nordwerk/press" note={t("Mayısta değişti", "Changed in May")} />
      </ItemList>
      <ItemList label={t("İstekler", "Wishes")} lines={2}>
        <Item
          title={t(
            "Ana sayfadaki fotoğraf telefonda çok karanlık görünüyor, üstündeki yazı da okunmuyor, bunu biraz açabilir misiniz",
            "The picture on the first page is much too dark on my phone, can you make it lighter?",
          )}
          note={t("Dün, Selin Aras", "Yesterday, Selin Aras")}
          aside={t("Yapıldı", "Done")}
        />
        <Item title={t("Adres değişti", "New address")} note={t("Bugün", "Today")} aside={t("Sırada", "Next")} />
      </ItemList>
    </div>
  )
}
