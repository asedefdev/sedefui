import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "cn"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** The tones an agent can have. A new agent may take one of them by chance. */
const avatarTones = ["pearl", "sea", "lagoon", "moss", "shell", "sunset", "rose", "lilac"] as const
/** The tones that an agent can have. */
type AvatarTone = (typeof avatarTones)[number]

type AvatarProps = StyledProps<AvatarPrimitive.Root.Props> & {
  /** The person's name. Leave it out when the name is written beside the avatar, so it is not read twice. */
  "aria-label"?: string
  /** An agent is a tile, in ink or in a tone of its own, so it is never taken for a person. */
  kind?: "person" | "agent"
  /** Only for agents: the tone of the shell its tile is cut from. It tells agents apart, and never means a status. Without it the tile is ink. */
  tone?: AvatarTone
  /** Which part of the star the tile shows. Only with a tone. */
  cut?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  /** "sm" stands in a line of text. */
  size?: "default" | "sm"
  /** The agent is at work. Light passes over it until it is done. */
  busy?: boolean
}

/** The circle, or the tile of an agent. Pass aria-label with the name when no visible name is beside it. */
function Avatar({ className, kind = "person", size = "default", tone, cut = 1, busy = false, ...props }: AvatarProps) {
  const named = Boolean(props["aria-label"])
  const toned = kind === "agent" && tone
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-kind={kind}
      data-size={size}
      data-tone={toned || undefined}
      data-cut={toned ? cut : undefined}
      data-busy={busy ? "" : undefined}
      role={named ? "img" : undefined}
      aria-hidden={named ? undefined : true}
      className={cn(
        "group/avatar relative flex shrink-0 overflow-hidden select-none",
        size === "sm" ? "size-[calc(var(--mark-size)+0.375rem)]" : "size-[calc(var(--control-height)-0.25rem)]",
        // Light passes under the letters, and over a picture.
        kind === "agent"
          ? "nacre-wait facets rounded-[calc(32%*min(1,var(--corner)*2))] has-data-[slot=avatar-image]:after:z-0"
          : "rounded-full bg-foreground/12 text-foreground",
        kind === "agent" && (toned ? "[--nacre:0.9]" : "bg-foreground text-background [--nacre:0.6]"),
        className,
      )}
      {...props}
    />
  )
}

/** The picture. Pass src. */
function AvatarImage({ className, alt = "", ...props }: StyledProps<AvatarPrimitive.Image.Props>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      alt={alt}
      className={cn(
        "size-full object-cover transition data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** Initials, shown until the picture has loaded or when it fails. */
function AvatarFallback({ className, ...props }: StyledProps<AvatarPrimitive.Fallback.Props>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit] text-xs font-medium group-data-[kind=agent]/avatar:font-semibold group-data-[size=sm]/avatar:text-[0.625rem] group-data-[size=sm]/avatar:leading-none",
        className,
      )}
      {...props}
    />
  )
}

type AvatarGroupProps = React.ComponentProps<"div"> &
  /** Names the group, or points to the heading that does. */
  ({ "aria-label": string } | { "aria-labelledby": string })

/** Each one is cut out around the next, so the ground shows between them, whatever it is. The tile of an agent covers nobody. */
function AvatarGroup({ className, ...props }: AvatarGroupProps) {
  return (
    <div
      role="group"
      data-slot="avatar-group"
      className={cn(
        "flex [--next:calc(150%-0.375rem)] -space-x-1.5 *:not-last:[mask-image:radial-gradient(56%_56%_at_var(--next)_50%,transparent_98%,#000)] rtl:[--next:calc(0.375rem-50%)] [&>:has(+[data-kind=agent])]:me-0.5 [&>:has(+[data-kind=agent])]:[mask-image:none]",
        className,
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarFallback, AvatarGroup, AvatarImage, avatarTones, type AvatarTone }
