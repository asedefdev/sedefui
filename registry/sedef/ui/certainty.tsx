"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/sedef/ui/popover"
import { Unfold } from "@/registry/sedef/ui/unfold"

/** "read" stands in a source, "guessed" follows from others like it, "unsure" needs a person, and "checked" has had one. */
type CertaintyLevel = "read" | "guessed" | "unsure" | "checked"
interface CertaintyProps extends Omit<React.ComponentProps<"button">, "children"> {
  level: CertaintyLevel
  /** The word for it, such as "in the document", "like the last ones", "not sure" or "checked by Lena". */
  children: string
  /** Why, in one or two sentences: the place in the source, the others that are like it, or what is in doubt. */
  reason: React.ReactNode
  /** What a person can do about it, such as a Button that says that it is right. */
  action?: React.ReactNode
}

/** An agent is a tile and a person is round, so the mark becomes round when a person has looked. */
const marks: Record<CertaintyLevel, string> = {
  read: "w-full",
  guessed: "w-1/2",
  unsure: "w-0",
  checked: "w-full",
}

/** How sure an agent is of something, as a word with a tiny mark. The reason opens when somebody points at it or presses it. */
function Certainty({ className, level, children, reason, action, ...props }: CertaintyProps) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={250}
        closeDelay={150}
        render={
          <button
            type="button"
            data-slot="certainty"
            data-level={level}
            className={cn(
              "relative inline-flex max-w-full min-w-0 cursor-default items-center gap-1.5 rounded-md align-baseline text-xs outline-hidden transition-[color,box-shadow] duration-200 select-none before:absolute before:-inset-x-1.5 before:-inset-y-1.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-transparent data-popup-open:text-foreground motion-reduce:transition-none pointer-coarse:before:-inset-y-3",
              level === "unsure" ? "font-medium text-foreground" : "text-muted-foreground",
              className,
            )}
            {...props}
          />
        }
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-2.5 shrink-0 overflow-hidden bg-foreground/18 transition-[border-radius] duration-300 motion-reduce:transition-none",
            level === "checked" ? "rounded-[5px]" : "rounded-[3px]",
          )}
        >
          <span
            className={cn(
              "bg-foreground transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
              marks[level],
            )}
          />
        </span>
        <span ref={smoothText} className="min-w-0 truncate">
          {children}
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="gap-0">
        <PopoverHeader>
          <PopoverTitle>
            <span ref={smoothText} className="inline-block first-letter:uppercase">
              {children}
            </span>
          </PopoverTitle>
          <PopoverDescription>{reason}</PopoverDescription>
        </PopoverHeader>
        <Unfold>{action && <div className="flex flex-wrap gap-2 pt-3">{action}</div>}</Unfold>
      </PopoverContent>
    </Popover>
  )
}

export { Certainty, type CertaintyLevel, type CertaintyProps }
