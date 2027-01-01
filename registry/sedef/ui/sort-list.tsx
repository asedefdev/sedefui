"use client"

import * as React from "react"
import { cn } from "cn"

import { GripIcon } from "@/registry/sedef/lib/icons"
import { plateCorner } from "@/registry/sedef/lib/plate"
import { useReorder } from "@/registry/sedef/lib/reorder"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One row of a SortList. */
interface SortListItem {
  id: string
  name: string
  /** One line about it, such as why it is in a hurry. */
  note?: React.ReactNode
  /** What matters at the end, such as an amount. */
  aside?: React.ReactNode
}
interface SortListLabels {
  /** Names a row for screen readers, such as "Gulf Bearings, place 2 of 6". */
  row: (name: string, place: string, of: string) => string
  /** Says how a row is moved, such as "Space lifts it, the arrow keys move it, Escape puts it back." */
  how: string
  /** Read out when a row is lifted. */
  lifted: (name: string) => string
  /** Read out for each new place, such as "Place 3 of 6". */
  moved: (name: string, place: string, of: string) => string
  /** Read out when it is put down. */
  placed: (name: string, place: string) => string
  /** Read out when it goes back to where it was. */
  back: (name: string) => string
}
interface SortListProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the list, such as "Who is paid first". */
  label: string
  /** In their order. */
  items: SortListItem[]
  /** Gets the ids in their new order. */
  onOrderChange: (ids: string[]) => void
  /** After how many something ends, such as the money. The rows behind it turn pale. */
  limit?: number
  /** Says below the list what ends there. */
  limitText?: React.ReactNode
  /** Stands there while the list has nothing in it. */
  empty?: React.ReactNode
  /** The order can only be read. */
  disabled?: boolean
  /** The user's language, for the numbers. */
  locale: string
  labels: SortListLabels
}

const row = "h-[calc(var(--row-height)+0.5rem)] @max-[13rem]/sort:h-[calc(var(--row-height)+1.75rem)]"

/** An order that is made by hand. The numbers stand still and the rows move, so everybody sees which place a row gets. */
function SortList({
  className,
  label,
  items,
  onOrderChange,
  limit = Infinity,
  limitText,
  empty,
  disabled = false,
  locale,
  labels,
  ...props
}: SortListProps) {
  const how = React.useId()
  const list = React.useRef<HTMLOListElement>(null)
  /** The row that the keyboard has lifted, and the order before that. */
  const [held, setHeld] = React.useState<{ id: string; from: string[] }>()
  const [reached, setReached] = React.useState<string>()
  const [said, setSaid] = React.useState("")
  const number = new Intl.NumberFormat(locale)
  const ids = items.map(({ id }) => id)
  const of = number.format(ids.length)
  const start = ids.includes(reached ?? "") ? reached : ids[0]
  const reorder = useReorder({
    ids,
    axis: "y",
    parts: (id) => [...(list.current?.querySelectorAll<HTMLElement>(`[data-item="${CSS.escape(id)}"]`) ?? [])],
    onMove: (id, target) => {
      const to = ids.indexOf(target)
      onOrderChange(ids.filter((one) => one !== id).toSpliced(to, 0, id))
    },
  })
  const drop = () => setHeld(undefined)
  const press = (item: SortListItem, at: number) => {
    if (disabled) return
    if (held?.id === item.id) {
      drop()
      setSaid(labels.placed(item.name, number.format(at + 1)))
    } else {
      setHeld({ id: item.id, from: ids })
      setSaid(labels.lifted(item.name))
    }
  }
  const keys = (event: React.KeyboardEvent, item: SortListItem, at: number) => {
    if (event.key === "Escape" && held) {
      // It puts the row back, and does not also close what the list stands in.
      event.preventDefault()
      event.stopPropagation()
      reorder.remember()
      onOrderChange(held.from)
      drop()
      return setSaid(labels.back(item.name))
    }
    const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: ids.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    if (to < 0 || to >= ids.length || to === at) return
    if (!held) return list.current?.querySelectorAll<HTMLElement>("[data-cover]")[to]?.focus()
    reorder.remember()
    onOrderChange(ids.toSpliced(at, 1).toSpliced(to, 0, item.id))
    setSaid(labels.moved(item.name, number.format(to + 1), of))
  }
  return (
    <div data-slot="sort-list" className={cn("@container/sort min-w-0 text-sm", className)} {...props}>
      <div className="grid grid-cols-[minmax(2.25rem,auto)_minmax(0,1fr)]">
        <div aria-hidden="true" className="py-(--plate-inset) text-muted-foreground">
          {ids.map((_, index) => (
            <span
              key={index}
              data-out={index >= limit ? "" : undefined}
              className={cn(
                "mb-0.5 flex items-center justify-center pe-1 transition-opacity duration-300 last:mb-0 data-out:opacity-55 motion-reduce:transition-none",
                row,
              )}
            >
              {number.format(index + 1)}
            </span>
          ))}
        </div>
        {items.length === 0 ? (
          <div className="col-span-2 col-start-1 grid min-h-[calc(var(--row-height)*2)] place-items-center rounded-2xl bg-bed p-(--space-inset) text-center text-pretty text-muted-foreground">
            {empty}
          </div>
        ) : (
          <ol ref={list} aria-label={label} className="relative isolate min-w-0 rounded-2xl bg-bed p-(--plate-inset)">
            {items.map((item, index) => {
              const isHeld = held?.id === item.id
              return (
                <li
                  key={item.id}
                  data-item={item.id}
                  data-held={isHeld ? "" : undefined}
                  data-out={index >= limit ? "" : undefined}
                  onPointerDown={(event) => {
                    // A finger scrolls the page, unless it is on the grip.
                    if (
                      disabled ||
                      (event.pointerType === "touch" && !(event.target as Element).closest("[data-grip]"))
                    )
                      return
                    drop()
                    reorder.start(event, item.id)
                  }}
                  className={cn(
                    "group/item relative mb-0.5 flex items-center gap-3 @max-[13rem]/sort:flex-wrap @max-[13rem]/sort:content-center @max-[13rem]/sort:gap-y-0.5 bg-plate ps-2 pe-4 shadow-raised transition-shadow duration-200 select-none last:mb-0 data-dragging:z-1 data-dragging:shadow-lifted data-held:z-1 data-held:shadow-lifted motion-reduce:transition-none",
                    disabled ? "ps-4" : "cursor-grab data-dragging:cursor-grabbing",
                    row,
                    plateCorner,
                  )}
                >
                  {!disabled && (
                    <>
                      <button
                        type="button"
                        data-cover=""
                        tabIndex={item.id === start ? 0 : -1}
                        aria-label={labels.row(item.name, number.format(index + 1), of)}
                        aria-describedby={how}
                        aria-pressed={isHeld}
                        onFocus={() => setReached(item.id)}
                        onBlur={() => isHeld && drop()}
                        // A press of the pointer pulls. Only the keyboard and screen readers lift by it.
                        onClick={(event) => event.detail === 0 && press(item, index)}
                        onKeyDown={(event) => keys(event, item, index)}
                        className="absolute inset-0 cursor-[inherit] rounded-[inherit] transition-shadow duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      />
                      <span
                        data-grip=""
                        className="relative -ms-2 -me-3 grid h-full @max-[13rem]/sort:h-auto w-9 shrink-0 touch-none place-items-center text-muted-foreground opacity-60 transition-opacity duration-200 group-hover/item:opacity-100 group-data-dragging/item:opacity-100 group-data-held/item:opacity-100 motion-reduce:transition-none"
                      >
                        <GripIcon className="size-(--icon-size)" />
                      </span>
                    </>
                  )}
                  <span
                    className={cn(
                      "pointer-events-none relative min-w-0 flex-1",
                      !disabled && "@max-[13rem]/sort:basis-[calc(100%-2.25rem)]",
                    )}
                  >
                    <span className="block truncate font-medium transition-colors duration-300 group-data-out/item:text-muted-foreground motion-reduce:transition-none">
                      {item.name}
                    </span>
                    {item.note !== undefined && (
                      <span className="block truncate text-xs text-muted-foreground">{item.note}</span>
                    )}
                  </span>
                  <RollingNumber
                    className={cn(
                      "pointer-events-none relative shrink-0 transition-colors duration-300 group-data-out/item:text-muted-foreground motion-reduce:transition-none @max-[13rem]/sort:basis-full",
                      !disabled && "@max-[13rem]/sort:ps-7",
                    )}
                  >
                    {item.aside}
                  </RollingNumber>
                </li>
              )
            })}
          </ol>
        )}
      </div>
      {limitText !== undefined && (
        <p className="mt-3 min-h-[1lh] ps-12 text-pretty text-muted-foreground">
          <RollingNumber>{limitText}</RollingNumber>
        </p>
      )}
      <span hidden id={how}>
        {labels.how}
      </span>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  )
}

export { SortList, type SortListItem, type SortListLabels, type SortListProps }
