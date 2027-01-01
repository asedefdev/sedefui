"use client"

import { cn } from "cn"
import * as React from "react"
import { CheckIcon } from "@/registry/sedef/lib/icons"
import { ArchiveIcon, EyeIcon, HandoffIcon } from "@/registry/sedef/lib/more-icons"
import { plateCorner, pressRow } from "@/registry/sedef/lib/plate"
import { pressed } from "@/registry/sedef/lib/shortcut"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/registry/sedef/ui/context-menu"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { ShortcutKeys } from "@/registry/sedef/ui/shortcut-list"
import { toast } from "@/registry/sedef/ui/toast"

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const rows = [
  { id: "INV-20931", name: "Nordwerk Metall", amount: 48210 },
  { id: "INV-20925", name: "Loire Emballages", amount: 7425 },
  { id: "INV-20916", name: "Hansa Spedition", amount: 3180 },
  { id: "INV-20902", name: "Marmara Seramik", amount: 12680 },
  { id: "INV-20887", name: "Tamega Têxtil", amount: 5940 },
]
const keys: Record<string, string> = { "Mod+Enter": "approved", h: "handed over", e: "archived" }

/** Right click one of the two chosen invoices, then one that is not chosen. The first line says what the menu is for. */
export function ContextMenuExample() {
  const [chosen, choose] = React.useState(["INV-20925", "INV-20916"])
  const [approved, setApproved] = React.useState<string[]>([])
  const last = React.useRef("INV-20925")
  const about = rows.filter(({ id }) => chosen.includes(id))
  const sum = euro.format(about.reduce((all, { amount }) => all + amount, 0))
  const [one] = about
  const isOne = about.length === 1

  const act = (done: string) => {
    if (!one) return
    if (done === "approved") setApproved([...new Set([...approved, ...chosen])])
    toast.add({
      title: `${isOne ? one.id : `${about.length} invoices`} ${done}`,
      ...(done === "approved" && {
        action: { label: "Undo", onClick: () => setApproved((old) => old.filter((id) => !chosen.includes(id))) },
      }),
    })
  }
  const press = (id: string, event: React.MouseEvent) => {
    if (event.shiftKey) {
      const ends = [last.current, id].map((end) => rows.findIndex((row) => row.id === end))
      return choose(rows.slice(Math.min(...ends), Math.max(...ends) + 1).map((row) => row.id))
    }
    last.current = id
    if (!event.metaKey && !event.ctrlKey) return choose([id])
    choose(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id])
  }
  return (
    <div className="@container w-full max-w-xl rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
      <ContextMenu>
        <ContextMenuTrigger
          role="listbox"
          aria-multiselectable="true"
          aria-label="Invoices"
          onContextMenu={(event) => {
            const id = (event.target as Element).closest<HTMLElement>("[data-row]")?.dataset.row
            // A right click on one that is not chosen is about that one alone.
            if (id && !chosen.includes(id)) choose([id])
          }}
          onKeyDown={(event) => {
            const done = keys[pressed(event)]
            if (!done) return
            event.preventDefault()
            act(done)
          }}
          className="rounded-2xl bg-bed p-(--plate-inset)"
        >
          {rows.map((row, index) => {
            const isOn = (at: number) => chosen.includes(rows[at]?.id ?? "")
            return (
              <button
                key={row.id}
                type="button"
                role="option"
                aria-selected={isOn(index)}
                data-row={row.id}
                data-checked={isOn(index) ? "" : undefined}
                onClick={(event) => press(row.id, event)}
                className={cn(
                  "relative isolate flex h-(--row-height) w-full items-center gap-3 px-3 text-start before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:bg-plate before:opacity-0 before:transition-opacity before:duration-200 data-checked:before:opacity-100 motion-reduce:before:transition-none",
                  pressRow,
                  plateCorner,
                  isOn(index) && isOn(index - 1) && "rounded-t-none",
                  isOn(index) && isOn(index + 1) && "rounded-b-none",
                )}
              >
                <RollingNumber className="w-20 shrink-0 text-muted-foreground max-sm:hidden">{row.id}</RollingNumber>
                <span className="flex min-w-0 flex-1 items-center gap-3 @max-[13rem]:flex-col @max-[13rem]:items-start @max-[13rem]:gap-0">
                  <span className="min-w-0 flex-1 truncate font-medium @max-[13rem]:w-full">{row.name}</span>
                  <RollingNumber className="text-xs text-muted-foreground">
                    {approved.includes(row.id) ? "Approved" : "Open"}
                  </RollingNumber>
                </span>
                <RollingNumber className="w-18 text-end">{euro.format(row.amount)}</RollingNumber>
              </button>
            )
          })}
        </ContextMenuTrigger>
        <ContextMenuContent
          about={isOne ? one!.name : `${about.length} invoices`}
          note={isOne ? `${one!.id}, ${sum}` : `${sum} together`}
        >
          <ContextMenuItem onClick={() => act("approved")}>
            <CheckIcon />
            Approve
            <ContextMenuShortcut>
              <ShortcutKeys keys="Mod+Enter" />
            </ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={() => act("handed over")}>
            <HandoffIcon />
            Hand over
            <ContextMenuShortcut>
              <ShortcutKeys keys="h" />
            </ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled={!isOne} onClick={() => act("opened")}>
            <EyeIcon />
            Open
            {!isOne && <span className="ms-auto text-xs text-muted-foreground">one at a time</span>}
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => act("archived")}>
            <ArchiveIcon />
            Archive
            <ContextMenuShortcut>
              <ShortcutKeys keys="e" />
            </ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="mt-3 px-3 text-muted-foreground">
        <RollingNumber>{`${chosen.length} chosen, ${sum}`}</RollingNumber>
      </p>
    </div>
  )
}
