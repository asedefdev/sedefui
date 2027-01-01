"use client"

import * as React from "react"
import { CheckboxGroup } from "@base-ui/react/checkbox-group"
import { Collapsible } from "@base-ui/react/collapsible"
import { cn } from "cn"

import {
  ArrowDownIcon,
  BotIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  MinusIcon,
  SearchIcon,
  TriangleAlertIcon,
  XIcon,
} from "@/registry/sedef/lib/icons"
import { smoothHeight, smoothList, smoothPlate, smoothText, still } from "@/registry/sedef/lib/motion"
import { type Act, useOnce } from "@/registry/sedef/lib/use-once"
import { Blocked, BlockedReason } from "@/registry/sedef/ui/blocked"
import { Button } from "@/registry/sedef/ui/button"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/sedef/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/registry/sedef/ui/radio-group"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Where the decision stands. After "failed" the person can decide again. */
type DecisionState = "waiting" | "sending" | "approved" | "declined" | "answered" | "expired" | "failed"

/** Whether the person can still decide. */
const isOpen = (state: DecisionState) => state === "waiting" || state === "failed"
const isSettled = (state: DecisionState) => !isOpen(state) && state !== "sending"

const Decision = React.createContext<{ state: DecisionState; titleId: string } | null>(null)
/** The queue names its buttons after the card, so it chooses the id of the title. */
const TitleId = React.createContext<string | undefined>(undefined)

function useDecision() {
  const decision = React.useContext(Decision)
  if (!decision) throw new Error("The parts of DecisionCard must be inside it.")
  return decision
}

type DecisionCardProps = React.ComponentProps<"div"> & {
  /** "approve" when the agent wants to do something, "choose" when it asks something. */
  kind: "approve" | "choose"
  state: DecisionState
} & (
    | {
        /** Once it is decided, only one line of it stays. A click on the line shows the rest. For a conversation with many decisions. */
        compact: true
        /** Says what a click on the line does, for screen readers, such as "Show the decision". */
        openLabel: string
        closeLabel: string
      }
    | { compact?: false; openLabel?: undefined; closeLabel?: undefined }
  )

/** Its title. Of a card that is only a line, the line. */
const focusOn = (card: HTMLElement) =>
  (
    card.querySelector<HTMLElement>("[data-slot=decision-fold]") ??
    card.querySelector<HTMLElement>("[data-slot=decision-title]")
  )?.focus()

/** One decision. Takes kind and state. A decided card stays, and shows its outcome. With compact it becomes one line, which opens again. */
function DecisionCard({
  className,
  kind,
  state,
  compact = false,
  openLabel,
  closeLabel,
  children,
  ...props
}: DecisionCardProps) {
  const root = React.useRef<HTMLDivElement | null>(null)
  const ownId = React.useId()
  const titleId = React.useContext(TitleId) ?? ownId

  // The buttons go away with the decision. Whoever used them goes on to the next card that waits.
  const before = React.useRef(state)
  React.useLayoutEffect(() => {
    const decided = !isSettled(before.current) && isSettled(state)
    before.current = state
    const card = root.current!
    if (!decided || !card.contains(document.activeElement)) return
    const cards = [
      ...(card.closest("[data-slot=decision-queue]") ?? document).querySelectorAll<HTMLElement>(
        "[data-slot=decision-card]",
      ),
    ]
    const at = cards.indexOf(card)
    const next =
      [...cards.slice(at + 1), ...cards.slice(0, at)].find((other) => other.dataset.state === "waiting") ?? card
    focusOn(next)
  }, [state])

  // Whatever becomes of it next is a new line, which nobody has opened.
  const [openedAs, setOpenedAs] = React.useState<DecisionState>()
  const isLine = compact && isSettled(state)
  const isFolded = isLine && openedAs !== state

  const [ref] = React.useState(() => (element: HTMLDivElement | null) => {
    root.current = element
    return smoothHeight(element)
  })
  return (
    <Decision value={{ state, titleId }}>
      <div
        ref={ref}
        role="group"
        aria-labelledby={titleId}
        data-slot="decision-card"
        data-kind={kind}
        data-state={state}
        data-settled={isSettled(state) ? "" : undefined}
        data-line={isLine ? "" : undefined}
        data-folded={isFolded ? "" : undefined}
        data-agent-mark={state === "waiting" ? "on" : "off"}
        className={cn(
          "group/decision grid w-full min-w-0 grid-cols-1 content-start rounded-2xl bg-card p-(--space-section) text-sm text-card-foreground shadow-raised transition duration-300 *:mt-(--space-stack) [&>:first-child]:mt-0 data-settled:bg-[color-mix(in_srgb,var(--foreground)_4%,var(--background))] data-settled:shadow-none motion-reduce:transition-none",
          isLine && line,
          className,
        )}
        {...props}
      >
        {children}
        {isLine && (
          <button
            type="button"
            data-slot="decision-fold"
            aria-expanded={!isFolded}
            aria-describedby={titleId}
            onClick={() => setOpenedAs(isFolded ? state : undefined)}
            className="relative col-start-1 row-start-1 -mx-(--space-section) mt-[calc(var(--space-stack)*-1)]! -mb-(--space-stack) flex cursor-default items-center justify-end rounded-[inherit] pe-(--space-section) text-muted-foreground transition outline-hidden hover:bg-foreground/4 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
          >
            {/* The card follows the change of these words, and glides to its new height. */}
            <span className="sr-only">{isFolded ? openLabel : closeLabel}</span>
            {/* As wide as the words of the outcome. Where they need the whole card, the arrow goes up to the mark. */}
            <span className="@container/fold flex flex-1 items-center justify-end self-stretch ps-[calc(var(--space-section)+var(--icon-size)+0.625rem)]">
              <ChevronDownIcon
                className={cn(
                  "size-(--icon-size) shrink-0 transition-transform duration-200 motion-reduce:transition-none @max-[8rem]/fold:mt-[calc(var(--space-stack)+(1.5rem-var(--icon-size))/2)] @max-[8rem]/fold:self-start",
                  !isFolded && "rotate-180",
                )}
              />
            </span>
          </button>
        )}
      </div>
    </Decision>
  )
}

/** The line stays where it is, and the rest of the card opens below it. The buttons are gone for good, and need no room. */
const line = cn(
  "overflow-clip pt-(--space-stack) data-folded:pb-(--space-stack)",
  "*:transition-opacity *:duration-200 motion-reduce:*:transition-none data-folded:*:not-data-[slot=decision-fold]:not-data-[slot=decision-outcome]:hidden *:data-[slot=decision-actions]:hidden starting:*:not-data-[slot=decision-outcome]:opacity-0",
)

interface DecisionAgentProps {
  className?: string
  /** Its own Avatar with kind agent, the same as everywhere in the app. It takes the place of the round mark. */
  face?: React.ReactNode
  /** The picture in the round mark of an agent without a face. A small robot by default. */
  icon?: React.ReactNode
  /** What it is about, in a word or two below the name, such as "Shopping". It wants a larger face, such as an Avatar with size lg. */
  topic?: React.ReactNode
  topicIcon?: React.ReactNode
  /** Stands at the end, such as "2 minutes ago" or "Expires in 1 hour". */
  aside?: React.ReactNode
  /** The name of the agent. */
  children: React.ReactNode
}

/** Who asks. Comes first in the card. Its face, or a mark in the color of the brand, steps back once a person has decided. */
function DecisionAgent({ className, face, icon, topic, topicIcon, aside, children }: DecisionAgentProps) {
  return (
    <div data-slot="decision-agent" className={cn("flex min-w-0 flex-wrap items-center gap-x-2.5 text-sm", className)}>
      {face ? (
        <span
          aria-hidden="true"
          className="flex shrink-0 transition-opacity duration-300 group-data-settled/decision:opacity-60 motion-reduce:transition-none"
        >
          {face}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground transition-colors duration-300 group-data-settled/decision:bg-foreground/10 group-data-settled/decision:text-muted-foreground motion-reduce:transition-none [&_svg]:size-(--icon-size)",
            topic ? "size-[calc(var(--control-height)+0.5rem)]" : "size-[calc(var(--mark-size)+0.625rem)]",
          )}
        >
          {icon ?? <BotIcon />}
        </span>
      )}
      <span className="flex min-w-0 flex-1 basis-[min(100%,5em)] flex-col">
        <span className="truncate font-medium">{children}</span>
        {topic && (
          <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground [&>svg]:size-(--icon-size) [&>svg]:shrink-0">
            {topicIcon}
            <span className="truncate">{topic}</span>
          </span>
        )}
      </span>
      {aside && <RollingNumber className="ms-auto shrink-0 text-muted-foreground">{aside}</RollingNumber>}
    </div>
  )
}

/** What the agent wants, or what it asks. */
function DecisionTitle({ className, level = 3, ...props }: React.ComponentProps<"h3"> & { level?: 2 | 3 | 4 | 5 | 6 }) {
  const { titleId } = useDecision()
  const Heading = `h${level}` as const
  return (
    <Heading
      ref={smoothText}
      id={titleId}
      tabIndex={-1}
      data-slot="decision-title"
      className={cn(
        "w-fit rounded-sm text-[calc(var(--text-sm)*1.43)]/[1.4] font-semibold tracking-tight text-balance wrap-anywhere transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** Why the agent wants it. */
function DecisionReason({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="decision-reason"
      className={cn(
        "mt-1! text-[calc(var(--text-sm)+0.0625rem)]/relaxed text-pretty wrap-anywhere text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

interface DecisionItemProps {
  className?: string
  /** The address of a picture of it. When it cannot be loaded, the icon stands in its place. */
  picture?: string
  icon?: React.ReactNode
  /** For an appointment, a leaf of the calendar in the place of the picture. */
  date?: { month: string; day: string }
  /** What tells it apart from others like it, such as "White, 710 ml". */
  detail?: React.ReactNode
  /** "danger" when it will be gone afterwards. */
  tone?: "default" | "danger"
  children: React.ReactNode
}

/** The one thing it is about, such as what will be bought: its picture, its name and a detail. */
function DecisionItem({ className, picture, icon, date, detail, tone = "default", children }: DecisionItemProps) {
  const [missing, setMissing] = React.useState<string>()
  const tile = "grid size-[calc(var(--control-height)+1.25rem)] shrink-0 place-items-center rounded-xl bg-bed"
  return (
    <div
      data-slot="decision-item"
      className={cn(
        "mt-(--space-inset)! flex min-w-0 flex-wrap items-center gap-x-(--space-stack) gap-y-(--space-item)",
        className,
      )}
    >
      {picture !== undefined && picture !== missing ? (
        <img
          // In a card that is folded it is not even loaded. It stands before src, or the browser would not wait.
          loading="lazy"
          src={picture}
          alt=""
          draggable={false}
          className={cn(tile, "object-cover")}
          onError={() => setMissing(picture)}
          // It may have failed before React was there.
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) setMissing(picture)
          }}
        />
      ) : date ? (
        <span className={cn(tile, "content-center text-center")}>
          <span className="text-xs/none text-muted-foreground">{date.month}</span>{" "}
          <span className="mt-1 text-[calc(var(--text-sm)*1.43)]/none font-semibold">{date.day}</span>
        </span>
      ) : (
        icon && (
          <span
            aria-hidden="true"
            className={cn(
              tile,
              "[&_svg]:size-[calc(var(--icon-size)*1.5)]",
              tone === "danger" && "bg-destructive/10 text-destructive",
            )}
          >
            {icon}
          </span>
        )
      )}
      <span className="flex min-w-0 flex-1 basis-[min(100%,5em)] flex-col gap-0.5 wrap-anywhere">
        <span ref={smoothText} className="font-medium">
          {children}
        </span>
        {detail !== undefined && (
          <span ref={smoothText} className="text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
    </div>
  )
}

/** What a person needs to know to decide, as names and values, such as the amount and the day. */
function DecisionFacts({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="decision-facts"
      className={cn("mt-(--space-inset)! flex min-w-0 flex-col gap-(--space-item)", className)}
      {...props}
    />
  )
}

interface DecisionFactProps {
  className?: string
  name: React.ReactNode
  /** The one that decides, such as the total. It stands last, and larger. */
  strong?: boolean
  /** Its value. */
  children: React.ReactNode
}

/** One line of DecisionFacts. strong is for the one that decides, such as the total. */
function DecisionFact({ className, name, strong = false, children }: DecisionFactProps) {
  return (
    <div
      data-slot="decision-fact"
      className={cn(
        // A value that does not fit beside its name goes below it, and still ends where the others do.
        "flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 wrap-anywhere",
        strong && "order-last mt-(--space-item) text-[calc(var(--text-sm)*1.43)]/[1.4] font-semibold tracking-tight",
        className,
      )}
    >
      <dt className={cn("max-w-full", !strong && "text-muted-foreground")}>{name}</dt>
      <dd ref={smoothText} className="ms-auto max-w-full text-end">
        {children}
      </dd>
    </div>
  )
}

/** One sentence that a person must not miss, such as that it cannot be undone. */
function DecisionNote({
  className,
  tone = "warning",
  children,
  ...props
}: React.ComponentProps<"p"> & { tone?: "warning" | "danger" }) {
  return (
    <p
      data-slot="decision-note"
      data-tone={tone}
      className={cn("mt-(--space-inset)! flex min-w-0 items-start gap-2 font-medium wrap-anywhere", className)}
      {...props}
    >
      <TriangleAlertIcon
        className={cn(
          "mt-[calc((1lh-var(--icon-size))/2)] size-(--icon-size) shrink-0",
          tone === "danger" ? "text-destructive" : "text-warning",
        )}
      />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

interface DecisionDetailsProps {
  className?: string
  /** Where it goes, such as the name of the site. It is never cut, because the end of a long address says whose it is. */
  source?: string
  /** What a click shows, such as "Details". It is the title of the window, too. */
  label: string
  closeLabel: string
  /** All of it, such as the form that will be sent. */
  children: React.ReactNode
}

/** A row that says where it goes, and opens all that will be sent. It stays open when the decision comes from elsewhere. */
function DecisionDetails({ className, source, label, closeLabel, children }: DecisionDetailsProps) {
  const row = React.useRef<HTMLButtonElement>(null)
  return (
    <Dialog>
      <DialogTrigger
        ref={row}
        data-slot="decision-details"
        className={cn(
          "-mx-(--space-item) flex min-h-(--control-height) min-w-0 cursor-default flex-wrap items-center gap-x-4 rounded-lg px-(--space-item) py-1 text-start transition outline-hidden hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          className,
        )}
      >
        {source !== undefined && (
          <bdi dir="ltr" className="min-w-0 flex-1 basis-[min(100%,7em)] text-start wrap-anywhere">
            {source}
          </bdi>
        )}
        <span className="ms-auto flex shrink-0 items-center gap-1 text-muted-foreground first:ms-0 first:grow first:justify-between">
          {label}
          <ChevronRightIcon className="size-(--icon-size) rtl:-scale-x-100" />
        </span>
      </DialogTrigger>
      <DialogContent
        closeLabel={closeLabel}
        className="max-w-xl"
        // Its row may have gone into the line of a decided card meanwhile.
        finalFocus={() => {
          const card = row.current?.closest<HTMLElement>("[data-slot=decision-card]")
          return card?.dataset.folded === undefined
            ? true
            : (card.querySelector<HTMLElement>("[data-slot=decision-fold]") ?? true)
        }}
      >
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          {source !== undefined && (
            <DialogDescription className="wrap-anywhere">
              <bdi dir="ltr">{source}</bdi>
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogBody className="flex flex-col gap-(--space-stack) pb-(--space-section)">{children}</DialogBody>
      </DialogContent>
    </Dialog>
  )
}

/** What will be different afterwards. */
function DecisionChanges({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="decision-changes"
      className={cn(
        "mt-(--space-inset)! flex min-w-0 flex-col gap-[calc(var(--space-item)+0.125rem)] wrap-anywhere tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

interface DecisionChangeProps {
  className?: string
  icon?: React.ReactNode
  /** Shows it at the end of the line, such as the people it is about or the old and the new value. */
  aside?: React.ReactNode
  children: React.ReactNode
}

/** One line of DecisionChanges. */
function DecisionChange({ className, icon, aside, children }: DecisionChangeProps) {
  return (
    <div
      data-slot="decision-change"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 [&>svg]:size-(--icon-size) [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className,
      )}
    >
      {icon}
      <span ref={smoothText} className="min-w-0 grow basis-24">
        {children}
      </span>
      {aside && (
        <span ref={smoothText} className="flex shrink-0 items-center gap-1.5">
          {aside}
        </span>
      )}
    </div>
  )
}

/** Characters that nobody sees, but that hide or turn around the ones beside them. A text could read as something else than what is sent. */
const unseen =
  /([\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2060\u2066-\u2069\ufeff\u{e0000}-\u{e007f}])/gu

interface DecisionContentProps {
  className?: string
  /** Names it for screen readers, such as "The email". */
  label: string
  /** Letters of one width, for a command or for code. */
  code?: boolean
  /** For a message to a person. It looks like one, and stands on the side of whoever writes. */
  bubble?: boolean
  /** Stands over the end as long as there is more to read, such as "More". It goes on by one page. */
  moreLabel: string
  /** Exactly what will be sent or run. It is shown as plain text, never as a link, as formatting or as HTML. */
  children: string
}

/** The thing itself that will be sent or run, so that nobody has to trust what the agent says about it. */
function DecisionContent({
  className,
  label,
  code = false,
  bubble = false,
  moreLabel,
  children,
}: DecisionContentProps) {
  const view = React.useRef<HTMLDivElement>(null)
  const [isLong, setIsLong] = React.useState(false)
  const [hasMore, setHasMore] = React.useState(false)
  React.useLayoutEffect(() => {
    const element = view.current!
    const look = () => {
      setIsLong(element.scrollHeight - element.clientHeight > 1)
      const more = element.scrollHeight - element.scrollTop - element.clientHeight > 4
      setHasMore(more)
      // The button goes away at the end. Whoever used it goes on in the text.
      if (!more && element.nextElementSibling === document.activeElement) element.focus({ preventScroll: true })
    }
    look()
    element.addEventListener("scroll", look, { passive: true })
    const size = new ResizeObserver(look)
    size.observe(element)
    size.observe(element.firstElementChild!)
    return () => {
      size.disconnect()
      element.removeEventListener("scroll", look)
    }
  }, [])
  return (
    <div
      data-slot="decision-content"
      className={cn(
        "relative min-w-0 overflow-hidden rounded-xl bg-bed",
        bubble && "w-fit max-w-[92%] justify-self-end rounded-2xl rounded-ee-md",
        className,
      )}
    >
      {/* Its height cuts a line in half, so that even without the button it looks as if it goes on. */}
      <div
        ref={view}
        role="region"
        aria-label={label}
        tabIndex={isLong ? 0 : undefined}
        className="relative max-h-[calc(10.5lh+var(--space-inset))] overflow-y-auto overscroll-contain rounded-[inherit] text-sm/relaxed transition outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
      >
        <div
          dir={code ? "ltr" : undefined}
          className={cn(
            "p-(--space-inset) whitespace-pre-wrap wrap-anywhere [unicode-bidi:plaintext]",
            code && "font-mono text-[0.8125rem]/relaxed",
            bubble && "px-(--space-stack) py-(--space-item)",
            isLong && "pb-[calc(var(--space-inset)+var(--control-height-sm))]",
          )}
        >
          {children
            .replace(/\r\n/g, "\n")
            .split(unseen)
            .map((piece, index) =>
              index % 2 === 0 ? (
                piece
              ) : (
                <span
                  key={index}
                  data-slot="decision-unseen"
                  className="mx-px rounded-sm bg-bed-hover px-1 font-mono text-[0.75em] text-foreground"
                >
                  U+{piece.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}
                </span>
              ),
            )}
        </div>
      </div>
      <Button
        size="sm"
        variant="secondary"
        data-slot="decision-more"
        inert={!hasMore}
        onClick={() =>
          view.current!.scrollBy({ top: view.current!.clientHeight * 0.8, behavior: still() ? "auto" : "smooth" })
        }
        className={cn(
          "absolute end-(--space-item) bottom-(--space-item) bg-plate shadow-raised transition duration-200 hover:bg-plate motion-reduce:transition-none",
          !hasMore && "translate-y-2 opacity-0",
        )}
      >
        {moreLabel}
        <ArrowDownIcon />
      </Button>
    </div>
  )
}

interface DecisionPictureProps {
  className?: string
  /** Without it nothing is drawn. */
  src?: string
  /** Says what it shows, such as "The screen of the bot". It is the title of the large picture, too. */
  alt: string
  /** Says what a click does, for screen readers, such as "Enlarge". */
  openLabel: string
  closeLabel: string
  /** Stands in its place when it cannot be loaded, such as "The picture could not be loaded". */
  missingLabel: string
}

/** What the agent sees at this moment. A click makes it large, and on a small screen it can be moved around. */
function DecisionPicture({ className, src, alt, openLabel, closeLabel, missingLabel }: DecisionPictureProps) {
  const [missing, setMissing] = React.useState<string>()
  // The large one opens at the place that was touched.
  const place = React.useRef([0, 0])
  const show = (picture: HTMLImageElement | null) => {
    const view = picture?.parentElement
    if (!view) return
    view.scrollLeft = place.current[0]! * picture.offsetWidth - view.clientWidth / 2
    view.scrollTop = place.current[1]! * picture.offsetHeight - view.clientHeight / 2
  }
  if (!src) return null
  if (missing === src)
    return (
      <p
        data-slot="decision-picture"
        data-missing=""
        className={cn(
          "flex min-w-0 items-center gap-2.5 rounded-xl bg-bed px-(--space-inset) py-(--space-item) text-muted-foreground",
          className,
        )}
      >
        <TriangleAlertIcon className="size-(--icon-size) shrink-0" />
        <span className="min-w-0 wrap-anywhere">{missingLabel}</span>
      </p>
    )
  return (
    <Dialog>
      <DialogTrigger
        data-slot="decision-picture"
        onClick={({ currentTarget, clientX, clientY, detail }) => {
          const box = currentTarget.getBoundingClientRect()
          place.current = detail === 0 ? [0, 0] : [(clientX - box.x) / box.width, (clientY - box.y) / box.height]
        }}
        className={cn(
          "group/picture relative block w-full min-w-0 cursor-default rounded-[calc(var(--radius)*1.25+var(--plate-inset))] bg-bed p-(--plate-inset) transition outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          className,
        )}
      >
        <img
          loading="lazy"
          src={src}
          alt={alt}
          draggable={false}
          className="aspect-8/5 w-full rounded-[calc(var(--radius)*1.25)] object-contain"
          onError={() => setMissing(src)}
          // It may have failed before React was there.
          ref={(picture) => {
            if (picture?.complete && picture.naturalWidth === 0) setMissing(src)
          }}
        />
        <span className="sr-only">{openLabel}</span>
        <span
          aria-hidden="true"
          className="absolute end-(--space-item) bottom-(--space-item) grid size-(--control-height-sm) place-items-center rounded-full bg-plate text-foreground shadow-raised"
        >
          <SearchIcon className="size-(--icon-size)" />
        </span>
      </DialogTrigger>
      <DialogContent closeLabel={closeLabel} className="max-w-7xl">
        <DialogHeader>
          <DialogTitle className="text-base">{alt}</DialogTitle>
        </DialogHeader>
        <DialogBody
          role="region"
          aria-label={alt}
          tabIndex={0}
          dir="ltr"
          className="mx-(--space-stack) mt-(--space-stack) mb-(--space-stack) overflow-auto overscroll-contain rounded-xl bg-bed p-0"
        >
          <img
            ref={show}
            src={src}
            alt=""
            draggable={false}
            className="aspect-8/5 w-full max-w-none min-w-240 object-contain"
          />
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

interface DecisionOptionsProps {
  className?: string
  /** Lets the person choose several. */
  multiple?: boolean
  /** hint is one word beside the label, such as "Recommended". */
  options: { value: string; label: string; description?: string; hint?: string }[]
  value: string[]
  onValueChange: (value: string[]) => void
}

/** The answers to a question. One can be chosen, or several with multiple. Preselect what the agent recommends and say so in hint. */
function DecisionOptions({ className, multiple = false, options, value, onValueChange }: DecisionOptionsProps) {
  const { state, titleId } = useDecision()
  const id = React.useId()
  const disabled = !isOpen(state)
  const Item = multiple ? Checkbox : RadioGroupItem
  const items = options.map((option, index) => (
    <label
      key={option.value}
      className={cn(
        "group/option relative flex min-w-0 items-start gap-3 rounded-lg px-(--space-stack) py-[calc(var(--space-item)*1.25)] transition duration-200 has-data-disabled:pointer-events-none motion-reduce:transition-none",
        // Several choices next to each other grow into one bed.
        multiple &&
          "transition has-data-checked:bg-bed motion-reduce:transition-none not-has-data-checked:hover:bg-foreground/4 has-data-checked:[&:has(+label_[data-checked])]:rounded-b-none [label:has([data-checked])+&]:has-data-checked:rounded-t-none",
      )}
    >
      <Item
        value={option.value}
        aria-labelledby={`${id}-${index}`}
        aria-describedby={
          [option.hint && `${id}-${index}-hint`, option.description && `${id}-${index}-more`]
            .filter(Boolean)
            .join(" ") || undefined
        }
        // The plate shows a single choice. Its mark lies over the whole row and only takes the focus, so a fill would dim the plate.
        className={cn(
          "data-disabled:opacity-100",
          multiple
            ? "mt-px"
            : "pointer-events-none absolute inset-0 size-auto rounded-lg bg-transparent transition *:hidden data-checked:bg-transparent motion-reduce:transition-none",
        )}
      />
      <span className="flex min-w-0 grow flex-col gap-0.5 wrap-anywhere">
        <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
          <span id={`${id}-${index}`} className="font-medium">
            {option.label}
          </span>
          {option.hint && (
            <span
              id={`${id}-${index}-hint`}
              className="text-xs font-medium text-muted-foreground transition group-has-data-checked/option:text-foreground/80 motion-reduce:transition-none"
            >
              {option.hint}
            </span>
          )}
        </span>
        {option.description && (
          <span
            id={`${id}-${index}-more`}
            className="text-muted-foreground transition group-has-data-checked/option:text-foreground/80 motion-reduce:transition-none"
          >
            {option.description}
          </span>
        )}
      </span>
    </label>
  ))
  const plate = (
    <span
      ref={smoothPlate}
      aria-hidden="true"
      data-under="label:has([data-checked])"
      className="nacre absolute -z-1 rounded-lg bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
    />
  )
  const shared = {
    "data-slot": "decision-options",
    "aria-labelledby": titleId,
    disabled,
    className: cn(
      "flex w-auto min-w-0 flex-col",
      !multiple && "relative isolate gap-0 rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset)",
      className,
    ),
  }
  return multiple ? (
    <CheckboxGroup {...shared} value={value} onValueChange={onValueChange}>
      {items}
    </CheckboxGroup>
  ) : (
    <RadioGroup {...shared} value={value[0] ?? null} onValueChange={(next) => onValueChange([next as string])}>
      {plate}
      {items}
    </RadioGroup>
  )
}

interface DecisionScopeProps {
  className?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Says how to take it back. Shown while it is on. */
  undo: string
  /** What it covers, such as "Do not ask again in this conversation". */
  children: React.ReactNode
}

/** Lets the agent go on without asking. Only for apps that allow it, and never on by itself. */
function DecisionScope({ className, checked, onCheckedChange, undo, children }: DecisionScopeProps) {
  const { state } = useDecision()
  const id = React.useId()
  return (
    <div data-slot="decision-scope" className={cn("flex min-w-0 flex-wrap items-start gap-x-3", className)}>
      <label className="flex min-w-0 items-start gap-2.5">
        <Checkbox
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={!isOpen(state)}
          aria-labelledby={id}
          aria-describedby={`${id}-undo`}
          className="mt-px"
        />
        <span id={id} className="min-w-0 wrap-anywhere">
          {children}
        </span>
      </label>
      <span
        id={`${id}-undo`}
        data-on={checked ? "" : undefined}
        // Where it does not fit beside the words, it opens a line of its own.
        className="invisible grid min-w-0 grid-rows-[0fr] wrap-anywhere text-muted-foreground opacity-0 transition-[grid-template-rows,opacity,visibility] duration-200 data-on:visible data-on:grid-rows-[1fr] data-on:opacity-100 motion-reduce:transition-none"
      >
        <span className="min-h-0 overflow-hidden">{undo}</span>
      </span>
    </div>
  )
}

type DecisionActionsProps = {
  className?: string
  /** Says what happens, such as "Send 3 emails". */
  confirmLabel: string
  /** When it returns a promise, the button waits for it. A rejected one lets the person decide again. */
  onConfirm: Act
  /** Why the person cannot confirm yet, such as "Choose a language first". While it is set, the button says so and does nothing else. */
  blockedReason?: string
  /** Two buttons that stand apart and are easy to touch, the one that confirms wider. For the one card that a person has to look at now. */
  large?: boolean
  /** It cannot be undone, or something is lost. The button that confirms is red. */
  danger?: boolean
} & ({ declineLabel: string; onDecline: Act } | { declineLabel?: undefined; onDecline?: undefined })

/** The outcome is shown in the same place, so both lie in the last row. */
const last =
  "col-start-1 row-start-20 transition-[opacity,visibility] duration-200 data-hidden:invisible data-hidden:opacity-0 motion-reduce:transition-none"

/** The buttons. confirmLabel says what happens. large makes them easy to touch, and danger is for what cannot be undone. A double click decides once. When onConfirm returns a promise, the button waits for it, so let the promise end once the new state is there. blockedReason says why the person cannot confirm yet. */
function DecisionActions({
  className,
  confirmLabel,
  onConfirm,
  blockedReason,
  large = false,
  danger = false,
  declineLabel,
  onDecline,
}: DecisionActionsProps) {
  const { state } = useDecision()
  const [chosen, setChosen] = React.useState<"confirm" | "decline">("confirm")
  const [running, run] = useOnce()
  // The second of two quick clicks must not even look chosen.
  const decide = (choice: typeof chosen, act: Act) =>
    run(() => {
      setChosen(choice)
      return act()
    })
  const waits = running || state === "sending"
  const size = large ? "lg" : "default"
  return (
    <div
      data-slot="decision-actions"
      data-hidden={isSettled(state) ? "" : undefined}
      className={cn(
        "mt-(--space-section)! flex flex-wrap self-center rounded-[calc(var(--radius)+var(--plate-inset))] group-data-[state=failed]/decision:mt-3! *:grow",
        // Words that need more than the whole row go on in a second line. Until then a button is as wide as they are.
        "*:min-w-fit *:wrap-break-word",
        large
          ? "gap-(--space-item) *:[--height:calc(var(--control-height)+0.75rem)]"
          : cn("*:[--height:var(--control-height)]", onDecline && "bg-bed p-(--plate-inset)"),
        last,
        className,
      )}
    >
      {onDecline && (
        <Button
          variant={large ? "secondary" : "ghost"}
          size={size}
          pending={waits && chosen === "decline"}
          disabled={waits}
          onClick={() => decide("decline", onDecline)}
        >
          {declineLabel}
        </Button>
      )}
      <Blocked
        when={blockedReason !== undefined && !waits && !isSettled(state)}
        render={
          <Button
            size={size}
            pending={waits && chosen === "confirm"}
            disabled={waits}
            onClick={() => decide("confirm", onConfirm)}
            className={cn(
              large && "basis-1/2",
              danger &&
                "bg-[oklch(from_var(--destructive)_0.51_0.165_h)] text-white hover:bg-[oklch(from_var(--destructive)_0.45_0.155_h)]",
            )}
          >
            <RollingNumber>{confirmLabel}</RollingNumber>
          </Button>
        }
      >
        <BlockedReason>{blockedReason}</BlockedReason>
      </Blocked>
    </div>
  )
}

const outcomeIcon = {
  approved: CheckIcon,
  answered: CheckIcon,
  declined: XIcon,
  expired: MinusIcon,
  failed: TriangleAlertIcon,
}
const outcomeColor = {
  approved: "bg-brand text-brand-foreground",
  answered: "bg-brand text-brand-foreground",
  declined: "bg-foreground/10 text-foreground",
  expired: "bg-foreground/10 text-foreground",
  failed: "bg-destructive text-background",
}

interface DecisionOutcomeProps extends React.ComponentProps<"p"> {
  /** What it was about, such as the name of the thing. A card that is only a line needs it. */
  aside?: React.ReactNode
  /** When it was decided. */
  time?: React.ReactNode
}

/** What came of it. It takes the place of the buttons. After "failed" they stay, so that the person can try again. */
function DecisionOutcome({ className, aside, time, children, ...props }: DecisionOutcomeProps) {
  const { state } = useDecision()
  const ended = state === "waiting" || state === "sending" ? undefined : state
  const Icon = ended && outcomeIcon[ended]
  return (
    <p
      role="status"
      data-slot="decision-outcome"
      data-hidden={Icon ? undefined : ""}
      className={cn(
        "@container/outcome mt-(--space-section)! flex min-w-0 flex-wrap items-center gap-x-2.5 self-center font-medium wrap-anywhere",
        last,
        state === "failed" && "row-start-19",
        // The arrow that opens the card stands at the end.
        "group-data-line/decision:row-start-1 group-data-line/decision:mt-0! [--arrow:calc(var(--icon-size)+0.625rem)] group-data-line/decision:pe-(--arrow)",
        className,
      )}
      {...props}
    >
      {Icon && (
        <span
          key={ended}
          className={cn(
            "flex size-6 shrink-0 animate-in items-center justify-center rounded-full duration-300 fade-in-0 zoom-in-50 motion-reduce:animate-none",
            outcomeColor[ended],
          )}
        >
          <Icon className="size-[calc(var(--icon-size)*0.875)]" strokeWidth={2.5} />
        </span>
      )}
      {/* One line, as long as there is room for one. In a narrow card or with very large text it goes on below, and in the end only the outcome and its time are left until the card is opened. They then go on under the arrow, which stands in the first line. */}
      <span className="flex min-w-0 flex-1 flex-col items-start @max-[8rem]/outcome:basis-full group-data-line/decision:@max-[8rem]/outcome:-me-(--arrow) group-data-line/decision:@max-[8rem]/outcome:basis-[calc(100%+var(--arrow))] @min-[12rem]/outcome:flex-row @min-[12rem]/outcome:items-center @min-[12rem]/outcome:gap-2.5">
        <span className="min-w-0 group-data-folded/decision:@min-[12rem]/outcome:truncate">{children}</span>
        {aside !== undefined && (
          <span className="min-w-0 font-normal text-muted-foreground group-data-folded/decision:@max-[8rem]/outcome:hidden group-data-folded/decision:@min-[12rem]/outcome:grow group-data-folded/decision:@min-[12rem]/outcome:basis-0 group-data-folded/decision:@min-[12rem]/outcome:truncate">
            {aside}
          </span>
        )}
      </span>
      {time !== undefined && (
        <span className="shrink-0 font-normal text-muted-foreground @max-[12rem]/outcome:basis-full @min-[8rem]/outcome:@max-[12rem]/outcome:ps-[2.125rem]">
          {time}
        </span>
      )}
    </p>
  )
}

interface DecisionQueueProps {
  className?: string
  /** In order. The app gives the same groupKey to decisions that a person can judge as one. */
  decisions: { id: string; state: DecisionState; groupKey?: string }[]
  renderDecision: (id: string) => React.ReactNode
  /** One card that decides for all of the given ones. Those that a person has decided about singly are not among them. */
  renderGroup: (ids: string[]) => React.ReactNode
  /** Opens the single decisions of a group, such as "Show 12 decisions". */
  openLabel: (count: number) => string
  /** Takes one decision out of its group. */
  separateLabel: string
}

/** Two more cards look out below the first one, for a card that stands for several. They go under it when the others are laid out. */
const deck =
  "before:absolute before:inset-x-4 before:-bottom-2 before:-z-1 before:h-10 before:rounded-b-2xl before:bg-[color-mix(in_srgb,var(--muted-foreground)_18%,var(--card))] before:transition before:duration-300 after:absolute after:inset-x-8 after:-bottom-4 after:-z-2 after:h-10 after:rounded-b-2xl after:bg-[color-mix(in_srgb,var(--muted-foreground)_30%,var(--card))] after:transition after:duration-300 group-has-data-panel-open/stack:before:-translate-y-3 group-has-data-panel-open/stack:before:opacity-0 group-has-data-panel-open/stack:after:-translate-y-5 group-has-data-panel-open/stack:after:opacity-0 motion-reduce:before:transition-none motion-reduce:after:transition-none"

/** The decisions that wait, with similar ones as one card. */
function DecisionQueue({
  className,
  decisions,
  renderDecision,
  renderGroup,
  openLabel,
  separateLabel,
}: DecisionQueueProps) {
  const root = React.useRef<HTMLUListElement | null>(null)
  const [alone, setAlone] = React.useState<string[]>([])
  /** Decided singly while others of their group still waited. The card of the group no longer speaks for them. */
  const [decided, setDecided] = React.useState<string[]>([])
  const separated = React.useRef<string>(undefined)
  const [ref] = React.useState(() => (element: HTMLUListElement | null) => {
    root.current = element
    return smoothList(element)
  })

  // The button that separated it is gone, so the focus goes to the card in its new place.
  React.useLayoutEffect(() => {
    const id = separated.current
    if (id === undefined) return
    separated.current = undefined
    const item = [...root.current!.children].find((child) => (child as HTMLElement).dataset.decision === id)
    item?.querySelector<HTMLElement>("[data-slot=decision-title]")?.focus()
  }, [alone])

  const together = (groupKey: string | undefined) =>
    decisions.filter((decision) => decision.groupKey === groupKey && !alone.includes(decision.id))
  const nowDecided = decisions
    .filter(
      ({ id, state, groupKey }) =>
        groupKey !== undefined &&
        !isOpen(state) &&
        (decided.includes(id) || together(groupKey).some((other) => isOpen(other.state))),
    )
    .map(({ id }) => id)
  if (nowDecided.join("\n") !== decided.join("\n")) setDecided(nowDecided)
  return (
    <ul
      ref={ref}
      data-slot="decision-queue"
      className={cn("relative flex w-full min-w-0 flex-col gap-(--space-stack)", className)}
    >
      {decisions.map(({ id, groupKey }) => {
        const ids = groupKey === undefined || alone.includes(id) ? [] : together(groupKey).map((one) => one.id)
        if (ids.length < 2)
          return (
            <li key={`one:${id}`} data-decision={id} className="min-w-0">
              {renderDecision(id)}
            </li>
          )
        if (ids[0] !== id) return null
        const left = ids.filter((one) => !nowDecided.includes(one))
        return (
          <li key={`group:${groupKey}`} className="group/stack flex min-w-0 flex-col gap-2">
            <div className={cn("relative isolate mb-4", deck)}>{renderGroup(left.length > 0 ? left : ids)}</div>
            <Collapsible.Root className="min-w-0">
              <Collapsible.Trigger className="group/open mt-1 flex min-h-(--control-height-xs) cursor-default items-center gap-1 rounded-md px-1.5 text-xs font-medium text-muted-foreground transition outline-hidden hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none">
                <RollingNumber>{openLabel(ids.length)}</RollingNumber>
                <ChevronDownIcon className="size-[calc(var(--icon-size)*0.875)] transition-transform duration-200 group-data-panel-open/open:rotate-180 motion-reduce:transition-none" />
              </Collapsible.Trigger>
              {/* The padding leaves room for the marks and shadows, which would be cut off. */}
              <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                <ul className="flex min-w-0 flex-col gap-2 ps-4 pe-1 pt-2 pb-3">
                  {ids.map((one) => (
                    <GroupedDecision
                      key={one}
                      label={separateLabel}
                      onSeparate={() => {
                        separated.current = one
                        setAlone((old) => [...old, one])
                      }}
                    >
                      {renderDecision(one)}
                    </GroupedDecision>
                  ))}
                </ul>
              </Collapsible.Panel>
            </Collapsible.Root>
          </li>
        )
      })}
    </ul>
  )
}

function GroupedDecision({
  label,
  onSeparate,
  children,
}: {
  label: string
  onSeparate: () => void
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <li className="relative flex min-w-0 flex-col gap-1">
      <TitleId value={id}>{children}</TitleId>
      <Button
        variant="ghost"
        size="sm"
        className="self-end text-xs text-muted-foreground"
        aria-describedby={id}
        onClick={onSeparate}
      >
        {label}
      </Button>
    </li>
  )
}

export {
  DecisionActions,
  DecisionAgent,
  DecisionCard,
  DecisionChange,
  DecisionChanges,
  DecisionContent,
  DecisionDetails,
  DecisionFact,
  DecisionFacts,
  DecisionItem,
  DecisionNote,
  DecisionOptions,
  DecisionOutcome,
  DecisionPicture,
  DecisionQueue,
  DecisionReason,
  DecisionScope,
  type DecisionState,
  DecisionTitle,
}
