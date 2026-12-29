"use client"

import * as React from "react"
import { cn } from "cn"

import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"
import { keyName, pressed, useIsMac } from "@/registry/sedef/lib/shortcut"

type ShortcutKeysProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Such as "Mod+Shift+k". Mod is ⌘ on a Mac and Ctrl elsewhere. */
  keys: string
  /** They were just pressed. */
  lit?: boolean
}

/** The keys of a shortcut, written the way they are on the keyboard of this person. */
function ShortcutKeys({ keys, lit = false, className, ...props }: ShortcutKeysProps) {
  const isMac = useIsMac()
  return (
    <span data-slot="shortcut-keys" dir="ltr" className={cn("inline-flex shrink-0 gap-1", className)} {...props}>
      {keys.split("+").map((key) => (
        <kbd
          key={key}
          data-lit={lit ? "" : undefined}
          className="grid h-6 min-w-6 place-items-center rounded-[calc(var(--radius)*0.5)] bg-foreground/6 px-1.5 font-sans text-xs font-medium tracking-normal transition-colors duration-200 data-lit:bg-foreground data-lit:text-background motion-reduce:transition-none"
        >
          {keyName(key, isMac)}
        </kbd>
      ))}
    </span>
  )
}

/** One thing the keyboard can do. */
interface Shortcut {
  /** Such as "Mod+Shift+k". */
  keys: string
  /** Such as "Approve". */
  label: string
}
/** The shortcuts that work in one place, such as "On an invoice". */
interface ShortcutGroup {
  label: string
  items: readonly Shortcut[]
}
interface ShortcutListLabels {
  /** Asks to try it, such as "Click here and press any keys to find out what they do". */
  start: string
  /** It has the focus and waits, such as "Listening. Press any keys". */
  listening: string
  /** Nothing uses these keys, such as "⌘ J is still free". */
  free: (keys: string) => string
}

type ShortcutListProps = {
  /** Names the list, such as "Shortcuts of this screen". */
  label: string
  groups: readonly ShortcutGroup[]
  labels: ShortcutListLabels
  className?: string
}

/** Every shortcut of a screen. Press one, and the list shows what it does. It listens only while it has the focus, and runs nothing. */
function ShortcutList({ label, groups, labels, className }: ShortcutListProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const [last, setLast] = React.useState<string>()
  const [isOn, setOn] = React.useState(false)
  const isMac = useIsMac()
  const found = groups.flatMap(({ items }) => items).find(({ keys }) => keys === last)
  return (
    <div
      ref={root}
      data-slot="shortcut-list"
      role="group"
      aria-label={label}
      tabIndex={0}
      onFocus={() => setOn(true)}
      onBlur={() => {
        setOn(false)
        setLast(undefined)
      }}
      onKeyDown={(event) => {
        if (["Tab", "Meta", "Control", "Shift", "Alt", "AltGraph"].includes(event.key)) return
        const keys = pressed(event)
        setLast(keys)
        const row = root.current!.querySelector<HTMLElement>(`[data-keys="${CSS.escape(keys)}"]`)
        if (!row) return
        // It only shows what the keys do. Neither the page nor the browser does it.
        event.preventDefault()
        event.stopPropagation()
        passLight(row)
      }}
      className={cn(
        "group/list flex w-full min-w-0 cursor-default flex-col gap-(--space-item) text-sm outline-hidden",
        className,
      )}
    >
      <div className="grid gap-(--space-item) md:grid-cols-2">
        {groups.map((group) => (
          <section
            key={group.label}
            aria-label={group.label}
            className="relative isolate min-w-0 rounded-2xl bg-bed p-(--plate-inset)"
          >
            <Plate under="[data-checked]" />
            <p aria-hidden="true" className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
              {group.label}
            </p>
            <ul>
              {group.items.map((one) => (
                <li
                  key={one.keys}
                  data-keys={one.keys}
                  data-checked={one.keys === last ? "" : undefined}
                  className={cn(
                    "nacre relative flex min-h-(--row-height) items-center justify-between gap-3 px-3 py-1",
                    plateCorner,
                  )}
                >
                  <span className="min-w-0">{one.label}</span>
                  <ShortcutKeys keys={one.keys} lit={one.keys === last} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p
        role="status"
        className="flex min-h-(--control-height-sm) items-center gap-2 rounded-full px-3 text-muted-foreground transition-shadow duration-200 group-focus-visible/list:shadow-[0_0_0_2px_var(--ring)] motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-2 shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none",
            isOn ? "bg-success" : "bg-foreground/20",
          )}
        />
        <span ref={smoothText} className="min-w-0 tabular-nums">
          {!isOn
            ? labels.start
            : !last
              ? labels.listening
              : (found?.label ??
                labels.free(
                  last
                    .split("+")
                    .map((key) => keyName(key, isMac))
                    .join(" "),
                ))}
        </span>
      </p>
    </div>
  )
}

export {
  ShortcutKeys,
  ShortcutList,
  type Shortcut,
  type ShortcutGroup,
  type ShortcutKeysProps,
  type ShortcutListLabels,
  type ShortcutListProps,
}
