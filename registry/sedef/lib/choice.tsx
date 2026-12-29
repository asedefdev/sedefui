"use client"

import { cn } from "cn"

import { smoothText } from "./motion"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"

/** How a word in a sentence looks when it can be another one. A finger may land a little above or below it. */
export const word =
  "relative inline-flex h-[calc(var(--control-height)-2*var(--plate-inset))] max-w-full min-w-0 cursor-default items-center rounded-md bg-bed shadow-[inset_0_0_0_1px_var(--edge)] px-3 font-medium transition duration-200 outline-hidden select-none hover:bg-bed-hover focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-bed-hover pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:inset-y-[min(0px,calc((100%-2.5rem)/2))] motion-reduce:transition-none"

interface ChoiceProps<V extends string> {
  /** Asks for it, for screen readers, such as "Who signs". */
  label: string
  value: V
  options: { value: V; name: string; note?: string }[]
  onChange: (value: V) => void
  className?: string
}

/** A word in a sentence that can be another one. */
export function Choice<V extends string>({ label, value, options, onChange, className }: ChoiceProps<V>) {
  const now = options.find((one) => one.value === value)?.name ?? value
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`${label}: ${now}`} className={cn(word, className)}>
        <span ref={smoothText} className="truncate tabular-nums">
          {now}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-60">
        {options.map((one) => (
          <DropdownMenuItem key={one.value} onClick={() => onChange(one.value)}>
            <span className="min-w-0 flex-1 truncate">{one.name}</span>
            {one.note && <span className="ps-4 text-xs text-muted-foreground">{one.note}</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
