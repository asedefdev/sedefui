"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"
import { useFlights } from "@/registry/sedef/lib/pull"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/sedef/ui/avatar"

/** Somebody who has this open right now. An agent has kind="agent" and its tone, like its Avatar everywhere else. */
interface PersonHere extends Pick<React.ComponentProps<typeof Avatar>, "kind" | "tone" | "cut"> {
  id: string
  name: string
  /** One or two letters for the Avatar. */
  letters: string
  image?: string
  /** Where they are, by the name of the place. Without one they only look on. */
  at?: string
  /** They are changing it. Others wait until they are done. */
  isWriting?: boolean
}

interface WhoIsHereLabels {
  /** Stands beside somebody who is changing something, such as "Lena is writing". */
  writing: (name: string) => string
  /** Counts those for whom there is no room, such as "+4". */
  more: (many: number) => string
}

const Here = React.createContext<{ people: PersonHere[]; labels: WhoIsHereLabels } | null>(null)
function useHere() {
  const here = React.useContext(Here)
  if (!here) throw new Error("LookingOn, HereAt and useWriterAt must be inside WhoIsHere.")
  return here
}

type WhoIsHereProps = React.ComponentProps<"div"> & {
  /** Everyone who has this open, except the person who reads it. */
  people: PersonHere[]
  labels: WhoIsHereLabels
}

/** Holds a screen that several people are on. Whoever moves goes to their new place, and does not vanish and appear. */
function WhoIsHere({ people, labels, ...props }: WhoIsHereProps) {
  const root = React.useRef<HTMLDivElement>(null)
  useFlights(root, people.map(({ id, at }) => `${id} ${at}`).join("\n"))
  return (
    <Here.Provider value={React.useMemo(() => ({ people, labels }), [people, labels])}>
      <div ref={root} data-slot="who-is-here" {...props} />
    </Here.Provider>
  )
}

/** The faces, and how many more there are. */
function Faces({ people, most }: { people: PersonHere[]; most: number }) {
  const { labels } = useHere()
  // One more face takes no more room than a number does.
  const shown = people.length > most + 1 ? people.slice(0, most) : people
  const rest = people.slice(shown.length)
  return (
    <>
      {shown.map((one) => (
        <span key={one.id} data-fly={one.id} title={one.name} className="flex shrink-0">
          <Avatar
            size="sm"
            kind={one.kind}
            tone={one.tone}
            cut={one.cut}
            busy={one.kind === "agent" && one.isWriting}
            aria-label={one.name}
          >
            {one.image && <AvatarImage src={one.image} />}
            <AvatarFallback>{one.letters}</AvatarFallback>
          </Avatar>
        </span>
      ))}
      {rest.length > 0 && (
        <span
          role="img"
          aria-label={rest.map(({ name }) => name).join(", ")}
          title={rest.map(({ name }) => name).join(", ")}
          className="shrink-0 text-xs font-medium text-muted-foreground"
        >
          <span ref={smoothText} className="tabular-nums">
            {labels.more(rest.length)}
          </span>
        </span>
      )}
    </>
  )
}

interface PlaceProps {
  className?: string
  /** How many faces there is room for. The others are counted. */
  most?: number
}

/** Those who only look on. Put it at the top of the screen. */
function LookingOn({ className, most = 5 }: PlaceProps) {
  return (
    <span data-slot="looking-on" className={cn("flex h-(--control-height-sm) items-center gap-1.5", className)}>
      <Faces people={useHere().people.filter(({ at }) => at === undefined)} most={most} />
    </span>
  )
}

/** Who is at one place, such as a field, and who of them is changing it. Give it a place that is as wide with nobody in it. */
function HereAt({ place, className, most = 3 }: PlaceProps & { place: string }) {
  const { people, labels } = useHere()
  const writer = useWriterAt(place)
  // The words fade with the name that was in them.
  const [kept, setKept] = React.useState(writer?.name)
  if (writer && writer.name !== kept) setKept(writer.name)
  return (
    <span
      data-slot="here-at"
      className={cn(
        // Where next to nothing would be left of the words beside the faces, they go on below, where nobody sees them.
        "flex h-(--control-height-sm) min-w-0 flex-row-reverse flex-wrap justify-start gap-x-1.5 overflow-y-clip",
        className,
      )}
    >
      <span className="flex h-full shrink-0 items-center gap-1.5">
        <Faces people={people.filter(({ at }) => at === place)} most={most} />
      </span>
      <span
        aria-hidden={writer ? undefined : true}
        className={cn(
          "min-w-0 flex-[1_1_5em] truncate text-end text-xs/(--control-height-sm) text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none",
          !writer && "opacity-0",
        )}
      >
        {kept && labels.writing(kept)}
      </span>
    </span>
  )
}

/** Who is changing a place right now. Let its value step back while somebody does, and do not let anyone else write there. */
function useWriterAt(place: string) {
  return useHere().people.find(({ at, isWriting }) => at === place && isWriting)
}

export { HereAt, LookingOn, type PersonHere, useWriterAt, WhoIsHere, type WhoIsHereLabels, type WhoIsHereProps }
