"use client"

import { Ranking } from "@/registry/sedef/ui/ranking"

export function RankingStates({ long }: { long: boolean }) {
  const names = long
    ? ["Google", "/hizmetler/mobil-uygulama-ve-kurumsal-yazilim-gelistirme", "Yerel rehberdeki ilan sayfası", "واتساب"]
    : ["Google", "Instagram", "/prices", "Maps"]
  const items = [12840, 5120, 640, 3].map((value, at) => ({ id: `${at}`, name: names[at]!, value }))
  const common = { locale: long ? "tr-TR" : "en-GB", empty: long ? "Henüz kimse gelmedi" : "No visitors yet" }
  return (
    <div className="grid items-start gap-10 sm:grid-cols-2">
      <Ranking label="A" {...common} items={items} />
      <Ranking
        label="B"
        {...common}
        items={items}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      />
      <Ranking label="C" {...common} items={items.map((one) => ({ ...one, value: 0 }))} />
      <Ranking label="D" {...common} items={[]} />
    </div>
  )
}
