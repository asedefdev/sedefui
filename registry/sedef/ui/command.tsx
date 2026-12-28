"use client"

import * as React from "react"
import { Autocomplete as CommandPrimitive } from "@base-ui/react/autocomplete"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { SearchIcon } from "@/registry/sedef/lib/icons"
import { smoothHeight, smoothPlate } from "@/registry/sedef/lib/motion"
import { DialogContent, DialogTitle } from "@/registry/sedef/ui/dialog"

/** Lies under the row that the pointer or the keyboard is on. */
const highlight = (
  <span
    ref={smoothPlate}
    aria-hidden="true"
    data-under="[data-highlighted]"
    className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
  />
)

type StyledProps<P> = Omit<P, "className"> & { className?: string }

const Close = React.createContext<() => void>(() => {})

type CommandProps<Item> = Pick<CommandPrimitive.Root.Props<Item>, "filter" | "itemToStringValue" | "limit"> & {
  /** Commands as { value, label }, or groups of them as { value, items }. Typing filters them by label. */
  items: readonly Item[]
  /** Language of the labels, such as "tr". It decides which letters count as the same. */
  locale?: Intl.LocalesArgument
  /** Called with the typed text, for example to load matching items. */
  onQueryChange?: (query: string) => void
  children?: React.ReactNode
  className?: string
}

/** The same without a window, inside a page. items is required. */
function Command<Item>({ className, children, items, onQueryChange, ...props }: CommandProps<Item>) {
  const [query, setQuery] = React.useState("")
  return (
    <CommandPrimitive.Root
      inline
      open
      autoHighlight="always"
      items={items as readonly unknown[]}
      value={query}
      onValueChange={(value: string, { reason }: { reason: string }) => {
        // Running a command would otherwise write its label into the search box.
        if (reason === "item-press") return
        setQuery(value)
        onQueryChange?.(value)
      }}
      {...(props as object)}
    >
      <div ref={smoothHeight} data-slot="command" className={cn("flex min-h-0 w-full flex-col text-sm", className)}>
        {children}
      </div>
    </CommandPrimitive.Root>
  )
}

type CommandDialogProps<Item> = CommandProps<Item> &
  Pick<DialogPrimitive.Root.Props, "open" | "defaultOpen" | "onOpenChange"> & {
    /** Names the dialog for screen readers. It is not visible. */
    title: string
  }

/** The palette in a window. title and items are required. Control it with open and onOpenChange. */
function CommandDialog<Item>({
  title,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: CommandDialogProps<Item>) {
  const actions = React.useRef<DialogPrimitive.Root.Actions | null>(null)
  const close = React.useCallback(() => actions.current?.close(), [])
  return (
    <DialogPrimitive.Root actionsRef={actions} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn("top-[12dvh] max-h-[min(28rem,76dvh)] max-w-lg translate-y-0 overflow-hidden", className)}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <Close.Provider value={close}>
          <Command {...props} />
        </Close.Provider>
      </DialogContent>
    </DialogPrimitive.Root>
  )
}

type CommandInputProps = StyledProps<CommandPrimitive.Input.Props> & {
  /** Names the search box. A placeholder is not a name. */
  "aria-label": string
}

/** The search box. aria-label is required. */
function CommandInput({ className, ...props }: CommandInputProps) {
  return (
    <div data-slot="command-input" className="m-2 mb-0 flex shrink-0 items-center gap-2.5 rounded-lg bg-bed px-3.5">
      <SearchIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
      <CommandPrimitive.Input
        className={cn(
          "h-[calc(var(--control-height)+0.375rem)] min-w-0 flex-1 bg-transparent text-base text-foreground outline-hidden placeholder:text-muted-foreground md:text-sm",
          className,
        )}
        {...props}
      />
    </div>
  )
}

/** Renders the matches. Its child is a function. */
function CommandList({ className, children, ...props }: StyledProps<CommandPrimitive.List.Props>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "relative isolate min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-2 outline-hidden data-empty:p-0",
        className,
      )}
      {...props}
    >
      {highlight}
      {typeof children === "function" ? (
        <CommandPrimitive.Collection>{children}</CommandPrimitive.Collection>
      ) : (
        children
      )}
    </CommandPrimitive.List>
  )
}

/** Stays mounted without its text, because screen readers only announce changes to an existing element. */
function CommandEmpty({ className, ...props }: StyledProps<CommandPrimitive.Empty.Props>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("px-4 py-8 text-center text-muted-foreground empty:p-0", className)}
      {...props}
    />
  )
}

type CommandGroupProps = Omit<StyledProps<CommandPrimitive.Group.Props>, "children"> & {
  heading: string
  /** Renders one CommandItem per item, or holds them directly. */
  children?: CommandPrimitive.Collection.Props["children"] | React.ReactNode
}

/** A named group. Pass heading and items. */
function CommandGroup({ heading, children, ...props }: CommandGroupProps) {
  return (
    <CommandPrimitive.Group data-slot="command-group" {...props}>
      <CommandPrimitive.GroupLabel className="px-(--control-padding) py-[calc(var(--space-item)-0.125rem)] text-xs font-medium text-muted-foreground">
        {heading}
      </CommandPrimitive.GroupLabel>
      {typeof children === "function" ? (
        <CommandPrimitive.Collection>{children}</CommandPrimitive.Collection>
      ) : (
        children
      )}
    </CommandPrimitive.Group>
  )
}

type CommandItemProps = Omit<StyledProps<CommandPrimitive.Item.Props>, "onClick" | "onSelect"> & {
  /** Runs on click and on Enter. In a CommandDialog, the dialog closes afterwards. */
  onSelect?: () => void
}

/** One command. onSelect runs on click and Enter, then the CommandDialog closes. */
function CommandItem({ className, onSelect, ...props }: CommandItemProps) {
  const close = React.useContext(Close)
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "flex min-h-(--control-height) cursor-default items-center gap-2.5 rounded-lg px-(--control-padding) py-1 outline-hidden select-none transition duration-100 motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:data-highlighted:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      onClick={() => {
        onSelect?.()
        close()
      }}
      {...props}
    />
  )
}

/** Shows a keyboard shortcut. It does not listen for it. */
function CommandShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="command-shortcut"
      className={cn("ms-auto ps-4 font-sans text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Parts two groups. */
function CommandSeparator({ className, ...props }: StyledProps<CommandPrimitive.Separator.Props>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("mx-(--control-padding) my-1.5 h-0.5 rounded-full bg-foreground/6", className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
