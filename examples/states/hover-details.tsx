"use client"

import { HoverDetails, HoverDetailsContent, HoverDetailsTrigger } from "@/registry/sedef/ui/hover-details"
import { Skeleton } from "@/registry/sedef/ui/skeleton"

export function HoverDetailsStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  return (
    <div className="grid max-w-2xl gap-8 text-pretty sm:grid-cols-2">
      <p>
        {t("Teslimat", "The delivery of")}{" "}
        <HoverDetails>
          <HoverDetailsTrigger href="#show=hover-details">
            {arabic
              ? "شركة الخليج للتجارة"
              : t("Marmara Seramik Sanayi ve Dış Ticaret Anonim Şirketi", "Marmara Seramik")}
          </HoverDetailsTrigger>
          <HoverDetailsContent>
            <p className="font-medium">
              {t("Marmara Seramik Sanayi ve Dış Ticaret Anonim Şirketi", "Marmara Seramik")}
            </p>
            <p className="text-muted-foreground">
              {t("Bozüyük Organize Sanayi Bölgesi, 4. Cadde, Bilecik", "Bilecik, Türkiye")}
            </p>
          </HoverDetailsContent>
        </HoverDetails>{" "}
        {t("yüzünden bir hafta gecikti.", "is a week late.")}
      </p>
      <p>
        {t("Bilgileri hâlâ yükleniyor:", "Still loading:")}{" "}
        <HoverDetails>
          <HoverDetailsTrigger href="#show=hover-details">Hansa Spedition</HoverDetailsTrigger>
          <HoverDetailsContent side="bottom" align="center">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </HoverDetailsContent>
        </HoverDetails>
      </p>
    </div>
  )
}
