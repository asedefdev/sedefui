"use client"

import * as React from "react"
import { cn } from "cn"

import { glass } from "@/registry/sedef/lib/glass"
import { ChevronDownIcon, UndoIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothList, smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** One field that was changed and is not saved yet. */
interface UnsavedChange {
  id: string
  /** The name of the field. */
  label: string
  from: string
  to: string
  /** Somebody else has saved another value in the meantime. */
  other?: { name: string; value: string; when: string }
  /** Whose value stays. */
  choice?: "mine" | "other"
}
interface UnsavedChangesLabels {
  title: string
  /** Such as "3 changes are not saved". */
  changes: (count: number) => string
  /** Such as "1 needs a choice". */
  clashes: (count: number) => string
  see: string
  save: string
  discard: string
  undo: (label: string) => string
  mine: string
  /** Such as "Stock agent changed this 2 min ago". */
  other: (name: string, when: string) => string
  leave: (count: number) => string
  stay: string
  leaveAnyway: string
}
interface UnsavedChangesProps extends Omit<React.ComponentProps<"div">, "children" | "ref"> {
  changes: UnsavedChange[]
  /** Somebody wants to leave. The bar asks, in its own place. */
  isLeaving?: boolean
  /** The app is saving. Nothing can be pressed meanwhile. */
  isSaving?: boolean
  /** Said for a moment after the last change is gone, such as "Saved". */
  note?: string
  onUndo: (id: string) => void
  onChoose: (id: string, choice: "mine" | "other") => void
  onSave: () => void
  onDiscard: () => void
  onStay?: () => void
  onLeave?: () => void
  labels: UnsavedChangesLabels
}

/** Asks the browser to ask before the page is closed. */
function useUnsavedWarning(isDirty: boolean) {
  React.useEffect(() => {
    if (!isDirty) return
    const ask = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", ask)
    return () => window.removeEventListener("beforeunload", ask)
  }, [isDirty])
}

/** What has not been saved, at the edge of what it belongs to. It says what became what, and each change can go back alone. */
function UnsavedChanges({
  className,
  changes,
  isLeaving = false,
  isSaving = false,
  note,
  onUndo,
  onChoose,
  onSave,
  onDiscard,
  onStay,
  onLeave,
  labels,
  ...props
}: UnsavedChangesProps) {
  const [isAsked, setOpen] = React.useState(false)
  const light = React.useRef<HTMLSpanElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const clashes = changes.filter((one) => one.other && !one.choice)
  const isOn = changes.length > 0 || note !== undefined
  const isOpen = isAsked && changes.length > 0
  if (isAsked && changes.length === 0) setOpen(false)
  // What it said stays readable while it goes away.
  const said = isLeaving ? labels.leave(changes.length) : (note ?? labels.changes(changes.length))
  const [kept, setKept] = React.useState(said)
  if (isOn && kept !== said) setKept(said)
  // The question takes the focus, and gives it back to where the person was when they stay.
  const stay = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (!isLeaving) return
    const before = document.activeElement
    passLight(light.current!)
    stay.current!.focus({ preventScroll: true })
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true })
    }
  }, [isLeaving])
  const save = () => {
    if (clashes.length === 0) return onSave()
    // It cannot be saved before somebody has chosen, so it shows where.
    setOpen(true)
    const row = list.current?.querySelector<HTMLElement>(`[data-change="${CSS.escape(clashes[0]!.id)}"] .nacre`)
    if (row) passLight(row)
  }
  const layer =
    "col-start-1 row-start-1 flex flex-wrap items-center justify-end gap-1 transition duration-200 motion-reduce:transition-none"
  return (
    // It keeps its place when there is nothing to save, so nothing moves when it comes.
    <div
      className={cn("pointer-events-none @container sticky bottom-(--space-item) z-30 text-sm", className)}
      {...props}
    >
      <div className="relative h-[calc(var(--control-height-sm)*2+1.25rem)] @xl:h-[calc(var(--control-height-sm)+1rem)]">
        <div
          ref={glass}
          role="region"
          aria-label={labels.title}
          inert={!isOn}
          data-slot="unsaved-changes"
          onKeyDown={(event) => {
            if (event.key === "Escape" && (isOpen || isLeaving)) {
              event.stopPropagation()
              if (isLeaving) onStay?.()
              else setOpen(false)
            }
          }}
          className={cn(
            "floating absolute inset-x-0 bottom-0 mx-auto max-w-2xl rounded-3xl text-popover-foreground transition duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            isOn ? "pointer-events-auto" : "translate-y-4 opacity-0",
          )}
        >
          <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <span ref={light} className="nacre absolute inset-0" />
          </span>
          <div
            inert={!isOpen}
            className={cn(
              "relative grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
              isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div ref={list} className="min-h-0 overflow-clip">
              <ul
                ref={smoothList}
                className="flex max-h-[50vh] flex-col overflow-y-auto px-(--space-inset) pt-[calc(var(--space-inset)*0.7)]"
              >
                {changes.map((one) => (
                  <li key={one.id} data-change={one.id} className="relative isolate py-1.5">
                    <span aria-hidden="true" className="nacre absolute -inset-x-2 inset-y-0 -z-1 rounded-xl" />
                    <div className="flex items-center gap-(--space-item)">
                      <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                        <span className="text-muted-foreground">{one.label}</span>
                        <span className="min-w-0 wrap-anywhere">
                          <del className="text-muted-foreground decoration-foreground/35">{one.from}</del>{" "}
                          <span className="font-medium">
                            <span
                              aria-hidden="true"
                              className="inline-block px-0.5 text-muted-foreground rtl:-scale-x-100"
                            >
                              →
                            </span>{" "}
                            <span ref={smoothText}>{one.choice === "other" ? one.other!.value : one.to}</span>
                          </span>
                        </span>
                      </p>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="-me-2"
                        disabled={isSaving}
                        aria-label={labels.undo(one.label)}
                        onClick={() => onUndo(one.id)}
                      >
                        <UndoIcon />
                      </Button>
                    </div>
                    {one.other && (
                      <div className="flex flex-col gap-1.5 pt-1 pb-1.5">
                        <p
                          className={cn(
                            "text-xs transition-colors duration-200 motion-reduce:transition-none",
                            one.choice ? "text-muted-foreground" : "font-medium text-warning",
                          )}
                        >
                          {labels.other(one.other.name, one.other.when)}
                        </p>
                        <SegmentedControl
                          aria-label={one.label}
                          className="w-full"
                          disabled={isSaving}
                          value={one.choice ?? ""}
                          onValueChange={(next) => onChoose(one.id, next as "mine" | "other")}
                        >
                          <SegmentedControlItem value="mine">
                            <span className="truncate">
                              {one.to} <span className="font-normal">{labels.mine}</span>
                            </span>
                          </SegmentedControlItem>
                          <SegmentedControlItem value="other">
                            <span className="truncate">
                              {one.other.value} <span className="font-normal">{one.other.name}</span>
                            </span>
                          </SegmentedControlItem>
                        </SegmentedControl>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="relative flex flex-col gap-1 p-2 @xl:flex-row @xl:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <p className="flex min-h-(--control-height-sm) min-w-0 flex-1 items-center ps-[calc(var(--space-inset)-0.5rem)]">
                <span ref={smoothText} role="status" className="text-balance font-medium">
                  {kept}
                </span>
              </p>
              <Button
                size="sm"
                variant="ghost"
                inert={isLeaving || note !== undefined}
                aria-expanded={isOpen}
                onClick={() => setOpen(!isOpen)}
                className={cn(
                  "transition motion-reduce:transition-none",
                  (isLeaving || note !== undefined) && "opacity-0",
                  clashes.length > 0 &&
                    "text-warning transition motion-reduce:transition-none hover:text-warning aria-expanded:text-warning",
                )}
              >
                <span ref={smoothText}>{clashes.length ? labels.clashes(clashes.length) : labels.see}</span>
                <ChevronDownIcon
                  className={cn(
                    "transition-transform duration-250 motion-reduce:transition-none",
                    !isOpen && "-scale-y-100",
                  )}
                />
              </Button>
            </div>
            {/* The question takes the room that Show leaves, so the buttons before it stay together. */}
            <div className="relative grid">
              <div
                inert={isLeaving || note !== undefined}
                className={cn(layer, (isLeaving || note !== undefined) && "opacity-0")}
              >
                <Button size="sm" variant="ghost" disabled={isSaving} onClick={onDiscard}>
                  {labels.discard}
                </Button>
                <Button size="sm" pending={isSaving} onClick={save}>
                  {labels.save}
                </Button>
              </div>
              <div
                inert={!isLeaving}
                className={cn(layer, "@xl:absolute @xl:inset-y-0 @xl:end-0 @xl:flex-nowrap", !isLeaving && "opacity-0")}
              >
                <Button size="sm" variant="ghost" onClick={onLeave}>
                  {labels.leaveAnyway}
                </Button>
                <Button ref={stay} size="sm" onClick={onStay}>
                  {labels.stay}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { UnsavedChanges, useUnsavedWarning, type UnsavedChange, type UnsavedChangesLabels, type UnsavedChangesProps }
