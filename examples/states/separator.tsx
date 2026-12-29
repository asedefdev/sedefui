"use client"

import { Separator, SeparatorRow } from "@/registry/sedef/ui/separator"

export function SeparatorStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  return (
    <div className="flex max-w-md flex-col gap-10 text-sm">
      <Separator />
      <Separator>{t("Bu ay ödenecekler", "This month")}</Separator>
      <Separator strong>
        {arabic
          ? "جديد منذ آخر زيارة لك، 09:40"
          : t(
              "Siz buradan ayrıldıktan sonra, 28 Aralık Pazartesi günü saat 09.40'tan beri eklenenler",
              "New since you were here, 09:40",
            )}
      </Separator>
      <div className="flex items-center gap-3">
        <span>{t("Taslak", "Draft")}</span>
        <Separator orientation="vertical" />
        <span>{t("Dün kaydedildi", "Saved yesterday")}</span>
      </div>
      <SeparatorRow className="text-muted-foreground">
        <span>INV-20931</span>
        <span>{t("Son ödeme günü 19 Ocak 2027", "Due 19 January")}</span>
        <span>{t("Satın alma ve tedarik zinciri müdürlüğü", "Purchasing")}</span>
        <span>{t("Mal kabulden 30 gün sonra", "30 days")}</span>
      </SeparatorRow>
    </div>
  )
}
