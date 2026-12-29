"use client"

import { BellIcon, SearchIcon } from "@/registry/sedef/lib/icons"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { DropdownMenuItem } from "@/registry/sedef/ui/dropdown-menu"
import { PageHeader, PageHeaderBack, PageState } from "@/registry/sedef/ui/page-header"
import { RecordPath } from "../page-header"

/** Each tone, thin, with a name alone, in a narrow place, and as the small row at the top of a page on a phone. */
export function PageHeaderStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const card = "overflow-hidden rounded-3xl shadow-raised"
  const full = {
    level: 2 as const,
    path: (
      <RecordPath
        label={t("Yeri", "Where it lies", "المكان")}
        places={[t("Satın alma", "Purchasing", "المشتريات"), t("Onay bekleyen talepler", "Requests", "الطلبات")]}
      />
    ),
    title: t(
      "Bilecik fabrikasının ikinci fırını için raf, sır ve taşıma malzemeleri",
      "Supplies for the Bilecik kiln",
      "لوازم فرن بيلجيك",
    ),
    facts: t(
      "PR-3291, 48.210 €, isteyen Lena Vogt, en geç 15 Ocak'ta gerekiyor",
      "PR-3291, €48,210, needed by 15 January",
      "PR-3291، ٤٨٬٢١٠ يورو، مطلوب قبل ١٥ يناير",
    ),
    more: <DropdownMenuItem>{t("Kopyala", "Copy it", "نسخ")}</DropdownMenuItem>,
    moreLabel: t("Daha fazlası", "More", "المزيد"),
  }
  const waiting = (
    <PageHeader
      {...full}
      thin={false}
      state={t("Finans müdürünün onayını bekliyor", "Waits for approval", "بانتظار الموافقة")}
      tone="waiting"
      action={<Button>{t("Onayla", "Approve", "موافقة")}</Button>}
    />
  )
  return (
    <div dir={arabic ? "rtl" : undefined} className="flex flex-col gap-6">
      <div className={card}>{waiting}</div>
      <div className={card}>
        <PageHeader
          {...full}
          thin
          state={t("Sipariş verildi", "Ordered", "تم الطلب")}
          tone="good"
          action={<Button variant="outline">{t("Faturayı aç", "Open the invoice", "فتح الفاتورة")}</Button>}
        />
      </div>
      <div className={card}>
        <PageHeader level={2} thin={false} title={t("Ayarlar", "Settings", "الإعدادات")} />
      </div>
      <div className={`w-88 max-w-full ${card}`}>{waiting}</div>
      <div className={`w-90 max-w-full ${card}`}>
        <PageHeader
          size="small"
          level={2}
          back={
            <PageHeaderBack
              label={t("Mesajlara dön", "Back to messages", "العودة إلى الرسائل")}
              render={<a href="#messages" />}
            />
          }
          face={
            <Avatar>
              <AvatarFallback>{t("MA", "OH", "ع")}</AvatarFallback>
            </Avatar>
          }
          title={t("Muhammed Abdurrahman Karaosmanoğlu", "Omar Haddad", "عمر حداد")}
          state={t("şu anda yazıyor", "is writing", "يكتب الآن")}
          tone="good"
          tools={
            <>
              <Button variant="ghost" size="icon" aria-label={t("Ara", "Search", "بحث")}>
                <SearchIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label={t("Haber ver", "Tell me about it", "أخبرني")}>
                <BellIcon />
              </Button>
            </>
          }
          more={full.more}
          moreLabel={full.moreLabel}
        />
      </div>
      {["", "w-80"].map((width) => (
        <div key={width} className={`max-w-full bg-card p-(--space-section) ${width} ${card}`}>
          <PageState
            level={2}
            title={t("Siteniz hazır, yayınlamadan önce bir göz atın", "Your site is ready", "موقعك جاهز")}
            text={t(
              "Üç sayfada küçük farklar var. Beğenmediğiniz bir şey olursa yazın, düzeltelim.",
              "Three pages look a little different. Have a look, and put it online when you like it.",
              "ثلاث صفحات تبدو مختلفة قليلاً. ألقِ نظرة ثم انشرها.",
            )}
            actions={
              <>
                <Button>{t("Yayına al", "Put it online", "انشر")}</Button>
                <Button variant="secondary">{t("Farklara bak", "See what differs", "اعرض الفروق")}</Button>
                <Button variant="ghost">{t("Sonra", "Later", "لاحقاً")}</Button>
              </>
            }
          />
        </div>
      ))}
    </div>
  )
}
