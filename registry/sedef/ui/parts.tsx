"use client"

import * as React from "react"
import { cn } from "cn"

import { ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { inkStyle } from "@/registry/sedef/lib/ink"
import { passLight } from "@/registry/sedef/lib/motion"
import {
  holds,
  layParts,
  type PartItem,
  type PartNode,
  type PartPiece,
  partsRest,
  readParts,
} from "@/registry/sedef/lib/parts"
import { plateCorner } from "@/registry/sedef/lib/plate"
import { useSize } from "@/registry/sedef/lib/use-size"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface PartsLabels {
  /** The small ones in one piece, such as "14 smaller ones". */
  rest: (count: number) => string
  /** Stands in the open piece and leads out of it, such as "Back to all spending". */
  back: (to: string) => string
  /** How much of everything the open piece is, such as "35% of €27.6m". */
  share: (of: { share: string; all: string }) => string
  /** The answer in one sentence, such as "The largest part is Production, 35%." */
  largest: (part: { name: string; share: string }) => string
}
interface PartsProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** What is divided, such as "All spending". */
  label: string
  items: PartItem[]
  format: (value: number) => string
  locale: string
  labels: PartsLabels
  /** The ids from the outermost open part to the innermost, and partsRest for the small ones. Nothing is open without any. */
  value: string[]
  onValueChange: (path: string[]) => void
  /** With it, a part that has no parts of its own is a button as well. */
  onItemOpen?: (id: string) => void
  /** New numbers are on their way. */
  pending?: boolean
  /** Stands there when there is nothing to divide. */
  empty?: React.ReactNode
}

/** Between two pieces, and how wide one stands that was put aside. */
const [gap, thin] = [3, 3]
const time = 380
const move =
  "[transition:inset-inline-start_380ms_cubic-bezier(0.2,0.8,0.2,1),inset-inline-end_380ms_cubic-bezier(0.2,0.8,0.2,1),top_380ms_cubic-bezier(0.2,0.8,0.2,1),bottom_380ms_cubic-bezier(0.2,0.8,0.2,1),opacity_200ms] motion-reduce:[transition:none]"
/** The name of an open piece, and the way back, in pixels. */
const head = 54
/** Around the pieces. */
const pad = 12

/** What a sum is made of. Every part is a piece as wide as its share. A press lays it on the plate and opens it to what is in it, and the same place leads back. */
function Parts({
  className,
  label,
  items,
  format,
  locale,
  labels,
  value,
  onValueChange,
  onItemOpen,
  pending = false,
  empty,
  ...props
}: PartsProps) {
  const [bed, { width, height }] = useSize<HTMLDivElement>()
  // In little room the bed is high, and they lie under each other, so that every name has a line of its own.
  const isTall = height > 340
  const least = isTall ? 40 : 84
  const nodes = React.useMemo(() => readParts(items), [items])
  const total = nodes.reduce((all, one) => all + one.sum, 0)
  const named = (piece: PartNode) => (piece.id === partsRest ? labels.rest(piece.parts.length) : piece.name)

  /** The room inside, after everything around it that is open has put its others aside. */
  const roomOf = (depth: number, aside: number) =>
    (isTall ? height : width) - aside * (thin + 2) - (isTall ? (depth ? head + pad : pad * 2) : pad * 2)
  const lay = (parts: PartNode[], depth: number, aside: number) => layParts(parts, roomOf(depth, aside), least, gap)

  /* Which pieces are open. One that the app names may be too small for a piece here, and then the small ones open as well. */
  const chain: PartPiece[] = []
  let aside = 0
  let level = lay(nodes, 0, 0)
  const step = (piece: PartPiece) => {
    aside += level.length - 1
    chain.push(piece)
    level = lay(piece.parts, chain.length, aside)
  }
  for (const id of value) {
    let found = level.find((one) => one.id === id)
    while (!found) {
      const rest = level.find((one) => one.id === partsRest)
      if (!rest || !holds(rest, id)) break
      step(rest)
      found = level.find((one) => one.id === id)
    }
    if (!found?.parts.length) break
    step(found)
  }
  const open = chain.map(({ id }) => id)
  const key = open.join("/")
  /* What was open stays until its plate has gone back. */
  const [last, setLast] = React.useState(key)
  React.useEffect(() => {
    const wait = setTimeout(() => setLast(key), time)
    return () => clearTimeout(wait)
  }, [key])
  const before = last ? last.split("/") : []
  const lit = React.useRef(key)
  React.useEffect(() => {
    if (lit.current === key) return
    lit.current = key
    const plate = bed.current?.querySelector<HTMLElement>("[data-lies]")
    if (plate) passLight(plate)
  }, [key, bed])

  const at = chain.at(-1)
  const sum = at?.sum ?? total
  const first = (at?.parts ?? nodes)[0]
  const percent = (part: number, of: number) =>
    (of ? part / of : 0).toLocaleString(locale, { style: "percent", maximumFractionDigits: 0 })
  /** The names that the app does not know are left out, but for the last ones. */
  const pathTo = (ids: string[]) =>
    ids.filter((id, index) => id !== partsRest || ids.slice(index).every((one) => one === id))

  const isAny = nodes.length > 0
  const draw = (pieces: PartPiece[], ids: string[], room: number, set: number) => {
    const depth = ids.length
    const isHere = ids.every((id, index) => open[index] === id)
    const taken = isHere ? pieces.findIndex(({ id }) => id === open[depth]) : -1
    const most = pieces.reduce((all, one) => (one.id === partsRest ? all : Math.max(all, one.sum)), 0)
    const whole = pieces.reduce((all, one) => all + one.sum, 0)
    return pieces.map((piece, index) => {
      const own = [...ids, piece.id]
      const isOpen = index === taken
      const isAside = taken >= 0 && !isOpen
      const wasOpen = own.every((id, place) => before[place] === id)
      const isInner = isOpen && open.length === depth + 1
      const name = named(piece)
      const canOpen = piece.parts.length > 0
      const step = thin + 2
      const after = pieces.length - 1 - index
      const [from, to] =
        taken < 0
          ? [`${(piece.at / room) * 100}%`, `${(1 - (piece.at + piece.size) / room) * 100}%`]
          : isOpen
            ? [`${index * step}px`, `${after * step}px`]
            : index < taken
              ? [`${index * step}px`, `calc(100% - ${index * step + thin}px)`]
              : [`calc(100% - ${after * step + thin}px)`, `${after * step}px`]
      // Nothing is written on it, so it needs no ink that words can be read on. The small ones are lighter than any of them.
      const ink = piece.id === partsRest || !most ? 8 : 14 + (piece.sum / most) * 52
      // What was put aside keeps clear of the round corners of the bed.
      const side = isAside ? "var(--radius)" : "0px"
      const inner = (
        <>
          <span
            className={cn(
              "flex min-w-0 flex-col justify-center leading-tight transition-[opacity,height,width,padding] duration-300 motion-reduce:transition-none",
              isTall && !isOpen ? "h-full w-[46%] shrink-0 pe-3" : "h-11 shrink-0",
              isAside && (isTall ? "w-0 pe-0 opacity-0" : "h-0 opacity-0"),
            )}
          >
            <span className="flex items-center gap-1 font-medium">
              <span className={isTall && !isOpen && piece.size > 64 ? "line-clamp-2" : "truncate"}>{name}</span>
              {canOpen && (isOpen || isTall || piece.size > name.length * 7.5 + 24) && (
                <ChevronDownIcon
                  className={cn(
                    "size-3.5 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none",
                    isOpen && "rotate-180",
                  )}
                />
              )}
            </span>
            {isOpen ? (
              <span className="block truncate text-xs text-muted-foreground">
                {labels.back(chain[depth - 1] ? named(chain[depth - 1]!) : label)}
              </span>
            ) : (
              <RollingNumber
                className={cn("block truncate text-xs text-muted-foreground", isTall && piece.size < 38 && "sr-only")}
              >
                {format(piece.sum)}
                {(isTall || piece.size > 118) && ` · ${percent(piece.sum, whole)}`}
              </RollingNumber>
            )}
          </span>
          <span
            aria-hidden="true"
            style={inkStyle(ink)}
            className={cn(
              "relative min-h-0 flex-1 overflow-hidden rounded-[min(0.75rem,var(--radius))] bg-[color-mix(in_oklab,var(--foreground)_var(--ink),transparent)] transition-[background-color,opacity,border-radius] duration-300 after:absolute after:inset-0 after:bg-background after:opacity-0 after:transition-opacity after:duration-200 group-hover/piece:after:opacity-15 motion-reduce:transition-none motion-reduce:after:transition-none",
              isOpen && "flex-none opacity-0",
              isAside && "rounded-full",
            )}
          />
        </>
      )
      const box = cn(
        "absolute inset-x-0 top-0 flex text-start",
        isOpen ? "h-13 flex-col px-3 pt-1.5" : "h-full",
        !isOpen && (isTall ? "flex-row items-stretch" : "flex-col"),
      )
      return (
        <li
          key={piece.id}
          inert={isAside}
          title={isAside ? undefined : name}
          style={
            isTall
              ? { top: from, bottom: to, insetInlineStart: side, insetInlineEnd: side }
              : { insetInlineStart: from, insetInlineEnd: to, top: side, bottom: side }
          }
          className={cn("absolute isolate", move, isOpen && "z-1")}
        >
          <span
            aria-hidden="true"
            data-lies={isInner ? "" : undefined}
            className={cn(
              "nacre absolute inset-0 -z-1 bg-plate opacity-0 shadow-raised transition-opacity duration-300 motion-reduce:transition-none",
              isInner && "opacity-100",
              plateCorner,
            )}
          />
          {canOpen || onItemOpen ? (
            <button
              type="button"
              aria-expanded={canOpen ? isOpen : undefined}
              inert={isOpen && !isInner}
              onClick={() => {
                if (canOpen) onValueChange(pathTo(isOpen ? ids : own))
                else onItemOpen?.(piece.id)
              }}
              className={cn(
                box,
                "group/piece cursor-default rounded-[min(0.625rem,var(--radius))] transition-opacity duration-200 outline-hidden select-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                isOpen && !isInner && "opacity-0",
              )}
            >
              {inner}
            </button>
          ) : (
            <span className={box}>{inner}</span>
          )}
          {canOpen && (isOpen || wasOpen) && (
            <ul
              style={isOpen && !isInner ? { inset: 0 } : { inset: pad, top: head }}
              className={cn("absolute", move, isOpen ? "starting:opacity-0" : "opacity-0")}
            >
              {draw(
                lay(piece.parts, depth + 1, set + pieces.length - 1),
                own,
                roomOf(depth + 1, set + pieces.length - 1),
                set + pieces.length - 1,
              )}
            </ul>
          )}
        </li>
      )
    })
  }
  return (
    <figure
      data-slot="parts"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn("flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <RollingNumber className="block truncate text-muted-foreground">{at ? named(at) : label}</RollingNumber>
          <span className="flex flex-wrap items-baseline gap-x-2">
            <RollingNumber className="text-3xl font-medium tracking-tight">{format(sum)}</RollingNumber>
            <RollingNumber className="text-muted-foreground">
              {at && labels.share({ share: percent(sum, total), all: format(total) })}
            </RollingNumber>
          </span>
        </div>
        <p className="min-h-lh min-w-0 text-pretty text-muted-foreground">
          <RollingNumber>
            {first && sum > 0 && labels.largest({ name: first.name, share: percent(first.sum, sum) })}
          </RollingNumber>
        </p>
      </div>
      <div className="@container/parts">
        <div className="relative isolate h-104 rounded-2xl bg-bed p-(--plate-inset) @xl/parts:h-68">
          <span
            aria-hidden="true"
            data-busy={pending ? "" : undefined}
            className="nacre-wait absolute inset-0 -z-2 rounded-2xl [--nacre:calc(var(--nacre-on-plate)*0.5)]"
          />
          {!isAny && !pending && (
            <div className="absolute inset-0 grid place-items-center p-(--space-inset) text-center text-pretty text-muted-foreground">
              <div>{empty}</div>
            </div>
          )}
          <div
            ref={bed}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !open.length) return
              event.preventDefault()
              // What is in it goes, so the focus goes to its name.
              const plate = event.currentTarget.querySelector("[data-lies]")
              plate?.parentElement!.querySelector<HTMLElement>("button")?.focus()
              onValueChange(pathTo(open.slice(0, -1)))
            }}
            className="relative h-full"
          >
            {width > 0 && (
              <ul style={{ inset: open.length ? 0 : pad }} className={cn("absolute", move, pending && "opacity-45")}>
                {draw(lay(nodes, 0, 0), [], roomOf(0, 0), 0)}
              </ul>
            )}
          </div>
        </div>
      </div>
    </figure>
  )
}

export { Parts, partsRest, type PartItem, type PartsLabels, type PartsProps }
