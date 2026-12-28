"use client"

import * as React from "react"
import { cn } from "cn"

import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"

/** One state of the document, who made it and when. */
interface Version {
  id: string
  /** Who made it. */
  name: string
  /** A small Avatar of them. */
  face: React.ReactNode
  /** As short as it can be, such as "Mon 10:15". */
  when: string
  /** What they did, such as "Added the payment by instalments". */
  note: string
}
type VersionsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Names it for screen readers, such as "Versions". */
  label: string
  /** From the first to the last. The last one is how it is now. */
  versions: Version[]
  /** The id of the version that is shown. */
  value: string
  /** Comes at once at each version the plate passes. Show it right away, so that the text follows the hand. */
  onValueChange: (id: string) => void
  /** Makes the shown version the one of now. Add it as a new version, so that nothing is lost. */
  onRestore?: (id: string) => void
  restoreLabel?: string
}

/** The days of a text on one bed. The plate follows the hand, and the text follows the plate. */
function Versions({
  className,
  label,
  versions,
  value,
  onValueChange,
  onRestore,
  restoreLabel,
  ...props
}: VersionsProps) {
  const [pull, setPull] = React.useState<number>()
  const track = React.useRef<HTMLDivElement>(null)
  const plate = React.useRef<HTMLSpanElement>(null)
  /** Where on the plate it was taken. */
  const grab = React.useRef<number>(undefined)
  const count = versions.length
  const index = Math.max(
    0,
    versions.findIndex((one) => one.id === value),
  )
  const at = pull ?? index
  const was = React.useRef(value)
  React.useEffect(() => {
    if (was.current !== value && plate.current) passLight(plate.current)
    was.current = value
  }, [value])
  const isRtl = () => getComputedStyle(track.current!).direction === "rtl"
  const placeOf = (event: React.PointerEvent) => {
    const box = track.current!.getBoundingClientRect()
    const share = (event.clientX - box.left) / box.width
    return (isRtl() ? 1 - share : share) * count - 0.5
  }
  const fit = (place: number) => Math.max(0, Math.min(count - 1, place))
  const choose = (next: number) => {
    if (next !== index) onValueChange(versions[next]!.id)
  }
  const drop = () => {
    grab.current = undefined
    setPull(undefined)
  }
  const shown = versions[index]
  if (!shown) return null
  const isNow = index === count - 1
  return (
    <div data-slot="versions" className={cn("flex min-w-0 flex-col gap-(--space-stack)", className)} {...props}>
      <div className="flex min-h-(--control-height-sm) items-center justify-between gap-(--space-item) px-1.5 text-sm">
        <div className="grid min-w-0 items-center *:[grid-area:1/1]">
          <p ref={smoothText} className="min-w-0 text-pretty">
            <span className="font-medium">{shown.name}</span>{" "}
            <span className="text-muted-foreground">{shown.note}</span>
          </p>
          {/* The longest note keeps the room, so that the plate stays under the hand. */}
          {versions.map((one) => (
            <p key={one.id} aria-hidden="true" className="invisible text-pretty">
              <span className="font-medium">{one.name}</span> {one.note}
            </p>
          ))}
        </div>
        {onRestore && (
          <Button
            size="sm"
            variant="secondary"
            inert={isNow}
            className={cn("transition motion-reduce:transition-none", isNow && "opacity-0")}
            onClick={() => onRestore(shown.id)}
          >
            {restoreLabel}
          </Button>
        )}
      </div>
      <div data-slot="versions-bed" className="rounded-2xl bg-bed p-(--plate-inset)">
        <div
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={1}
          aria-valuemax={count}
          aria-valuenow={index + 1}
          aria-valuetext={`${shown.when}, ${shown.name}: ${shown.note}`}
          className="group/track relative isolate flex cursor-default touch-pan-y rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] outline-hidden transition select-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            const place = placeOf(event)
            // On the plate it is taken where it was touched. Elsewhere the plate comes.
            if (Math.abs(place - index) <= 0.5) {
              grab.current = place - index
              setPull(index)
            } else choose(Math.round(fit(place)))
          }}
          onPointerMove={(event) => {
            if (grab.current === undefined) return
            const place = fit(placeOf(event) - grab.current)
            setPull(place)
            choose(Math.round(place))
          }}
          onPointerUp={drop}
          onPointerCancel={drop}
          onKeyDown={(event) => {
            const by = isRtl() ? -1 : 1
            const next = {
              ArrowRight: index + by,
              ArrowLeft: index - by,
              ArrowUp: index + 1,
              ArrowDown: index - 1,
              Home: 0,
              End: count - 1,
            }[event.key]
            if (next === undefined) return
            event.preventDefault()
            choose(fit(next))
          }}
        >
          <span
            ref={plate}
            aria-hidden="true"
            data-slot="versions-plate"
            style={{ width: `${100 / count}%`, insetInlineStart: `${(at / count) * 100}%` }}
            className={cn(
              "nacre absolute inset-y-0 -z-1 cursor-grab rounded-[inherit] bg-plate shadow-raised transition-[inset-inline-start,width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-active/track:cursor-grabbing motion-reduce:transition-none",
              pull !== undefined && "duration-0",
            )}
          />
          {versions.map((one, place) => (
            <span
              key={one.id}
              className="@container flex min-w-0 flex-1 transition-[flex-grow,opacity] duration-300 motion-reduce:transition-none starting:grow-0 starting:opacity-0"
            >
              <span className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1.5 text-center @min-[7rem]:flex-row @min-[7rem]:gap-2">
                <span className="hidden @min-[1.5rem]:block">{one.face}</span>
                {/* With very many, or on a phone, there is not even room for a face. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full bg-foreground/30 transition-colors duration-200 motion-reduce:transition-none @min-[1.5rem]:hidden",
                    place === index && "bg-foreground",
                  )}
                />
                {/* With many versions there is no room for the times. The line above says the one that counts. */}
                <span
                  ref={smoothText}
                  className={cn(
                    "hidden max-w-full truncate px-0.5 text-xs text-muted-foreground tabular-nums transition-colors duration-200 motion-reduce:transition-none @min-[3.25rem]:block",
                    place === index && "text-foreground",
                  )}
                >
                  {one.when}
                </span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export { Versions, type Version, type VersionsProps }
