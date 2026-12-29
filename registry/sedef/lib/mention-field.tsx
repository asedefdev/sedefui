"use client"

import * as React from "react"
import { PreviewCard as PanelPrimitive } from "@base-ui/react/preview-card"
import { cn } from "cn"

import { followOpener } from "./follow"
import { MentionSign, mentionChip } from "./mention-chip"
import { beginsWith, type Callable, callsIn, carryCalls, whoIsMeant } from "./mentions"
import { smoothPlate } from "./motion"

/** Somebody who can be called with an @. */
export interface Mentionable extends Callable {
  /** What they do, in a few words. */
  note?: string
  /** A small Avatar. It takes the place of the @. */
  face?: React.ReactNode
  /** Why they would hear nothing of it, such as "cannot see invoices". They can still be called. */
  blocked?: string
}

interface Options<P> {
  area: React.RefObject<HTMLTextAreaElement | null>
  text: string
  /** Without it, an @ is only a sign. */
  people?: P[]
  /** One id for each call in the text, for a text that comes from elsewhere, such as a draft. */
  called?: string[]
  onCalledChange?: (called: string[]) => void
}

/** Types into the field the way a person does, so that the browser can undo it. */
export function type(area: HTMLTextAreaElement, from: number, to: number, words: string) {
  area.focus()
  area.setSelectionRange(from, to)
  if (document.execCommand("insertText", false, words)) return
  area.setRangeText(words, from, to, "end")
  area.dispatchEvent(new Event("input", { bubbles: true }))
}

/** Calling people in a textarea: the list that an @ opens, and who is meant by each name. The text stays plain, so the caret, undo and the keyboard of a phone work as always. */
export function useMentions<P extends Mentionable>({ area, text, people, called, onCalledChange }: Options<P>) {
  const id = React.useId()
  const [caret, setCaret] = React.useState<number>()
  const [at, setAt] = React.useState(0)
  // What was there before is kept for a while: undo brings back a text, and with it who was meant.
  const [held, setHeld] = React.useState<{ text: string; ids: string[] }[]>([])
  const pending = React.useRef<{ start: number; id: string }>(undefined)

  const calls = React.useMemo(() => (people ? callsIn(text, people) : []), [text, people])
  const idsOf = (next: string) => {
    if (!people) return []
    const many = next === text ? calls.length : callsIn(next, people).length
    const known = held.findLast((one) => one.text.trim() === next.trim() && one.ids.length === many)
    if (known) return known.ids
    const last = held.at(-1)
    if (last && !(called && next === text)) return carryCalls(last, next, people)
    const meant = whoIsMeant(people, called)
    return callsIn(next, people).map(({ name }) => meant(name)?.id ?? "")
  }
  const ids = idsOf(text)
  const key = ids.join("\n")
  const tell = React.useRef(onCalledChange)
  const told = React.useRef(called?.join("\n") ?? "")
  React.useEffect(() => {
    tell.current = onCalledChange
  })
  React.useEffect(() => {
    if (told.current === key) return
    told.current = key
    tell.current?.(key.split("\n").filter(Boolean))
  }, [key])

  const typed = people && caret !== undefined ? /(?:^|[\s(])@([^\s@]*)$/.exec(text.slice(0, caret))?.[1] : undefined
  // More than these nobody reads. A letter more finds the others.
  const found = typed === undefined ? [] : people!.filter((one) => beginsWith(one.name, typed)).slice(0, 50)
  const isOpen = found.length > 0
  const place = Math.min(at, found.length - 1)
  const option = (one: P) => `${id}-${one.id}`
  const close = () => setCaret(undefined)

  const choose = (one: P) => {
    const start = caret! - typed!.length
    const isApart = /^\s/.test(text.slice(caret!))
    pending.current = { start: start - 1, id: one.id }
    type(area.current!, start, caret!, isApart ? one.name : `${one.name} `)
    const end = start + one.name.length + 1
    area.current!.setSelectionRange(end, end)
    close()
  }
  return {
    calls,
    ids,
    /** Where the @ stands that has opened the list. */
    start: typed === undefined ? undefined : caret! - typed.length - 1,
    list: { id, found, isOpen, place, option, choose, setAt },
    aria: people && {
      "aria-autocomplete": "list" as const,
      "aria-haspopup": "listbox" as const,
      "aria-controls": isOpen ? id : undefined,
      "aria-activedescendant": isOpen ? option(found[place]!) : undefined,
    },
    /** Call it with every change, before the text is passed on. */
    onChange: ({ currentTarget: { value, selectionEnd } }: React.ChangeEvent<HTMLTextAreaElement>) => {
      const chosen = pending.current
      pending.current = undefined
      if (!people) return
      const next = idsOf(value)
      const own = chosen ? callsIn(value, people).findIndex(({ start }) => start === chosen.start) : -1
      setHeld([...held.slice(-99), { text: value, ids: own < 0 ? next : next.with(own, chosen!.id) }])
      setCaret(chosen ? undefined : selectionEnd)
      setAt(0)
    },
    // The list closes when the caret goes elsewhere. It opens only while somebody writes.
    onSelect: ({ currentTarget }: React.SyntheticEvent<HTMLTextAreaElement>) => {
      if (caret !== undefined && currentTarget.selectionEnd !== caret) close()
    },
    onBlur: close,
    /** Says whether the key was for the list. */
    onKeyDown: (event: React.KeyboardEvent) => {
      if (!isOpen) return false
      const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
      if (by) setAt((place + by + found.length) % found.length)
      else if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") choose(found[place]!)
      else if (event.key === "Escape") {
        event.stopPropagation()
        close()
      } else return false
      event.preventDefault()
      return true
    },
  }
}
type Mentions<P extends Mentionable> = ReturnType<typeof useMentions<P>>

interface MentionListProps<P extends Mentionable> {
  list: Mentions<P>["list"]
  /** Names it for screen readers. */
  label?: string
  anchor: React.ComponentProps<typeof PanelPrimitive.Positioner>["anchor"]
  side: "top" | "bottom"
  className?: string
}
/** Those who can be called. The focus stays in the field. */
export function MentionList<P extends Mentionable>({ list, label, anchor, side, className }: MentionListProps<P>) {
  const { id, found, isOpen, place, option, choose, setAt } = list
  // The list fades with what was in it.
  const [kept, setKept] = React.useState(found)
  if (isOpen && found.map((one) => one.id).join("\n") !== kept.map((one) => one.id).join("\n")) setKept(found)
  const shown = isOpen ? found : kept
  const now = isOpen ? option(found[place]!) : undefined
  React.useEffect(() => {
    if (now) document.getElementById(now)?.scrollIntoView({ block: "nearest" })
  }, [now])
  return (
    <PanelPrimitive.Root open={isOpen}>
      <PanelPrimitive.Portal>
        <PanelPrimitive.Positioner
          ref={followOpener}
          anchor={anchor}
          side={side}
          align="start"
          sideOffset={6}
          className="isolate z-50"
        >
          <PanelPrimitive.Popup
            id={id}
            role="listbox"
            aria-label={label}
            data-slot="prompt-mentions"
            className={cn(
              "floating relative isolate max-h-[min(var(--available-height),20rem)] w-(--anchor-width) max-w-88 min-w-56 origin-(--transform-origin) overflow-y-auto rounded-2xl border border-transparent p-1.5 text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none",
              side === "top"
                ? "data-closed:slide-out-to-bottom-2 data-open:slide-in-from-bottom-2"
                : "data-closed:slide-out-to-top-2 data-open:slide-in-from-top-2",
              className,
            )}
          >
            <span
              ref={smoothPlate}
              aria-hidden="true"
              data-under="[data-highlighted]"
              className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
            />
            {shown.map((one, index) => (
              <div
                key={one.id}
                id={option(one)}
                role="option"
                aria-selected={index === place}
                data-highlighted={index === place ? "" : undefined}
                data-slot="prompt-mention"
                onPointerMove={() => setAt(index)}
                onPointerDown={(event) => {
                  event.preventDefault()
                  if (isOpen) choose(one)
                }}
                className="flex min-h-(--control-height) cursor-default items-center gap-(--space-item) rounded-lg px-2 forced-colors:data-highlighted:outline-2"
              >
                {one.face && <span className={cn("flex shrink-0", one.blocked && "opacity-60")}>{one.face}</span>}
                <span className={cn("max-w-2/3 shrink-0 truncate font-medium", one.blocked && "text-muted-foreground")}>
                  {one.name}
                </span>
                {(one.blocked ?? one.note) && (
                  <span className="min-w-0 truncate text-muted-foreground">{one.blocked ?? one.note}</span>
                )}
              </div>
            ))}
          </PanelPrimitive.Popup>
        </PanelPrimitive.Positioner>
      </PanelPrimitive.Portal>
    </PanelPrimitive.Root>
  )
}

/** What has to be the same in both layers, so that every letter lies over its twin. */
const twin = [
  "direction",
  "fontFamily",
  "fontFeatureSettings",
  "fontSize",
  "fontStyle",
  "fontVariationSettings",
  "fontWeight",
  "letterSpacing",
  "lineHeight",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "paddingTop",
  "tabSize",
  "textAlign",
  "unicodeBidi",
  "wordSpacing",
] as const

interface MentionLayerProps<P extends Mentionable> {
  area: React.RefObject<HTMLTextAreaElement | null>
  text: string
  people: P[]
  mentions: Pick<Mentions<P>, "calls" | "ids" | "start">
  /** Stands where the list hangs. */
  marker?: React.Ref<HTMLSpanElement>
}
/**
 * Draws the text once more over the field, with a chip and a face for each name. The field below keeps the caret and the selection.
 * Put it after the textarea, both in a parent that is positioned, and hide the letters of the textarea with hiddenLetters while somebody is called.
 */
export function MentionLayer<P extends Mentionable>({ area, text, people, mentions, marker }: MentionLayerProps<P>) {
  const layer = React.useRef<HTMLDivElement>(null)
  const { calls, ids, start } = mentions
  React.useLayoutEffect(() => {
    const [own, field] = [layer.current!, area.current!]
    const lay = () => {
      const look = getComputedStyle(field)
      for (const name of twin) own.style[name] = look[name]
      Object.assign(own.style, {
        left: `${field.offsetLeft + field.clientLeft}px`,
        top: `${field.offsetTop + field.clientTop}px`,
        width: `${field.clientWidth}px`,
        height: `${field.clientHeight}px`,
      })
      own.scrollTop = field.scrollTop
    }
    lay()
    const size = new ResizeObserver(lay)
    size.observe(field)
    field.addEventListener("scroll", lay, { passive: true })
    return () => {
      size.disconnect()
      field.removeEventListener("scroll", lay)
    }
  }, [area, text])

  const nodes: React.ReactNode[] = []
  let end = 0
  let isMarked = start === undefined
  /** The text up to a place, with the marker in it. */
  const upTo = (to: number) => {
    if (!isMarked && start! <= to) {
      isMarked = true
      nodes.push(text.slice(end, start), <span key="marker" ref={marker} />, text.slice(start, to))
    } else nodes.push(text.slice(end, to))
    end = to
  }
  for (const [index, call] of calls.entries()) {
    const person = people.find((one) => one.id === ids[index])
    if (!person) continue
    upTo(call.start)
    nodes.push(
      <span
        key={index}
        data-slot="mention"
        className={cn(
          mentionChip,
          "transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none starting:[--tint:transparent]",
          person.blocked && "[--tint:color-mix(in_srgb,var(--warning)_22%,transparent)]",
        )}
      >
        <MentionSign isWritten face={person.face} />
        {text.slice(call.start + 1, call.end)}
      </span>,
    )
    end = call.end
  }
  upTo(text.length)
  return (
    <div
      ref={layer}
      aria-hidden="true"
      data-slot="mention-layer"
      className={cn(
        "pointer-events-none absolute overflow-hidden wrap-break-word whitespace-pre-wrap text-foreground peer-disabled:opacity-50",
        calls.length === 0 && "text-transparent",
      )}
    >
      {nodes}
      {/* An empty last line has its place, too. */}
      {"\u200b"}
    </div>
  )
}
/** For the textarea under a MentionLayer. The caret and what is selected stay to be seen. */
export const hiddenLetters = "text-transparent caret-foreground forced-colors:text-[CanvasText]"
