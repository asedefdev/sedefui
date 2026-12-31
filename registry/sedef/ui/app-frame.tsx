"use client"

import * as React from "react"
import { cn } from "cn"

import { SidebarIcon } from "@/registry/sedef/lib/icons"
import { still } from "@/registry/sedef/lib/motion"
import { usePull } from "@/registry/sedef/lib/pull"
import { Button } from "@/registry/sedef/ui/button"

type FramePart = "menu" | "page" | "panel"
interface FrameState {
  /** On a phone, the part comes into view. On a wider screen all of them are there already. */
  show: (part: FramePart) => void
  panelOpen: boolean
  setPanelOpen: (open: boolean) => void
}
const Frame = React.createContext<(FrameState & { menuLabel: string }) | null>(null)
function useFrame() {
  const frame = React.useContext(Frame)
  if (!frame) throw new Error("The parts of AppFrame must be inside it.")
  return frame
}
/** For a button somewhere in the frame that opens the panel, or brings a part into view. */
const useAppFrame = (): FrameState => useFrame()

/** All widths here are in rem, so that they follow the letters. */
const panel = { least: 18, most: 40, usual: 22, /** Pulled further in than this, it closes. */ close: 14 }
const [menuWide, menuNarrow, gap] = [15, 3.25, 0.5]
/** From here on the three stand beside each other. It is the same as @3xl. */
const wide = 48

interface AppFrameMenuLabels {
  /** The button that brings the menu, on a phone. */
  menu: string
}
interface AppFrameLabels extends AppFrameMenuLabels {
  /** Names the panel for screen readers. */
  panel: string
  /** Names the edge that people pull. */
  edge: string
}

/** What the agent needs beside the page. An app without one leaves all of it out. */
type AppFramePanelProps =
  | {
      /** Such as AppHelp or a Conversation. */
      panel: React.ReactNode
      panelOpen: boolean
      onPanelOpenChange: (open: boolean) => void
      labels: AppFrameLabels
    }
  | { panel?: undefined; panelOpen?: undefined; onPanelOpenChange?: undefined; labels: AppFrameMenuLabels }

type AppFrameProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Draws the menu, a Sidebar. It is narrow when the panel needs the room. On a phone it cannot be folded, and there is no onNarrowChange. */
  menu: (narrow: boolean, onNarrowChange: ((narrow: boolean) => void) | undefined) => React.ReactNode
  /** Which page is open. On a phone, a new one comes into view. */
  place: string
  /** The width in rem of what stands in a page. As long as it fits, no line in it breaks anew when the panel opens. */
  column?: number
  /** What page and menu lie on. wash is the light of the theme, and shows only in glass. */
  ground?: "bed" | "wash"
} & AppFramePanelProps

/**
 * Menu, page and panel on one bed. The panel takes its room from the margins first, then from the menu, and from the page last,
 * so what a person reads keeps its lines. On a phone the three lie side by side, and a finger goes from one to the next.
 */
function AppFrame({
  className,
  style,
  menu,
  panel: panelContent,
  panelOpen: isWished = false,
  onPanelOpenChange,
  place,
  column = 44,
  ground = "bed",
  labels,
  children,
  ...props
}: AppFrameProps) {
  const hasPanel = panelContent !== undefined
  const panelOpen = hasPanel && isWished
  const setPanelOpen = (open: boolean) => onPanelOpenChange?.(open)
  const track = React.useRef<HTMLDivElement>(null)
  const parts = {
    menu: React.useRef<HTMLDivElement>(null),
    page: React.useRef<HTMLDivElement>(null),
    panel: React.useRef<HTMLDivElement>(null),
  }
  const startPull = usePull()
  const [measured, setMeasured] = React.useState<number>()
  const [part, setPart] = React.useState<FramePart>("page")
  const [width, setWidth] = React.useState(panel.usual)
  const [isPulled, setIsPulled] = React.useState(false)
  /** What the person asked for. Without a wish, the menu makes room when it has to. */
  const [wish, setWish] = React.useState<"narrow" | "wide">()
  const room = measured ?? 80
  const isPhone = measured !== undefined && measured < wide
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16

  React.useLayoutEffect(() => {
    const element = track.current!
    const measure = () => setMeasured(element.clientWidth / rem())
    measure()
    const size = new ResizeObserver(measure)
    size.observe(element)
    return () => size.disconnect()
  }, [])

  const show = (next: FramePart, isSmooth = true) => {
    const [box, one] = [track.current!, parts[next].current]
    if (!isPhone || !one) return
    const space = gap * rem()
    const isRight = getComputedStyle(box).direction === "rtl"
    box.scrollTo({
      left: isRight ? one.offsetLeft + one.offsetWidth - box.clientWidth + space : one.offsetLeft - space,
      behavior: isSmooth && !still() ? "smooth" : "instant",
    })
  }

  // Whatever had the keyboard may just have gone out of view.
  const opener = React.useRef<Element>(null)
  const moveFocus = (to: FramePart) => {
    const [target, old] = [parts[to].current!, opener.current]
    if (to === "page" && old instanceof HTMLElement && target.contains(old)) old.focus({ preventScroll: true })
    else target.focus({ preventScroll: true })
  }

  // A phone begins on the page, not on the menu that lies before it.
  React.useLayoutEffect(() => {
    if (isPhone) show(panelOpen ? "panel" : "page", false)
  }, [isPhone]) // eslint-disable-line react-hooks/exhaustive-deps
  const wasOpen = React.useRef(panelOpen)
  // What has the keyboard is read before the panel becomes inert, which takes it away.
  const hadFocus = React.useRef(false)
  if (typeof document !== "undefined" && wasOpen.current !== panelOpen) {
    if (panelOpen) opener.current = document.activeElement
    else hadFocus.current ||= Boolean(parts.panel.current?.contains(document.activeElement))
  }
  React.useEffect(() => {
    if (wasOpen.current === panelOpen) return
    wasOpen.current = panelOpen
    if (isPhone) show(panelOpen ? "panel" : "page")
    else if (!panelOpen && hadFocus.current) moveFocus("page")
    hadFocus.current = false
    // The room is another one now, so a menu that was widened by hand is asked again.
    setWish((old) => (old === "wide" ? undefined : old))
  }, [panelOpen]) // eslint-disable-line react-hooks/exhaustive-deps
  const wasPlace = React.useRef(place)
  React.useEffect(() => {
    if (wasPlace.current === place) return
    wasPlace.current = place
    show("page")
  }, [place]) // eslint-disable-line react-hooks/exhaustive-deps

  const [isLeft, setIsLeft] = React.useState(false)
  React.useEffect(() => {
    if (isLeft) {
      moveFocus(part)
      setIsLeft(false)
    }
  }, [isLeft]) // eslint-disable-line react-hooks/exhaustive-deps
  const rest = React.useRef(0)
  React.useEffect(() => () => clearTimeout(rest.current), [])
  const settle = () => {
    clearTimeout(rest.current)
    rest.current = window.setTimeout(() => {
      const box = track.current
      if (!box || !isPhone) return
      const middle = box.getBoundingClientRect().left + box.clientWidth / 2
      const seen = (Object.keys(parts) as FramePart[]).find((one) => {
        const lies = parts[one].current?.getBoundingClientRect()
        return lies && lies.left <= middle && lies.right >= middle
      })
      if (!seen || seen === part) return
      setIsLeft(Boolean(parts[part].current?.contains(document.activeElement)))
      setPart(seen)
      if ((seen === "panel") === panelOpen) return
      wasOpen.current = seen === "panel"
      setPanelOpen(seen === "panel")
    }, 90)
  }

  const widest = Math.max(panel.least, Math.min(panel.most, room - menuNarrow - 30))
  const within = (value: number) => Math.max(panel.least, Math.min(widest, value))
  const panelWidth = Math.min(width, widest)
  const left = (menuWidth: number) => room - menuWidth - 3 * gap - (panelOpen ? panelWidth + gap : 0)
  const isNarrow = !isPhone && (wish ? wish === "narrow" : left(menuWide) < column + 3)
  /** Too little room beside the page, so the panel lies over it. */
  const isOver = !isPhone && left(menuNarrow) < 26

  const pull = (event: React.PointerEvent<HTMLDivElement>) => {
    const [from, unit, way] = [panelWidth, rem(), getComputedStyle(event.currentTarget).direction === "rtl" ? 1 : -1]
    let now = from
    startPull(event, {
      isPull: () => true,
      onPull: (x) => {
        now = from + (way * x) / unit
        setIsPulled(true)
        setWidth(Math.max(panel.close - 1.5, Math.min(widest, now)))
      },
      onEnd: (isMeant) => {
        setIsPulled(false)
        if (isMeant && now < panel.close) setPanelOpen(false)
        setWidth(!isMeant ? from : now < panel.close ? panel.usual : within(now))
      },
    })
  }

  return (
    <Frame value={{ show, panelOpen, setPanelOpen, menuLabel: labels.menu }}>
      {/* In the dark a bed is light. A page is only a plate on it when the bed under a whole app is dimmer than one inside a page. */}
      <div
        data-slot="app-frame"
        style={{ "--panel": `${panelWidth}rem`, "--column": `${column}rem`, ...style } as React.CSSProperties}
        className={cn(
          "@container/frame relative isolate overflow-hidden rounded-3xl bg-(--ground) text-sm [--ground:light-dark(var(--bed),color-mix(in_srgb,var(--bed)_40%,transparent))]",
          // Between the lights of the wash lies a mix of them, so that no gray shows through.
          ground === "wash" &&
            "wash bg-[color-mix(in_oklab,color-mix(in_oklab,var(--wash-1),var(--wash-2))_calc(100%*var(--on-glass,0)),var(--ground))]",
          className,
        )}
        {...props}
      >
        <div
          ref={track}
          onScroll={settle}
          data-pulled={isPulled ? "" : undefined}
          // The page beside an open menu is inert, so a tap on it arrives here.
          onClick={(event) => {
            if (isPhone && part === "menu" && event.target === event.currentTarget) show("page")
          }}
          className="group/frame relative flex h-full snap-x snap-mandatory scroll-px-2 gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain p-2 [scrollbar-width:none] @3xl/frame:overflow-hidden"
        >
          <div
            ref={parts.menu}
            tabIndex={-1}
            data-slot="app-frame-menu"
            inert={isPhone && part !== "menu"}
            className="w-[min(18rem,84%)] shrink-0 snap-start outline-hidden *:data-[slot=sidebar]:w-full *:data-[slot=sidebar]:rounded-none *:data-[slot=sidebar]:bg-transparent *:data-[slot=sidebar]:p-0 @3xl/frame:w-auto @3xl/frame:*:data-[slot=sidebar]:w-58 @3xl/frame:*:data-[slot=sidebar]:data-narrow:w-(--control-height)"
          >
            {menu(isNarrow, isPhone ? undefined : (next) => setWish(next ? "narrow" : "wide"))}
          </div>
          <div
            ref={parts.page}
            tabIndex={-1}
            data-slot="app-frame-page"
            data-help-ground=""
            inert={isPhone && part !== "page"}
            data-open={panelOpen && !isOver ? "" : undefined}
            className="relative w-full min-w-0 shrink-0 snap-center overflow-hidden rounded-2xl bg-card shadow-raised outline-hidden transition-[margin] duration-250 ease-out group-data-pulled/frame:transition-none motion-reduce:transition-none @3xl/frame:w-auto @3xl/frame:flex-1 @3xl/frame:shrink @3xl/frame:data-open:me-[calc(var(--panel)+0.5rem)]"
          >
            {children}
          </div>
          {hasPanel && (
            <div
              ref={parts.panel}
              tabIndex={-1}
              role="complementary"
              aria-label={"panel" in labels ? labels.panel : undefined}
              data-slot="app-frame-panel"
              inert={isPhone ? part !== "panel" : !panelOpen}
              data-open={panelOpen ? "" : undefined}
              // What is written in a portal of the panel comes here, too, but does not lie in it.
              onKeyDown={(event) => {
                if (
                  event.key === "Escape" &&
                  isOver &&
                  !event.defaultPrevented &&
                  event.currentTarget.contains(event.target as Node)
                )
                  setPanelOpen(false)
              }}
              className="w-full shrink-0 snap-center outline-hidden transition duration-250 ease-out group-data-pulled/frame:transition-none motion-reduce:transition-none @3xl/frame:absolute @3xl/frame:inset-y-2 @3xl/frame:end-2 @3xl/frame:z-10 @3xl/frame:w-(--panel) @3xl/frame:not-data-open:translate-x-[calc(100%+1rem)] @3xl/frame:not-data-open:opacity-0 rtl:@3xl/frame:not-data-open:-translate-x-[calc(100%+1rem)]"
            >
              <div
                className={cn(
                  "h-full overflow-hidden rounded-2xl bg-card transition-shadow duration-300 motion-reduce:transition-none",
                  isOver ? "shadow-float" : "shadow-raised",
                )}
              >
                {panelContent}
              </div>
              <div
                role="separator"
                aria-orientation="vertical"
                tabIndex={0}
                aria-label={"edge" in labels ? labels.edge : undefined}
                aria-valuemin={panel.least}
                aria-valuemax={Math.round(widest)}
                aria-valuenow={Math.round(panelWidth)}
                onPointerDown={pull}
                onKeyDown={(event) => {
                  const way = { ArrowLeft: 1, ArrowRight: -1 }[event.key]
                  if (!way) return
                  event.preventDefault()
                  setWidth(
                    within(panelWidth + way * (getComputedStyle(event.currentTarget).direction === "rtl" ? -2 : 2)),
                  )
                }}
                className="group/edge absolute inset-y-0 -start-3 hidden w-4 cursor-col-resize touch-none place-items-center outline-hidden select-none @3xl/frame:grid"
              >
                <span
                  aria-hidden="true"
                  className="h-10 w-1 rounded-full bg-foreground/20 opacity-0 transition duration-200 group-hover/edge:opacity-100 group-focus-visible/edge:h-16 group-focus-visible/edge:bg-foreground group-focus-visible/edge:opacity-100 group-data-pulled/frame:h-16 group-data-pulled/frame:bg-foreground/50 group-data-pulled/frame:opacity-100 motion-reduce:transition-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Frame>
  )
}

type AppPageProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  /** One sentence under the title. */
  note?: React.ReactNode
  /** What people can do here, at the end of the title. */
  actions?: React.ReactNode
  /** The level of the title. */
  heading?: "h1" | "h2"
}

/** One page: its name and what can be done stay on top, and its content scrolls under them in a column that keeps its width. Give it a key, so that another page begins at its top. */
function AppPage({ className, title, note, actions, heading: Heading = "h1", children, ...props }: AppPageProps) {
  const { show, menuLabel } = useFrame()
  return (
    <div
      data-slot="app-page"
      className={cn("relative h-full overflow-y-auto [scrollbar-gutter:stable]", className)}
      {...props}
    >
      <div className="sticky top-0 z-10 bg-card px-(--space-inset)">
        <div className="mx-auto flex h-[calc(var(--control-height)+1.75rem)] max-w-(--column) items-center gap-(--space-item)">
          <Button
            variant="ghost"
            size="icon"
            aria-label={menuLabel}
            className="-ms-1 @3xl/frame:hidden"
            onClick={() => show("menu")}
          >
            <SidebarIcon />
          </Button>
          <Heading className="min-w-0 truncate text-lg font-semibold tracking-tight">{title}</Heading>
          <div className="ms-auto flex shrink-0 items-center gap-(--space-item)">{actions}</div>
        </div>
      </div>
      <div className="px-(--space-inset) pb-10 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
        <div className="mx-auto flex max-w-(--column) flex-col gap-(--space-section)">
          {note && <p className="text-pretty text-muted-foreground">{note}</p>}
          {children}
        </div>
      </div>
    </div>
  )
}

export {
  AppFrame,
  AppPage,
  useAppFrame,
  type AppFrameLabels,
  type AppFrameMenuLabels,
  type AppFrameProps,
  type AppPageProps,
}
