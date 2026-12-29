"use client"

import * as React from "react"
import { cn } from "cn"

import { useInSight } from "@/registry/sedef/lib/in-sight"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Plate } from "@/registry/sedef/lib/plate"
import { rove } from "@/registry/sedef/lib/rove"
import { Button } from "@/registry/sedef/ui/button"

/** A view that somebody has saved. What it holds, such as filters and an order, stays with the app. */
interface SavedView {
  id: string
  name: string
  /** Who sees it, such as "Everyone in Finance". */
  note?: string
  /** This person may use it, but not change it. They can only save it as a new one. */
  locked?: boolean
}
interface SavedViewsLabels {
  /** Names the row for screen readers, such as "Saved views". */
  views: string
  /** Such as "2 changes from what is saved: country and order". */
  changed: (count: number, names: string) => string
  /** Stands there before the first view is saved. */
  none: string
  save: string
  saveAs: string
  reset: string
}
interface SavedViewsProps extends Omit<React.ComponentProps<"div">, "children"> {
  views: SavedView[]
  /** The id of the view in use. */
  value?: string
  onValueChange: (id: string) => void
  /** What is now different from what is saved, in the words of the screen, such as ["country", "order"]. */
  changes: string[]
  onSave: () => void
  onSaveAs: () => void
  /** Goes back to what is saved. */
  onReset: () => void
  locale: string
  labels: SavedViewsLabels
}

/** The saved views of a list. The one in use says, right below its name, how far it has gone from what is saved. */
function SavedViews({
  className,
  views,
  value,
  onValueChange,
  changes,
  onSave,
  onSaveAs,
  onReset,
  locale,
  labels,
  ...props
}: SavedViewsProps) {
  const list = useInSight<HTMLDivElement>("[data-checked]", `${value} ${views.length}`)
  const view = views.find(({ id }) => id === value)
  const isFar = changes.length > 0
  const names = React.useMemo(() => new Intl.ListFormat(locale, { type: "conjunction" }), [locale])
  const quiet = "transition-opacity duration-200 motion-reduce:transition-none"
  return (
    <div data-slot="saved-views" className={cn("@container/views min-w-0 text-sm", className)} {...props}>
      <div className="grid gap-x-3 gap-y-(--space-item) @2xl/views:grid-cols-[minmax(0,1fr)_auto]">
        {views.length > 0 && (
          <div
            ref={list}
            role="tablist"
            aria-label={labels.views}
            onKeyDown={rove}
            className="relative isolate flex w-fit max-w-full min-w-0 overflow-x-auto rounded-lg bg-bed p-(--plate-inset) [scrollbar-width:none]"
          >
            <Plate under="[data-checked]" className="rounded-md" />
            {views.map((one, index) => {
              const isOn = one === view
              return (
                <button
                  key={one.id}
                  type="button"
                  role="tab"
                  data-one=""
                  aria-selected={isOn}
                  data-checked={isOn ? "" : undefined}
                  tabIndex={isOn || (!view && index === 0) ? 0 : -1}
                  onClick={() => onValueChange(one.id)}
                  className="relative flex h-[calc(var(--control-height)-2*var(--plate-inset))] shrink-0 cursor-default items-center rounded-md px-(--control-padding) font-medium text-muted-foreground transition-colors duration-200 outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground motion-reduce:transition-none"
                >
                  {one.name}
                  {/* A dot that takes no room. The words stand below. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute end-1 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-warning",
                      quiet,
                      !(isOn && isFar) && "opacity-0",
                    )}
                  />
                </button>
              )
            })}
          </div>
        )}
        <span
          inert={!isFar}
          className={cn(
            "flex flex-wrap items-center @max-2xl/views:order-last",
            views.length === 0 && "@2xl/views:order-last",
            quiet,
            !isFar && "opacity-0",
          )}
        >
          {view && (
            <Button variant="ghost" onClick={onReset}>
              {labels.reset}
            </Button>
          )}
          <Button variant={view && !view.locked ? "ghost" : "default"} onClick={onSaveAs}>
            {labels.saveAs}
          </Button>
          {view && !view.locked && <Button onClick={onSave}>{labels.save}</Button>}
        </span>
        <p
          ref={smoothText}
          aria-live="polite"
          className={cn(
            "min-h-[1lh] text-pretty text-muted-foreground tabular-nums",
            views.length ? "ps-(--control-padding) @2xl/views:col-span-2" : "self-center",
          )}
        >
          {!view
            ? labels.none
            : isFar
              ? labels.changed(changes.length, names.format(changes))
              : (view.note ?? "\u00a0")}
        </p>
      </div>
    </div>
  )
}

export { SavedViews, type SavedView, type SavedViewsLabels, type SavedViewsProps }
