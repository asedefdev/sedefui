"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { ChevronLeftIcon, EllipsisIcon } from "@/registry/sedef/lib/icons"
import { smoothHeight } from "@/registry/sedef/lib/motion"
import { Button, buttonVariants } from "@/registry/sedef/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/registry/sedef/ui/dropdown-menu"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

type PageHeaderProps = Omit<React.ComponentProps<"header">, "title" | "children"> & {
  /** "small" is one low row, such as at the top of a page on a phone: the name is cut when it is long, and the state stands under it. */
  size?: "default" | "small"
  /** The way back, as a PageHeaderBack. */
  back?: React.ReactNode
  /** Who or what it is about, such as an Avatar. */
  face?: React.ReactNode
  /** Where it lies, such as a Breadcrumb. */
  path?: React.ReactNode
  /** The name of the record or of the page. */
  title: React.ReactNode
  /** Which heading it is. A page has one of the first level. */
  level?: 1 | 2 | 3
  /** Where the record stands, in words, such as "Waits for approval". */
  state?: React.ReactNode
  /** The color of the dot before the state. The words say the same. */
  tone?: "plain" | "waiting" | "good"
  /** A line with what identifies it, such as its number, its amount and its day. */
  facts?: React.ReactNode
  /** The one thing to do next, as a Button. */
  action?: React.ReactNode
  /** Smaller things that are always at hand, as Buttons with size="icon". They stand before the three dots and are never cut. */
  tools?: React.ReactNode
  /** Whatever else can be done, as DropdownMenuItems. They stand behind the three dots. */
  more?: React.ReactNode
  /** Names the three dots. */
  moreLabel?: string
  /** Whether it is thin. By default it gets thin when what it stands in is scrolled. */
  thin?: boolean
}

/** What moves when somebody scrolls here. Nothing stands for the window. */
function scrollerOf(element: HTMLElement) {
  for (let one = element.parentElement; one && one !== document.body; one = one.parentElement)
    if (/auto|scroll/.test(getComputedStyle(one).overflowY)) return one
  return undefined
}

/** The name of a record, its state and the one thing to do next. It gets thin where it stands when the page is scrolled. */
function PageHeader({
  className,
  size = "default",
  back,
  face,
  path,
  title,
  level = 1,
  state,
  tone = "plain",
  facts,
  action,
  tools,
  more,
  moreLabel,
  thin,
  ...props
}: PageHeaderProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const bar = React.useRef<HTMLElement>(null)
  const [isScrolled, setScrolled] = React.useState(false)
  const [room, setRoom] = React.useState<number>()
  const isSmall = size === "small"
  const isOwn = thin === undefined
  const isThin = thin ?? isScrolled
  React.useEffect(() => {
    if (!isOwn) return
    const scroller = scrollerOf(root.current!)
    const read = () => {
      const top = scroller ? scroller.scrollTop : window.scrollY
      // Two edges, so that it does not flicker between them.
      setScrolled((old) => (old ? top > 8 : top > 40))
    }
    read()
    const target = scroller ?? window
    target.addEventListener("scroll", read, { passive: true })
    return () => target.removeEventListener("scroll", read)
  }, [isOwn])
  // It keeps its room while it is thin. Otherwise the page would move under whoever scrolls it.
  // Measured before the first frame, because a browser that goes back to a page scrolls it at once.
  React.useLayoutEffect(() => {
    if (isThin) return
    const element = bar.current!
    const read = () => {
      const isMoving = element.getAnimations({ subtree: true }).some((one) => one.playState === "running")
      setRoom((old) => (isMoving ? (old ?? element.offsetHeight) : element.offsetHeight))
    }
    read()
    const size = new ResizeObserver(read)
    size.observe(element)
    element.addEventListener("transitionend", read)
    return () => {
      size.disconnect()
      element.removeEventListener("transitionend", read)
    }
  }, [isThin])
  const fold = cn(
    "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
    isThin ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
  )
  const Title = `h${level}` as "h1"
  return (
    <div
      ref={root}
      data-slot="page-header"
      data-thin={isThin ? "" : undefined}
      style={{ height: isThin ? room : undefined }}
      className="pointer-events-none @container/header sticky top-0 z-10 shrink-0"
    >
      <header
        ref={bar}
        data-thin={isThin ? "" : undefined}
        className={cn(
          "pointer-events-auto flex items-center gap-x-3 gap-y-2 bg-card px-(--space-inset) text-sm transition-[padding,box-shadow] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-thin:py-2 data-thin:shadow-raised motion-reduce:transition-none",
          isSmall
            ? "gap-x-2 py-2 @max-[22rem]/header:gap-x-1 @max-[22rem]/header:px-(--space-item)"
            : "py-4 @max-lg/header:flex-wrap @max-lg/header:items-start @max-lg/header:gap-y-3",
          className,
        )}
        {...props}
      >
        {back}
        {face && <span className="flex shrink-0">{face}</span>}
        {/* On a phone the name has the width for itself, and what can be done stands in one row below it. */}
        <div className={cn("min-w-0 flex-1", !isSmall && action && "@max-lg/header:basis-full")}>
          {path && (
            <div className={fold} inert={isThin}>
              <div className="-mx-1 min-h-0 overflow-hidden px-1 text-muted-foreground">{path}</div>
            </div>
          )}
          <div
            className={cn(
              "flex min-w-0",
              isSmall
                ? "flex-col items-start"
                : "items-baseline gap-x-3 @max-lg/header:flex-col @max-lg/header:items-start",
            )}
          >
            <Title
              className={cn(
                "max-w-full min-w-0 truncate font-medium tracking-tight transition-[font-size,line-height] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                isSmall
                  ? "text-base/5"
                  : isThin
                    ? "text-base/8"
                    : "text-2xl/9 @max-lg/header:text-[1.375rem]/7 @max-lg/header:text-balance @max-lg/header:whitespace-normal",
              )}
            >
              {title}
            </Title>
            {state && (
              <span className={cn("flex max-w-full shrink-0 items-baseline gap-1.5", isSmall && "text-xs")}>
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 -translate-y-0.5 rounded-full transition-colors duration-200 motion-reduce:transition-none",
                    tone === "waiting" ? "bg-warning" : tone === "good" ? "bg-success" : "bg-foreground/40",
                  )}
                />
                <RollingNumber
                  className={cn("min-w-0 truncate", !isSmall && !isThin && "@max-lg/header:whitespace-normal")}
                >
                  {state}
                </RollingNumber>
              </span>
            )}
          </div>
          {facts && (
            <div className={fold} aria-hidden={isThin || undefined}>
              <p className="min-h-0 truncate text-muted-foreground @max-lg/header:whitespace-normal">
                <RollingNumber>{facts}</RollingNumber>
              </p>
            </div>
          )}
        </div>
        <div className={cn("flex shrink-0 items-center gap-1", !isSmall && "@max-lg/header:contents")}>
          {action && (
            <span className={cn("flex", !isSmall && "@max-lg/header:flex-1 @max-lg/header:*:flex-1")}>{action}</span>
          )}
          {tools && <span className="flex shrink-0 items-center">{tools}</span>}
          {more && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={moreLabel} />}>
                <EllipsisIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">{more}</DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </header>
    </div>
  )
}

type PageHeaderBackProps = Omit<useRender.ComponentProps<"button">, "children" | "aria-label"> & {
  /** Says where it goes, such as "Back to messages". */
  label: string
}

/** The way back from a page. Pass render for a link, and className="md:hidden" to show it on narrow screens only. */
function PageHeaderBack({ className, label, render, ...props }: PageHeaderBackProps) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: render ? undefined : "button",
        "aria-label": label,
        className: cn(buttonVariants({ variant: "ghost", size: "icon" }), "-ms-2", className),
        children: <ChevronLeftIcon className="rtl:-scale-x-100" />,
      },
      props,
    ),
    state: { slot: "page-header-back" },
  })
}

interface PageStateProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** Where things stand, as a whole sentence, such as "Your site is ready". */
  title: string
  /** Which heading it is. A page has one of the first level. */
  level?: 1 | 2 | 3
  /** One sentence about what that means, or what comes next. */
  text?: string
  /** One to three Buttons. The first one is the main one. */
  actions?: React.ReactNode
}

/** Where the whole page stands, as a large sentence with what it means and what can be done now. When that changes, it is read out. */
function PageState({ className, title, level = 1, text, actions, ...props }: PageStateProps) {
  const Title = `h${level}` as "h1"
  return (
    <div data-slot="page-state" className={cn("@container/state min-w-0", className)} {...props}>
      <div ref={smoothHeight} role="status" className="overflow-clip">
        <Title className="text-2xl/8 font-semibold tracking-tight text-balance wrap-anywhere @lg/state:text-4xl/11">
          <RollingNumber>{title}</RollingNumber>
        </Title>
        {text && (
          <p className="max-w-prose pt-(--space-item) text-base/6 text-pretty text-muted-foreground @lg/state:text-lg/7">
            <RollingNumber>{text}</RollingNumber>
          </p>
        )}
      </div>
      {/* The place around them is for the ring of the focus. */}
      <div ref={smoothHeight} className="-m-1 overflow-clip p-1">
        {actions && (
          <div className="flex flex-wrap items-center gap-(--space-item) pt-(--space-stack) @max-xs/state:*:min-w-fit @max-xs/state:*:flex-1">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

export { PageHeader, PageHeaderBack, PageState, type PageHeaderBackProps, type PageHeaderProps, type PageStateProps }
