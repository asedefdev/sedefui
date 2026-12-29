"use client"

import * as React from "react"
import { Autocomplete } from "@base-ui/react/autocomplete"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { findHits, type SearchLens } from "@/registry/sedef/lib/find"
import { ArrowUpIcon, SearchIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate } from "@/registry/sedef/lib/motion"
import { DialogContent, DialogTitle } from "@/registry/sedef/ui/dialog"

/** Something that the search has found. */
interface SearchHit {
  id: string
  /** The group it stands in, one of the kinds in the labels. */
  kind: string
  title: string
  note?: string
  /** Stands at the end, such as when it was. */
  aside?: string
  /** An icon, or the small Avatar of the agent that did it. */
  face: React.ReactNode
  /** What stands beside the list while the hit is chosen. There is no room for it on a phone. */
  preview: React.ReactNode
  /** More words that find it. */
  words?: string
  /** The ids of the lenses it is seen through. */
  lenses?: string[]
  /** Stands only among the results of a search, not before it. */
  quiet?: boolean
  /** It was found elsewhere, such as on a server. Its words are not looked at again. */
  matched?: boolean
}

interface AppSearchLabels {
  /** Names the search box. A placeholder is not a name. */
  title: string
  placeholder: string
  /** The last row, which hands the question to an agent. */
  ask: string
  /** Nothing was found. */
  none: string
  /** The groups, in the order they stand in. */
  kinds: Record<string, string>
  /** What the groups are called before anything is typed, such as "While you were away". */
  recent?: Record<string, string>
  /** The button that opens the chosen hit. */
  open: string
}

type AppSearchProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** What is typed. Set it to open the search with a question. */
  text: string
  onTextChange: (text: string) => void
  hits: SearchHit[]
  /** Words that narrow the search, such as days and the names of agents. */
  lenses?: SearchLens[]
  onSelect: (hit: SearchHit) => void
  /** What was typed goes to an agent. */
  onAsk: (text: string) => void
  /** The face of that agent, a small Avatar. */
  face: React.ReactNode
  labels: AppSearchLabels
}

interface Group {
  value: string
  items: SearchHit[]
}
const askId = "ask"

/** Finds places, records and what agents did, in one line. Words it understands lie on a plate in the line itself. */
function AppSearch({
  open,
  onOpenChange,
  text,
  onTextChange: setText,
  hits,
  lenses = [],
  labels,
  onSelect,
  onAsk,
  face,
}: AppSearchProps) {
  const [lit, setLit] = React.useState<string>()
  const mirror = React.useRef<HTMLSpanElement>(null)
  const { marks, found } = findHits(text, hits, lenses)
  const isBlank = !text.trim()
  const groups: Group[] = Object.keys(labels.kinds).flatMap((kind) => {
    const items = found.filter((hit) => hit.kind === kind).slice(0, isBlank ? 3 : 5)
    return items.length > 0 ? [{ value: kind, items }] : []
  })
  if (!isBlank)
    groups.push({
      value: askId,
      items: [{ id: askId, kind: askId, title: text.trim(), note: labels.ask, face, preview: null }],
    })
  const shown = groups.flatMap(({ items }) => items)
  const hit = shown.find(({ id }) => id === lit) ?? shown[0]
  const run = (one: SearchHit) => {
    onOpenChange(false)
    if (one.id === askId) onAsk(text.trim())
    else onSelect(one)
  }
  const pieces: React.ReactNode[] = []
  let end = 0
  for (const mark of marks) {
    pieces.push(
      text.slice(end, mark.from),
      <span key={`${mark.id} ${mark.from}`} className="relative">
        <span className="absolute -inset-x-0.5 -inset-y-0.5 -z-1 rounded-[0.5rem] bg-plate shadow-raised transition duration-200 motion-reduce:transition-none starting:scale-90 starting:opacity-0" />
        {text.slice(mark.from, mark.to)}
      </span>,
    )
    end = mark.to
  }
  pieces.push(text.slice(end))
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) {
          setText("")
          setLit(undefined)
        }
      }}
    >
      <DialogContent className="top-[10dvh] max-w-3xl translate-y-0 overflow-hidden">
        <DialogTitle className="sr-only">{labels.title}</DialogTitle>
        <Autocomplete.Root
          inline
          open
          keepHighlight
          autoHighlight="always"
          filter={null}
          items={groups}
          value={text}
          itemToStringValue={(item: unknown) => (item as SearchHit).title}
          onValueChange={(value: string, { reason }: { reason: string }) => {
            if (reason !== "item-press") setText(value)
          }}
          onItemHighlighted={(item: unknown) => setLit((item as SearchHit | undefined)?.id)}
        >
          <div className="@container/search flex flex-col gap-2 p-2">
            <div className="flex items-center gap-2.5 rounded-lg bg-bed px-3.5">
              <SearchIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
              <div className="relative isolate h-[calc(var(--control-height)+0.5rem)] min-w-0 flex-1 text-base [word-spacing:0.14em]">
                {/* The same words, under the ones that are typed, so that a plate can lie under some of them. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-2 inset-y-0 flex items-center overflow-hidden px-2"
                >
                  <span ref={mirror} className="whitespace-pre text-transparent">
                    {pieces}
                  </span>
                </span>
                <Autocomplete.Input
                  aria-label={labels.title}
                  placeholder={labels.placeholder}
                  onScroll={(event) => {
                    mirror.current!.style.translate = `${-event.currentTarget.scrollLeft}px`
                  }}
                  className="absolute inset-0 w-full bg-transparent p-0 text-base [word-spacing:inherit] text-foreground outline-hidden placeholder:[word-spacing:normal] placeholder:text-muted-foreground"
                />
              </div>
            </div>
            <div className="grid h-[min(27rem,62dvh)] grid-cols-1 gap-2 @2xl/search:grid-cols-[minmax(0,1fr)_17.5rem]">
              <Autocomplete.List className="relative isolate min-h-0 scroll-py-2 overflow-y-auto overscroll-contain outline-hidden">
                <span
                  ref={smoothPlate}
                  aria-hidden="true"
                  data-under="[data-highlighted]"
                  className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
                />
                {groups.length === 1 && !isBlank && (
                  <p className="px-(--control-padding) py-3 text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
                    {labels.none}
                  </p>
                )}
                {groups.map((group) => (
                  <Autocomplete.Group key={group.value} items={group.items} className="pb-1.5">
                    <Autocomplete.GroupLabel
                      className={cn(
                        "px-(--control-padding) pt-1.5 pb-1 text-xs text-muted-foreground",
                        group.value === askId && "sr-only",
                      )}
                    >
                      {group.value === askId
                        ? labels.ask
                        : (isBlank && labels.recent?.[group.value]) || labels.kinds[group.value]}
                    </Autocomplete.GroupLabel>
                    {group.items.map((one) => (
                      <Autocomplete.Item
                        key={one.id}
                        value={one}
                        onClick={() => run(one)}
                        className="flex min-h-(--row-height) cursor-default items-center gap-[calc(var(--space-item)+0.125rem)] rounded-lg px-(--control-padding) py-1 outline-hidden transition-opacity duration-200 select-none motion-reduce:transition-none starting:opacity-0 forced-colors:data-highlighted:outline-2 [&_svg]:size-(--icon-size)"
                      >
                        <span className="grid w-6 shrink-0 place-items-center text-muted-foreground">{one.face}</span>
                        <span className="flex min-w-0 flex-1 flex-col leading-snug">
                          <span className="truncate font-medium">{one.title}</span>
                          {one.note && <span className="truncate text-xs text-muted-foreground">{one.note}</span>}
                        </span>
                        {one.aside && <span className="shrink-0 text-xs text-muted-foreground">{one.aside}</span>}
                      </Autocomplete.Item>
                    ))}
                  </Autocomplete.Group>
                ))}
              </Autocomplete.List>
              <div className="hidden min-h-0 flex-col overflow-hidden rounded-lg bg-bed p-[calc(var(--space-inset)-0.25rem)] @2xl/search:flex">
                <div
                  key={hit?.id}
                  className="relative flex min-h-0 flex-1 flex-col gap-(--space-stack) overflow-y-auto transition duration-200 motion-reduce:transition-none starting:opacity-0"
                >
                  {hit &&
                    (hit.id === askId ? (
                      <>
                        <span className="[&>*]:size-9">{face}</span>
                        <p className="text-base font-medium text-pretty">{hit.title}</p>
                        <p className="text-muted-foreground">{labels.ask}</p>
                      </>
                    ) : (
                      hit.preview
                    ))}
                </div>
                {hit && hit.id !== askId && (
                  <button
                    type="button"
                    onClick={() => run(hit)}
                    className="flex h-(--control-height) shrink-0 cursor-default items-center justify-between rounded-lg px-1 text-muted-foreground transition-colors duration-150 outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                  >
                    {labels.open}
                    <ArrowUpIcon className="size-(--icon-size) rotate-90 rtl:-rotate-90" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Autocomplete.Root>
      </DialogContent>
    </DialogPrimitive.Root>
  )
}

export { AppSearch, type AppSearchLabels, type AppSearchProps, type SearchHit, type SearchLens }
