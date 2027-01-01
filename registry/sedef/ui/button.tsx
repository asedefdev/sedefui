import { Button as ButtonPrimitive } from "@base-ui/react/button"
import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "cn"

/**
 * The classes of a button, for a link or another element that should look like one. A finger may land a little above or below it. `--height`
 * is its height with one line of text, and an icon alone is as tall as a line. Words that are wider than their place go on in a second line,
 * and it grows with them.
 */
const buttonVariants = cva(
  "relative inline-flex h-fit max-w-[stretch] shrink-0 items-center justify-center gap-[min(calc(var(--spacing)*1.5),var(--space-item))] rounded-lg border border-transparent bg-clip-padding py-[calc((var(--height)-1lh)/2-1px)] text-sm/[1.25rem] font-medium text-balance whitespace-normal transition duration-200 ease-out outline-hidden active:not-aria-[haspopup]:scale-97 active:duration-75 select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-blocked:cursor-not-allowed data-blocked:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:inset-y-[min(0px,calc((100%-2.5rem)/2))] motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) [&>svg:not([class*='size-'])]:my-[calc((1lh-var(--icon-size))/2)]",
  {
    variants: {
      variant: {
        default: "[--nacre:var(--nacre-on-ink)] bg-primary bg-clip-border text-primary-foreground hover:bg-primary/85",
        outline: "border-(--edge) bg-bed bg-clip-border hover:bg-bed-hover aria-expanded:bg-bed-hover",
        secondary: "bg-bed bg-clip-border text-brand-text hover:bg-bed-hover aria-expanded:bg-bed-hover",
        ghost:
          "text-muted-foreground hover:bg-foreground/6 hover:text-foreground aria-expanded:bg-foreground/6 aria-expanded:text-foreground",
        // Red is only in its icon. Without one the words carry it.
        destructive:
          "bg-bed bg-clip-border text-destructive hover:bg-bed-hover has-[svg]:text-foreground focus-visible:border-destructive focus-visible:ring-destructive/30 [&_svg]:text-destructive",
        link: "text-brand-text underline decoration-transparent underline-offset-4 hover:decoration-current",
      },
      size: {
        default: "[--height:var(--control-height)] px-(--control-padding)",
        sm: "[--height:var(--control-height-sm)] px-[calc(var(--control-padding)-0.125rem)]",
        lg: "rounded-xl [--height:calc(var(--control-height)+0.25rem)] px-[calc(var(--control-padding)+0.5rem)]",
        icon: "size-(--control-height) max-w-none p-0",
        "icon-sm": "size-(--control-height-sm) max-w-none p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> & {
  /** A plain string, so Button works in React Server Components. */
  className?: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm"
  /** The action is running. The button cannot start it twice, and keeps its size, its name and the focus. */
  pending?: boolean
}

const waits = "isolate aria-busy:cursor-progress aria-busy:opacity-100!"

/** The control itself. Renders a button with type="button" unless you pass type="submit". */
function Button({ className, variant, size, pending, disabled, ...props }: ButtonProps) {
  const { children } = props
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled || pending}
      focusableWhenDisabled={pending}
      aria-busy={pending || undefined}
      className={cn(buttonVariants({ variant, size }), pending !== undefined && waits, className)}
      {...props}
      // Without words of its own it must not even say so. In a server component, its silence would take the place of the words of a trigger.
      {...(children !== undefined &&
        pending !== undefined && {
          children: (
            <>
              {children}
              {/* The light of the shell goes on passing over the button until the action is done. It has a place of its own, because what holds it cuts off the room for a finger. */}
              <span
                aria-hidden="true"
                data-busy={pending || undefined}
                className="nacre-wait pointer-events-none absolute inset-0 -z-1 rounded-[inherit]"
              />
            </>
          ),
        })}
    />
  )
}

/** The main action and another way to do nearly the same, such as Publish and Save draft. They lie on one bed, so the quiet one needs none of its own. */
function ButtonGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "flex w-fit max-w-full flex-wrap rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset) [&>:is(a,button)]:[--height:calc(var(--control-height)-var(--plate-inset))] [&>:is(a,button)]:rounded-lg [&>.bg-bed]:border-transparent [&>.bg-bed:not(:hover)]:bg-transparent",
        className,
      )}
      {...props}
    />
  )
}

export { Button, ButtonGroup, buttonVariants, type ButtonProps }
