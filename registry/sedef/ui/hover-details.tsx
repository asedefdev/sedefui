"use client"

import * as React from "react"
import { PreviewCard as CardPrimitive } from "@base-ui/react/preview-card"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Ties many names to one card. */
type HoverDetailsHandle<Payload> = CardPrimitive.Handle<Payload>
/** Makes the handle that ties many names to one card. Give it to the card, and to each name together with its payload. */
const createHoverDetails = CardPrimitive.createHandle

const Card = React.createContext<{ id: string; handle: HoverDetailsHandle<unknown> } | null>(null)

type HoverDetailsProps<Payload> = CardPrimitive.Root.Props<Payload>

/** Holds one name and its card. With a handle it is the one card of many names, and its children are a function of what the name carries. */
function HoverDetails<Payload>({ handle, onOpenChange, ...props }: HoverDetailsProps<Payload>) {
  const id = React.useId()
  const [own] = React.useState(() => createHoverDetails<Payload>())
  const named = React.useRef<Element>(undefined)
  const card = handle ?? own
  return (
    <Card.Provider value={React.useMemo(() => ({ id, handle: card as HoverDetailsHandle<unknown> }), [id, card])}>
      <CardPrimitive.Root
        handle={card}
        onOpenChange={(isOpen, details) => {
          // The name is described by the card while it is open. The card also finds from where it was opened that way.
          named.current?.removeAttribute("aria-describedby")
          named.current = isOpen ? details.trigger : undefined
          named.current?.setAttribute("aria-describedby", id)
          onOpenChange?.(isOpen, details)
        }}
        {...props}
      />
    </Card.Provider>
  )
}

type HoverDetailsTriggerProps<Payload> = StyledProps<CardPrimitive.Trigger.Props<Payload>>

/** A name with more behind it. It is a link that still opens its page. A first tap on a touch screen opens the card, and a second one the page. */
function HoverDetailsTrigger<Payload>({ className, handle, onClick, ...props }: HoverDetailsTriggerProps<Payload>) {
  const around = React.useContext(Card)
  const card = (handle ?? around?.handle) as HoverDetailsHandle<Payload>
  return (
    <CardPrimitive.Trigger
      data-slot="hover-details-trigger"
      handle={card}
      delay={350}
      closeDelay={180}
      onClick={(event) => {
        const { currentTarget: name, nativeEvent } = event
        if ((nativeEvent as PointerEvent).pointerType === "touch" && !name.hasAttribute("data-popup-open")) {
          event.preventDefault()
          card.open(name.id)
        }
        onClick?.(event)
      }}
      className={cn(
        "cursor-default rounded-sm font-medium underline decoration-foreground/20 decoration-2 underline-offset-4 transition duration-200 outline-hidden hover:decoration-foreground/60 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:decoration-foreground/60 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

type HoverDetailsContentProps = StyledProps<CardPrimitive.Popup.Props> &
  Pick<CardPrimitive.Positioner.Props, "side" | "align" | "sideOffset">

/** The card. Put in it what is read, and nothing to press. It goes from name to name, and takes side, align and sideOffset. */
function HoverDetailsContent({
  className,
  side = "top",
  align = "start",
  sideOffset = 8,
  ...props
}: HoverDetailsContentProps) {
  return (
    <CardPrimitive.Portal>
      <CardPrimitive.Positioner
        ref={followOpener}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="isolate z-50 transition-[top,left,right,bottom,transform] duration-300 ease-out data-instant:transition-none motion-reduce:transition-none"
      >
        <CardPrimitive.Popup
          data-slot="hover-details-content"
          id={React.useContext(Card)?.id}
          className={cn(
            "relative max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-2xl border border-transparent floating p-4 text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 motion-reduce:animate-none",
            className,
          )}
          {...props}
        />
      </CardPrimitive.Positioner>
    </CardPrimitive.Portal>
  )
}

export {
  createHoverDetails,
  HoverDetails,
  HoverDetailsContent,
  HoverDetailsTrigger,
  type HoverDetailsContentProps,
  type HoverDetailsHandle,
  type HoverDetailsProps,
  type HoverDetailsTriggerProps,
}
