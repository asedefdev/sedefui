import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { ChevronRightIcon, EllipsisIcon } from "@/registry/sedef/lib/icons"

type BreadcrumbProps = React.ComponentProps<"nav"> & {
  /** Names this navigation in the language of the page, for example "Breadcrumb". */
  "aria-label": string
}

/** The navigation. aria-label is required. */
function Breadcrumb(props: BreadcrumbProps) {
  return <nav data-slot="breadcrumb" {...props} />
}

/** The list of levels. */
function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-[calc(var(--space-item)-0.125rem)] text-sm wrap-anywhere text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

/** One level. */
function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center", className)} {...props} />
}

/** A link to a level above. Pass render={<Link href="…" />} for a router link. */
function BreadcrumbLink({ className, render, ...props }: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          "-mx-1 rounded-md px-1 py-0.5 transition outline-hidden hover:bg-foreground/6 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
          className,
        ),
        ...{ "data-slot": "breadcrumb-link" },
      },
      props,
    ),
  })
}

/** The current page. It is not a link. */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="breadcrumb-page" aria-current="page" className={cn("text-foreground", className)} {...props} />
  )
}

/** The arrow between two items. Put it beside them, not inside. */
function BreadcrumbSeparator({ className, children, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&_svg]:size-[calc(var(--icon-size)*0.875)]", className)}
      {...props}
    >
      {children ?? <ChevronRightIcon className="rtl:rotate-180" />}
    </li>
  )
}

/** Stands for left-out levels. Pass aria-label to tell screen readers about them. */
function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  const named = Boolean(props["aria-label"])
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role={named ? "img" : "presentation"}
      aria-hidden={named ? undefined : true}
      className={cn("flex size-6 items-center justify-center", className)}
      {...props}
    >
      <EllipsisIcon className="size-(--icon-size)" />
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
}
