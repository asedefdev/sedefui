"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothHeight } from "@/registry/sedef/lib/motion"
import { lettersOf } from "@/registry/sedef/lib/names"
import { useFlights } from "@/registry/sedef/lib/pull"
import { useOnce } from "@/registry/sedef/lib/use-once"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/registry/sedef/ui/popover"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Somebody who should read it. */
interface Reader {
  id: string
  name: string
  image?: string
  /** When they read it, as people say it, such as "Today, 09:12". Left out while they have not. */
  read?: string
  /** When they were reminded, such as "Reminded today". Whoever has it is not reminded again. */
  reminded?: string
}
interface ReadByLabels {
  /** The sentence that is always there, such as "5 of 8 have read it". Also for nobody and for all. */
  standing: (read: number, all: number) => string
  /** Above those who have not read it yet, such as "Not yet". */
  waiting: string
  /** Above those who have, such as "Read". */
  read: string
  /** Reminds those who have not, such as "Remind 3 people". */
  remind: (count: number) => string
  /** Stands at the end of a list that is too long to show, such as "and 940 more". */
  more: (count: number) => string
}
interface ReadByProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Everybody who should read it. Up to six keep their place in the line, and turn to ink when they have read it. */
  people: Reader[]
  /** Reminds those who have neither read it nor been reminded. Without it, there is no button. It waits for the promise. */
  onRemind?: (ids: string[]) => void | Promise<void>
  labels: ReadByLabels
}

/** As many faces as can be told apart in a line. */
const most = 6
/** As many names as somebody would read. */
const longest = 100

/** A person as a small circle. In the line it turns to ink. */
const Face = ({ of: { name, image, read }, inLine }: { of: Reader; inLine?: boolean }) => (
  <Avatar
    size="sm"
    data-read={inLine && read ? "" : undefined}
    className={cn(
      "transition-colors duration-300 data-read:bg-foreground data-read:text-background motion-reduce:transition-none",
      inLine && "bg-foreground/10 text-foreground",
    )}
  >
    {image && <AvatarImage src={image} />}
    <AvatarFallback>{lettersOf(name)}</AvatarFallback>
  </Avatar>
)

/** Who has read something and who has not. One line, and the names when somebody asks for them. */
function ReadBy({ people, onRemind, labels, className, ...props }: ReadByProps) {
  const lists = React.useRef<HTMLDivElement>(null)
  const [isReminding, run] = useOnce()
  const read = people.filter((one) => one.read)
  const waiting = people.filter((one) => !one.read)
  const open = waiting.filter((one) => !one.reminded)
  const faces = people.length <= most ? people : read.slice(-3)
  useFlights(lists, read.map((one) => one.id).join("\n"))

  const list = (name: string, some: Reader[]) =>
    some.length > 0 && (
      <section aria-label={name}>
        <h3 className="flex justify-between gap-3 text-muted-foreground">
          {name}
          <RollingNumber>{`${some.length}`}</RollingNumber>
        </h3>
        <ul className="mt-1">
          {some.slice(0, longest).map((one) => (
            <li key={one.id} data-fly={one.id} className="flex min-h-9 min-w-0 items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <Face of={one} />
                <span className="min-w-0 truncate">{one.name}</span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
                {one.read ?? one.reminded}
              </span>
            </li>
          ))}
          {some.length > longest && (
            <li className="flex min-h-9 items-center text-muted-foreground">{labels.more(some.length - longest)}</li>
          )}
        </ul>
      </section>
    )

  return (
    <Popover>
      <PopoverTrigger
        data-slot="read-by"
        className={cn(
          "inline-flex min-h-(--control-height-sm) pointer-coarse:min-h-10 max-w-full cursor-default flex-wrap items-center gap-x-2 py-1 rounded-lg px-2 text-start text-sm text-muted-foreground transition-colors duration-200 outline-hidden hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-foreground/6 aria-expanded:text-foreground motion-reduce:transition-none",
          className,
        )}
        {...props}
      >
        {faces.length > 0 && (
          <span aria-hidden="true" className="flex shrink-0 gap-0.5">
            {faces.map((one) => (
              <Face key={one.id} of={one} inLine />
            ))}
          </span>
        )}
        <RollingNumber className="min-w-0">{labels.standing(read.length, people.length)}</RollingNumber>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <PopoverTitle>
          <RollingNumber>{labels.standing(read.length, people.length)}</RollingNumber>
        </PopoverTitle>
        <div ref={smoothHeight} className="min-h-0 shrink-0">
          <div ref={lists} className="flex flex-col gap-4">
            {list(labels.waiting, waiting)}
            {onRemind && open.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                pending={isReminding}
                onClick={() => void run(() => onRemind(open.map((one) => one.id)))}
                className="-mt-2 self-start"
              >
                <RollingNumber>{labels.remind(open.length)}</RollingNumber>
              </Button>
            )}
            {list(labels.read, read)}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { ReadBy, type ReadByLabels, type ReadByProps, type Reader }
