"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "@/registry/sedef/lib/icons"
import { lightOnMove, smoothPlate } from "@/registry/sedef/lib/motion"
import { buttonVariants } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

type PaginationProps = React.ComponentProps<"nav"> & {
  /** Names this navigation in the language of the page, for example "Pages of members". */
  "aria-label": string
}

/** The navigation. aria-label is required. */
function Pagination({ className, ...props }: PaginationProps) {
  return <nav data-slot="pagination" className={cn("flex items-center justify-center gap-1", className)} {...props} />
}

/** The pages lie on one bed. The plate lies under the page the user is on, and goes along to the next. */
function PaginationContent({ className, children, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn(
        "relative isolate flex min-w-0 flex-wrap items-center rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset)",
        className,
      )}
      {...props}
    >
      <li
        ref={smoothPlate}
        role="presentation"
        aria-hidden="true"
        data-under="[aria-current=page]"
        className="nacre absolute -z-1 rounded-lg bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
      />
      {children}
    </ul>
  )
}

/** Holds one link. */
function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = useRender.ComponentProps<"a"> & {
  /** Marks the page the user is on. */
  isActive?: boolean
}

/** A link, or a button when it only has onClick. With none of href, render and onClick it is shown as disabled. */
function PaginationLink({ className, render, isActive = false, ...props }: PaginationLinkProps) {
  const isButton = !render && props.href === undefined && props.onClick !== undefined
  const target = isButton || render !== undefined || props.href !== undefined
  return useRender({
    defaultTagName: "a",
    render: isButton ? <button type="button" /> : render,
    props: mergeProps<"a">(
      {
        className: cn(
          buttonVariants({ variant: "ghost" }),
          isActive && "font-semibold text-foreground",
          "h-[calc(var(--control-height)-var(--plate-inset))] min-w-(--control-height) px-2 tabular-nums transition aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-reduce:transition-none",
          className,
        ),
        "aria-current": isActive ? "page" : undefined,
        ...(!target && { role: "link", "aria-disabled": true }),
        ...{ "data-slot": "pagination-link" },
      },
      props,
    ),
  })
}

/** On a phone the arrow is enough, so that all pages stay on one line. Screen readers still get the word. */
function Word(props: { children?: React.ReactNode }) {
  return <span data-slot="pagination-word" className="max-sm:sr-only" {...props} />
}

/** The previous page. Its children are the text, which only screen readers get on a phone. Without href, render or onClick it is shown as disabled. */
function PaginationPrevious({ children, className, ...props }: Omit<PaginationLinkProps, "isActive">) {
  return (
    <PaginationLink className={cn("sm:ps-2 sm:pe-3", className)} {...props}>
      <ChevronLeftIcon className="rtl:rotate-180" />
      <Word>{children}</Word>
    </PaginationLink>
  )
}

/** The next page. Works like PaginationPrevious. */
function PaginationNext({ children, className, ...props }: Omit<PaginationLinkProps, "isActive">) {
  return (
    <PaginationLink className={cn("sm:ps-3 sm:pe-2", className)} {...props}>
      <Word>{children}</Word>
      <ChevronRightIcon className="rtl:rotate-180" />
    </PaginationLink>
  )
}

/** Stands for left-out pages. Pass aria-label to tell screen readers about them. */
function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  const named = Boolean(props["aria-label"])
  return (
    <span
      data-slot="pagination-ellipsis"
      role={named ? "img" : "presentation"}
      aria-hidden={named ? undefined : true}
      className={cn(
        "flex h-[calc(var(--control-height)-var(--plate-inset))] w-(--control-height) items-center justify-center text-muted-foreground",
        className,
      )}
      {...props}
    >
      <EllipsisIcon className="size-(--icon-size)" />
    </span>
  )
}

type PaginationTrackProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Names what is pulled, such as "Page". */
  "aria-label": string
  page: number
  total: number
  /** The user has let go on another page, or pressed a key. It is not called for the pages in between. */
  onPageChange: (page: number) => void
  /** How the numbers are written, such as "tr". */
  locale?: string
}

/** The numbers along the way are round ones, and about four of them. */
function marksOf(total: number) {
  const size = 10 ** Math.floor(Math.log10(total / 5))
  const step = [1, 2, 5, 10].map((one) => one * size).find((one) => one >= total / 5)!
  // A step of 5 has no half, and marks beside it would never be round.
  const half = Math.max(1, Number.isInteger(step / 2) ? step / 2 : step)
  return Array.from({ length: Math.floor(total / half) }, (_, index) => (index + 1) * half).map((page) => ({
    page,
    isNamed: page % step === 0,
  }))
}

/** For many pages: a way along which the plate is pulled. It is as wide on page 3 as on page 80, so nothing moves under the pointer. */
function PaginationTrack({ className, page, total, onPageChange, locale, ...props }: PaginationTrackProps) {
  const way = React.useRef<HTMLDivElement>(null)
  const [pulled, setPulled] = React.useState<{ page: number; hasMoved: boolean }>()
  // A ref too, because the pointer can move again before React draws.
  const held = React.useRef<number>(undefined)
  const hold = (next: number | undefined, hasMoved = false) => {
    held.current = next
    setPulled((before) =>
      next === undefined ? undefined : { page: next, hasMoved: hasMoved || (before?.hasMoved ?? false) },
    )
  }
  const shown = pulled?.page ?? page
  const last = Math.max(total, 1)
  const write = (value: number) => value.toLocaleString(locale)
  const at = (value: number) => `calc((100% - var(--plate-width)) * ${last === 1 ? 0 : (value - 1) / (last - 1)})`
  const isRtl = () => getComputedStyle(way.current!).direction === "rtl"
  const pageAt = (x: number) => {
    const { left, right } = way.current!.getBoundingClientRect()
    const half = way.current!.querySelector<HTMLElement>("[data-slot=pagination-plate]")!.offsetWidth / 2
    const share = ((isRtl() ? right - x : x - left) - half) / (right - left - half * 2)
    return Math.round(1 + Math.max(0, Math.min(1, share)) * (last - 1))
  }
  const go = (next: number) => {
    const goal = Math.max(1, Math.min(last, next))
    if (goal !== page) onPageChange(goal)
  }
  const keys = (): Record<string, number> => {
    const ahead = isRtl() ? -1 : 1
    return {
      ArrowUp: 1,
      ArrowDown: -1,
      ArrowRight: ahead,
      ArrowLeft: -ahead,
      PageUp: 10,
      PageDown: -10,
      Home: -last,
      End: last,
    }
  }
  return (
    <div
      data-slot="pagination-track"
      role="slider"
      tabIndex={0}
      aria-valuemin={1}
      aria-valuemax={last}
      aria-valuenow={shown}
      aria-valuetext={`${write(shown)} / ${write(last)}`}
      className={cn(
        "relative isolate min-w-[min(10rem,35vw)] flex-1 cursor-ew-resize touch-pan-y rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset) transition outline-hidden select-none hover:bg-bed-hover focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        className,
      )}
      onKeyDown={(event) => {
        const by = keys()[event.key]
        if (event.key === "Escape") hold(undefined)
        if (!by) return
        event.preventDefault()
        go(page + by)
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        hold(pageAt(event.clientX))
      }}
      onPointerMove={(event) => {
        if (held.current !== undefined) hold(pageAt(event.clientX), event.movementX !== 0)
      }}
      onPointerUp={() => {
        const last = held.current
        hold(undefined)
        if (last !== undefined) go(last)
      }}
      onPointerCancel={() => hold(undefined)}
      {...props}
    >
      <div
        ref={way}
        className="@container relative h-[calc(var(--control-height)-var(--plate-inset))] [--plate-width:3rem]"
      >
        {marksOf(last).map(({ page: mark, isNamed }) => {
          const far = Math.abs(mark - shown) / last
          return (
            <span
              key={mark}
              aria-hidden="true"
              className={cn(
                "absolute top-0 grid h-full w-(--plate-width) place-items-center text-xs text-muted-foreground transition-opacity duration-150 motion-reduce:transition-none",
                far < 0.15 ? "opacity-0" : far < 0.26 && "@max-3xs:opacity-0",
              )}
              style={{ insetInlineStart: at(mark) }}
            >
              {isNamed ? write(mark) : <span className="size-1 rounded-full bg-foreground/20" />}
            </span>
          )
        })}
        <span
          ref={lightOnMove}
          data-slot="pagination-plate"
          className={cn(
            "nacre absolute inset-y-0 grid w-(--plate-width) place-items-center rounded-lg bg-plate text-sm font-semibold shadow-raised",
            !pulled?.hasMoved &&
              "transition-[inset-inline-start] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
          )}
          style={{ insetInlineStart: at(shown) }}
        >
          <RollingNumber>{write(shown)}</RollingNumber>
        </span>
      </div>
    </div>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationTrack,
}
