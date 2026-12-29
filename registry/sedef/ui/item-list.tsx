"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { smoothList, smoothText } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"

type Lines = 1 | 2 | 3

const Chosen = React.createContext<{
  value?: string
  pending?: string
  lines?: Lines
  onValueChange?: (value: string) => void
}>({})

const cut: Record<Lines, string> = {
  1: "truncate",
  2: "line-clamp-2 wrap-anywhere",
  3: "line-clamp-3 wrap-anywhere",
}

type ItemListProps = {
  /** Names the list, such as "Files of this case". */
  label: string
  /** The one that is chosen. */
  value?: string
  /** Without it, the rows are only read. */
  onValueChange?: (value: string) => void
  /** Whether the arrow keys carry the choice along. Turn it off where a choice starts something. They only move the focus then, and Enter or the space bar chooses. */
  activateOnFocus?: boolean
  /** How many lines a name may take, and the note below it as many. Such as 2 where people wrote the names themselves. */
  lines?: Lines
  /** The one that the app is working on after it was chosen. Light passes over it, and nothing else can be chosen meanwhile. */
  pending?: string
  /** Stands there while the list has nothing in it, such as "No conversations yet". */
  empty?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

/** The arrow keys, Home and End go from row to row. A choice goes along if it may, and a link waits for Enter. */
function move(event: React.KeyboardEvent<HTMLElement>, isCarried: boolean) {
  const all = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-one]")]
  const at = all.indexOf(event.target as HTMLElement)
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key]
  if (at < 0 || to === undefined) return
  event.preventDefault()
  const next = all[to]
  next?.focus()
  if (isCarried && next instanceof HTMLButtonElement) next.click()
}

/** Things one under the other. With value and onValueChange, one is chosen by a press or the arrow keys, and the plate slides to it. */
function ItemList({
  label,
  value,
  onValueChange,
  activateOnFocus = true,
  lines = 1,
  pending,
  empty,
  className,
  children,
}: ItemListProps) {
  const isEmpty = empty !== undefined && React.Children.toArray(children).length === 0
  return (
    <Chosen.Provider
      value={React.useMemo(() => ({ value, pending, lines, onValueChange }), [value, pending, lines, onValueChange])}
    >
      <div
        data-slot="item-list"
        className={cn("relative isolate w-full min-w-0 rounded-2xl bg-bed p-(--plate-inset) text-sm", className)}
      >
        <Plate under="[data-checked]" />
        {isEmpty ? (
          <div className="grid min-h-[calc(var(--row-height)*2)] place-items-center p-(--space-inset) text-center text-pretty text-muted-foreground transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none">
            {empty}
          </div>
        ) : (
          <ul ref={smoothList} aria-label={label} onKeyDown={(event) => move(event, activateOnFocus)}>
            {children}
          </ul>
        )}
      </div>
    </Chosen.Provider>
  )
}

type ItemListSectionProps = {
  /** Its heading, such as "Rooms". */
  label: string
  className?: string
  children?: React.ReactNode
}

/** Some of the items under a heading of their own. The plate and the arrow keys go through all of them. */
function ItemListSection({ label, className, children }: ItemListSectionProps) {
  const heading = React.useId()
  return (
    <li data-slot="item-list-section" className={cn("not-first:mt-(--space-item)", className)}>
      <p id={heading} className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
        {label}
      </p>
      <ul ref={smoothList} aria-labelledby={heading}>
        {children}
      </ul>
    </li>
  )
}

type ItemProps = {
  /** Which one it is. The list needs it to know the chosen or the open one. */
  value?: string
  /** An icon, a picture or an Avatar at the start. */
  media?: React.ReactNode
  /** Its name. */
  title: string
  /** One line about it. */
  note?: React.ReactNode
  /** What matters at the end, such as a size or an amount. */
  aside?: React.ReactNode
  /** How many are new, and the same in words for those who hear the page, such as "3 unread messages". Above 99 it shows 99+. */
  unread?: { count: number; label: string }
  /** Buttons that take the place of aside once the row is reached. Nothing moves. */
  actions?: React.ReactNode
  /** Makes the row a link, such as <a href="/files/12" />. */
  render?: React.ReactElement
  disabled?: boolean
  className?: string
}

/** One of them: what it is, a line about it, and what matters at the end. Its actions wait behind that until the row is reached. */
function Item({ value, media, title, note, aside, unread, actions, render, disabled = false, className }: ItemProps) {
  const list = React.useContext(Chosen)
  const about = React.useId()
  const isNew = unread !== undefined && unread.count > 0
  const isChosen = value !== undefined && value === list.value
  const isChoice = render === undefined && list.onValueChange !== undefined
  const isPending = value !== undefined && value === list.pending
  const isHeld = list.pending !== undefined && isChoice
  const cover = useRender({
    defaultTagName: "button",
    render,
    enabled: isChoice || (render !== undefined && !disabled),
    props: {
      "aria-label": isNew ? `${title}, ${unread.label}` : title,
      // The line about it and what matters at the end are read out after the name.
      "aria-describedby":
        [note !== undefined && `${about}-note`, aside !== undefined && `${about}-aside`].filter(Boolean).join(" ") ||
        undefined,
      "data-one": disabled ? undefined : "",
      ...(render && { "aria-current": isChosen ? "page" : undefined }),
      ...(!render && {
        type: "button" as const,
        disabled,
        "aria-pressed": isChosen,
        "aria-busy": isPending || undefined,
        // It keeps the focus while it waits, so it is not disabled.
        "aria-disabled": isHeld || undefined,
        onClick: () => value !== undefined && !isHeld && list.onValueChange?.(value),
      }),
      "data-slot": "item-cover",
      className: cn(
        "absolute inset-0 cursor-default transition duration-200 outline-hidden not-group-data-checked/item:hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
        plateCorner,
      ),
    },
  })
  return (
    <li
      data-slot="item"
      data-checked={isChosen ? "" : undefined}
      data-held={isHeld && !isPending ? "" : undefined}
      className={cn(
        "group/item relative flex min-h-[calc(var(--row-height)+0.75rem)] items-center gap-x-3 px-3 py-1.5 transition-opacity duration-200 data-held:opacity-50 starting:opacity-0 motion-reduce:transition-none",
        disabled && "opacity-50",
        className,
      )}
    >
      {isChoice && (
        <span
          aria-hidden="true"
          data-busy={isPending ? "" : undefined}
          className={cn("nacre-wait pointer-events-none absolute inset-0", plateCorner)}
        />
      )}
      {cover}
      {media !== undefined && (
        <span className="pointer-events-none relative flex shrink-0 text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--mark-size)">
          {media}
        </span>
      )}
      <span className="pointer-events-none relative min-w-0 flex-1">
        {/* A name in other letters than the page is cut at its own end. */}
        <span dir="auto" className={cn("block w-fit max-w-full font-medium", cut[list.lines ?? 1])}>
          {title}
        </span>
        {note !== undefined && (
          <span
            id={`${about}-note`}
            data-new={isNew ? "" : undefined}
            className={cn(
              "block text-xs text-muted-foreground transition-colors duration-200 data-new:text-foreground motion-reduce:transition-none",
              cut[list.lines ?? 1],
            )}
          >
            {note}
          </span>
        )}
      </span>
      <span
        className={cn(
          "pointer-events-none relative grid shrink-0 items-center justify-items-end gap-x-2 *:col-start-1 *:row-start-1",
          // A finger cannot hover, and there is nothing to choose first. So both stand side by side.
          !isChoice && "pointer-coarse:*:last:col-start-2",
        )}
      >
        <span
          id={`${about}-aside`}
          data-slot="item-aside"
          className={cn(
            "flex flex-col items-end gap-0.5 text-end text-muted-foreground",
            unread && "text-xs",
            actions !== undefined &&
              isChoice &&
              !disabled &&
              "transition-opacity duration-200 motion-reduce:transition-none group-focus-within/item:not-group-has-[[data-slot=item-cover]:focus:not(:focus-visible)]/item:opacity-0 group-hover/item:opacity-0 pointer-coarse:group-data-checked/item:opacity-0",
            actions !== undefined &&
              !isChoice &&
              !disabled &&
              "transition-opacity duration-200 motion-reduce:transition-none pointer-fine:group-focus-within/item:opacity-0 pointer-fine:group-hover/item:opacity-0",
          )}
        >
          {aside}
          {unread && (
            <span
              ref={smoothText}
              aria-hidden="true"
              // The plus stays behind the number in every language.
              dir="ltr"
              data-slot="item-unread"
              data-on={isNew ? "" : undefined}
              className="grid h-5 min-w-5 scale-75 place-items-center rounded-full bg-brand px-1.5 text-xs font-medium text-brand-foreground tabular-nums opacity-0 transition duration-200 data-on:scale-100 data-on:opacity-100 motion-reduce:transition-none"
            >
              {unread.count > 99 ? "99+" : unread.count}
            </span>
          )}
        </span>
        {actions !== undefined && !disabled && (
          <span
            data-slot="item-actions"
            className={cn(
              "flex gap-1 opacity-0",
              isChoice
                ? "transition-opacity duration-200 motion-reduce:transition-none group-focus-within/item:not-group-has-[[data-slot=item-cover]:focus:not(:focus-visible)]/item:pointer-events-auto group-focus-within/item:not-group-has-[[data-slot=item-cover]:focus:not(:focus-visible)]/item:opacity-100 group-hover/item:pointer-events-auto group-hover/item:opacity-100 pointer-coarse:group-data-checked/item:pointer-events-auto pointer-coarse:group-data-checked/item:opacity-100"
                : "transition-opacity duration-200 motion-reduce:transition-none group-focus-within/item:pointer-events-auto group-focus-within/item:opacity-100 group-hover/item:pointer-events-auto group-hover/item:opacity-100 pointer-coarse:pointer-events-auto pointer-coarse:opacity-100",
            )}
          >
            {actions}
          </span>
        )}
      </span>
    </li>
  )
}

export { Item, ItemList, ItemListSection, type ItemListProps, type ItemListSectionProps, type ItemProps }
