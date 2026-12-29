"use client"

import { MediaView, type MediaViewLabels } from "@/registry/sedef/ui/media-view"
import { mediaPages, mediaPlaces } from "../media-paper"

export function MediaViewStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels: MediaViewLabels = {
    keys: t("Artı ve eksi yakınlaştırır, R çevirir", "Plus and minus zoom, R turns", "زائد وناقص للتكبير"),
    smaller: t("Küçült", "Smaller", "أصغر"),
    larger: t("Büyüt", "Larger", "أكبر"),
    whole: t("Bütün sayfayı göster", "See the whole page", "الصفحة كلها"),
    turn: t("Çevir", "Turn", "أدر"),
    pages: t("Sayfalar", "Pages", "الصفحات"),
    places: t("Okunanlar", "What was read", "ما قُرئ"),
  }
  const same = { labels, locale: t("tr", "en", "ar"), label: t("Belgeler", "Papers", "الأوراق") }
  const [invoice] = mediaPages
  const names = [t("Faturanın ilk sayfası", "Invoice", "الفاتورة"), t("İrsaliye", "Delivery", "التسليم")]
  return (
    <div className="flex max-w-4xl flex-col gap-10">
      <MediaView
        {...same}
        // As many as a scanner takes in at once. Most of them have not come yet.
        pages={Array.from({ length: 120 }, (_, index) => ({
          ...invoice!,
          id: `${index}`,
          name: names[index] ?? `${index + 1}`,
          view: index < 2 ? mediaPages[index]!.view : undefined,
        }))}
        places={[
          {
            ...mediaPlaces[2]!,
            page: "0",
            name: t("Ödenecek toplam tutar", "Total", "المجموع"),
            value: t("48.210,00 avro, KDV dahil", "€48,210.00", "48,210.00 يورو"),
          },
        ]}
        place="total"
      />
      <MediaView {...same} className="[--media-height:16rem]" pages={[invoice!]} />
      <MediaView {...same} className="[--media-height:16rem]" pages={[{ ...invoice!, view: undefined }]} />
    </div>
  )
}
