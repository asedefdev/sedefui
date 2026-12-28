"use client"

import * as React from "react"
import { cn } from "cn"

import { Button, type ButtonProps } from "@/registry/sedef/ui/button"

type TwoStepButtonProps = Omit<ButtonProps, "children" | "onClick" | "variant" | "pending"> & {
  /** What it does, with its icon. */
  children: React.ReactNode
  /** Stands in its place after the first press, such as "Sure?". */
  question: string
  /** The second press. */
  onConfirm: () => void
  /** It has been done. The button now offers to take it back. */
  done?: boolean
  /** The words for taking it back. */
  undoLabel?: string
  onUndo?: () => void
}

/** A second press this soon is a double click, not an answer. */
const soon = 350
const patience = 4000

/**
 * Asks in its own place. The first press fills the button with red and asks, the second one does it. It keeps its size,
 * and goes back by itself after four seconds, with Escape, or when the focus leaves.
 */
function TwoStepButton({
  className,
  children,
  question,
  onConfirm,
  done = false,
  undoLabel,
  onUndo,
  onBlur,
  onKeyDown,
  ...props
}: TwoStepButtonProps) {
  const [asked, setAsked] = React.useState<number>()
  React.useEffect(() => {
    if (asked === undefined) return
    const back = setTimeout(() => setAsked(undefined), patience)
    return () => clearTimeout(back)
  }, [asked])
  const asks = asked !== undefined && !done
  const press = (now: number) => {
    if (done) return onUndo?.()
    if (asked === undefined) return setAsked(now)
    if (now - asked < soon) return
    setAsked(undefined)
    onConfirm()
  }
  const faces = [
    { name: "does", isShown: !asks && !(done && undoLabel), content: children },
    { name: "asks", isShown: asks, content: question },
    ...(undoLabel ? [{ name: "undoes", isShown: done, content: undoLabel }] : []),
  ]
  return (
    <>
      <Button
        data-slot="two-step-button"
        data-asks={asks ? "" : undefined}
        variant="destructive"
        className={cn(
          "group/two-step relative isolate overflow-hidden transition data-asks:text-white motion-reduce:transition-none",
          className,
        )}
        onClick={(event) => press(event.timeStamp)}
        onBlur={(event) => {
          setAsked(undefined)
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          // Inside a dialog, Escape takes back the question first.
          if (event.key === "Escape" && asks) {
            event.stopPropagation()
            setAsked(undefined)
          }
          onKeyDown?.(event)
        }}
        {...props}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0 -inset-x-6 -z-1 -translate-x-full rounded-full bg-[oklch(from_var(--destructive)_0.51_0.165_h)] transition-[translate] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-asks/two-step:translate-x-0 motion-reduce:transition-none rtl:translate-x-full"
        />
        <span className="grid place-items-center">
          {faces.map(({ name, isShown, content }) => (
            <span
              key={name}
              aria-hidden={!isShown}
              className={cn(
                "col-start-1 row-start-1 flex items-center gap-[inherit] transition-opacity duration-150 motion-reduce:transition-none",
                !isShown && "opacity-0",
              )}
            >
              {content}
            </span>
          ))}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {asks ? question : ""}
      </span>
    </>
  )
}

export { TwoStepButton, type TwoStepButtonProps }
