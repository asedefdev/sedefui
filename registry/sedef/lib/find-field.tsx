"use client"

import { cn } from "cn"

import { asSought } from "./data-tree"
import { ChevronDownIcon, SearchIcon } from "./icons"
import { smoothText } from "./motion"
import { Input } from "@/registry/sedef/ui/input"

/** Every word of the field. */
export interface FindFieldLabels {
  /** Stands in the field, such as "Find a name or a value". */
  search: string
  /** Such as "2 of 14". */
  found: (at: number, count: number) => string
  notFound: string
  /** Name the buttons that go from one place to the next. */
  before: string
  next: string
}
interface FindFieldProps {
  className?: string
  value: string
  onValueChange: (text: string) => void
  /** The place that is looked at, from 0, among so many. */
  at: number
  count: number
  /** Goes to another place: 1 for the next, -1 for the one before. */
  onVisit: (by: 1 | -1) => void
  labels: FindFieldLabels
}

/** A search that hides nothing. It says how many places there are, and goes from one to the next. */
export function FindField({ className, value, onValueChange, at, count, onVisit, labels }: FindFieldProps) {
  const isOn = value.trim() !== ""
  return (
    <span className={cn("relative min-w-0", className)}>
      <SearchIcon className="pointer-events-none absolute start-3 top-1/2 z-1 size-(--icon-size) -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={labels.search}
        placeholder={labels.search}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return
          event.preventDefault()
          if (count) onVisit(event.shiftKey ? -1 : 1)
        }}
        className={cn("ps-9 [&::-webkit-search-cancel-button]:hidden", isOn && "pe-36")}
      />
      <span
        inert={!isOn}
        className={cn(
          "absolute inset-y-0 end-1 flex items-center transition-opacity duration-200 motion-reduce:transition-none",
          !isOn && "opacity-0",
        )}
      >
        <span
          ref={smoothText}
          role="status"
          className="pe-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums"
        >
          {count ? labels.found(at + 1, count) : labels.notFound}
        </span>
        {([-1, 1] as const).map((by) => (
          // sedef-ignore no-raw-element: It stands inside the field, where a Button would be too high.
          <button
            key={by}
            type="button"
            aria-label={by < 0 ? labels.before : labels.next}
            title={by < 0 ? labels.before : labels.next}
            disabled={!count}
            onClick={() => onVisit(by)}
            className="grid size-(--control-height-sm) shrink-0 cursor-default place-items-center rounded-md text-muted-foreground outline-hidden transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:text-muted-foreground/40 motion-reduce:transition-none pointer-coarse:size-10"
          >
            <ChevronDownIcon className={cn("size-(--icon-size)", by < 0 && "rotate-180")} />
          </button>
        ))}
      </span>
    </span>
  )
}

interface FoundProps {
  /** The words are in here. */
  isOn: boolean
  /** What is looked for, as asSought makes it. */
  sought: string
  className?: string
  children: string
}
/** Marks the letters that were looked for. Where letters fold into others, the whole text is marked. */
export function Found({ isOn, sought, className, children }: FoundProps) {
  const plain = isOn && sought ? asSought(children) : ""
  const at = plain ? plain.indexOf(sought) : -1
  const [from, to] = plain.length === children.length ? [at, at + sought.length] : [0, children.length]
  return (
    <span title={children.length > 24 ? children : undefined} className={className}>
      {at < 0 ? (
        children
      ) : (
        <>
          {children.slice(0, from)}
          {/* sedef-ignore no-raw-values: The corner fits the letters, not a surface. */}
          <mark className="rounded-[4px] bg-foreground/14 text-foreground">{children.slice(from, to)}</mark>
          {children.slice(to)}
        </>
      )}
    </span>
  )
}
