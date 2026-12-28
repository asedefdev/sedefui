"use client"

import * as React from "react"
import { TreeList, type TreeListItem } from "@/registry/sedef/ui/tree-list"

export function TreeListStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const number = new Intl.NumberFormat(t("tr", "en"))
  const [value, setValue] = React.useState("a1")
  const items: TreeListItem[] = [
    {
      id: "all",
      name: t("Bütün şubeler", "Everywhere"),
      value: 48200,
      before: 41000,
      alwaysOpen: true,
      inside: [
        {
          id: "a",
          name: t("Akdeniz ve Güneydoğu Bölge Müdürlüğü", "South"),
          value: 29100,
          before: 22000,
          inside: [
            { id: "a1", name: t("Antalya Serbest Bölge Şubesi", "Antalya"), value: 18400, before: 12100 },
            { id: "a2", name: "Mersin", value: 10700, before: 9900 },
          ],
        },
        {
          id: "b",
          name: t("Ege", "West"),
          value: 19100,
          before: 19000,
          inside: [{ id: "b1", name: "İzmir", value: 19100, before: 19000 }],
        },
        { id: "c", name: t("Yeni açılan", "New"), value: 0 },
      ],
    },
  ]
  const bare = (list: TreeListItem[]): TreeListItem[] =>
    list.map(({ id, name, inside }) => ({ id, name, inside: inside && bare(inside) }))
  return (
    <div className="grid items-start gap-10 sm:grid-cols-2">
      <TreeList label="With amounts" items={items} value={value} onValueChange={setValue} format={number.format} />
      <TreeList
        label="Folded over the chosen one"
        items={items}
        value="b1"
        onValueChange={setValue}
        open={["a"]}
        format={number.format}
      />
      <TreeList label="Names only" items={bare(items[0]!.inside!)} defaultOpen={["b"]} />
    </div>
  )
}
