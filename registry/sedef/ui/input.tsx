import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** The text control. Place it inside a Field to get its label, description and error. Takes the props of an input element, such as value and onChange. */
function Input({ className, ...props }: StyledProps<InputPrimitive.Props>) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        "well h-(--control-height) w-full min-w-0 rounded-lg px-(--control-padding) py-1 text-base text-foreground file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
