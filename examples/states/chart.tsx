"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Chart, type ChartBar, type ChartLabels, ChartNote, type ChartRange } from "@/registry/sedef/ui/chart"

const none = () => {}

export function ChartStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const number = new Intl.NumberFormat(t("tr", "en"))
  const months = t(
    "Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara",
    "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec",
  ).split(" ")
  const bars = months.map((month, index): ChartBar => ({
    id: month,
    label: `${month} 2026`,
    value: 4200 + Math.round(2600 * Math.sin(index * 0.7)) + index * 210,
    before: 4000 + Math.round(1900 * Math.sin(index * 0.7 + 0.4)),
  }))
  const labels: ChartLabels = {
    now: t("Bu yıl kesilen faturalar", "This year"),
    before: t("Geçen yılın aynı ayları", "Last year"),
    bar: t("Ay", "Month"),
    from: t("İlk ay", "First month"),
    to: t("Son ay", "Last month"),
    table: t("Tablo olarak göster", "Show as table"),
  }
  const marks = months.map((label, at) => ({ at, label }))
  const [range, setRange] = React.useState<ChartRange>([5, 10])
  const shared = { format: number.format, labels, marks }
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <Chart
        {...shared}
        label={t("Aylara göre kesilen faturalar", "Invoices by month")}
        bars={bars}
        range={range}
        onRangeChange={setRange}
        summary={t("5 ay, hazirandan ekime kadar, bütün şubeler ve bütün satış kanalları", "5 months, June to October")}
      >
        <ChartNote at={7} label={t("Ajanınız ağustosta bir şey fark etti", "Your agent noticed something in August")}>
          {t("Bir şube iki kez fatura kesmiş.", "One branch sent its invoices twice.")}
        </ChartNote>
      </Chart>
      <Chart
        {...shared}
        label={t("Kâr ve zarar", "Profit and loss")}
        bars={bars.map(({ before: _, ...bar }, index) => ({ ...bar, value: bar.value - 5200 - (index % 3) * 700 }))}
      />
      <Chart
        {...shared}
        label={t("Yenileniyor", "Refreshing")}
        bars={bars}
        range={[0, 12]}
        onRangeChange={none}
        pending
      />
      <Chart
        {...shared}
        label={t("Boş", "Empty")}
        bars={[]}
        empty={
          <>
            <p>
              {t("Faturalar alınamadı. Bağlantınızı denetleyip yeniden deneyin.", "The invoices could not be loaded.")}
            </p>
            <Button size="sm" variant="secondary" className="mt-3">
              {t("Yeniden dene", "Try again")}
            </Button>
          </>
        }
      />
    </div>
  )
}
