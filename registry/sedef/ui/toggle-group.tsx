"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { cn } from "cn"

import { usePull } from "@/registry/sedef/lib/pull"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

type ToggleGroupProps = Omit<
  StyledProps<ToggleGroupPrimitive.Props<string>>,
  "multiple" | "value" | "defaultValue" | "onValueChange" | "orientation"
> & {
  /** All that are on. */
  value?: string[]
  defaultValue?: string[]
  /** Gets all that are on, in the order in which they stand. */
  onValueChange?: (value: string[]) => void
  /** Submits one entry for each that is on. */
  name?: string
}

const none: string[] = []
const item = "[data-slot=toggle-group-item]"

/** Several can be on at once. Neighbors that are on grow into one plate, and a pull across them switches them all. */
function ToggleGroup({
  className,
  children,
  value: given,
  defaultValue,
  onValueChange,
  name,
  disabled,
  ...props
}: ToggleGroupProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const pull = usePull()
  const [known, change] = useFieldValue(root, given, defaultValue, onValueChange)
  const value = known ?? none
  const items = () => [...root.current!.querySelectorAll<HTMLElement>(item)]
  const put = (next: Set<string>) => {
    const all = items().map((one) => one.dataset.value!)
    // What is on but not shown here stays on.
    change([...all.filter((one) => next.has(one)), ...[...next].filter((one) => !all.includes(one))])
  }
  return (
    <ToggleGroupPrimitive
      ref={root}
      multiple
      data-slot="toggle-group"
      disabled={disabled}
      value={value}
      onValueChange={(next) => put(new Set(next))}
      onPointerDown={(event) => {
        const all = items()
        const from = all.indexOf((event.target as Element).closest<HTMLElement>(item)!)
        if (from < 0 || disabled) return
        const isOn = !value.includes(all[from]!.dataset.value!)
        let last = -1
        pull(event, {
          onPull: (_x, _y, { clientX }) => {
            const under = all.findIndex((one) => {
              const { left, right } = one.getBoundingClientRect()
              return clientX >= left && clientX <= right
            })
            const at = under < 0 ? (last < 0 ? from : last) : under
            if (at === last) return
            last = at
            const next = new Set(value)
            for (const one of all.slice(Math.min(from, at), Math.max(from, at) + 1))
              if (!one.hasAttribute("data-disabled")) next[isOn ? "add" : "delete"](one.dataset.value!)
            put(next)
          },
          onEnd: (isMeant) => {
            if (!isMeant) put(new Set(value))
          },
        })
      }}
      className={cn(
        "grid w-fit max-w-full touch-pan-y auto-cols-fr grid-flow-col rounded-lg bg-bed p-(--plate-inset) transition-opacity duration-200 data-disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {children}
      {name && value.map((one) => <input key={one} type="hidden" name={name} value={one} disabled={disabled} />)}
    </ToggleGroupPrimitive>
  )
}

type ToggleGroupItemProps = Omit<StyledProps<TogglePrimitive.Props<string>>, "value"> & { value: string }

/** One of them. All are as wide as the widest. Give it an aria-label when it only shows an icon or a few letters. */
function ToggleGroupItem({ className, children, value, "aria-label": label, ...props }: ToggleGroupItemProps) {
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-value={value}
      value={value}
      aria-label={typeof children === "string" ? undefined : label}
      className={cn(
        "group/toggle relative isolate flex h-[calc(var(--control-height)-2*var(--plate-inset))] min-w-0 cursor-default items-center justify-center gap-1.5 px-(--control-padding) text-sm font-medium text-muted-foreground transition-colors duration-200 outline-hidden select-none hover:text-foreground data-disabled:pointer-events-none data-disabled:not-in-data-disabled:opacity-50 data-pressed:text-foreground motion-reduce:transition-none max-sm:px-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-1 scale-90 rounded-md bg-plate opacity-0 transition-[opacity,scale,border-radius] duration-200 group-has-[+[data-pressed]]/toggle:rounded-e-none group-data-pressed/toggle:scale-100 group-data-pressed/toggle:opacity-100 motion-reduce:transition-none forced-colors:group-data-pressed/toggle:outline-2 [[data-pressed]+*>&]:rounded-s-none"
      />
      {/* The ring also shows on one that is off. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-md transition-shadow duration-200 group-focus-visible/toggle:shadow-[inset_0_0_0_2px_var(--ring)] motion-reduce:transition-none"
      />
      {typeof children === "string" ? (
        <>
          {label && <span className="sr-only">{label}</span>}
          <span aria-hidden={label ? "true" : undefined} className="truncate">
            {children}
          </span>
        </>
      ) : (
        children
      )}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem, type ToggleGroupItemProps, type ToggleGroupProps }
