"use client"

import * as React from "react"
import { cn } from "cn"

import { glass } from "@/registry/sedef/lib/glass"
import { ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"

type HandoffProps = Omit<React.ComponentProps<"form">, "aria-label" | "onSubmit"> & {
  /** Names it for screen readers, such as "Hand over". */
  label: string
  /** The person agrees to the sentence as it stands. */
  onHandoff: () => void
  /** Also called by Escape. */
  onCancel: () => void
  /** Inside a card it is a bed. By default it floats, for a page that passes under it. */
  variant?: "default" | "bed"
}

/** Gives work to an agent or a person in one sentence. What can be changed in it stands on a bed, or on a plate when all of it is a bed. */
function Handoff({ className, variant = "default", label, onHandoff, onCancel, onKeyDown, ...props }: HandoffProps) {
  return (
    <form
      ref={variant === "bed" ? undefined : glass}
      data-slot="handoff"
      data-variant={variant}
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault()
        onHandoff()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // An open menu takes its own Escape. Its keys come through here because React knows it as a child.
        if (event.key !== "Escape" || event.defaultPrevented || !event.currentTarget.contains(event.target as Node))
          return
        event.stopPropagation()
        onCancel()
      }}
      className={cn(
        "group/handoff relative flex w-full min-w-0 flex-col gap-(--space-stack) rounded-2xl p-(--space-inset) text-sm",
        variant === "bed" ? "bg-bed" : "floating text-popover-foreground",
        className,
      )}
      {...props}
    />
  )
}

/** The sentence. Write it out in the language of the person, with each HandoffTerm where it belongs. */
function HandoffSentence({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="handoff-sentence"
      className={cn("text-[1.0625rem] leading-[calc(1.5rem+var(--space-item)+0.25rem)] text-pretty", className)}
      {...props}
    />
  )
}

/** One choice for a word of the sentence. */
interface HandoffOption {
  value: string
  /** As it stands in the menu. */
  label: string
  /** As it stands in the sentence, when that is different, such as another case or a small letter. */
  text?: string
  /** Stands before it in the menu, such as an Avatar. */
  sign?: React.ReactNode
  /** Says more about it in the menu. */
  note?: string
}
interface HandoffTermProps {
  className?: string
  /** Asks for it, for screen readers, such as "Who does it". */
  label: string
  options: HandoffOption[]
  value: string
  onValueChange: (value: string) => void
}

/** One word group of the sentence that can be another one. */
function HandoffTerm({ className, label, options, value, onValueChange }: HandoffTermProps) {
  const now = options.find((option) => option.value === value)
  const text = now?.text ?? now?.label ?? value
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="handoff-term"
        aria-label={`${label}: ${text}`}
        className={cn(
          "group/term -my-px inline-flex max-w-[calc(100%-0.5em)] cursor-default items-center gap-0.5 rounded-md bg-bed px-2 py-0.5 text-start align-baseline leading-6 font-medium transition-colors duration-200 outline-hidden hover:bg-bed-hover focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-bed-hover group-data-[variant=bed]/handoff:bg-plate group-data-[variant=bed]/handoff:shadow-raised motion-reduce:transition-none",
          className,
        )}
      >
        <span ref={smoothText} className="min-w-0">
          {text}
        </span>
        <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-popup-open/term:rotate-180 motion-reduce:transition-none" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-52">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onValueChange(next as string)}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value} closeOnClick>
              {option.sign}
              <span className="shrink-0">{option.label}</span>
              {option.note && <span className="min-w-0 truncate text-muted-foreground">{option.note}</span>}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Says what follows from the sentence as it stands, and what can still be stopped or undone. */
function HandoffNote({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="handoff-note"
      aria-live="polite"
      className={cn("min-h-[2lh] text-xs text-pretty text-muted-foreground", className)}
      {...props}
    >
      <span ref={smoothText}>{children}</span>
    </p>
  )
}

interface HandoffActionsProps {
  className?: string
  /** Such as "Hand over". */
  confirmLabel: string
  cancelLabel: string
  onCancel: () => void
  /** While the app passes it on. */
  pending?: boolean
}

/** Cancel, and hand over. */
function HandoffActions({ className, confirmLabel, cancelLabel, onCancel, pending }: HandoffActionsProps) {
  return (
    <div
      data-slot="handoff-actions"
      className={cn("flex flex-wrap items-center justify-end gap-(--space-item)", className)}
    >
      <Button type="button" variant="ghost" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button type="submit" pending={pending}>
        {confirmLabel}
      </Button>
    </div>
  )
}

interface HandoffPlaceProps {
  className?: string
  /** Whether the Handoff is shown. */
  open: boolean
  /** What stands there otherwise, usually a PromptArea. It keeps its words. */
  instead: React.ReactNode
  /** The Handoff. */
  children: React.ReactNode
}

/** Writing and handing over share one place at the foot of a conversation. It grows from one to the other, and the focus goes along. */
function HandoffPlace({ className, open, instead, children }: HandoffPlaceProps) {
  const parts = React.useRef<(HTMLDivElement | null)[]>([])
  const [heights, setHeights] = React.useState<number[]>([])
  const was = React.useRef(open)
  const back = React.useRef<HTMLElement>(undefined)
  React.useLayoutEffect(() => {
    const measure = () => setHeights(parts.current.map((part) => part!.offsetHeight))
    const size = new ResizeObserver(measure)
    for (const part of parts.current) size.observe(part!)
    measure()
    return () => size.disconnect()
  }, [])
  React.useEffect(() => {
    if (was.current === open) return
    was.current = open
    if (open) {
      back.current = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
      parts.current[1]!.querySelector<HTMLElement>("[data-slot=handoff-term]")?.focus({ preventScroll: true })
    } else if (document.activeElement === document.body || parts.current[1]!.contains(document.activeElement))
      back.current?.focus({ preventScroll: true })
  }, [open])
  return (
    <div
      data-slot="handoff-place"
      data-open={open ? "" : undefined}
      style={{ height: heights[open ? 1 : 0] }}
      className={cn(
        "relative z-10 flex shrink-0 flex-col justify-end transition-[height] duration-250 ease-out motion-reduce:transition-none",
        className,
      )}
    >
      {[instead, children].map((part, index) => {
        const isOn = open === (index === 1)
        return (
          <div
            key={index}
            ref={(element) => {
              parts.current[index] = element
            }}
            inert={!isOn}
            className={cn(
              "inset-x-0 bottom-0 transition duration-250 ease-out motion-reduce:transition-none",
              isOn ? "relative" : "pointer-events-none absolute opacity-0",
              !isOn && index === 1 && "translate-y-4",
            )}
          >
            {part}
          </div>
        )
      })}
    </div>
  )
}

export { Handoff, HandoffActions, HandoffNote, type HandoffOption, HandoffPlace, HandoffSentence, HandoffTerm }
