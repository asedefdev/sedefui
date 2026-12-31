"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, CopyIcon, ShareIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { useIsMac } from "@/registry/sedef/lib/shortcut"
import { useCopy } from "@/registry/sedef/lib/use-copy"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"

interface CopyValueLabels {
  /** Names the row, such as "Copy IBAN". */
  copy: (name: string) => string
  /** Such as "Copied". */
  copied: string
  /** Said when the browser refuses. The value is marked then, and keys is "⌘C" or "Ctrl C". Such as "Press ⌘C". */
  refused: (keys: string) => string
}

type CopyValueProps = {
  /** Such as "IBAN". */
  name: string
  /** As it is read, such as an IBAN in groups of four. */
  value: string
  /** As it is copied, when that is not the same. */
  copies?: string
  /** Shows dots in place of the value, which can still be copied. */
  secret?: boolean
  /** Always shows the mark for copying, where the value is there for nothing else, such as a command. */
  marked?: boolean
  labels: CopyValueLabels
  className?: string
}

const fade = "transition-opacity duration-200 motion-reduce:transition-none"

/** A value that people carry elsewhere. The whole row copies it. If the browser refuses, it is marked, ready for the keyboard. */
function CopyValue({ name, value, copies = value, secret = false, marked = false, labels, className }: CopyValueProps) {
  const text = React.useRef<HTMLElement>(null)
  const [state, copy] = useCopy(text)
  const isMac = useIsMac()
  const refused = labels.refused(isMac ? "⌘C" : "Ctrl C")
  return (
    <button
      type="button"
      data-slot="copy-value"
      // What is seen is also what is heard, and what a person can say to press it.
      aria-label={`${secret ? name : `${name} ${value}`}, ${labels.copy(name)}`}
      onClick={async (event) => {
        const row = event.currentTarget
        if (await copy(copies)) passLight(row)
      }}
      className={cn(
        "nacre group/copy @container relative flex min-h-(--control-height) w-full min-w-0 cursor-default items-center gap-2 rounded-lg px-3 py-1 text-start text-sm transition duration-200 outline-hidden hover:bg-bed focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
        className,
      )}
    >
      {/* Side by side, or one over the other where a value would have to break. */}
      <span className="flex min-w-0 flex-1 gap-x-2 @max-xs:flex-col">
        <span className="shrink-0 text-muted-foreground @max-xs:text-xs @xs:w-24">{name}</span>{" "}
        <span className="min-w-0 font-medium">
          {/* A number is read from left to right in every language. */}
          <bdi ref={text} className="wrap-anywhere select-text">
            <span ref={smoothText} aria-hidden={secret || undefined} className="tabular-nums">
              {secret ? "••••••••••" : value}
            </span>
          </bdi>
        </span>
      </span>
      {/* The words take the place of the mark, and the place is always as wide. */}
      <span
        aria-hidden="true"
        className="relative grid shrink-0 items-center justify-items-end text-xs *:col-start-1 *:row-start-1"
      >
        <CopyIcon
          className={cn(
            "size-(--icon-size) text-muted-foreground group-hover/copy:opacity-100 group-focus-visible/copy:opacity-100",
            fade,
            !marked && "pointer-fine:opacity-0",
            state !== "idle" && "opacity-0!",
          )}
        />
        <span className={cn("flex items-center gap-1", fade, state !== "copied" && "opacity-0")}>
          <CheckIcon className="size-3.5" /> {labels.copied}
        </span>
        <span
          className={cn(
            "pointer-events-none absolute end-0 whitespace-nowrap",
            fade,
            state !== "refused" && "opacity-0",
          )}
        >
          {refused}
        </span>
      </span>
      <span role="status" className="sr-only">
        {state === "copied" ? `${name}, ${labels.copied}` : state === "refused" ? `${name}, ${refused}` : ""}
      </span>
    </button>
  )
}

type CopyButtonProps = Omit<ButtonProps, "onClick" | "pending"> & {
  /** What is copied. A function is asked only when the button is pressed. */
  text: string | (() => string)
  labels: Pick<CopyValueLabels, "copied" | "refused">
}

/** Copies something that is not shown beside it, such as all rows at once. Its icon says that it worked. */
function CopyButton({ text, labels, variant = "outline", children, ...props }: CopyButtonProps) {
  const [state, copy] = useCopy()
  const isMac = useIsMac()
  return (
    <Button
      data-slot="copy-button"
      variant={variant}
      onClick={() => void copy(typeof text === "string" ? text : text())}
      {...props}
    >
      <span aria-hidden="true" className="grid size-(--icon-size) *:col-start-1 *:row-start-1">
        <CopyIcon className={cn(fade, state === "copied" && "opacity-0")} />
        <CheckIcon className={cn(fade, state !== "copied" && "opacity-0")} />
      </span>
      {children}
      <span ref={smoothText} role="status" className="sr-only">
        {state === "copied" ? labels.copied : state === "refused" ? labels.refused(isMac ? "⌘C" : "Ctrl C") : ""}
      </span>
    </Button>
  )
}

const never = () => () => {}

interface LinkValueProps {
  className?: string
  /** Such as "Page". */
  name: string
  /** Leaves the name out where a heading or a column says it already. The button still says it. */
  bare?: boolean
  /** The whole address. Only http and https become a link. Anything else stays text, because it may have come from outside. Without it, making stands there. */
  value: string | undefined
  /** How many lines are kept free for it, so that nothing moves when it comes. */
  lines?: number
  /** false where the page has a CopyButton of its own for it, such as the main button of a dialog. */
  copyable?: boolean
  /** false for an address that works only once, such as an invitation. It stays text, and one press marks all of it. */
  canOpen?: boolean
  labels: CopyValueLabels & {
    /** Said with the link, such as "opens in a new tab". */
    newTab: string
    /** Stands there until there is an address, such as "Making a link". */
    making?: string
    /** Names the button that hands it to another app, such as "Share". It is only there on devices that can do that. */
    share?: string
  }
}

/** An address that people open, or carry elsewhere. It is never cut, so that its end cannot hide where it leads. */
function LinkValue({
  className,
  name,
  bare = false,
  value,
  lines,
  copyable = true,
  canOpen = true,
  labels,
}: LinkValueProps) {
  const isLink = canOpen && value !== undefined && /^https?:\/\/\S+$/i.test(value)
  const canShare = React.useSyncExternalStore(
    never,
    () => "share" in navigator,
    () => false,
  )
  return (
    <div
      data-slot="link-value"
      className={cn(
        "@container flex min-h-(--control-height) w-full min-w-0 items-center gap-2 rounded-lg py-1 text-sm",
        !bare && "px-3",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 gap-x-2 @max-xs:flex-col">
        {!bare && <span className="shrink-0 text-muted-foreground @max-xs:text-xs @xs:w-24">{name}</span>}
        <span className="min-w-0 flex-1" style={{ minHeight: lines && `${lines}lh` }}>
          <bdi dir="ltr" className="block min-w-0 wrap-anywhere empty:hidden rtl:text-end">
            {isLink ? (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-medium break-all underline decoration-foreground/30 underline-offset-3 transition outline-hidden hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                {value}
                <span className="sr-only">{labels.newTab}</span>
              </a>
            ) : (
              value !== undefined && <span className={cn("break-all", !canOpen && "select-all")}>{value}</span>
            )}
          </bdi>
          <span role="status" className={cn("text-muted-foreground", value !== undefined && "sr-only")}>
            {value === undefined && labels.making}
          </span>
        </span>
      </span>
      {canShare && labels.share && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.share}
          disabled={value === undefined}
          // Closing the window of the system without a choice is not an error.
          onClick={() => void navigator.share({ url: value }).catch(() => {})}
        >
          <ShareIcon />
        </Button>
      )}
      {copyable && (
        <CopyButton
          text={value ?? ""}
          labels={labels}
          variant="ghost"
          size="icon-sm"
          aria-label={labels.copy(name)}
          disabled={value === undefined}
        />
      )}
    </div>
  )
}

export {
  CopyButton,
  CopyValue,
  LinkValue,
  type CopyButtonProps,
  type CopyValueLabels,
  type CopyValueProps,
  type LinkValueProps,
}
