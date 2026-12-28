import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/** The text control. It grows up to a limit and then scrolls. Set rows for a taller start. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <InputPrimitive
      data-slot="textarea"
      render={<textarea />}
      className={cn(
        "well field-sizing-content block max-h-60 min-h-16 w-full min-w-0 resize-none rounded-lg px-(--control-padding) py-(--space-item) text-base text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      // The primitive is typed for <input>, but passes every prop on to the element it renders.
      {...(props as unknown as Omit<InputPrimitive.Props, "className">)}
    />
  )
}

export { Textarea }
