"use client"

import * as React from "react"
import { cn } from "cn"

import { floats, layBeds, linesOf } from "@/registry/sedef/lib/beds"
import { glass } from "@/registry/sedef/lib/glass"
import { ChevronLeftIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothHeight, smoothText } from "@/registry/sedef/lib/motion"
import { applySuggestion, changesOf, fresh, gone, type Suggestion } from "@/registry/sedef/lib/suggest"
import { glideWords, type Word, wordsOf } from "@/registry/sedef/lib/words"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface SuggestionsLabels {
  /** Names it with how many are open, such as "3 suggestions". */
  title: (count: number) => string
  accept: string
  refuse: string
  previous: string
  next: string
  /** Which of how many, such as "1 of 3". */
  position: (at: number, count: number) => string
  /** Read out for people who do not see the marks, such as "“30 days” becomes “14 days”". */
  change: (old: string, next: string) => string
}
type SuggestionsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Those that nobody has answered yet, in the order of the text. */
  suggestions: Suggestion[]
  /** The id of the one it speaks of. Without one, and without a note, it is not there. */
  value: string | null
  onValueChange: (id: string) => void
  onAccept: (suggestion: Suggestion) => void
  onRefuse: (suggestion: Suggestion) => void
  /** A small Avatar of who suggests. */
  face: React.ReactNode
  /** Stands there in place of a reason, such as "Looking at the sentence". */
  note?: string
  labels: SuggestionsLabels
}

/** One suggestion at a time: why, where that comes from, and yes or no. The buttons stay where they are, so ten suggestions are ten clicks at one place. */
function Suggestions({
  className,
  suggestions,
  value,
  onValueChange,
  onAccept,
  onRefuse,
  face,
  note,
  labels,
  ...props
}: SuggestionsProps) {
  const item = suggestions.find((one) => one.id === value)
  const isOn = Boolean(item || note)
  // What it said stays readable while it fades away.
  const [said, setSaid] = React.useState({ note, item })
  if (isOn && (said.note !== note || said.item !== item)) setSaid({ note, item })
  const at = item ? suggestions.indexOf(item) : 0
  const go = (by: number) => onValueChange(suggestions[(at + by + suggestions.length) % suggestions.length]!.id)
  const hasButtons = Boolean(item) && !note
  return (
    <div
      ref={glass}
      data-slot="suggestions"
      role="group"
      aria-label={labels.title(suggestions.length)}
      inert={!isOn}
      className={cn(
        "floating w-full max-w-lg translate-y-3 rounded-2xl p-(--space-inset) text-sm text-popover-foreground opacity-0 transition duration-250 ease-out motion-reduce:transition-none",
        isOn && "translate-y-0 opacity-100",
        className,
      )}
      {...props}
    >
      <div ref={smoothHeight}>
        <div className="flex gap-(--space-item)">
          {face}
          <div aria-live="polite" className="min-w-0 flex-1 pt-px text-pretty">
            <p ref={smoothText}>{said.note ?? said.item?.why}</p>
            {!said.note && said.item?.source && <p className="text-xs text-muted-foreground">{said.item.source}</p>}
            {!said.note && said.item && <p className="sr-only">{labels.change(said.item.old, said.item.new)}</p>}
          </div>
        </div>
      </div>
      <div
        inert={!hasButtons}
        className={cn(
          "grid grid-cols-1 grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
          !hasButtons && isOn && "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="flex min-h-0 overflow-clip [overflow-clip-margin:0.375rem]">
          <div className="flex w-full min-w-0 flex-wrap items-center gap-1 pt-(--space-stack)">
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={labels.previous}
              disabled={suggestions.length < 2}
              onClick={() => go(-1)}
            >
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <RollingNumber className="min-w-9 text-center text-xs text-muted-foreground">
              {labels.position(at + 1, Math.max(1, suggestions.length))}
            </RollingNumber>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={labels.next}
              disabled={suggestions.length < 2}
              onClick={() => go(1)}
            >
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
            <div className="ms-auto flex flex-wrap justify-end gap-1">
              <Button size="sm" variant="ghost" onClick={() => item && onRefuse(item)}>
                {labels.refuse}
              </Button>
              <Button size="sm" onClick={() => item && onAccept(item)}>
                {labels.accept}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type SuggestedTextProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Plain text. A new line in it is a new line here. */
  text: string
  suggestions: Suggestion[]
  /** The id of the suggestion that is spoken of. */
  value?: string | null
  onValueChange?: (id: string) => void
}

/** A plain text with the suggestions marked in it: old words are struck, new ones stand on a plate. When one is accepted, the other words glide together. */
function SuggestedText({ className, text, suggestions, value = null, onValueChange, ...props }: SuggestedTextProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const words = React.useRef<HTMLDivElement>(null)
  const layer = React.useRef<HTMLDivElement>(null)
  const beds = React.useRef<HTMLDivElement>(null)
  const before = React.useRef<Word[]>([])
  const lit = React.useRef<string | null>(null)
  const parts: React.ReactNode[] = []
  let end = 0
  for (const one of suggestions
    .map((one) => ({ ...one, at: text.indexOf(one.old) }))
    .filter((one) => one.at >= 0 && one.old)
    .sort((a, b) => a.at - b.at)) {
    if (one.at < end) continue
    parts.push(text.slice(end, one.at))
    const changes = changesOf(one.old, one.new)
    const inside = changes.flatMap((change, index) => {
      const kept = one.old.slice(changes[index - 1]?.to ?? 0, change.from)
      const old = one.old.slice(change.from, change.to)
      const [start, word, space] = /^(\s*)([^]*?)(\s*)$/.exec(change.text)!.slice(1) as [string, string, string]
      return [
        kept,
        old && (
          <React.Fragment key={`old-${index}`}>
            <del className={gone}>{old.trimEnd()}</del>
            {old.slice(old.trimEnd().length)}
          </React.Fragment>
        ),
        word && (
          <React.Fragment key={`new-${index}`}>
            {start}
            <ins data-on={one.id === value ? "" : undefined} className={fresh}>
              {word}
            </ins>
            {space}
          </React.Fragment>
        ),
      ]
    })
    end = one.at + one.old.length
    parts.push(
      <span key={one.id} data-suggestion={one.id} onClick={() => onValueChange?.(one.id)}>
        {inside}
        {one.old.slice(changes.at(-1)?.to ?? 0)}
      </span>,
    )
  }
  parts.push(text.slice(end))

  const lay = React.useCallback(() => {
    const active =
      value === null ? null : words.current!.querySelector<HTMLElement>(`[data-suggestion="${CSS.escape(value)}"]`)
    const height = parseFloat(getComputedStyle(words.current!).lineHeight) || 24
    const lines = layBeds(
      beds.current!,
      active ? linesOf(active.getClientRects(), height, beds.current!) : [],
      cn("nacre absolute -z-1 rounded-lg bg-bed", floats),
    )
    if (active && lit.current !== value) lines.forEach((bed, index) => setTimeout(() => passLight(bed), index * 90))
    lit.current = active ? value : null
  }, [value])
  const marks = suggestions.map((one) => one.id).join()
  const known = React.useRef(`${marks}\n${text}`)
  React.useLayoutEffect(() => {
    if (known.current !== `${marks}\n${text}`) glideWords(words.current!, layer.current!, before.current)
    known.current = `${marks}\n${text}`
    const look = () => {
      before.current = wordsOf(words.current!)
      lay()
    }
    look()
    const size = new ResizeObserver(look)
    size.observe(root.current!)
    return () => size.disconnect()
  }, [text, marks, lay])
  return (
    <div
      ref={root}
      data-slot="suggested-text"
      className={cn("relative isolate leading-relaxed [text-wrap:wrap] wrap-anywhere whitespace-pre-line", className)}
      {...props}
    >
      {/* While the text gets narrower, a bed is still on its way. It must not make the page wider. */}
      <div ref={beds} aria-hidden="true" className="pointer-events-none absolute -inset-2 overflow-clip" />
      <div ref={words}>{parts}</div>
      <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0" />
    </div>
  )
}

export {
  applySuggestion,
  SuggestedText,
  type SuggestedTextProps,
  type Suggestion,
  Suggestions,
  type SuggestionsLabels,
  type SuggestionsProps,
}
