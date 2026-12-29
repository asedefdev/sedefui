import * as React from "react"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

type PictureCardsProps = React.ComponentProps<"ul"> & {
  /** Names them, such as "Your sites". */
  "aria-label": string
}

/** Things that are known by how they look. One alone takes the whole width, more stand two by two. */
function PictureCards({ className, ...props }: PictureCardsProps) {
  return (
    <div data-slot="picture-cards" className="@container/pictures w-full min-w-0">
      <ul
        className={cn("grid gap-(--space-section) @xl/pictures:grid-cols-2 @xl/pictures:*:only:col-span-2", className)}
        {...props}
      />
    </div>
  )
}

interface PictureCardProps {
  className?: string
  name: string
  /** One line about it. */
  note?: React.ReactNode
  /** The address of the picture. */
  src?: string
  /** Drawn while there is no picture, and where it could not be loaded. It fills the place of the picture. */
  fallback: React.ReactNode
  /** What matters at the end, such as a Badge. */
  aside?: React.ReactNode
  /** The link that opens it, such as <a href="/sites/12" />. */
  render: React.ReactElement
}

/** One of them. The whole card is the link. */
function PictureCard({ className, name, note, src, fallback, aside, render }: PictureCardProps) {
  const about = React.useId()
  const cover = useRender({
    render,
    props: {
      "aria-label": name,
      "aria-describedby":
        [note !== undefined && `${about}-note`, aside !== undefined && `${about}-aside`].filter(Boolean).join(" ") ||
        undefined,
      className:
        "absolute inset-0 rounded-[inherit] transition duration-200 outline-hidden hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
    },
  })
  return (
    <li
      data-slot="picture-card"
      className={cn(
        "group/picture relative flex min-w-0 flex-col rounded-3xl bg-card text-sm shadow-raised transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative m-(--plate-inset) grid aspect-[16/10] @xl/pictures:group-only/picture:aspect-[2/1] overflow-clip rounded-[max(0px,calc(var(--radius)*1.8-var(--plate-inset)))] bg-bed *:col-start-1 *:row-start-1 *:size-full *:min-h-0 *:min-w-0"
      >
        <span className="grid place-items-center text-muted-foreground">{fallback}</span>
        {src && (
          // It lies over the drawing, and is left out where it could not be loaded.
          <img
            src={src}
            alt=""
            loading="lazy"
            className="object-cover object-top transition duration-300 group-hover/picture:scale-[1.015] motion-reduce:transition-none starting:opacity-0"
            onError={(event) => {
              event.currentTarget.hidden = true
            }}
            onLoad={(event) => {
              event.currentTarget.hidden = false
            }}
          />
        )}
      </span>
      <span className="flex min-w-0 items-center gap-(--space-stack) px-(--space-inset) pt-(--space-item) pb-(--space-stack)">
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block text-base font-medium text-pretty wrap-anywhere">
            {name}
          </span>
          {note !== undefined && (
            <span id={`${about}-note`} className="block text-pretty wrap-anywhere text-muted-foreground">
              {note}
            </span>
          )}
        </span>
        {aside !== undefined && (
          <span id={`${about}-aside`} className="flex shrink-0">
            {aside}
          </span>
        )}
      </span>
      {cover}
    </li>
  )
}

export { PictureCard, type PictureCardProps, PictureCards, type PictureCardsProps }
