"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { cn } from "cn"

import { Button, type ButtonProps } from "@/registry/sedef/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/sedef/ui/empty"
import { PopoverContent } from "@/registry/sedef/ui/popover"

/** Where the reason and the action are shown. The description of the button is only read, so it leaves the action out. */
const Place = React.createContext<"popover" | "description" | "section">("section")

interface BlockedProps {
  /** Whether something keeps the user from doing it. */
  when: boolean
  /** The button, as it is when nothing blocks it. */
  render: React.ReactElement<ButtonProps>
  /** BlockedReason, and BlockedAction when the user can do something about it. */
  children: React.ReactNode
}

/** The same button in both cases. While blocked it does nothing but say why, to the mouse, the keyboard and touch alike. */
function Blocked({ when, render: given, children }: BlockedProps) {
  // From a server component, a large element arrives as a promise of one. toArray waits for it.
  const render = React.Children.toArray(given)[0] as typeof given
  const id = React.useId()
  const [asked, setOpen] = React.useState(false)
  if (asked && !when) setOpen(false)

  const button = when
    ? React.cloneElement(render, {
        "aria-disabled": true,
        "aria-describedby": id,
        ...{ "data-blocked": "" },
        disabled: undefined,
        pending: undefined,
        // Also stops a form that Enter would submit through this button.
        onClick: (event) => event.preventDefault(),
        onFocus: (event) => {
          const from = event.relatedTarget as Element | null
          // Not when the focus comes back from the reason, which has just closed.
          if (event.currentTarget.matches(":focus-visible") && !from?.closest("[data-slot=blocked-content]"))
            setOpen(true)
          render.props.onFocus?.(event)
        },
      })
    : render
  return (
    <Popover.Root
      open={when && asked}
      onOpenChange={(open, { reason, cancel }) => {
        // Pressing the button again asks again. It does not hide the answer.
        if (when && (open || reason !== "trigger-press")) setOpen(open)
        // Told, not only left out: else it counts as opened by a press, and no longer opens on hover.
        else cancel()
      }}
    >
      <Popover.Trigger
        openOnHover={when}
        delay={150}
        closeDelay={100}
        render={button}
        {...(!when && { "aria-haspopup": undefined, "aria-expanded": undefined, "aria-controls": undefined })}
      />
      <Place value="popover">
        <PopoverContent data-slot="blocked-content" initialFocus={false} className="w-64 gap-3">
          {children}
        </PopoverContent>
      </Place>
      {when && (
        <Place value="description">
          <span hidden id={id}>
            {children}
          </span>
        </Place>
      )}
    </Popover.Root>
  )
}

/** Why it is blocked, and who or what can change that. */
function BlockedReason({ className, ...props }: React.ComponentProps<"p">) {
  const place = React.useContext(Place)
  if (place === "description") return <span className={className} {...props} />
  if (place === "section") return <EmptyDescription data-slot="blocked-reason" className={className} {...props} />
  return (
    <Popover.Title
      render={<p />}
      data-slot="blocked-reason"
      className={cn("text-sm text-pretty", className)}
      {...props}
    />
  )
}

/** The one thing the user can do about it, such as asking for access. */
function BlockedAction({ className, variant = "outline", size = "sm", ...props }: ButtonProps) {
  const place = React.useContext(Place)
  if (place === "description") return null
  return (
    <Button
      data-slot="blocked-action"
      variant={variant}
      size={size}
      className={cn(place === "section" ? "mt-4 self-center" : "self-start", className)}
      {...props}
    />
  )
}

type BlockedSectionProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** What is not available. */
  title: string
}

/** Stands in for a whole part of the page that is not available. */
function BlockedSection({ title, children, ...props }: BlockedSectionProps) {
  return (
    <Empty data-slot="blocked-section" {...props}>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        {children}
      </EmptyHeader>
    </Empty>
  )
}

export { Blocked, BlockedAction, BlockedReason, BlockedSection }
