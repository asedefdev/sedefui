"use client"

import * as React from "react"
import { cn } from "cn"

import { accepts, splitName } from "@/registry/sedef/lib/files"
import { glass } from "@/registry/sedef/lib/glass"
import { ArrowUpIcon, ImageIcon, XIcon } from "@/registry/sedef/lib/icons"
import {
  hiddenLetters,
  type Mentionable,
  MentionLayer,
  MentionList,
  type,
  useMentions,
} from "@/registry/sedef/lib/mention-field"
import { smoothHeight, smoothText } from "@/registry/sedef/lib/motion"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** A file that was not taken, and why. */
interface Refused {
  name: string
  why: string
}
const Prompt = React.createContext<{
  text: string
  setText: (text: string) => void
  input: React.RefObject<HTMLTextAreaElement | null>
  /** Takes files that are pasted or dropped, when a PromptAttach is there. */
  setAttach: (take: ((files: File[]) => void) | null) => void
  setProblem: (problem: string | Refused[] | undefined) => void
} | null>(null)

function usePrompt() {
  const prompt = React.useContext(Prompt)
  if (!prompt) throw new Error("The parts of PromptArea must be inside it.")
  return prompt
}

/** Opens and closes on a line of its own. What was in it stays until it is closed. */
function Fold({
  isOpen,
  under = false,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { isOpen: boolean; under?: boolean }) {
  const { input } = usePrompt()
  const own = React.useRef<HTMLDivElement>(null)
  const [kept, setKept] = React.useState(children)
  if (isOpen && kept !== children) setKept(children)
  React.useLayoutEffect(() => {
    // For the keyboard only. On a phone the field would open one.
    if (!isOpen && own.current?.querySelector(":focus-visible")) input.current?.focus()
  }, [isOpen, input])
  return (
    <div
      ref={own}
      data-closed={isOpen ? undefined : ""}
      className={cn(
        "grid min-w-0 grid-rows-[1fr] transition-[grid-template-rows,margin,opacity] duration-250 ease-out group-data-row/prompt:basis-full data-closed:grid-rows-[0fr] data-closed:opacity-0 motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0",
        // A closed one takes back the space beside it. In one line there is none, so it brings its own.
        under
          ? "group-data-row/prompt:order-3 group-data-row/prompt:mt-0! data-closed:-mt-(--space-item) starting:-mt-(--space-item)"
          : "group-data-row/prompt:mb-0! data-closed:-mb-(--space-item) starting:-mb-(--space-item)",
        className,
      )}
      {...props}
    >
      <div inert={!isOpen} className="min-h-0 min-w-0 overflow-y-clip">
        <div className={under ? "group-data-row/prompt:pt-(--space-item)" : "group-data-row/prompt:pb-(--space-item)"}>
          {isOpen ? children : kept}
        </div>
      </div>
    </div>
  )
}

/** A ref for what scrolls. The keyboard reaches it only while there is more than can be seen. */
function reachable(element: HTMLElement | null) {
  if (!element) return
  const look = () => {
    if (element.scrollHeight > element.clientHeight + 1) element.tabIndex = 0
    else element.removeAttribute("tabindex")
  }
  const size = new ResizeObserver(look)
  for (const one of [element, ...element.children]) size.observe(one)
  return () => size.disconnect()
}
/** The same, and it grows and shrinks with its words. */
function smoothWords(element: HTMLElement | null) {
  const ends = [reachable(element), smoothHeight(element)]
  return () => {
    for (const end of ends) end?.()
  }
}
const scrolls =
  "overflow-y-auto overscroll-contain transition-shadow duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"

type PromptAreaProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  /** Gets the words without the space around them. The field is empty at once. When the promise is rejected, the words come back. */
  onSend: (text: string) => void | Promise<void>
  /** Pass both to keep the words yourself, for example as a draft. */
  value?: string
  onValueChange?: (text: string) => void
  /** Gets files that are pasted or dropped on it, also instead of PromptAttach. Show them in PromptContext. */
  onFiles?: (files: File[]) => void
  /** What went wrong and what to do about it. It opens under the field, and goes away with it. */
  problem?: React.ReactNode
  /** Inside a card it is a bed. By default it floats, for a page that passes under it. */
  variant?: "default" | "bed"
  /** One line, for a chat or a narrow page: the buttons of the app, the field and the button that sends. The field grows upwards. */
  row?: boolean
}

/** Where a person writes to an agent, also while it works. With row, everything stands in one line. */
function PromptArea({
  className,
  variant = "default",
  row = false,
  onSend,
  value,
  onValueChange,
  onFiles,
  problem,
  children,
  ...props
}: PromptAreaProps) {
  const [own, setOwn] = React.useState("")
  const [isOver, setIsOver] = React.useState(false)
  const [refused, setRefused] = React.useState<string | Refused[]>()
  const wrong = problem ?? refused
  // Before the first one there is no line for it. In a row of the app, even an empty one would take room.
  const [hadProblem, setHadProblem] = React.useState(false)
  if (wrong && !hadProblem) setHadProblem(true)
  const attach = React.useRef<(files: File[]) => void>(null)
  const setAttach = React.useCallback((take: ((files: File[]) => void) | null) => {
    attach.current = take
  }, [])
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
    setRefused(undefined)
    try {
      await onSend(words)
    } catch (error) {
      console.error(error)
      // Unless the person already writes something else.
      if (!latest.current) setText(words)
    }
  }
  const take = (event: React.SyntheticEvent, data: DataTransfer | null) => {
    const give = onFiles ?? attach.current
    if (!give || !data?.files.length) return
    event.preventDefault()
    give([...data.files])
  }
  return (
    <Prompt value={{ text, setText, input, setAttach, setProblem: setRefused }}>
      <form
        ref={variant === "bed" ? undefined : glass}
        data-slot="prompt-area"
        data-variant={variant}
        data-row={row ? "" : undefined}
        data-over={isOver ? "" : undefined}
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
        onPaste={(event) => take(event, event.clipboardData)}
        onDragOver={(event) => {
          if ((onFiles || attach.current) && event.dataTransfer.types.includes("Files")) {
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
          // The parts of the bar stand beside the field: what sends at its end, and all others before it.
          "data-row:flex-row data-row:flex-wrap data-row:items-end data-row:gap-x-1 data-row:gap-y-0",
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
        {hadProblem && (
          <Fold under isOpen={!!wrong} role="alert" data-slot="prompt-problem">
            {wrong === refused && Array.isArray(refused) ? (
              <ul
                ref={reachable}
                className={cn("max-h-36 rounded-lg px-[calc(var(--control-padding)-0.125rem)] pb-1", scrolls)}
              >
                {refused.map(({ name, why }, index) => (
                  <li key={index} className="flex flex-wrap gap-x-2 py-0.5">
                    <bdi className="flex max-w-full min-w-0 text-foreground">
                      <span className="truncate">{splitName(name)[0]}</span>
                      {splitName(name)[1]}
                    </bdi>{" "}
                    <span className="min-w-0 text-pretty text-destructive">{why}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-[calc(var(--control-padding)-0.125rem)] pb-1 text-pretty wrap-anywhere text-destructive">
                <RollingNumber>{wrong as React.ReactNode}</RollingNumber>
              </p>
            )}
          </Fold>
        )}
      </form>
    </Prompt>
  )
}

/** What the agent gets along with the words, such as records, files or the page. */
function PromptContext({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="prompt-context"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-1.5 px-1 pt-1 empty:hidden group-data-row/prompt:-order-3 group-data-row/prompt:mb-(--space-item) group-data-row/prompt:basis-full",
        className,
      )}
      {...props}
    />
  )
}

type PromptContextItemProps = React.ComponentProps<"li"> & {
  onRemove?: () => void
  /** Names the button, such as "Remove Overdue invoices". */
  removeLabel?: string
  /** The address of a picture. It stands before the name, large enough to see that it is the right one. */
  picture?: string
}

/** One record, file, picture or page. With onRemove it can be taken out. Then removeLabel is needed, too. */
function PromptContextItem({ className, onRemove, removeLabel, picture, children, ...props }: PromptContextItemProps) {
  const { input } = usePrompt()
  return (
    <li
      data-slot="prompt-context-item"
      className={cn(
        "flex h-[calc(var(--mark-size)+0.625rem)] max-w-full min-w-0 items-center gap-1.5 rounded-pill bg-bed ps-2 pe-2 transition duration-200 group-data-[variant=bed]/prompt:bg-plate group-data-[variant=bed]/prompt:shadow-raised has-[button]:pe-0.5 motion-reduce:transition-none starting:scale-95 starting:opacity-0 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        picture && "h-[calc(var(--control-height)+0.5rem)] gap-2 rounded-xl ps-1 has-[button]:pe-1.5",
        className,
      )}
      {...props}
    >
      {picture && (
        <img
          src={picture}
          alt=""
          className="size-(--control-height) shrink-0 rounded-[max(0px,calc(var(--radius)+0.125rem))] object-cover"
        />
      )}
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

/** Somebody who can be called with an @. face is a small Avatar, and blocked says why they would hear nothing of it. */
type PromptMention = Mentionable

type PromptInputProps = Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "ref"> & {
  /** Names the field for screen readers. */
  label: string
  /** Those who can be called. An @ opens the list, and a name that is called becomes a chip with its face. */
  mentions?: PromptMention[]
  /** Names that list for screen readers. Needed with mentions. */
  mentionsLabel?: string
  /** Who is called, for a text that comes from elsewhere, such as a draft: one id for each call, in the order of the text. */
  called?: string[]
  /** Says who is called whenever that changes, one id for each call. Two people with the same name are told apart by it. */
  onCalledChange?: (called: string[]) => void
}

/** Grows with the words. Enter sends, Shift and Enter starts a new line. */
function PromptInput({
  className,
  label,
  mentions: people,
  mentionsLabel,
  called,
  onCalledChange,
  onChange,
  onKeyDown,
  onSelect,
  onBlur,
  ...props
}: PromptInputProps) {
  const { text, setText, input } = usePrompt()
  const mentions = useMentions({ area: input, text, people, called, onCalledChange })
  return (
    <div
      data-slot="prompt-field"
      className="relative flex w-full min-w-0 group-data-row/prompt:order-1 group-data-row/prompt:flex-1"
    >
      <textarea
        ref={input}
        data-slot="prompt-input"
        aria-label={label}
        {...mentions.aria}
        rows={1}
        value={text}
        onChange={(event) => {
          onChange?.(event)
          mentions.onChange(event)
          setText(event.target.value)
        }}
        onSelect={(event) => {
          onSelect?.(event)
          mentions.onSelect(event)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          mentions.onBlur()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // While Enter chooses a word in an input method, it does nothing else.
          if (event.defaultPrevented || event.nativeEvent.isComposing || mentions.onKeyDown(event)) return
          if (event.key !== "Enter" || event.shiftKey) return
          // The keyboard on a phone has no Shift and Enter. There Enter starts a new line, and the button sends.
          if (!event.metaKey && !event.ctrlKey && matchMedia("(pointer: coarse)").matches) return
          event.preventDefault()
          event.currentTarget.form?.requestSubmit()
        }}
        className={cn(
          "peer field-sizing-content block max-h-48 min-h-(--control-height-sm) w-full min-w-0 resize-none bg-transparent px-[calc(var(--control-padding)-0.125rem)] py-1 text-base text-foreground transition-opacity outline-hidden placeholder:text-muted-foreground disabled:opacity-50 motion-reduce:transition-none md:text-sm md:leading-6",
          // One line of it is as tall as the buttons beside it.
          "group-data-row/prompt:min-h-(--control-height) group-data-row/prompt:px-1 group-data-row/prompt:py-[calc((var(--control-height)-1.5rem)/2)]",
          className,
          mentions.calls.length > 0 && hiddenLetters,
        )}
        {...props}
      />
      {people && (
        <>
          {mentions.calls.length > 0 && <MentionLayer area={input} text={text} people={people} mentions={mentions} />}
          <MentionList
            list={mentions.list}
            label={mentionsLabel}
            anchor={() => input.current?.form ?? null}
            side="top"
          />
        </>
      )}
    </div>
  )
}

/** Holds PromptWays, PromptGoal, PromptSend and buttons of the app. With row in PromptArea they stand around the field. */
function PromptBar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-bar"
      className={cn("flex min-w-0 flex-wrap items-center gap-(--space-item) group-data-row/prompt:contents", className)}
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
        "group-data-[variant=bed]/prompt:bg-transparent @max-md/prompt:order-first @max-md/prompt:w-full group-data-row/prompt:-order-2! group-data-row/prompt:mb-(--space-item) group-data-row/prompt:w-full",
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
        "min-w-0 flex-1 text-muted-foreground group-data-row/prompt:-order-1 group-data-row/prompt:mb-(--space-item) group-data-row/prompt:basis-full @max-md/prompt:ps-[calc(var(--control-padding)-0.125rem)]",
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

interface PromptAttachProps {
  className?: string
  /** Names the button, such as "Add a photo". */
  label: string
  /** Like the attribute of an input: "image/jpeg,image/png". */
  accept?: string
  /** The largest file, in bytes. */
  maxSize?: number
  /** Said under the field about another kind of file, such as "Only JPG and PNG." */
  wrongType: string
  /** Said about a file that is too large. Needed with maxSize. */
  tooLarge?: string
  /** Gets the one that was chosen, pasted or dropped. Show it in PromptContext. Needed without onChooseMany. */
  onChoose?: (file: File) => void
  /** Takes several at once, instead of onChoose. Those that do not fit are left out, and each is named under the field with its reason. */
  onChooseMany?: (files: File[]) => void
  disabled?: boolean
  /** Another icon. */
  children?: React.ReactNode
}

/** Chooses one picture, on a phone from its photos or its camera. One that is pasted or dropped on the area is taken as well. With onChooseMany it takes several files at once. */
function PromptAttach({
  className,
  label,
  accept = "image/*",
  maxSize = Infinity,
  wrongType,
  tooLarge,
  onChoose,
  onChooseMany,
  disabled = false,
  children,
}: PromptAttachProps) {
  const { setAttach, setProblem } = usePrompt()
  const input = React.useRef<HTMLInputElement>(null)
  const take = (files: File[]) => {
    if (files.length === 0 || disabled) return
    /** Why it cannot be taken, or nothing. */
    const why = (file: File) =>
      !accepts(accept, file) ? wrongType : file.size > maxSize ? (tooLarge ?? "") : undefined
    if (onChooseMany) {
      const fine = files.filter((file) => why(file) === undefined)
      const refused = files.flatMap((file) => {
        const reason = why(file)
        return reason === undefined ? [] : { name: file.name, why: reason }
      })
      setProblem(refused.length ? refused : undefined)
      if (fine.length) onChooseMany(fine)
      return
    }
    const reason = why(files[0]!)
    setProblem(reason)
    if (reason === undefined) onChoose?.(files[0]!)
  }
  React.useEffect(() => {
    setAttach(take)
    return () => setAttach(null)
  })
  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={!!onChooseMany}
        disabled={disabled}
        onChange={(event) => {
          take([...(event.currentTarget.files ?? [])])
          // Otherwise choosing the same file again would not count as a change.
          event.currentTarget.value = ""
        }}
      />
      <Button
        variant="ghost"
        size="icon"
        data-slot="prompt-attach"
        aria-label={label}
        disabled={disabled}
        onClick={() => input.current?.click()}
        className={className}
      >
        {children ?? <ImageIcon />}
      </Button>
    </>
  )
}

interface PromptIdeasProps {
  className?: string
  /** Names them for screen readers, such as "You could ask". */
  label: string
  /** Three to six sentences, each as a person would write it. */
  ideas: string[]
  /** Close them once the person knows how to begin. */
  open?: boolean
}

/** Sentences for a person who does not know how to begin. A press writes one into the field and never sends it. */
function PromptIdeas({ className, label, ideas, open = true }: PromptIdeasProps) {
  const { text, input } = usePrompt()
  const write = (idea: string) => {
    const area = input.current
    if (!area) return
    // One idea takes the place of another. Words of the person stay.
    const isOwn = text.trim() !== "" && !ideas.includes(text.trim())
    type(area, isOwn ? text.length : 0, text.length, isOwn && !/\s$/.test(text) ? ` ${idea}` : idea)
    area.scrollTo(0, area.scrollHeight)
  }
  return (
    <Fold isOpen={open} data-slot="prompt-ideas" className={cn("group-data-row/prompt:-order-3", className)}>
      <div className="px-1 pt-1">
        <ul
          aria-label={label}
          className="flex gap-1.5 @max-md/prompt:-mx-2 @max-md/prompt:scroll-px-2 @max-md/prompt:overflow-x-auto @max-md/prompt:px-2 @max-md/prompt:overscroll-x-contain @max-md/prompt:[scrollbar-width:none] @md/prompt:flex-wrap"
        >
          {ideas.map((idea) => (
            <li key={idea} className="flex max-w-full min-w-0 @max-md/prompt:max-w-[85%] @max-md/prompt:shrink-0">
              <button
                type="button"
                onClick={() => write(idea)}
                className="flex h-(--control-height-sm) min-w-0 cursor-default items-center rounded-pill bg-bed px-[calc(var(--control-padding)-0.125rem)] transition duration-200 outline-hidden select-none group-data-[variant=bed]/prompt:bg-plate group-data-[variant=bed]/prompt:shadow-raised hover:bg-bed-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-[0.98] motion-reduce:transition-none"
              >
                <span className="truncate">{idea}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Fold>
  )
}

interface PromptNoteProps {
  className?: string
  open: boolean
  /** Who says it: a small Avatar or an icon. */
  face?: React.ReactNode
  /** What was said. */
  children: React.ReactNode
  /** One way on, such as a small Button that shows the place. */
  action?: React.ReactNode
  /** Names the button that closes it. */
  closeLabel: string
  onClose: () => void
}

/** The last answer or question of the agent. It stays until the person closes it, and the next one takes its place. */
function PromptNote({ className, open, face, children, action, closeLabel, onClose }: PromptNoteProps) {
  return (
    <Fold
      isOpen={open}
      role="status"
      data-slot="prompt-note"
      className={cn("group-data-row/prompt:-order-4", className)}
    >
      <div className="flex items-start gap-(--space-item) px-1 pt-1">
        {face && (
          <span className="flex min-h-(--control-height-sm) shrink-0 items-center [&_svg:not([class*='size-'])]:size-(--icon-size)">
            {face}
          </span>
        )}
        <div className="flex min-w-0 flex-1 items-start gap-(--space-item) @max-md/prompt:flex-col">
          <div ref={smoothWords} className={cn("max-h-40 w-full min-w-0 flex-1 rounded-sm", scrolls)}>
            <div
              ref={smoothText}
              className="py-[calc((var(--control-height-sm)-1.25rem)/2)] text-pretty wrap-anywhere whitespace-pre-line"
            >
              {children}
            </div>
          </div>
          {action && <div className="flex shrink-0 @max-md/prompt:pb-1">{action}</div>}
        </div>
        <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={onClose}>
          <XIcon />
        </Button>
      </div>
    </Fold>
  )
}

interface PromptPanelProps {
  className?: string
  open: boolean
  title: string
  /** How many there are. */
  count?: number
  /** PromptPanelLists, or one sentence when there is nothing. */
  children: React.ReactNode
  /** Why the main button cannot be used now. */
  reason?: React.ReactNode
  /** Buttons, the main one last. */
  actions: React.ReactNode
}

/** Something to look through before it happens, such as what will be published. What is written in the field stays. */
function PromptPanel({ className, open, title, count, children, reason, actions }: PromptPanelProps) {
  const id = React.useId()
  return (
    <Fold isOpen={open} data-slot="prompt-panel" className={cn("group-data-row/prompt:-order-4", className)}>
      <section aria-labelledby={id} className="flex flex-col gap-(--space-item) p-1">
        <p
          id={id}
          className="flex min-h-(--control-height-sm) items-center gap-2 px-[calc(var(--control-padding)-0.375rem)] font-medium"
        >
          <span className="min-w-0 truncate">{title}</span>
          {count !== undefined && (
            <RollingNumber className="font-normal text-muted-foreground">{`${count}`}</RollingNumber>
          )}
        </p>
        <div
          ref={reachable}
          className={cn(
            "max-h-[33svh] rounded-xl bg-bed p-(--plate-inset) group-data-[variant=bed]/prompt:-mx-1.5 group-data-[variant=bed]/prompt:bg-transparent group-data-[variant=bed]/prompt:p-0",
            scrolls,
          )}
        >
          <div className="flex flex-col gap-(--space-item) [&>p]:px-(--control-padding) [&>p]:py-1.5 [&>p]:text-pretty [&>p]:text-muted-foreground">
            {children}
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-(--space-item)">
          <p
            role="status"
            ref={smoothHeight}
            className="min-w-0 flex-[1_1_12rem] px-[calc(var(--control-padding)-0.375rem)] text-pretty text-muted-foreground empty:hidden"
          >
            {reason && <RollingNumber>{reason}</RollingNumber>}
          </p>
          <div className="flex max-w-full min-w-0 flex-wrap justify-end gap-(--space-item)">{actions}</div>
        </div>
      </section>
    </Fold>
  )
}

/** The rows of a PromptPanel. title stands above a second list, such as what still waits. */
function PromptPanelList({
  className,
  title,
  children,
}: {
  className?: string
  title?: string
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <div className={cn("min-w-0", className)}>
      {title && (
        <p id={id} className="px-(--control-padding) py-1.5 text-xs text-muted-foreground">
          {title}
        </p>
      )}
      <ul aria-labelledby={title && id}>{children}</ul>
    </div>
  )
}

interface PromptPanelItemProps {
  /** Goes to the place it is about. */
  onClick?: () => void
  /** What matters at the end, such as a Badge with bare. */
  mark?: React.ReactNode
  /** In the words of the person who asked for it. */
  children: React.ReactNode
}

/** One row: a short text, and at its end what matters. With onClick a press goes to the place it is about. */
function PromptPanelItem({ onClick, mark, children }: PromptPanelItemProps) {
  const Row = onClick ? "button" : "div"
  return (
    <li className="flex">
      <Row
        type={onClick && "button"}
        onClick={onClick}
        className={cn(
          "flex min-h-(--control-height) w-full min-w-0 items-center gap-(--space-stack) rounded-[max(0px,calc(var(--radius)+0.375rem-var(--plate-inset)))] px-(--control-padding) py-1.5 text-start",
          onClick &&
            "cursor-default transition-colors duration-200 outline-hidden select-none hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-foreground/8 motion-reduce:transition-none",
        )}
      >
        <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">{children}</span>
        {mark && <span className="flex shrink-0">{mark}</span>}
      </Row>
    </li>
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
      className={cn(
        "ms-auto transition group-data-row/prompt:order-2 aria-disabled:opacity-45 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <ArrowUpIcon />
    </Button>
  )
}

export {
  PromptArea,
  PromptAttach,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptIdeas,
  PromptInput,
  type PromptMention,
  PromptNote,
  PromptPanel,
  PromptPanelItem,
  PromptPanelList,
  PromptSend,
  PromptWays,
}
