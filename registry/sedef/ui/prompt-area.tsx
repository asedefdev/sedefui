"use client"

import * as React from "react"
import { PreviewCard as PanelPrimitive } from "@base-ui/react/preview-card"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { glass } from "@/registry/sedef/lib/glass"
import { ArrowUpIcon, XIcon } from "@/registry/sedef/lib/icons"
import { beginsWith } from "@/registry/sedef/lib/mentions"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

const Prompt = React.createContext<{
  text: string
  setText: (text: string) => void
  input: React.RefObject<HTMLTextAreaElement | null>
} | null>(null)

function usePrompt() {
  const prompt = React.useContext(Prompt)
  if (!prompt) throw new Error("The parts of PromptArea must be inside it.")
  return prompt
}

type PromptAreaProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  /** Gets the words without the space around them. The field is empty at once. When the promise is rejected, the words come back. */
  onSend: (text: string) => void | Promise<void>
  /** Pass both to keep the words yourself, for example as a draft. */
  value?: string
  onValueChange?: (text: string) => void
  /** Gets files that are pasted or dropped on it. Show them in PromptContext. */
  onFiles?: (files: File[]) => void
  /** Inside a card it is a bed. By default it floats, for a page that passes under it. */
  variant?: "default" | "bed"
}

/** Where a person writes to an agent, also while it works. */
function PromptArea({
  className,
  variant = "default",
  onSend,
  value,
  onValueChange,
  onFiles,
  children,
  ...props
}: PromptAreaProps) {
  const [own, setOwn] = React.useState("")
  const [isOver, setIsOver] = React.useState(false)
  const input = React.useRef<HTMLTextAreaElement>(null)
  const text = value ?? own
  const latest = React.useRef(text)
  React.useLayoutEffect(() => {
    latest.current = text
  })
  const setText = (next: string) => {
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }
  const send = async () => {
    const words = text.trim()
    if (!words) return
    // A second press comes before React has drawn the empty field.
    if (latest.current !== text) return
    latest.current = ""
    setText("")
    try {
      await onSend(words)
    } catch (error) {
      console.error(error)
      // Unless the person already writes something else.
      if (!latest.current) setText(words)
    }
  }
  const take = (event: React.SyntheticEvent, data: DataTransfer | null) => {
    if (!onFiles || !data?.files.length) return
    event.preventDefault()
    onFiles([...data.files])
  }
  return (
    <Prompt value={{ text, setText, input }}>
      <form
        ref={variant === "bed" ? undefined : glass}
        data-slot="prompt-area"
        data-variant={variant}
        data-over={isOver ? "" : undefined}
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
        onPaste={(event) => take(event, event.clipboardData)}
        onDragOver={(event) => {
          if (onFiles && event.dataTransfer.types.includes("Files")) {
            event.preventDefault()
            setIsOver(true)
          }
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false)
        }}
        onDrop={(event) => {
          setIsOver(false)
          take(event, event.dataTransfer)
        }}
        className={cn(
          "group/prompt @container/prompt relative flex w-full min-w-0 flex-col gap-(--space-item) rounded-2xl p-[calc(var(--plate-inset)+0.25rem)] text-sm",
          variant === "bed"
            ? "bg-bed transition-colors duration-200 motion-reduce:transition-none"
            : "floating text-popover-foreground",
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-foreground/8 opacity-0 transition-opacity duration-200 group-data-over/prompt:opacity-100 motion-reduce:transition-none"
        />
        {children}
      </form>
    </Prompt>
  )
}

/** What the agent gets along with the words, such as records, files or the page. */
function PromptContext({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="prompt-context"
      className={cn("flex min-w-0 flex-wrap gap-1.5 px-1 pt-1 empty:hidden", className)}
      {...props}
    />
  )
}

type PromptContextItemProps = React.ComponentProps<"li"> & {
  onRemove?: () => void
  /** Names the button, such as "Remove Overdue invoices". */
  removeLabel?: string
}

/** One record, file or page. With onRemove it can be taken out. Then removeLabel is needed, too. */
function PromptContextItem({ className, onRemove, removeLabel, children, ...props }: PromptContextItemProps) {
  const { input } = usePrompt()
  return (
    <li
      data-slot="prompt-context-item"
      className={cn(
        "flex h-[calc(var(--mark-size)+0.625rem)] max-w-full min-w-0 items-center gap-1.5 rounded-pill bg-bed ps-2 pe-2 transition duration-200 group-data-[variant=bed]/prompt:bg-plate group-data-[variant=bed]/prompt:shadow-raised has-[button]:pe-0.5 motion-reduce:transition-none starting:scale-95 starting:opacity-0 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 items-center gap-1.5 truncate">{children}</span>
      {onRemove && (
        // The button goes away with the item. The person stays here.
        <button
          type="button"
          aria-label={removeLabel}
          onClick={() => {
            input.current?.focus()
            onRemove()
          }}
          className="grid size-[calc(var(--mark-size)+0.375rem)] shrink-0 place-items-center rounded-pill text-muted-foreground transition outline-hidden after:absolute after:size-6 hover:bg-bed-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <XIcon className="size-3" />
        </button>
      )}
    </li>
  )
}

/** Somebody who can be called with an @. */
interface PromptMention {
  id: string
  /** Without the @. */
  name: string
  /** What they do, in a few words. */
  note?: string
  /** A small Avatar. */
  face?: React.ReactNode
}

type PromptInputProps = Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "ref"> & {
  /** Names the field for screen readers. */
  label: string
  /** Those who can be called. An @ opens the list. mentionedIn from lib/mentions says who was called. */
  mentions?: PromptMention[]
  /** Names that list for screen readers. Needed with mentions. */
  mentionsLabel?: string
}

/** Grows with the words. Enter sends, Shift and Enter starts a new line. */
function PromptInput({
  className,
  label,
  mentions,
  mentionsLabel,
  onChange,
  onKeyDown,
  onSelect,
  onBlur,
  ...props
}: PromptInputProps) {
  const { text, setText, input } = usePrompt()
  const id = React.useId()
  const [caret, setCaret] = React.useState<number>()
  const [at, setAt] = React.useState(0)
  const typed = mentions && caret !== undefined ? /(?:^|[\s(])@([^\s@]*)$/.exec(text.slice(0, caret))?.[1] : undefined
  const found = typed === undefined ? [] : mentions!.filter((one) => beginsWith(one.name, typed))
  const isOpen = found.length > 0
  const place = Math.min(at, found.length - 1)
  // The list fades with what was in it.
  const [kept, setKept] = React.useState(found)
  if (isOpen && found.map((one) => one.id).join("\n") !== kept.map((one) => one.id).join("\n")) setKept(found)
  const shown = isOpen ? found : kept
  const option = (one: PromptMention) => `${id}-${one.id}`

  const next = React.useRef<number>(undefined)
  React.useLayoutEffect(() => {
    if (next.current === undefined) return
    input.current?.setSelectionRange(next.current, next.current)
    next.current = undefined
  })
  const choose = ({ name }: PromptMention) => {
    const start = caret! - typed!.length
    const after = text.slice(caret!)
    setText(`${text.slice(0, start)}${name}${/^\s/.test(after) ? "" : " "}${after}`)
    next.current = start + name.length + 1
    setCaret(undefined)
  }
  return (
    <>
      <textarea
        ref={input}
        data-slot="prompt-input"
        aria-label={label}
        {...(mentions && {
          "aria-autocomplete": "list",
          "aria-haspopup": "listbox",
          "aria-controls": isOpen ? id : undefined,
          "aria-activedescendant": isOpen ? option(found[place]!) : undefined,
        })}
        rows={1}
        value={text}
        onChange={(event) => {
          onChange?.(event)
          setText(event.target.value)
          setCaret(event.target.selectionEnd)
          setAt(0)
        }}
        // The list closes when the caret goes elsewhere. It opens only while somebody writes.
        onSelect={(event) => {
          onSelect?.(event)
          if (caret !== undefined && event.currentTarget.selectionEnd !== caret) setCaret(undefined)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setCaret(undefined)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // While Enter chooses a word in an input method, it does nothing else.
          if (event.defaultPrevented || event.nativeEvent.isComposing) return
          if (isOpen) {
            const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
            if (by) setAt((place + by + found.length) % found.length)
            else if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") choose(found[place]!)
            else if (event.key === "Escape") {
              event.stopPropagation()
              setCaret(undefined)
            } else return
            return event.preventDefault()
          }
          if (event.key !== "Enter" || event.shiftKey) return
          event.preventDefault()
          event.currentTarget.form?.requestSubmit()
        }}
        className={cn(
          "field-sizing-content block max-h-48 min-h-(--control-height-sm) w-full min-w-0 resize-none bg-transparent px-[calc(var(--control-padding)-0.125rem)] py-1 text-base text-foreground transition-opacity outline-hidden placeholder:text-muted-foreground disabled:opacity-50 motion-reduce:transition-none md:text-sm md:leading-6",
          className,
        )}
        {...props}
      />
      {/* A panel that leaves the focus alone, because it stays in the field. */}
      {mentions && (
        <PanelPrimitive.Root open={isOpen}>
          <PanelPrimitive.Portal>
            <PanelPrimitive.Positioner
              ref={followOpener}
              anchor={() => input.current?.form ?? null}
              side="top"
              align="start"
              sideOffset={6}
              className="isolate z-50"
            >
              <PanelPrimitive.Popup
                id={id}
                role="listbox"
                aria-label={mentionsLabel}
                data-slot="prompt-mentions"
                className="floating relative isolate max-h-(--available-height) w-(--anchor-width) max-w-88 min-w-56 origin-(--transform-origin) overflow-y-auto rounded-2xl border border-transparent p-1.5 text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-2 motion-reduce:animate-none"
              >
                <span
                  ref={smoothPlate}
                  aria-hidden="true"
                  data-under="[data-highlighted]"
                  className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
                />
                {shown.map((one, index) => (
                  <div
                    key={one.id}
                    id={option(one)}
                    role="option"
                    aria-selected={index === place}
                    data-highlighted={index === place ? "" : undefined}
                    data-slot="prompt-mention"
                    onPointerMove={() => setAt(index)}
                    onPointerDown={(event) => {
                      event.preventDefault()
                      if (isOpen) choose(one)
                    }}
                    className="flex min-h-(--control-height) cursor-default items-center gap-(--space-item) rounded-lg px-2 forced-colors:data-highlighted:outline-2"
                  >
                    {one.face}
                    <span className="shrink-0 font-medium">{one.name}</span>
                    {one.note && <span className="min-w-0 truncate text-muted-foreground">{one.note}</span>}
                  </div>
                ))}
              </PanelPrimitive.Popup>
            </PanelPrimitive.Positioner>
          </PanelPrimitive.Portal>
        </PanelPrimitive.Root>
      )}
    </>
  )
}

/** Holds PromptWays, PromptGoal, PromptSend and buttons of the app. */
function PromptBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-bar"
      className={cn("flex min-w-0 flex-wrap items-center gap-(--space-item)", className)}
      {...props}
    />
  )
}

interface PromptWaysProps {
  className?: string
  /** Asks where the words go, for screen readers. */
  label: string
  /** Two or three, such as now, next and on its own. */
  ways: { value: string; label: string }[]
  value: string
  onValueChange: (value: string) => void
  /** While there is no work to choose for. */
  disabled?: boolean
}

/** Where the words go while the agent works. A bed in a bed is the same bed, or its plate could not be seen. */
function PromptWays({ className, label, ways, value, onValueChange, disabled }: PromptWaysProps) {
  return (
    <SegmentedControl
      data-slot="prompt-ways"
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as string)}
      disabled={disabled}
      className={cn(
        "group-data-[variant=bed]/prompt:bg-transparent @max-md/prompt:order-first @max-md/prompt:w-full",
        className,
      )}
    >
      {ways.map((way) => (
        <SegmentedControlItem key={way.value} value={way.value}>
          {way.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

/** Says in words where they will go, before they are sent. */
function PromptGoal({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="prompt-goal"
      aria-live="polite"
      className={cn(
        "min-w-0 flex-1 text-muted-foreground @max-md/prompt:ps-[calc(var(--control-padding)-0.125rem)]",
        className,
      )}
      {...props}
    >
      <span ref={smoothText} className="line-clamp-2">
        {children}
      </span>
    </p>
  )
}

type PromptSendProps = Omit<ButtonProps, "type" | "children" | "aria-label"> & {
  /** Names the button. */
  label: string
}

/** Sends the words. It does nothing while there are none. */
function PromptSend({ label, className, ...props }: PromptSendProps) {
  const { text } = usePrompt()
  return (
    <Button
      type="submit"
      size="icon"
      data-slot="prompt-send"
      aria-label={label}
      aria-disabled={!text.trim() || undefined}
      className={cn("ms-auto transition aria-disabled:opacity-45 motion-reduce:transition-none", className)}
      {...props}
    >
      <ArrowUpIcon />
    </Button>
  )
}

export {
  PromptArea,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptInput,
  type PromptMention,
  PromptSend,
  PromptWays,
}
