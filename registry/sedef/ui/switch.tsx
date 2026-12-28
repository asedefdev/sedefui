"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

import { glass } from "@/registry/sedef/lib/glass"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** The control. Use checked and onCheckedChange to control it. */
function Switch({ className, ...props }: StyledProps<SwitchPrimitive.Root.Props>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        // after: widens the pointer target to more than 24 pixels.
        "[--thumb:calc(var(--mark-size)+0.125rem)] relative inline-flex h-[calc(var(--thumb)+0.25rem)] w-[calc(var(--thumb)*2)] shrink-0 items-center rounded-pill bg-foreground/10 transition duration-200 hover:bg-foreground/16 outline-hidden after:absolute after:-inset-x-1 after:-inset-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:bg-brand data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none forced-colors:border",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        ref={glass}
        data-slot="switch-thumb"
        className="knob glide nacre-toggle absolute inset-y-1 start-1 end-[calc(100%-var(--thumb))] rounded-[calc((var(--mark-size)+0.375rem)/2*max(0.35,var(--corner))-0.25rem)] bg-input data-checked:start-[calc(100%-var(--thumb))] data-checked:end-1 data-checked:bg-brand-foreground forced-colors:bg-[ButtonText]"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
