"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { glass } from "@/registry/sedef/lib/glass"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"

type TabBarFrameProps = React.ComponentProps<"div"> & {
  /** The TabBar. Leave it out on a page that has another menu. */
  bar?: React.ReactNode
}

/** The page with its TabBar. It fills its parent, and the page scrolls by itself under the bar. From 40rem on the bar stands at the side, and nothing on the page is built again. */
function TabBarFrame({ className, bar, children, ...props }: TabBarFrameProps) {
  return (
    <div
      data-slot="tab-bar-frame"
      className={cn("group/tabs @container/tabs relative isolate h-full min-h-0 min-w-0", className)}
      {...props}
    >
      {/* At the side the bar takes its own room, so a bar that a class hides leaves none behind. */}
      <div className="flex h-full min-h-0 min-w-0">
        <div
          data-slot="tab-bar-page"
          className={cn(
            "relative h-full min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain transition-[padding] duration-300 ease-out motion-reduce:transition-none",
            // The end of the page comes to rest above the bar.
            "group-has-data-[slot=tab-bar]/tabs:pb-[calc(var(--tab-bar)+max(var(--space-item),env(safe-area-inset-bottom)))] group-has-[[data-slot=tab-bar][data-hidden]]/tabs:pb-0",
            "[--tab-bar:4.5rem] group-has-[[data-slot=tab-bar][data-names=two]]/tabs:[--tab-bar:5.5rem] @min-[40rem]/tabs:pb-0!",
          )}
        >
          {children}
        </div>
        {bar}
      </div>
    </div>
  )
}

/** How the names stand at the bottom: on one line, on two, or only the name of the open place. */
type Names = "one" | "two" | "own"

/** A name breaks at a space, a hyphen, or a soft hyphen that the app has put into it. */
const pieces = /[^\s\u00ad-]+[\u00ad-]?/g
function widestPiece(name: HTMLElement) {
  const texts = document.createTreeWalker(name, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let widest = 0
  while (texts.nextNode()) {
    const text = texts.currentNode as Text
    for (const { index, 0: piece } of text.data.matchAll(pieces)) {
      range.setStart(text, index)
      range.setEnd(text, index + piece.length)
      widest = Math.max(widest, range.getBoundingClientRect().width)
    }
  }
  return widest
}

/** Finds out how the names fit. places changes when one of them has moved. */
function useNames() {
  const ref = React.useRef<HTMLUListElement>(null)
  const [names, setNames] = React.useState<Names>("one")
  const [places, setPlaces] = React.useState("")
  const [, again] = React.useReducer((count: number) => count + 1, 0)
  React.useLayoutEffect(() => {
    const observer = new ResizeObserver(again)
    observer.observe(ref.current!)
    document.fonts.addEventListener("loadingdone", again)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener("loadingdone", again)
    }
  }, [])
  // The names may be others each time it is drawn. What it sets are words, so it comes to rest when nothing has changed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useLayoutEffect(() => {
    const bar = ref.current!
    const all = [...bar.querySelectorAll<HTMLElement>("[data-slot=tab-bar-name]")]
    const { flexDirection, paddingLeft } = getComputedStyle(bar)
    const inset = parseFloat(paddingLeft)
    const isBelow = flexDirection === "row"
    const needed = all.reduce((sum, name) => {
      const { paddingLeft: left, paddingRight: right } = getComputedStyle(name)
      return sum + widestPiece(name) + parseFloat(left) + parseFloat(right)
    }, 0)
    const isOwn = isBelow && needed > bar.clientWidth - 2 * inset
    const isTwo = (name: HTMLElement) => name.offsetHeight > 1.5 * parseFloat(getComputedStyle(name).lineHeight)
    setNames(isOwn ? "own" : isBelow && all.some(isTwo) ? "two" : "one")
    setPlaces(
      all.map(({ parentElement: place }) => `${place!.offsetLeft} ${place!.offsetTop} ${place!.offsetHeight}`).join(),
    )
    for (const name of all) {
      // A name wider than its place stands out on both sides. The first and the last one keep clear of the round corners.
      const place = name.parentElement!
      const over = (name.offsetWidth - place.offsetWidth) / 2
      const left = place.offsetLeft - 2 * inset - over
      const right = bar.clientWidth - 2 * inset - place.offsetLeft - place.offsetWidth - over
      name.style.translate = isOwn ? `${left < 0 ? -left : Math.min(0, right)}px` : ""
    }
  })
  return { ref, names, places }
}

type TabBarProps = Omit<React.ComponentProps<"nav">, "aria-label" | "hidden"> & {
  /** Names it for screen readers, such as "Main". */
  label: string
  /** Slides away at the bottom of a phone, for a page inside one of the places. At the side of a wide screen it stays. */
  hidden?: boolean
}

/** Three to five places of an app, under the thumb. The plate lies on the open one, and goes along to the next. A name that does not fit takes two lines, and where that is not enough, only the open place shows its name. */
function TabBar({ className, label, hidden = false, children, ...props }: TabBarProps) {
  const { ref, names, places } = useNames()
  const bar = React.useCallback(
    (list: HTMLUListElement) => {
      ref.current = list
      return glass(list)
    },
    [ref],
  )
  return (
    <nav
      aria-label={label}
      data-slot="tab-bar"
      data-hidden={hidden ? "" : undefined}
      data-names={names}
      className={cn(
        // Where it does not lie, the page can be touched.
        "group/bar pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-(--space-stack) pb-[max(var(--space-item),env(safe-area-inset-bottom))] text-xs",
        "transition-[translate,opacity,visibility] duration-300 ease-out motion-reduce:transition-none",
        "@max-[40rem]/tabs:data-hidden:invisible @max-[40rem]/tabs:data-hidden:translate-y-full @max-[40rem]/tabs:data-hidden:opacity-0",
        "@min-[40rem]/tabs:relative @min-[40rem]/tabs:inset-auto @min-[40rem]/tabs:-order-1 @min-[40rem]/tabs:shrink-0 @min-[40rem]/tabs:py-(--space-stack) @min-[40rem]/tabs:ps-[max(var(--space-stack),env(safe-area-inset-left))] @min-[40rem]/tabs:pe-0",
        className,
      )}
      {...props}
    >
      <ul
        ref={bar}
        className="pointer-events-auto floating relative isolate flex w-full max-w-104 rounded-3xl p-1.5 text-popover-foreground @min-[40rem]/tabs:h-fit @min-[40rem]/tabs:w-min @min-[40rem]/tabs:min-w-20 @min-[40rem]/tabs:flex-col"
      >
        <span
          key={places}
          ref={smoothPlate}
          aria-hidden="true"
          role="presentation"
          data-slot="tab-bar-plate"
          data-under="[data-checked]"
          className="absolute -z-1 rounded-[max(0px,calc(var(--radius)*1.8-0.375rem))] bg-bed opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
        />
        {children}
      </ul>
    </nav>
  )
}

type TabBarItemProps = Omit<useRender.ComponentProps<"a">, "title"> & {
  icon: React.ReactNode
  /** The place that is open. */
  current?: boolean
  /** How much waits there, as it is shown, such as 3 or "99+". Without it, there is no mark. */
  count?: string | number
  /** Says the count in words for screen readers, such as "3 are waiting". */
  countLabel?: string
}

/** One place. It is a link. For the link of a router, pass render={<Link href="…" />}. The name is one short word. */
function TabBarItem({
  className,
  icon,
  current = false,
  count,
  countLabel,
  render,
  children,
  ...props
}: TabBarItemProps) {
  // What was counted stays in the mark until it is gone.
  const [kept, setKept] = React.useState(count)
  if (count !== undefined && count !== kept) setKept(count)
  const item = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": current ? "page" : undefined,
        className: cn(
          "group/tab relative flex min-h-13 w-full min-w-0 cursor-default flex-col items-center justify-start gap-0.5 rounded-[max(0px,calc(var(--radius)*1.8-0.375rem))] py-1.5 font-medium text-muted-foreground transition-colors duration-200 outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground motion-reduce:transition-none @min-[40rem]/tabs:min-h-15 @min-[40rem]/tabs:justify-center",
          // The plate takes the icon alone, and the name stands free below it. What can be touched stays as high.
          "group-data-[names=own]/bar:mb-4.5 group-data-[names=own]/bar:h-9 group-data-[names=own]/bar:min-h-0 group-data-[names=own]/bar:after:absolute group-data-[names=own]/bar:after:inset-x-0 group-data-[names=own]/bar:after:top-0 group-data-[names=own]/bar:after:-bottom-4.5",
          className,
        ),
        children: (
          <>
            <span className="relative grid size-6 shrink-0 place-items-center transition-[scale] duration-200 ease-out group-active/tab:scale-90 motion-reduce:transition-none [&_svg:not([class*='size-'])]:size-5.5">
              {icon}
              <span
                aria-hidden="true"
                data-slot="tab-bar-count"
                className={cn(
                  "absolute start-[calc(100%-0.375rem)] -top-1 grid h-4.5 min-w-4.5 scale-50 place-items-center rounded-pill bg-brand px-1 text-[0.6875rem]/none font-semibold whitespace-nowrap text-brand-foreground opacity-0 transition duration-200 ease-out motion-reduce:transition-none",
                  count !== undefined && "scale-100 opacity-100",
                )}
              >
                <span ref={smoothText} className="tabular-nums">
                  {kept}
                </span>
              </span>
            </span>
            <span
              data-slot="tab-bar-name"
              className="px-1 text-center transition-opacity duration-200 group-data-[names=own]/bar:pointer-events-none group-data-[names=own]/bar:absolute group-data-[names=own]/bar:top-full group-data-[names=own]/bar:pt-0.5 group-data-[names=own]/bar:whitespace-nowrap group-data-[names=own]/bar:not-group-data-checked/tab:opacity-0 motion-reduce:transition-none"
            >
              {children}
            </span>
            {count !== undefined && countLabel && <span className="sr-only">{countLabel}</span>}
          </>
        ),
        ...{ "data-slot": "tab-bar-item", "data-checked": current ? "" : undefined },
      },
      props,
    ),
  })
  // The places are as wide as each other, unless a word needs more.
  return <li className="min-w-min flex-1 group-data-[names=own]/bar:min-w-0 @min-[40rem]/tabs:flex-none">{item}</li>
}

export { TabBar, TabBarFrame, TabBarItem, type TabBarFrameProps, type TabBarItemProps, type TabBarProps }
