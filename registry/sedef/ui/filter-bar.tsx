"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, ChevronDownIcon, RotateCcwIcon, XIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/sedef/ui/popover"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface FilterBarProps {
  className?: string
  /** Names the bar for screen readers, such as "Filters". */
  label: string
  /** Whether any filter is in force. */
  active: boolean
  onClear: () => void
  /** Such as "Clear all filters". */
  clearLabel: string
  /** Each Filter is a direct child. */
  children: React.ReactNode
}

/** The filters of a screen on one bed, each at a place of its own. One in force lies on a plate, and nothing moves when that changes. */
function FilterBar({ className, label, active, onClear, clearLabel, children }: FilterBarProps) {
  const count = React.Children.toArray(children).length
  const columns = count < 5 ? count : count < 7 ? 3 : 4
  return (
    <div role="group" aria-label={label} data-slot="filter-bar" className={cn("@container/filters min-w-0", className)}>
      <div
        style={{ "--wide": columns } as React.CSSProperties}
        className="flex items-center gap-0.5 rounded-lg bg-bed p-(--plate-inset)"
      >
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-0.5 gap-y-1 @3xl/filters:grid-cols-[repeat(var(--wide),minmax(0,1fr))]">
          {children}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={clearLabel}
          data-slot="filter-bar-clear"
          inert={!active}
          onClick={onClear}
          className={cn(
            "size-[max(1.5rem,calc(var(--control-height)-2*var(--plate-inset)))] shrink-0",
            !active && "opacity-0",
          )}
        >
          <RotateCcwIcon />
        </Button>
      </div>
    </div>
  )
}

interface FilterProps {
  className?: string
  /** One word, such as "Channel". */
  label: string
  /** What it lets through, such as "Online, Store". When it is not in force, say so with a word like "All". */
  value: string
  /** Whether it is in force. */
  active: boolean
  onClear: () => void
  /** Such as "Clear channel". */
  clearLabel: string
  /** FilterOption, FilterChoice, or any fields. */
  children: React.ReactNode
}

/** One filter: its name, what it lets through, and a panel with its choices. Put the time first. On a phone two of them share a row. Give one with a long name a row to itself with className="col-span-2 @md/filters:col-span-1". */
function Filter({ className, label, value, active, onClear, clearLabel, children }: FilterProps) {
  const name = React.useId()
  return (
    // In a narrow bar the first one, usually the time, and one that would stand alone have a row to themselves.
    <div
      data-slot="filter"
      data-on={active ? "" : undefined}
      className={cn(
        "group/filter relative isolate min-w-0 first:col-span-2 last:even:col-span-2 @max-[13rem]/filters:col-span-2 @md/filters:first:col-span-1 @md/filters:last:even:col-span-1",
        className,
      )}
    >
      <span
        aria-hidden="true"
        data-slot="filter-plate"
        className="absolute inset-0 -z-1 rounded-md bg-plate opacity-0 shadow-raised transition-opacity duration-200 group-data-on/filter:opacity-100 motion-reduce:transition-none"
      />
      <Popover>
        <PopoverTrigger
          id={name}
          data-slot="filter-trigger"
          className="flex h-[max(1.5rem,calc(var(--control-height)-2*var(--plate-inset)))] w-full min-w-0 cursor-default items-center gap-2 rounded-md ps-(--control-padding) pe-8 text-start text-sm transition-colors duration-200 outline-hidden hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-popup-open:bg-foreground/4 motion-reduce:transition-none"
        >
          <span className="max-w-3/5 shrink-0 truncate text-muted-foreground">{label}</span>
          <span
            ref={smoothText}
            title={value}
            className="min-w-0 truncate tabular-nums group-data-on/filter:font-medium"
          >
            {value}
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" aria-labelledby={name} data-slot="filter-content" className="w-72 gap-0.5 p-2">
          {children}
        </PopoverContent>
      </Popover>
      <ChevronDownIcon className="pointer-events-none absolute end-2.5 top-1/2 size-(--icon-size) -translate-y-1/2 text-muted-foreground transition-opacity duration-200 group-data-on/filter:opacity-0 motion-reduce:transition-none" />
      <button
        type="button"
        aria-label={clearLabel}
        data-slot="filter-clear"
        inert={!active}
        onClick={onClear}
        className="absolute inset-y-0 end-1 my-auto grid size-6 cursor-default place-items-center rounded-sm text-muted-foreground opacity-0 transition duration-200 outline-hidden group-data-on/filter:opacity-100 hover:bg-bed hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  )
}

const row =
  "flex min-h-[max(1.75rem,var(--row-height))] w-full cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1 text-start text-sm transition-colors duration-200 hover:bg-foreground/4 motion-reduce:transition-none"

interface FilterOptionProps {
  className?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** What is behind it now, such as a count or an amount, counted with the other filters in force. */
  aside?: string
  /** How large that is next to the largest one, from 0 to 1. Draws a bar. */
  share?: number
  children: React.ReactNode
}

/** One of several that can be let through together. */
function FilterOption({ className, checked, onCheckedChange, aside, share, children }: FilterOptionProps) {
  return (
    <label data-slot="filter-option" className={cn(row, className)}>
      <Checkbox checked={checked} onCheckedChange={(next) => onCheckedChange(next)} />
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
      {share !== undefined && (
        <span aria-hidden="true" className="h-1 w-14 shrink-0">
          <span
            data-slot="filter-share"
            style={{ width: `${Math.min(1, Math.max(0, share)) * 100}%` }}
            className="block h-full rounded-e-[calc(2px*min(1,var(--corner)*4))] bg-foreground/45 transition-[width] duration-300 ease-out motion-reduce:transition-none"
          />
        </span>
      )}
      {aside !== undefined && (
        <RollingNumber className="min-w-13 shrink-0 text-end text-muted-foreground">{aside}</RollingNumber>
      )}
    </label>
  )
}

type FilterChoiceProps = Omit<React.ComponentProps<"button">, "type"> & {
  /** Whether it is the one in force. */
  selected: boolean
  /** Says more about it, such as the days a range covers. */
  aside?: string
}

/** One of which only one can be in force, such as a range of time. */
function FilterChoice({ className, selected, aside, children, ...props }: FilterChoiceProps) {
  return (
    <button
      type="button"
      data-slot="filter-choice"
      aria-pressed={selected}
      className={cn(
        row,
        "group/choice transition duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
      {aside !== undefined && <RollingNumber className="shrink-0 text-xs text-muted-foreground">{aside}</RollingNumber>}
      <CheckIcon className="size-(--icon-size) shrink-0 opacity-0 transition-opacity duration-200 group-aria-pressed/choice:opacity-100 motion-reduce:transition-none" />
    </button>
  )
}

export { Filter, FilterBar, FilterChoice, FilterOption }
