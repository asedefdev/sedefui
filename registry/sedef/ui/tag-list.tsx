"use client"

import * as React from "react"
import { cn } from "cn"

import { PlusIcon } from "@/registry/sedef/lib/icons"
import { beginsWith } from "@/registry/sedef/lib/mentions"
import { smoothOrder, smoothText } from "@/registry/sedef/lib/motion"
import { Badge } from "@/registry/sedef/ui/badge"
import { Button } from "@/registry/sedef/ui/button"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import { Input } from "@/registry/sedef/ui/input"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/registry/sedef/ui/popover"

/** One label that a record can have. */
interface Tag {
  id: string
  name: string
  /** The color of its mark. It tells groups apart and says nothing about a status. */
  category?: 1 | 2 | 3 | 4 | 5 | 6
  /** Why it can be read but not changed here, such as "by a rule". */
  locked?: string
}

interface TagListLabels {
  /** The button while there is room for all, such as "Add". */
  add: string
  /** The button that counts those without room, such as "3 more". */
  more: (many: number) => string
  /** Names the field that searches, such as "Find or add a label". */
  find: string
  /** Offers what was typed as a new one, such as "Add “Steel”". Needed with onCreate. */
  create?: (name: string) => string
  /** Stands there when nothing is found, such as "No label is called that". */
  none: string
}

type TagListProps = {
  /** Names it, such as "Labels of Nordwerk Metall". */
  label: string
  /** All there are. */
  tags: Tag[]
  /** The ids of those that this record has. */
  value: string[]
  /** Without it they are only read. */
  onValueChange?: (value: string[]) => void
  /** Makes a new one. Add it to tags, and to value. */
  onCreate?: (name: string) => void
  labels: TagListLabels
  disabled?: boolean
  className?: string
}

const step = 60

/** The labels of a record, on one line however many there are. Those that do not fit are counted, and one place shows and changes all of them. */
function TagList({ label, tags, value, onValueChange, onCreate, labels, disabled = false, className }: TagListProps) {
  const line = React.useRef<HTMLDivElement>(null)
  const ruler = React.useRef<HTMLDivElement>(null)
  const [fits, setFits] = React.useState(value.length)
  const [query, setQuery] = React.useState("")
  // Hundreds are drawn as somebody scrolls to them.
  const [many, setMany] = React.useState(step)
  const chosen = value.flatMap((id) => tags.find((one) => one.id === id) ?? [])
  const order = chosen.map(({ id, name }) => `${id} ${name}`).join("\n")
  const canChange = Boolean(onValueChange) && !disabled
  React.useLayoutEffect(() => {
    const measure = () => {
      const gap = Number.parseFloat(getComputedStyle(ruler.current!).columnGap)
      const [button, ...rest] = [...ruler.current!.children].map((one) => (one as HTMLElement).offsetWidth + gap)
      let [room, many] = [line.current!.clientWidth - button! + gap, 0]
      while (many < rest.length && room >= rest[many]!) room -= rest[many++]!
      setFits(many)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(line.current!)
    watch.observe(ruler.current!)
    return () => watch.disconnect()
  }, [order])

  const hidden = chosen.slice(fits)
  const typed = query.trim()
  const found = tags.filter(({ name }) => beginsWith(name, typed))
  const isKnown = tags.some(({ name }) => name.toLowerCase() === typed.toLowerCase())
  const search = (text: string) => {
    setQuery(text)
    setMany(step)
  }
  const toggle = ({ id, locked }: Tag) => {
    if (canChange && !locked) onValueChange!(value.includes(id) ? value.filter((one) => one !== id) : [...value, id])
  }
  const create = () => {
    onCreate?.(typed)
    search("")
  }
  const badge = ({ name, category }: Tag) => (
    <Badge variant="secondary" category={category} className="h-(--control-height-xs) max-w-60 px-2.5">
      <span className="truncate">{name}</span>
    </Badge>
  )
  return (
    <div
      ref={line}
      role="group"
      data-slot="tag-list"
      aria-label={label}
      className={cn(
        "relative min-w-0 transition-opacity duration-200 motion-reduce:transition-none",
        disabled && "opacity-50",
        className,
      )}
    >
      {/* Measures them all, seen or not. */}
      <div ref={ruler} aria-hidden="true" className="invisible absolute flex h-0 gap-1.5 overflow-hidden">
        <span className="flex h-(--control-height-xs) shrink-0 items-center gap-1.5 px-2.5 text-xs font-medium whitespace-nowrap tabular-nums">
          <span className="size-3.5" />
          {labels.more(88)}
        </span>
        {chosen.map((one) => (
          <span key={one.id} className="shrink-0">
            {badge(one)}
          </span>
        ))}
      </div>
      <div ref={smoothOrder} className="flex h-(--control-height-xs) items-center gap-1.5">
        {chosen.slice(0, fits).map((one) => (
          <span
            key={one.id}
            className="flex shrink-0 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
          >
            {badge(one)}
          </span>
        ))}
        {(canChange || hidden.length > 0) && (
          <Popover onOpenChange={() => search("")}>
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  disabled={disabled}
                  // Those without room are still heard.
                  aria-label={
                    hidden.length > 0
                      ? `${labels.more(hidden.length)}: ${hidden.map(({ name }) => name).join(", ")}`
                      : undefined
                  }
                  className="gap-1.5 px-2.5 text-xs whitespace-nowrap [--height:var(--control-height-xs)]"
                />
              }
            >
              {canChange && <PlusIcon className="size-3.5!" />}
              <span ref={smoothText} className="tabular-nums">
                {hidden.length > 0 ? labels.more(hidden.length) : labels.add}
              </span>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-64 gap-1 p-2"
              onKeyDown={(event) => {
                const by = { ArrowDown: 1, ArrowUp: -1 }[event.key]
                if (!by) return
                event.preventDefault()
                const all = [
                  ...event.currentTarget.querySelectorAll<HTMLElement>(
                    "input:not([aria-hidden]), [role=checkbox], [data-new]",
                  ),
                ]
                all[all.indexOf(document.activeElement as HTMLElement) + by]?.focus()
              }}
            >
              <PopoverTitle className="sr-only">{label}</PopoverTitle>
              <Input
                aria-label={labels.find}
                placeholder={labels.find}
                value={query}
                onChange={(event) => search(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || !typed || event.nativeEvent.isComposing) return
                  event.preventDefault()
                  if (!found[0]) return create()
                  toggle(found[0])
                  search("")
                }}
              />
              {/* It stays as tall, so nothing under the pointer moves while somebody types. */}
              <div
                className="relative h-[calc(6*var(--control-height))] overflow-y-auto overscroll-contain"
                onScroll={({ currentTarget: { scrollTop, clientHeight, scrollHeight } }) => {
                  if (scrollTop + clientHeight * 2 > scrollHeight && many < found.length) setMany(many + step)
                }}
              >
                {found.slice(0, many).map((one) => (
                  <label
                    key={one.id}
                    className="flex h-(--control-height) w-full cursor-default items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-200 hover:bg-foreground/4 motion-reduce:transition-none"
                  >
                    <Checkbox
                      checked={value.includes(one.id)}
                      disabled={!canChange || Boolean(one.locked)}
                      onCheckedChange={() => toggle(one)}
                    />
                    <span className="min-w-0 flex-1 truncate">{one.name}</span>
                    {one.locked && (
                      <span className="max-w-1/2 shrink-0 truncate text-xs text-muted-foreground">{one.locked}</span>
                    )}
                  </label>
                ))}
                {onCreate && canChange && typed && !isKnown ? (
                  <Button data-new="" variant="ghost" className="w-full justify-start px-2.5" onClick={create}>
                    <PlusIcon /> <span className="truncate">{labels.create?.(typed)}</span>
                  </Button>
                ) : (
                  found.length === 0 && <p className="px-2.5 py-2 text-sm text-muted-foreground">{labels.none}</p>
                )}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  )
}

export { type Tag, TagList, type TagListLabels, type TagListProps }
