"use client"

import * as React from "react"
import { cn } from "cn"

import { splitCells } from "@/registry/sedef/lib/cells"
import { BotIcon, CheckIcon, GripIcon, XIcon } from "@/registry/sedef/lib/icons"
import {
  isBlank,
  layCells,
  type LineColumn,
  type LineItem,
  lineSum,
  type LineTax,
  readQuantity,
  sumLines,
} from "@/registry/sedef/lib/line-sums"
import { moneyOf, readNumber } from "@/registry/sedef/lib/money"
import { quick, smoothHeight, smoothText, still } from "@/registry/sedef/lib/motion"
import { freshId, useNextId } from "@/registry/sedef/lib/next-id"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"
import { useReorder } from "@/registry/sedef/lib/reorder"
import { TypedValue } from "@/registry/sedef/lib/typed-value"
import { Button } from "@/registry/sedef/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Unfold } from "@/registry/sedef/ui/unfold"

/** A line that an agent has read somewhere, and nobody has looked at. */
interface FoundLine extends LineItem {
  /** Why it needs a closer look, such as "The price is hard to read on the scan". It is not taken in with the others. */
  doubt?: string
}
/** What an agent has read, and where. */
interface FoundLines {
  /** Who read it. */
  by: string
  /** Such as "offer-4471.pdf". */
  from: string
  lines: FoundLine[]
}
interface LineItemsLabels {
  /** The names of the columns. */
  text: string
  quantity: string
  price: string
  discount: string
  tax: string
  /** Shows the column of the taxes, which is not there while all lines have the same one. Such as "Another VAT for a line". */
  otherTax: string
  amount: string
  /** Stands in the empty line at the end, such as "Write the next line". */
  add: string
  /** Names a field for screen readers, such as "Price, line 2". */
  cell: (column: string, line: string) => string
  /** Says what the keys do, such as "Enter goes to the next line. Alt and an arrow key move a line. Control, Shift and Backspace remove it." */
  how: string
  /** Names the button that removes a line, such as "Remove Freight". */
  remove: (text: string) => string
  /** Such as "Freight is gone." */
  removed: (text: string) => string
  /** Brings it back. */
  undo: string
  /** What came of a paste, such as "12 lines came in. 2 cells could not be read." */
  pasted: (lines: string, skipped: string, counts: { lines: number; skipped: number }) => string
  /** The sum without taxes. */
  net: string
  /** What all discounts take away. It is only there if there are any. */
  discounts: string
  /** Such as "20% on €4,000.00". */
  due: (tax: string, base: string) => string
  total: string
  /** Such as "Ledger read 3 lines in offer-4471.pdf". */
  found: (by: string, count: string, from: string, lines: number) => string
  /** Such as "They add €676.00 once you have taken them in." */
  waits: (sum: string, lines: number) => string
  /** Takes in one of them. The text of the line follows for screen readers. */
  take: string
  /** Takes in those without a doubt, such as "Take in 2 lines". */
  takeAll: (count: string, lines: number) => string
  /** Leaves out all that are still there. */
  leave: string
}
interface LineItemsProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the lines for screen readers, such as "Lines of the invoice". */
  label: string
  value: LineItem[]
  /** Gets every change at once, also while somebody types. */
  onValueChange: (lines: LineItem[]) => void
  /** Those a line can have. Their column is there only while lines differ in it, because otherwise the sums say it. */
  taxes?: LineTax[]
  /** Adds a column for a discount in percent. */
  hasDiscounts?: boolean
  /** Such as "EUR". Prices are whole numbers of its smallest unit. */
  currency: string
  /** Lines that an agent has read. They stand apart, and count for nothing until a person has taken them in. */
  found?: FoundLines
  /** Gets the ids of the lines that were taken in or left out. Take them out of found. Those that were taken in are in value already. */
  onSettle?: (ids: string[], isTaken: boolean) => void
  /** The lines can only be read. */
  disabled?: boolean
  /** The user's language, for numbers. */
  locale: string
  labels: LineItemsLabels
}

/** Every line has the same places: two rows in a narrow place, one in a wide one. */
const places =
  "grid grid-cols-[repeat(48,minmax(0,1fr))_var(--end,2rem)] items-center @max-2xl/lines:px-2 @max-[19rem]/lines:grid-cols-[repeat(48,minmax(0,1fr))_var(--end,1.5rem)] @max-[19rem]/lines:px-1 @2xl/lines:grid-cols-(--columns) @2xl/lines:gap-x-0.5"
const wide = "@2xl/lines:col-span-1 @2xl/lines:col-start-(--at) @2xl/lines:row-start-1"
const placeOf: Record<LineColumn | "amount" | "end", string> = {
  // Where nothing is kept free at the end, the amount reaches further into the line.
  text: cn(
    "col-span-34 col-start-1 row-start-1 @max-2xl/lines:me-[calc(2rem-var(--end,2rem))] @max-[19rem]/lines:col-span-32",
    wide,
  ),
  // Beside a quantity of four digits, its unit can be read whole.
  quantity: cn("col-span-16 col-start-1 row-start-2", wide),
  // A long price may use the end of the quantity, which begins at the other side.
  price: cn("col-span-18 col-start-14 row-start-2", wide),
  discount: cn("col-span-9 col-start-32 row-start-2", wide),
  tax: cn("col-span-8 col-start-41 row-start-2", wide),
  amount: cn(
    "col-span-15 col-start-35 row-start-1 flex justify-end @max-[19rem]/lines:col-span-17 @max-[19rem]/lines:col-start-33",
    wide,
  ),
  end: cn("col-start-49 row-start-2", wide),
}
/** The columns of a wide place open and close. */
const sliding = "transition-[grid-template-columns] duration-200 ease-out motion-reduce:transition-none"
/** Without a discount there is more room for the quantity and the price, which still ends beside the tax. */
const placeIn = (column: LineColumn, columns: LineColumn[]) =>
  cn(
    placeOf[column],
    !columns.includes("discount") &&
      { quantity: "@max-2xl/lines:col-span-20", price: "@max-2xl/lines:col-span-20 @max-2xl/lines:col-start-21" }[
        column as string
      ],
    // In a narrow place the numbers move over the place of a tax that is not shown. How far, as a part of their own width.
    (column === "price" || column === "discount") && [
      "transition-[translate] duration-200 motion-reduce:transition-none @max-2xl/lines:group-data-same-tax/lines:translate-x-[calc(100%*var(--part))] @max-2xl/lines:rtl:group-data-same-tax/lines:translate-x-[calc(-100%*var(--part))]",
      column === "discount" ? "[--part:8/9]" : columns.includes("discount") ? "[--part:8/18]" : "[--part:8/20]",
    ],
    column === "tax" &&
      "transition-opacity duration-200 group-data-same-tax/lines:opacity-0 motion-reduce:transition-none",
  )
/** In a narrow place the two rows of a line move closer to each other than to the next line. What can be pressed stays as tall. */
const rise = "@max-2xl/lines:pb-3"
const sink = "@max-2xl/lines:pt-3"
/** Numbers end at the same edge. Only the quantity begins under the text in a narrow place. */
const alignOf = (column: LineColumn | "amount") =>
  column === "text" ? "text-start" : column === "quantity" ? "text-start @2xl/lines:text-end" : "text-end"
const inset = "px-1 @2xl/lines:px-2"
/** A narrow place leaves the numbers no room to spare on the side where they do not line up. */
const insetOf = (column: LineColumn) =>
  cn(inset, column === "quantity" ? "@max-2xl/lines:pe-0" : column !== "text" && "@max-2xl/lines:ps-0")
/** The edge of the text in a narrow place, for what stands outside the bed. */
const edge =
  "@max-2xl/lines:px-[calc(var(--plate-inset)+0.75rem)] @max-[19rem]/lines:px-[calc(var(--plate-inset)+0.5rem)]"
const field =
  "h-(--control-height) @max-2xl/lines:h-[max(1.5rem,calc(var(--control-height)-0.75rem))] w-full min-w-0 rounded-[max(0px,calc(var(--radius)-var(--plate-inset)))] bg-transparent text-ellipsis outline-hidden transition-colors duration-200 placeholder:text-muted-foreground read-only:bg-transparent hover:not-read-only:bg-foreground/4 focus:not-read-only:bg-bed aria-invalid:text-warning motion-reduce:transition-none"
const cell = "[data-cell]"

type Spots = Partial<Record<LineColumn | "amount" | "end", React.CSSProperties>>
interface RowProps {
  line: LineItem
  index: number
  /** The empty line at the end. */
  isNext: boolean
  columns: LineColumn[]
  /** Where each column is in a wide place. */
  spots: Spots
  taxes?: LineTax[]
  isTaxShown: boolean
  currency: string
  locale: string
  labels: LineItemsLabels
  how: string
  disabled: boolean
  isActive: boolean
  change: (line: LineItem, change: Partial<LineItem>) => void
  remove: (id: string) => void
  pull: (event: React.PointerEvent<HTMLElement>, id: string) => void
}

/** How each value is written. */
function textsOf(line: LineItem, locale: string, money: ReturnType<typeof moneyOf>, taxes?: LineTax[]) {
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 4 })
  return {
    text: line.text,
    quantity:
      line.quantity === null
        ? (line.unit ?? "")
        : `${new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(line.quantity)}${line.unit ? ` ${line.unit}` : ""}`,
    price: line.price === null ? "" : money.write(line.price),
    discount: (line.discount ?? null) === null ? "" : percent.format(line.discount! / 100),
    tax: taxes?.find(({ id }) => id === line.tax)?.name ?? "",
  }
}

/** One line. It is drawn again only when it changes, so that typing stays quick among hundreds. */
const Row = React.memo(function Row({
  line,
  index,
  isNext,
  columns,
  spots,
  taxes,
  isTaxShown,
  currency,
  locale,
  labels,
  how,
  disabled,
  isActive,
  change,
  remove,
  pull,
}: RowProps) {
  const money = React.useMemo(() => moneyOf(locale, currency), [locale, currency])
  const texts = textsOf(line, locale, money, taxes)
  const [number, one] = [(index + 1).toLocaleString(locale), (1).toLocaleString(locale)]
  /** False for what cannot be a price or a discount. The text stays and is marked, and the line keeps what it had. */
  const take = (column: LineColumn, text: string) => {
    if (column === "text") return change(line, { text })
    if (column === "quantity") return change(line, readQuantity(text, locale))
    const isEmpty = !text.trim()
    if (column === "price") {
      const price = money.read(text)
      return price === null && !isEmpty ? false : change(line, { price })
    }
    const discount = readNumber(text, locale)
    return isEmpty || (discount !== null && discount >= 0 && discount <= 100) ? change(line, { discount }) : false
  }
  return (
    <div
      role="row"
      data-line={line.id}
      data-checked={isActive ? "" : undefined}
      className={cn(
        places,
        plateCorner,
        "group/line relative min-h-(--row-height) py-1 transition-[opacity,background-color,box-shadow,grid-template-columns] duration-200 data-dragging:z-1 data-dragging:bg-plate data-dragging:shadow-lifted motion-reduce:transition-none @2xl/lines:py-0 starting:opacity-0",
      )}
    >
      {!disabled && (
        <span role="cell" className="contents">
          <span
            data-grip=""
            aria-hidden="true"
            inert={isNext}
            onPointerDown={(event) => pull(event, line.id)}
            className="col-start-49 row-start-2 grid h-(--control-height) cursor-grab @max-2xl/lines:pb-3 touch-none place-items-center text-muted-foreground opacity-50 transition-opacity duration-200 group-hover/line:opacity-100 group-data-checked/line:opacity-0 group-data-dragging/line:opacity-100 inert:opacity-0 motion-reduce:transition-none @2xl/lines:col-start-1 @2xl/lines:row-start-1 @2xl/lines:opacity-0 @2xl/lines:group-data-checked/line:opacity-100 @2xl/lines:pointer-coarse:opacity-50 @2xl/lines:inert:opacity-0"
          >
            <GripIcon className="size-4" />
          </span>
        </span>
      )}
      {columns.map((column) => (
        <span
          key={column}
          role="cell"
          inert={column === "tax" && !isTaxShown}
          style={spots[column]}
          className={cn("min-w-0", placeIn(column, columns))}
        >
          {column !== "tax" ? (
            // In a narrow place what can be pressed is larger than what is seen.
            <label htmlFor={`${how}-${line.id}-${column}`} className={cn("block", column === "text" ? sink : rise)}>
              <TypedValue
                id={`${how}-${line.id}-${column}`}
                data-cell={column}
                aria-label={labels.cell(labels[column], number)}
                aria-describedby={how}
                text={texts[column]}
                placeholder={
                  column === "text" ? (isNext ? labels.add : undefined) : column === "quantity" ? one : undefined
                }
                inputMode={column === "price" || column === "discount" ? "decimal" : undefined}
                readOnly={disabled}
                onText={(text) => take(column, text)}
                className={cn(
                  field,
                  insetOf(column),
                  alignOf(column),
                  column === "quantity" &&
                    isNext &&
                    "@2xl/lines:placeholder:text-transparent @2xl/lines:group-data-checked/line:placeholder:text-muted-foreground",
                )}
              />
            </label>
          ) : disabled ? (
            <span className={cn("block truncate", insetOf(column), rise, alignOf(column))}>{texts.tax}</span>
          ) : (
            <label htmlFor={`${how}-${line.id}-tax`} className={cn("block", rise)}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  id={`${how}-${line.id}-tax`}
                  data-cell={isTaxShown ? "tax" : undefined}
                  aria-label={`${labels.cell(labels.tax, number)}: ${texts.tax}`}
                  aria-describedby={how}
                  onKeyDown={(event) => {
                    if (!/^[\p{L}\p{N}]$/u.test(event.key) || event.metaKey || event.ctrlKey || event.altKey) return
                    // Typing chooses, as in a list. The same key again goes to the next one that begins like this.
                    const now = taxes!.findIndex(({ id }) => id === line.tax)
                    const next = [...taxes!.slice(now + 1), ...taxes!.slice(0, now + 1)].find(
                      ({ name, rate }) =>
                        String(rate).startsWith(event.key) || name.toLowerCase().startsWith(event.key),
                    )
                    if (next) change(line, { tax: next.id })
                  }}
                  className={cn(
                    field,
                    insetOf(column),
                    "cursor-default truncate data-popup-open:bg-bed transition-[color,background-color,opacity] motion-reduce:transition-none",
                    isNext &&
                      "text-muted-foreground @2xl/lines:opacity-0 @2xl/lines:group-data-checked/line:opacity-100",
                    alignOf(column),
                  )}
                >
                  <span ref={smoothText}>{texts.tax || "–"}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {taxes!.map((tax) => (
                    <DropdownMenuItem key={tax.id} onClick={() => change(line, { tax: tax.id })}>
                      {tax.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </label>
          )}
        </span>
      ))}
      <span
        role="cell"
        style={spots.amount}
        className={cn("min-w-0 font-medium whitespace-nowrap", placeOf.amount, inset, sink)}
      >
        <RollingNumber>{isNext || line.price === null ? "" : money.write(lineSum(line).net)}</RollingNumber>
      </span>
      {!disabled && (
        <span role="cell" className="contents">
          <button
            type="button"
            // The keyboard has a shortcut for it. Tab goes on to the next line, as in a spreadsheet.
            tabIndex={-1}
            inert={isNext}
            title={labels.remove(line.text)}
            onClick={() => remove(line.id)}
            style={spots.end}
            className={cn(
              placeOf.end,
              "pointer-events-none @max-2xl/lines:pb-3 grid h-(--control-height) w-full cursor-default place-items-center rounded-full text-muted-foreground opacity-0 transition-[color,opacity] duration-200 outline-hidden group-data-checked/line:pointer-events-auto group-data-checked/line:opacity-100 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring inert:opacity-0! motion-reduce:transition-none @2xl/lines:pointer-events-auto @2xl/lines:group-hover/line:opacity-100 @2xl/lines:pointer-coarse:opacity-60",
            )}
          >
            <span className="sr-only">{labels.remove(line.text)}</span>
            <XIcon className="size-4" />
          </button>
        </span>
      )}
    </div>
  )
})

/** The lines of an invoice or an offer, written in their place. An empty one always waits at the end, and the sums roll while somebody types. What an agent has read stands apart until a person has taken it in. */
function LineItems({
  className,
  label,
  value,
  onValueChange,
  taxes,
  hasDiscounts = false,
  currency,
  found,
  onSettle,
  disabled = false,
  locale,
  labels,
  ...props
}: LineItemsProps) {
  const how = React.useId()
  const list = React.useRef<HTMLDivElement>(null)
  const hold = React.useCallback((element: HTMLDivElement | null) => {
    list.current = element
    return smoothHeight(element)
  }, [])
  const money = React.useMemo(() => moneyOf(locale, currency), [locale, currency])
  const count = (many: number) => many.toLocaleString(locale)
  const columns = React.useMemo(
    () =>
      (["text", "quantity", "price", "discount", "tax"] as const).filter(
        (one) => (one !== "discount" || hasDiscounts) && (one !== "tax" || taxes?.length),
      ),
    [hasDiscounts, taxes?.length],
  )
  const sums = React.useMemo(() => sumLines(value, taxes), [value, taxes])
  const open = found?.lines ?? []
  // What all of them have in common is said once, below. The column comes with the first line that is different.
  const areDifferent = Boolean(taxes?.length) && [...value, ...open].some((line, _, [first]) => line.tax !== first!.tax)
  const [isTaxOpen, setTaxOpen] = React.useState(false)
  // It never goes while somebody is still in the lines.
  if (areDifferent && !isTaxOpen) setTaxOpen(true)
  const isTaxShown = areDifferent || isTaxOpen
  const { nextId, moveOn, keyOf } = useNextId()
  const [active, setActive] = React.useState<string>()
  const [message, setMessage] = React.useState<{ text: string; line?: LineItem; index?: number }>()
  /** The empty line has the tax of the one before it. */
  const tax = value.at(-1)?.tax ?? taxes?.[0]?.id
  const waiting = React.useMemo<LineItem>(
    () => ({ id: nextId, text: "", quantity: null, price: null, tax }),
    [nextId, tax],
  )
  /** Enter goes back to the column in which somebody began the line, however far Tab has gone. */
  const anchor = React.useRef<LineColumn>("text")
  const isTab = React.useRef(false)
  const lastActive = React.useRef<string>(undefined)
  /** Where a line was seen before it was taken in. */
  const flights = React.useRef(new Map<string, DOMRect>())

  const rowOf = (id: string) => list.current?.querySelector<HTMLElement>(`[data-line="${CSS.escape(id)}"]`)
  const reorder = useReorder({
    ids: value.map(({ id }) => id),
    axis: "y",
    parts: (id) => {
      const row = rowOf(id)
      return row ? [row] : []
    },
    onMove: (id, target) => {
      const from = value.findIndex((one) => one.id === id)
      const to = value.findIndex((one) => one.id === target)
      onValueChange(value.toSpliced(from, 1).toSpliced(to, 0, value[from]!))
    },
  })
  // What a line calls stays the same function, so that the others are not drawn again.
  const latest = React.useRef({ value, waiting, onValueChange, reorder, labels })
  React.useLayoutEffect(() => {
    latest.current = { value, waiting, onValueChange, reorder, labels }
  })
  const [act] = React.useState(() => ({
    change: (line: LineItem, change: Partial<LineItem>) => {
      const { value, waiting, onValueChange } = latest.current
      setMessage(undefined)
      if (line.id !== waiting.id)
        return onValueChange(value.map((one) => (one.id === line.id ? { ...one, ...change } : one)))
      const next = { ...waiting, ...change }
      // Another tax is chosen for a line that has nothing in it yet.
      if (isBlank(next) && !("tax" in change)) return
      moveOn()
      onValueChange([...value, next])
    },
    remove: (id: string) => {
      const { value, onValueChange, reorder, labels } = latest.current
      const index = value.findIndex((one) => one.id === id)
      if (index < 0) return
      const line = value[index]!
      setMessage(isBlank(line) ? undefined : { text: labels.removed(line.text), line, index })
      reorder.remember()
      onValueChange(value.toSpliced(index, 1))
    },
    pull: (event: React.PointerEvent<HTMLElement>, id: string) => latest.current.reorder.start(event, id),
  }))

  React.useLayoutEffect(() => {
    for (const [id, from] of flights.current) {
      const row = rowOf(id)
      if (!row) continue
      flights.current.delete(id)
      const now = row.getBoundingClientRect()
      if (!still())
        row.animate(
          { translate: [`0 ${from.top - now.top}px`, "0 0"], zIndex: ["2", "2"] },
          { ...quick, duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        )
    }
  })

  const go = (row: Element | null | undefined, column: string) =>
    (row?.querySelector<HTMLElement>(`[data-cell="${column}"]`) ?? undefined)?.focus()
  const rows = () => [...list.current!.querySelectorAll<HTMLElement>("[data-line]")]

  const onKeyDown = (event: React.KeyboardEvent) => {
    isTab.current = event.key === "Tab"
    const target = (event.target as Element).closest<HTMLElement>(cell)
    const row = target?.closest<HTMLElement>("[data-line]")
    if (!target || !row || event.nativeEvent.isComposing || target.ariaExpanded === "true") return
    const { key, altKey, shiftKey } = event
    const isMod = event.metaKey || event.ctrlKey
    const all = rows()
    const at = all.indexOf(row)
    const [id, column] = [row.dataset.line!, target.dataset.cell!]
    const index = value.findIndex((one) => one.id === id)
    if (key === "Enter" && isMod && index >= 0 && !disabled) {
      const line = { ...waiting, id: freshId(), tax: value[index]!.tax }
      reorder.remember()
      onValueChange(value.toSpliced(index + 1, 0, line))
      requestAnimationFrame(() => go(rowOf(line.id), "text"))
    } else if (key === "Backspace" && isMod && shiftKey && index >= 0 && !disabled) {
      go(all[at + 1], column)
      act.remove(id)
    } else if ((key === "ArrowUp" || key === "ArrowDown") && altKey) {
      const to = index + (key === "ArrowUp" ? -1 : 1)
      if (index < 0 || to < 0 || to >= value.length || disabled) return
      reorder.remember()
      onValueChange(value.toSpliced(index, 1).toSpliced(to, 0, value[index]!))
      // The browser lets go of a field that is moved in the page.
      requestAnimationFrame(() => go(rowOf(id), column))
    } else if (key === "Enter") go(all[at + (shiftKey ? -1 : 1)], anchor.current)
    else if (key === "ArrowUp") go(all[at - 1], column)
    else if (key === "ArrowDown") go(all[at + 1], column)
    else if (key === "ArrowLeft" || key === "ArrowRight") {
      if (shiftKey || isMod || altKey) return
      const by = (key === "ArrowRight") === (getComputedStyle(row).direction === "ltr") ? 1 : -1
      if (target instanceof HTMLInputElement) {
        // Inside a text the arrow moves the cursor. It leaves at the edge, or while all of it is chosen.
        const { selectionStart, selectionEnd, value } = target
        const isAll = selectionStart === 0 && selectionEnd === value.length
        const edge = by > 0 ? value.length : 0
        if (!isAll && !(selectionStart === edge && selectionEnd === edge)) return
      }
      const next = [...row.querySelectorAll<HTMLElement>(cell)]
      const to = next[next.indexOf(target) + by]
      if (!to) return
      to.focus()
    } else return
    event.preventDefault()
  }
  const onPaste = (event: React.ClipboardEvent) => {
    const target = (event.target as Element).closest<HTMLElement>(cell)
    const text = event.clipboardData.getData("text/plain")
    if (!target || disabled || !/[\t\n]./.test(text)) return
    event.preventDefault()
    const line = rows().indexOf(target.closest<HTMLElement>("[data-line]")!)
    let isFirst = true
    const result = layCells(
      value,
      splitCells(text),
      { line, column: target.dataset.cell as LineColumn },
      {
        columns,
        taxes,
        locale,
        readPrice: money.read,
        // The line that somebody pastes into keeps its place, and the cursor in it.
        newLine: () => {
          const id = isFirst ? waiting.id : freshId()
          isFirst = false
          return { ...waiting, id }
        },
      },
    )
    if (!isFirst) moveOn()
    onValueChange(result.lines)
    setMessage({
      text: labels.pasted(count(result.written), count(result.skipped), {
        lines: result.written,
        skipped: result.skipped,
      }),
    })
  }

  const sure = open.filter(({ doubt }) => !doubt)
  const take = (lines: FoundLine[]) => {
    for (const { id } of lines) {
      const row = list.current?.parentElement?.querySelector(`[data-found="${CSS.escape(id)}"]`)
      if (row) flights.current.set(id, row.getBoundingClientRect())
    }
    onValueChange([...value, ...lines.map(({ doubt: _, ...line }) => line)])
    onSettle?.(
      lines.map(({ id }) => id),
      true,
    )
  }

  const { template, spots } = React.useMemo(() => {
    const widths = {
      text: "minmax(0,1fr)",
      quantity: "5rem",
      price: "6.5rem",
      discount: "4rem",
      tax: isTaxShown ? "4.25rem" : "0rem",
    }
    const all = [...columns, "amount", "end"] as const
    return {
      template: ["1.75rem", ...columns.map((one) => widths[one]), "7.5rem", "2.25rem"].join(" "),
      spots: Object.fromEntries(all.map((one, index) => [one, { "--at": index + 2 }])) as Spots,
    }
  }, [columns, isTaxShown])
  return (
    <div
      data-slot="line-items"
      data-same-tax={isTaxShown ? undefined : ""}
      // Without anything to pull or to press, a narrow place keeps no room for it.
      style={{ "--columns": template, "--end": disabled ? "0rem" : undefined } as React.CSSProperties}
      className={cn("group/lines @container/lines flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div
        ref={hold}
        role="table"
        aria-label={label}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onFocus={(event) => {
          const target = (event.target as Element).closest<HTMLElement>(cell)
          if (!target) return
          if (!isTab.current) anchor.current = target.dataset.cell as LineColumn
          isTab.current = false
          lastActive.current = target.closest<HTMLElement>("[data-line]")!.dataset.line
          setActive(lastActive.current)
        }}
        onBlur={(event) => {
          const next = event.relatedTarget?.closest<HTMLElement>("[data-line]")?.dataset.line
          if (next !== active) {
            // A line from which everything was taken away is gone when it is left.
            const line = value.find(({ id }) => id === active)
            if (line && isBlank(line)) onValueChange(value.filter((one) => one !== line))
          }
          // The list of taxes belongs to the line it was opened from.
          if (!event.relatedTarget?.closest(`${cell}, [role=menu]`)) {
            setActive(undefined)
            setTaxOpen(false)
          }
        }}
        // Smaller letters in a field would make a phone zoom in.
        className="relative isolate rounded-2xl bg-bed p-(--plate-inset) text-base @max-2xl/lines:py-2 md:text-sm"
      >
        <Plate under="[data-checked]" />
        <div
          role="row"
          className={cn(places, sliding, "min-h-(--row-height) py-1 text-xs text-muted-foreground @2xl/lines:py-0")}
        >
          {columns.map((column) => (
            <span
              key={column}
              role="columnheader"
              inert={column === "tax" && !isTaxShown}
              style={spots[column]}
              className={cn("min-w-0 truncate", insetOf(column), placeIn(column, columns), alignOf(column))}
              title={labels[column]}
            >
              {labels[column]}
            </span>
          ))}
          <span role="columnheader" style={spots.amount} className={cn(inset, placeOf.amount)}>
            {labels.amount}
          </span>
        </div>
        {(disabled ? value : [...value, waiting]).map((line, index) => (
          <Row
            key={keyOf(line.id)}
            line={line}
            index={index}
            isNext={line === waiting}
            columns={columns}
            spots={spots}
            taxes={taxes}
            isTaxShown={isTaxShown}
            currency={currency}
            locale={locale}
            labels={labels}
            how={how}
            disabled={disabled}
            isActive={line.id === active && !disabled}
            {...act}
          />
        ))}
      </div>
      <Unfold className="-mt-(--space-stack)">
        {found && open.length > 0 && (
          <div className="flex flex-col gap-(--space-item) p-(--plate-inset) pt-(--space-stack)">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 @max-[19rem]/lines:px-2 @2xl/lines:pe-2 @2xl/lines:ps-[2.5rem]">
              <p className="min-w-0 flex-1 basis-64 text-pretty">
                <span className="flex items-center gap-1.5 font-medium">
                  <BotIcon className="size-(--icon-size) shrink-0" />
                  <RollingNumber>{labels.found(found.by, count(open.length), found.from, open.length)}</RollingNumber>
                </span>
                <RollingNumber className="text-muted-foreground">
                  {labels.waits(money.say(sumLines(open, taxes).total), open.length)}
                </RollingNumber>
              </p>
              <span className="flex max-w-full flex-wrap gap-1 @max-2xl/lines:-ms-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onSettle?.(
                      open.map(({ id }) => id),
                      false,
                    )
                  }
                >
                  {labels.leave}
                </Button>
                {sure.length > 0 && (
                  <Button variant="outline" size="sm" onClick={() => take(sure)}>
                    <span ref={smoothText}>{labels.takeAll(count(sure.length), sure.length)}</span>
                  </Button>
                )}
              </span>
            </div>
            <ul className="text-base md:text-sm">
              {open.map((line) => {
                const texts = textsOf(line, locale, money, taxes)
                return (
                  <li
                    key={line.id}
                    data-found={line.id}
                    className={cn(places, sliding, "relative min-h-(--row-height) py-1 @2xl/lines:py-0")}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-[22%] start-0 w-0.75 rounded-full bg-brand @2xl/lines:start-3"
                    />
                    {columns.map((column) => (
                      <span
                        key={column}
                        style={spots[column]}
                        className={cn("min-w-0 truncate", insetOf(column), placeIn(column, columns), alignOf(column))}
                        title={column === "text" ? line.text : undefined}
                      >
                        {column === "text" ? line.text : texts[column] || (column === "quantity" ? "1" : "")}
                      </span>
                    ))}
                    <span style={spots.amount} className={cn("min-w-0 whitespace-nowrap", inset, placeOf.amount)}>
                      {money.write(lineSum(line).net)}
                    </span>
                    <button
                      type="button"
                      title={labels.take}
                      onClick={() => take([line])}
                      style={spots.end}
                      className={cn(
                        placeOf.end,
                        "grid size-(--control-height-xs) cursor-default place-items-center justify-self-center rounded-full bg-bed transition-colors duration-200 outline-hidden after:absolute after:-inset-2 relative hover:bg-brand hover:text-brand-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                      )}
                    >
                      <span className="sr-only">{`${labels.take}: ${line.text}`}</span>
                      <CheckIcon className="size-4" />
                    </button>
                    {line.doubt && (
                      <span
                        className={cn(
                          "col-span-full row-start-3 pb-1.5 text-xs text-pretty text-warning @2xl/lines:col-start-2 @2xl/lines:row-start-2 @2xl/lines:-mt-1",
                          inset,
                        )}
                      >
                        {line.doubt}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </Unfold>
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
        <div role="status" className="min-w-0 flex-1 basis-56 @2xl/lines:ps-[calc(2rem+var(--plate-inset))]">
          <Unfold>
            {!disabled && !isTaxShown && value.length > 0 && taxes && taxes.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setTaxOpen(true)
                  // Where somebody was last, or at the last line that was written.
                  const id = value.some((line) => line.id === lastActive.current)
                    ? lastActive.current!
                    : value.at(-1)!.id
                  requestAnimationFrame(() => go(rowOf(id), "tax"))
                }}
              >
                {labels.otherTax}
              </Button>
            )}
          </Unfold>
          <Unfold>
            {message && (
              <p className="flex min-h-(--control-height) items-center gap-1 ps-2 text-pretty text-muted-foreground">
                <span ref={smoothText}>{message.text}</span>
                {message.line && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-foreground"
                    onClick={() => {
                      reorder.remember()
                      onValueChange(value.toSpliced(message.index!, 0, message.line!))
                      setMessage(undefined)
                    }}
                  >
                    {labels.undo}
                  </Button>
                )}
              </p>
            )}
          </Unfold>
        </div>
        <div
          className={cn(
            "ms-auto w-full min-w-0 @2xl/lines:max-w-80",
            edge,
            "@2xl/lines:pe-[calc(2.75rem+var(--plate-inset)+0.25rem)]",
          )}
        >
          <Unfold>{sums.discounts !== 0 && <Sum name={labels.discounts} sum={money.say(-sums.discounts)} />}</Unfold>
          <Sum name={labels.net} sum={money.say(sums.net)} />
          {sums.taxes.map((one) => (
            <Unfold key={one.id}>
              {one.base !== 0 && <Sum name={labels.due(one.name, money.say(one.base))} sum={money.say(one.amount)} />}
            </Unfold>
          ))}
          <div className="flex items-baseline justify-between gap-4 pt-2">
            <span className="font-medium">{labels.total}</span>
            <RollingNumber className="text-2xl font-semibold tracking-tight whitespace-nowrap">
              {money.say(sums.total)}
            </RollingNumber>
          </div>
        </div>
      </div>
      <span hidden id={how}>
        {labels.how}
      </span>
    </div>
  )
}

/** One line of the sums. */
function Sum({ name, sum }: { name: string; sum: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5">
      <RollingNumber className="min-w-0 text-pretty text-muted-foreground">{name}</RollingNumber>
      <RollingNumber className="whitespace-nowrap">{sum}</RollingNumber>
    </div>
  )
}

export {
  LineItems,
  type FoundLine,
  type FoundLines,
  type LineItem,
  type LineItemsLabels,
  type LineItemsProps,
  type LineTax,
}
