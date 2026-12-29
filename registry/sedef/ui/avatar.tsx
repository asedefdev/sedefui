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
  /** "sm" stands in a line of text, "lg" at the head of a card or in a list on a phone, "xl" on a page about one of them. The letters grow with it, also when a className sets another size. */
  size?: keyof typeof sizes
  /** The agent is at work. Light passes over it until it is done. */
  busy?: boolean
}

/** All of them follow the density. */
const sizes = {
  sm: "size-[calc(var(--mark-size)+0.375rem)]",
  default: "size-[calc(var(--control-height)-0.25rem)]",
  lg: "size-[calc(var(--control-height)+0.5rem)]",
  xl: "size-[calc(var(--control-height)+1.75rem)]",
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
        "group/avatar @container-[size] relative flex shrink-0 overflow-hidden select-none",
        sizes[size],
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
        "flex size-full items-center justify-center rounded-[inherit] text-[length:max(var(--text-xs),44cqi-0.25rem)]/none font-medium group-data-[kind=agent]/avatar:font-semibold group-data-[size=sm]/avatar:text-[length:max(0.625rem,44cqi-0.25rem)]",
        // In the tile of a team, letters that nobody could read are left out. The tone and the picture remain.
        "in-data-[slot=avatar-team]:text-[length:46cqi]! @max-[1.2rem]:in-data-[slot=avatar-team]:opacity-0",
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

/** Each lies in its corner of the tile. Two stand across from each other, so that they are larger, and a third stands in the middle. */
const team = cn(
  "grid shrink-0 grid-cols-2 grid-rows-2 *:size-[96%] *:nth-[n+5]:hidden",
  "*:even:justify-self-end *:nth-[n+3]:self-end",
  "*:only:col-span-2 *:only:row-span-2 *:only:size-full",
  "[&:has(>:nth-child(2):last-child)>*]:[grid-area:1/1/3/3] [&:has(>:nth-child(2):last-child)>*]:size-[calc(48%+6%*min(1,var(--corner)*2))] [&:has(>:nth-child(2):last-child)>:last-child]:self-end",
  "[&>:nth-child(3):last-child]:col-span-2 [&>:nth-child(3):last-child]:w-[48%] [&>:nth-child(3):last-child]:justify-self-center",
)

type AvatarTeamProps = React.ComponentProps<"span"> & {
  /** Its name. Leave it out when the name is written beside it, so it is not read twice. */
  "aria-label"?: string
  /** As large as an Avatar of the same size. */
  size?: keyof typeof sizes
}

/** Up to four Avatars in the place of one, for a room, a team or a group chat. Those after the fourth are not shown. */
function AvatarTeam({ className, size = "default", ...props }: AvatarTeamProps) {
  const named = Boolean(props["aria-label"])
  return (
    <span
      data-slot="avatar-team"
      role={named ? "img" : undefined}
      aria-hidden={named ? undefined : true}
      className={cn(team, sizes[size], className)}
      {...props}
    />
  )
}

export { Avatar, AvatarFallback, AvatarGroup, AvatarImage, AvatarTeam, avatarTones, type AvatarTone }
