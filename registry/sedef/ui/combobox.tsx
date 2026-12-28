"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { CheckIcon, ChevronDownIcon, XIcon } from "@/registry/sedef/lib/icons"
import { smoothHeight, smoothPlate } from "@/registry/sedef/lib/motion"

/** Lies under the row that the pointer or the keyboard is on. */
const highlight = (
  <span
    ref={smoothPlate}
    aria-hidden="true"
    data-under="[data-highlighted]"
    className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
  />
)

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Every sign without its case, dots and accents. It gives one sign for one sign, so a place in the word stays the same. */
const plain = (text: string) =>
  [...text].map((sign) => sign.toLocaleLowerCase("tr").normalize("NFD")[0]!.replace("ı", "i"))
/** Where the typed letters stand in a word, or -1. */
const placeOf = (typed: string[], word: string[]) =>
  word.findIndex((_, at) => typed.every((sign, index) => word[at + index] === sign))
const labelOf = (item: unknown) =>
  typeof item === "object" && item !== null && "label" in item ? String(item.label) : String(item)
/** People type "izmir" and "sisli" on any keyboard, and mean İzmir and Şişli. */
const finds = (item: unknown, query: string, toText: (item: never) => string = labelOf) =>
  placeOf(plain(query.trim()), plain(toText(item as never))) >= 0

/** What the person has typed since the list opened, and what Enter would choose now. */
const Typed = React.createContext<{ typed: string; next?: string }>({ typed: "" })

/** Holds the value, which is a whole item. Control it with value and onValueChange. Pass items as { value, label } objects. Typing finds words without their accents and dots, and Enter takes the first match. */
function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>({
  filter = finds,
  autoHighlight = true,
  onInputValueChange,
  onItemHighlighted,
  onOpenChange,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple, Item>) {
  const [typed, setTyped] = React.useState("")
  const [next, setNext] = React.useState<string>()
  const context = React.useMemo(() => ({ typed, next }), [typed, next])
  const toText = props.itemToStringLabel as ((item: unknown) => string) | undefined
  return (
    <Typed value={context}>
      <ComboboxPrimitive.Root
        {...(props as ComboboxPrimitive.Root.Props<Value, Multiple, Item>)}
        filter={filter}
        autoHighlight={autoHighlight}
        onInputValueChange={(text, details) => {
          setTyped(details.reason === "input-change" ? text : "")
          onInputValueChange?.(text, details)
        }}
        onItemHighlighted={(item, details) => {
          setNext(item === undefined ? undefined : (toText ?? labelOf)(item))
          onItemHighlighted?.(item, details)
        }}
        onOpenChange={(open, details) => {
          if (!open) setTyped("")
          onOpenChange?.(open, details)
        }}
      />
    </Typed>
  )
}

/** The rest of the word that Enter would write, behind what is typed. */
function Rest() {
  const { typed, next } = React.use(Typed)
  if (!typed || next === undefined || placeOf(plain(typed), plain(next)) !== 0) return null
  // A word that runs against the field starts at its other end, where there is no room for the rest.
  const isRtl = /[\u0590-\u08ff]/.test(next)
  return (
    <span
      aria-hidden="true"
      data-slot="combobox-rest"
      className={cn(
        isRtl ? "ltr:hidden" : "rtl:hidden",
        "pointer-events-none absolute inset-y-0 start-(--control-padding) end-0 flex items-center overflow-hidden text-base whitespace-pre text-muted-foreground md:text-sm",
      )}
    >
      <span className="opacity-0">{typed}</span>
      {[...next].slice([...typed].length).join("")}
    </span>
  )
}

/** The letters that were typed stand out of the word they were found in. */
function Found({ children }: { children: string }) {
  const { typed } = React.use(Typed)
  const [letters, signs] = [plain(typed.trim()), [...children]]
  const at = letters.length > 0 ? placeOf(letters, plain(children)) : -1
  if (at < 0) return children
  const quiet = "text-muted-foreground"
  return (
    <>
      <span className={quiet}>{signs.slice(0, at).join("")}</span>
      <span className="font-semibold">{signs.slice(at, at + letters.length).join("")}</span>
      <span className={quiet}>{signs.slice(at + letters.length).join("")}</span>
    </>
  )
}

const button =
  "flex h-full w-7 shrink-0 items-center justify-center text-muted-foreground transition outline-hidden hover:text-foreground focus-visible:text-foreground data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"

type ComboboxInputProps = StyledProps<ComboboxPrimitive.Input.Props> & {
  /** Accessible name of the button that opens the list. */
  triggerLabel: string
  /** Accessible name of the button that clears the value. Without it, no button is rendered. */
  clearLabel?: string
}

/** The text box with its buttons. triggerLabel is required, clearLabel adds a clear button. */
function ComboboxInput({ className, triggerLabel, clearLabel, ...props }: ComboboxInputProps) {
  return (
    <ComboboxPrimitive.InputGroup
      data-slot="combobox-input"
      className={cn(
        "well relative flex h-(--control-height) w-full min-w-0 items-center rounded-lg pe-1 has-[input:disabled]:opacity-50",
        className,
      )}
    >
      <Rest />
      <ComboboxPrimitive.Input
        className="h-full min-w-0 flex-1 bg-transparent ps-(--control-padding) text-base text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm"
        {...props}
      />
      {clearLabel && (
        <ComboboxPrimitive.Clear aria-label={clearLabel} className={button}>
          <XIcon className="size-(--icon-size)" />
        </ComboboxPrimitive.Clear>
      )}
      {/* Inside a Field, the primitive would name this button after the field instead. */}
      <ComboboxPrimitive.Trigger aria-label={triggerLabel} aria-labelledby={undefined} className={button}>
        <ChevronDownIcon className="size-(--icon-size)" />
      </ComboboxPrimitive.Trigger>
    </ComboboxPrimitive.InputGroup>
  )
}

type ComboboxContentProps = StyledProps<ComboboxPrimitive.Popup.Props> &
  Pick<ComboboxPrimitive.Positioner.Props, "side" | "align" | "sideOffset">

/** The panel. Takes side, align and sideOffset. */
function ComboboxContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  ...props
}: ComboboxContentProps) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        ref={followOpener}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          ref={smoothHeight}
          data-slot="combobox-content"
          className={cn(
            "flex max-h-[min(var(--available-height),24rem)] w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) flex-col rounded-xl border border-transparent floating pour text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=top]:data-open:slide-in-from-bottom-2 motion-reduce:animate-none",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

/** Renders one ComboboxItem per match. Its child is a function. */
function ComboboxList({ className, children, ...props }: StyledProps<ComboboxPrimitive.List.Props>) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "relative isolate min-h-0 scroll-py-1 overflow-y-auto overscroll-contain p-1.5 outline-hidden data-empty:p-0",
        className,
      )}
      {...props}
    >
      {highlight}
      {typeof children === "function" ? (
        <ComboboxPrimitive.Collection>{children}</ComboboxPrimitive.Collection>
      ) : (
        children
      )}
    </ComboboxPrimitive.List>
  )
}

/** Stays mounted without its text, because screen readers only announce changes to an existing element. */
function ComboboxEmpty({ className, ...props }: StyledProps<ComboboxPrimitive.Empty.Props>) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn("px-(--control-padding) py-4 text-center text-muted-foreground empty:p-0", className)}
      {...props}
    />
  )
}

/** Groups choices. Pass its items. */
function ComboboxGroup(props: ComboboxPrimitive.Group.Props) {
  return <ComboboxPrimitive.Group data-slot="combobox-group" {...props} />
}

/** Names a ComboboxGroup. */
function ComboboxLabel({ className, ...props }: StyledProps<ComboboxPrimitive.GroupLabel.Props>) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-(--control-padding) py-[calc(var(--space-item)-0.125rem)] text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

/** Renders the matches of a ComboboxGroup. Its child is a function. */
function ComboboxCollection(props: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection {...props} />
}

type ComboboxItemProps = StyledProps<ComboboxPrimitive.Item.Props> & {
  /** What helps to choose, such as how many customers a city has. It stands at the end of the row. */
  note?: React.ReactNode
}

/** One choice. Its value is the whole item. note stands at the end of the row, such as a number that helps to choose. */
function ComboboxItem({ className, children, note, ...props }: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "group/item relative flex min-h-(--control-height) cursor-default items-center gap-(--space-item) rounded-lg py-1 ps-(--control-padding) pe-9 wrap-anywhere outline-hidden select-none transition duration-100 motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:data-highlighted:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      {...props}
    >
      {typeof children === "string" ? (
        <span className="min-w-0 flex-1">
          <Found>{children}</Found>
        </span>
      ) : (
        children
      )}
      {note !== undefined && (
        <span data-slot="combobox-note" className="ms-auto shrink-0 text-muted-foreground tabular-nums">
          {note}
        </span>
      )}
      <CheckIcon
        strokeWidth={2.5}
        className="absolute end-3 size-(--icon-size) shrink-0 opacity-0 transition-[stroke-dashoffset,opacity] duration-300 [stroke-dasharray:24] [stroke-dashoffset:24] group-data-selected/item:opacity-100 group-data-selected/item:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
    </ComboboxPrimitive.Item>
  )
}

/** Parts two groups. */
function ComboboxSeparator({ className, ...props }: StyledProps<ComboboxPrimitive.Separator.Props>) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("mx-(--control-padding) my-1.5 h-0.5 rounded-full bg-foreground/6", className)}
      {...props}
    />
  )
}

export {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
}
