"use client"

import * as React from "react"
import { Item, ItemList } from "@/registry/sedef/ui/item-list"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { SplitView } from "@/registry/sedef/ui/split-view"
import { Textarea } from "@/registry/sedef/ui/textarea"

const cases = [
  ["C-311", "Late delivery, Hall 4", "Nordwerk Metall", "21 Dec", 7, "Deniz Kaya", "€48,210"],
  ["C-308", "Wrong amount on the invoice", "Rhein Chemie Handel", "18 Dec", 10, "Lena Vogt", "€2,140"],
  ["C-305", "Two pallets damaged", "Anadolu Lojistik", "17 Dec", 11, "Omar Haddad", "€6,900"],
  ["C-299", "Bank details changed", "Loire Emballages", "14 Dec", 14, "Ada Yılmaz", "€0"],
  ["C-294", "Certificate has run out", "Gulf Bearings", "10 Dec", 18, "Inês Duarte", "€0"],
  ["C-287", "Invoice without an order", "Atelier Lumen", "4 Dec", 24, "Lena Vogt", "€3,480"],
] as const

/** Pull the line between the two, or see what becomes of them on a phone. */
export function SplitViewExample() {
  const [at, setAt] = React.useState("C-311")
  const [isOpen, setOpen] = React.useState(false)
  const [room, setRoom] = React.useState("wide")
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const [id, name, supplier, , days, owner, amount] = cases.find(([one]) => one === at)!
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-(--space-stack) text-sm">
      <SegmentedControl
        aria-label="How much room there is"
        value={room}
        onValueChange={(value) => setRoom(value as string)}
        className="max-sm:hidden"
      >
        <SegmentedControlItem value="wide">On a desk</SegmentedControlItem>
        <SegmentedControlItem value="narrow">On a phone</SegmentedControlItem>
      </SegmentedControl>
      <div
        data-narrow={room === "narrow" ? "" : undefined}
        className="w-full max-w-5xl rounded-3xl bg-card p-(--space-inset) shadow-raised transition-[max-width] duration-500 ease-out data-narrow:max-w-96 motion-reduce:transition-none"
      >
        <SplitView
          className="h-[calc(6*(var(--row-height)+0.75rem)+2*var(--plate-inset))]"
          labels={{ divider: "Width of the list", back: "All cases" }}
          open={isOpen}
          onOpenChange={setOpen}
          list={
            <ItemList
              label="Cases"
              value={at}
              onValueChange={(value) => {
                setAt(value)
                setOpen(true)
              }}
            >
              {cases.map(([value, title, note, since]) => (
                <Item key={value} value={value} title={title} note={note} aside={since} />
              ))}
            </ItemList>
          }
        >
          <div className="flex flex-col gap-(--space-stack) px-(--control-padding) pt-1 pb-2">
            <div>
              <h3 className="text-lg font-medium tracking-tight">
                <RollingNumber>{name}</RollingNumber>
              </h3>
              <RollingNumber className="text-muted-foreground">{`${id}, open for ${days} days`}</RollingNumber>
            </div>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-(--space-item)">
              {[
                ["Supplier", supplier],
                ["Owner", owner],
                ["Amount", amount],
                ["Answer until", "8 January"],
              ].map(([term, value]) => (
                <div key={term} className="col-span-2 grid grid-cols-subgrid">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd>
                    <RollingNumber>{value}</RollingNumber>
                  </dd>
                </div>
              ))}
            </dl>
            <Textarea
              aria-label={`Answer to ${supplier}`}
              placeholder="Write an answer. It stays when you change the width."
              value={answers[at] ?? ""}
              onChange={(event) => setAnswers({ ...answers, [at]: event.target.value })}
            />
          </div>
        </SplitView>
      </div>
    </div>
  )
}
