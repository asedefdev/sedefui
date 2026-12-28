"use client"

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { cn } from "cn"

import { MinusIcon } from "@/registry/sedef/lib/icons"
import { followPlate } from "@/registry/sedef/lib/motion"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** The questions lie on a bed. The open one is a plate, which goes along to the next one. Where several can be open, each has a plate of its own. */
function Accordion({
  className,
  multiple = false,
  children,
  ...props
}: StyledProps<AccordionPrimitive.Root.Props<string>>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-several={multiple ? "" : undefined}
      multiple={multiple}
      className={cn(
        "group/accordion relative isolate flex w-full min-w-0 flex-col rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset)",
        className,
      )}
      {...props}
    >
      {!multiple && (
        <span
          ref={followPlate}
          aria-hidden="true"
          data-under="[data-slot=accordion-item][data-open]"
          className="absolute inset-x-(--plate-inset) -z-1 rounded-lg bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
        />
      )}
      {children}
    </AccordionPrimitive.Root>
  )
}

/** One section. Its value names it. */
function AccordionItem({ className, ...props }: StyledProps<AccordionPrimitive.Item.Props>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "min-w-0 rounded-lg transition duration-200 group-data-several/accordion:data-open:bg-plate group-data-several/accordion:data-open:shadow-raised motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

type AccordionTriggerProps = StyledProps<AccordionPrimitive.Trigger.Props> & {
  /** The heading level that fits the page around it. */
  level?: 2 | 3 | 4 | 5 | 6
}

/** The title that opens the section. Its level says which heading it is, 3 when none is given. */
function AccordionTrigger({ className, level = 3, children, ...props }: AccordionTriggerProps) {
  const Heading = `h${level}` as const
  return (
    <AccordionPrimitive.Header render={<Heading />} className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex min-h-[calc(var(--control-height)+0.375rem)] min-w-0 flex-1 cursor-default items-center justify-between gap-3 rounded-lg px-(--control-padding) py-(--space-item) text-start text-sm font-medium wrap-anywhere transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none",
          className,
        )}
        {...props}
      >
        {children}
        {/* A plus. Its standing line lies down while the answer is open. */}
        <span
          aria-hidden="true"
          className="grid size-[calc(var(--mark-size)+0.375rem)] shrink-0 place-items-center text-muted-foreground transition-colors duration-200 group-hover/accordion-trigger:text-foreground motion-reduce:transition-none"
        >
          <MinusIcon className="col-start-1 row-start-1 size-(--icon-size)" />
          <MinusIcon className="col-start-1 row-start-1 size-(--icon-size) rotate-90 transition-[rotate] duration-300 group-data-panel-open/accordion-trigger:rotate-180 motion-reduce:transition-none" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

/** What the section holds. It grows and shrinks smoothly. */
function AccordionContent({ className, children, ...props }: StyledProps<AccordionPrimitive.Panel.Props>) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        className={cn("px-(--control-padding) pt-0.5 pb-(--space-stack) text-pretty text-muted-foreground", className)}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }
