"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { SidebarIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/sedef/ui/tooltip"

const Narrow = React.createContext(false)

/** Runs parallel to the corner of the bed. */
const corner = "rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))]"
/** Cuts a place for the dot out of the end of an icon that would touch it. The cut slides in from outside. */
const cut = (isCut: boolean) =>
  cn(
    "grid size-full place-items-center transition-[mask-position] duration-200 [mask-image:radial-gradient(circle_at_calc(100%-0.1875rem)_50%,transparent_0.1875rem,#000_0.21875rem)] [mask-repeat:no-repeat] [mask-size:calc(100%+0.5rem)_100%] motion-reduce:transition-none rtl:[mask-image:radial-gradient(circle_at_0.1875rem_50%,transparent_0.1875rem,#000_0.21875rem)]",
    isCut ? "[mask-position:100%_0] rtl:[mask-position:0_0]" : "[mask-position:0_0] rtl:[mask-position:100%_0]",
  )
/** What has no room in a narrow sidebar fades. It keeps its place, so that nothing else moves. */
const fades = (narrow: boolean) =>
  cn("transition-opacity duration-200 motion-reduce:transition-none", narrow && "opacity-0")

type SidebarProps = Omit<React.ComponentProps<"nav">, "aria-label" | "title"> & {
  /** Names it for screen readers, such as "Main". */
  label: string
  /** Stands at the top, such as the name of the workspace. */
  title?: React.ReactNode
  /** Only the icons are shown. Pass it with onNarrowChange to give people the button. */
  narrow?: boolean
  onNarrowChange?: (narrow: boolean) => void
  /** Names that button, such as "Narrow the menu" and "Widen the menu". */
  narrowLabel?: string
  widenLabel?: string
  /** Stays at the bottom, such as the account. */
  footer?: React.ReactNode
}

/** The places of an app on one bed. The plate lies on the one that is open, and goes along to the next. */
function Sidebar({
  className,
  label,
  title,
  narrow = false,
  onNarrowChange,
  narrowLabel,
  widenLabel,
  footer,
  children,
  ...props
}: SidebarProps) {
  return (
    <Narrow value={narrow}>
      <TooltipProvider delay={300}>
        <nav
          data-slot="sidebar"
          data-narrow={narrow ? "" : undefined}
          aria-label={label}
          className={cn(
            "flex h-full max-w-full shrink-0 flex-col overflow-hidden rounded-2xl bg-bed p-(--plate-inset) text-sm transition-[width] duration-250 ease-out motion-reduce:transition-none",
            narrow ? "w-[calc(var(--control-height)+2*var(--plate-inset))]" : "w-60",
            className,
          )}
          {...props}
        >
          {(title !== undefined || onNarrowChange) && (
            <div className="mb-(--space-item) flex h-(--control-height) shrink-0 items-center">
              {onNarrowChange && (
                <Button
                  data-slot="sidebar-toggle"
                  variant="ghost"
                  size="icon"
                  aria-label={narrow ? widenLabel : narrowLabel}
                  onClick={() => onNarrowChange(!narrow)}
                >
                  <SidebarIcon />
                </Button>
              )}
              <div
                data-slot="sidebar-title"
                inert={narrow}
                className={cn(
                  "min-w-0 flex-1 truncate font-medium",
                  !onNarrowChange && "ps-[calc(var(--control-padding)-0.125rem)]",
                  fades(narrow),
                )}
              >
                {title}
              </div>
            </div>
          )}
          <div className="relative isolate flex min-h-0 flex-1 flex-col gap-(--space-stack) overflow-x-hidden overflow-y-auto">
            <span
              ref={smoothPlate}
              aria-hidden="true"
              data-slot="sidebar-plate"
              data-under="[data-checked]"
              className={cn(
                "nacre absolute -z-1 bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none",
                corner,
              )}
            />
            {children}
          </div>
          {footer !== undefined && (
            <div data-slot="sidebar-footer" className="shrink-0 pt-(--space-item)">
              {footer}
            </div>
          )}
        </nav>
      </TooltipProvider>
    </Narrow>
  )
}

type SidebarGroupProps = React.ComponentProps<"div"> & {
  /** Stands over it. The first group often needs none. */
  label?: string
}

/** A few items that belong together. label stands over them. */
function SidebarGroup({ className, label, children, ...props }: SidebarGroupProps) {
  const id = React.useId()
  const narrow = React.useContext(Narrow)
  return (
    <div data-slot="sidebar-group" className={cn("shrink-0", className)} {...props}>
      {label !== undefined && (
        <p
          id={id}
          className={cn(
            "flex h-6 items-center ps-[calc(var(--control-padding)-0.125rem)] text-xs whitespace-nowrap text-muted-foreground",
            fades(narrow),
          )}
        >
          {label}
        </p>
      )}
      <ul aria-labelledby={label === undefined ? undefined : id}>{children}</ul>
    </div>
  )
}

type SidebarItemProps = Omit<useRender.ComponentProps<"a">, "title"> & {
  /** An icon, or a small Avatar. It is what is left of the item when the sidebar is narrow. */
  icon: React.ReactNode
  /** The place that is open. */
  current?: boolean
  /** Stands at the end: how many there are, or in two or three words what happens there. */
  aside?: string | number
  /** The aside waits for this person. It stands out, and a narrow sidebar shows a dot. */
  attention?: boolean
  /** An agent works there. Light passes over the item. */
  busy?: boolean
}

/** A link. For a view without an address of its own, pass render={<button type="button" />}. */
function SidebarItem({
  className,
  icon,
  current = false,
  aside,
  attention = false,
  busy = false,
  render,
  children,
  ...props
}: SidebarItemProps) {
  const narrow = React.useContext(Narrow)
  const item = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": current ? "page" : undefined,
        className: cn(
          "relative isolate flex h-(--control-height) w-full min-w-0 cursor-default items-center overflow-hidden text-start text-muted-foreground transition-colors duration-200 outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:font-medium data-checked:text-foreground motion-reduce:transition-none",
          corner,
          className,
        ),
        children: (
          <>
            <span
              aria-hidden="true"
              data-busy={busy ? "" : undefined}
              className={cn(
                "nacre-wait absolute inset-0 -z-1 opacity-0 transition-opacity duration-300 [--nacre:calc(var(--nacre-on-plate)*0.55)] motion-reduce:transition-none",
                corner,
                busy && "opacity-100",
              )}
            />
            <span className="relative grid size-(--control-height) shrink-0 place-items-center [&_svg:not([class*='size-'])]:size-[calc(var(--icon-size)+0.125rem)]">
              <span className={cut(narrow && attention)}>{icon}</span>
              <span
                aria-hidden="true"
                data-slot="sidebar-dot"
                className={cn(
                  "absolute end-px top-1/2 size-1 -translate-y-1/2 scale-0 rounded-full bg-foreground transition duration-200 motion-reduce:transition-none",
                  narrow && attention && "scale-100",
                )}
              />
            </span>
            <span
              className={cn(
                "flex min-w-0 flex-1 items-center gap-(--space-item) pe-(--control-padding)",
                fades(narrow),
              )}
            >
              <span className="min-w-0 truncate">{children}</span>
              <span
                ref={smoothText}
                data-slot="sidebar-aside"
                className={cn(
                  "ms-auto shrink-0 text-xs tabular-nums transition-colors duration-200 motion-reduce:transition-none",
                  attention && "font-medium text-foreground",
                )}
              >
                {aside}
              </span>
            </span>
          </>
        ),
        ...{ "data-slot": "sidebar-item", "data-checked": current ? "" : undefined },
      },
      props,
    ),
  })
  return (
    <li>
      <Tooltip disabled={!narrow}>
        {/* The hint only repeats the name that is already read out. */}
        <TooltipTrigger render={item} data-slot="sidebar-item" aria-describedby={undefined} />
        <TooltipContent side="inline-end">
          {children}
          {aside !== undefined && aside !== "" && <span className="opacity-70"> {aside}</span>}
        </TooltipContent>
      </Tooltip>
    </li>
  )
}

export { Sidebar, SidebarGroup, SidebarItem }
