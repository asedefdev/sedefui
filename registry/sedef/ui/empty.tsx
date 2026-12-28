import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

/** The beds where the content will lie. */
function Ornament() {
  return (
    <svg
      data-slot="empty-ornament"
      aria-hidden="true"
      viewBox="0 0 96 72"
      fill="currentColor"
      className="h-15 w-20 text-foreground"
    >
      <rect width="96" height="20" rx="10" className="opacity-12" />
      <circle cx="10" cy="10" r="8" className="opacity-22" />
      <rect y="26" width="96" height="20" rx="10" className="opacity-7" />
      <rect y="52" width="96" height="20" rx="10" className="opacity-3" />
    </svg>
  )
}

/** The area. It draws the Sedef star by itself. */
function Empty({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex flex-col items-center justify-center gap-(--space-inset) px-(--space-section) py-[calc(var(--space-section)*2)] text-center",
        className,
      )}
      {...props}
    >
      <Ornament />
      {children}
    </div>
  )
}

/** Groups the title and description. */
function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col gap-1.5", className)} {...props} />
}

/** An h2. Pass render={<h3 />} when the heading above it is an h2. */
function EmptyTitle({ className, render, ...props }: useRender.ComponentProps<"h2">) {
  return useRender({
    defaultTagName: "h2",
    render,
    props: mergeProps<"h2">(
      { className: cn("text-base font-semibold text-balance", className), ...{ "data-slot": "empty-title" } },
      props,
    ),
  })
}

/** One sentence on what the user gains or can change. */
function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn("text-sm text-balance text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Holds the action, if there is one. */
function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn("flex flex-wrap justify-center gap-(--space-item)", className)}
      {...props}
    />
  )
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle }
