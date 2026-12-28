"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { cn } from "cn"

import { FileIcon, RotateCcwIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"

/** Where a part of the answer comes from. */
interface AnswerSource {
  id: string
  /** What people call it, such as "Invoice list". */
  name: string
  /** An icon for its kind. */
  icon?: React.ReactNode
  /** The very words or numbers the answer rests on, in <mark>, with a little of what stands around them. */
  passage: React.ReactNode
  /** When it was read, or where to find it. A link is good. */
  origin?: React.ReactNode
  /** Says what has changed in it since the answer was written. */
  changed?: string
}

const Sources = React.createContext<{
  sources: AnswerSource[]
  chosen: string | undefined
  choose: (id: string) => void
  /** The one the pointer is on. */
  seen: string | undefined
  setSeen: (id: string | undefined) => void
  refresh: { label: string; onClick: () => void; pending?: boolean } | undefined
} | null>(null)

function useSources() {
  const sources = React.useContext(Sources)
  if (!sources) throw new Error("The parts of SourcedAnswer must be inside it.")
  return sources
}

type SourcedAnswerProps = React.ComponentProps<"div"> & {
  sources: AnswerSource[]
  /** The id of the source that is shown. Pass both to keep it yourself. */
  value?: string
  onValueChange?: (id: string) => void
  /** Writes the answer again from the sources as they are now. Offered when one of them has changed. */
  refresh?: { label: string; onClick: () => void; pending?: boolean }
}

/** An answer whose sentences show what they rest on. */
function SourcedAnswer({ className, sources, value, onValueChange, refresh, ...props }: SourcedAnswerProps) {
  const [own, setOwn] = React.useState<string>()
  const [seen, setSeen] = React.useState<string>()
  const wanted = value ?? own
  // The first one, until a person chooses, and when the chosen one is gone.
  const chosen = sources.some(({ id }) => id === wanted) ? wanted : sources[0]?.id
  const choose = (id: string) => {
    setOwn(id)
    onValueChange?.(id)
  }
  return (
    <Sources value={{ sources, chosen, choose, seen, setSeen, refresh }}>
      <div
        data-slot="sourced-answer"
        className={cn("@container/answer flex w-full min-w-0 flex-col gap-(--space-stack) text-sm", className)}
        {...props}
      />
    </Sources>
  )
}

/** One paragraph of the answer. */
function AnswerText({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="answer-text"
      className={cn("text-base leading-[1.75] text-pretty wrap-break-word", className)}
      {...props}
    />
  )
}

/** Keeps a line from breaking between the last word and what stands after it. Next to an inline-block a line may always break, so marks are plain inline. */
const joiner = "\u2060"

type AnswerClaimProps = Omit<React.ComponentProps<"span">, "onClick"> & {
  /** The ids of the sources it rests on. */
  source: string | string[]
}

/** A sentence that rests on a source. A click shows where. With several, each click goes on to the next. */
function AnswerClaim({ className, source, children, ...props }: AnswerClaimProps) {
  const { sources, chosen, choose, seen, setSeen } = useSources()
  const ids = [source].flat()
  const own = ids.flatMap((id) => sources.find((one) => one.id === id) ?? [])
  const go = () => {
    const next = own[(own.findIndex(({ id }) => id === chosen) + 1) % Math.max(1, own.length)]
    if (next) choose(next.id)
  }
  const isChosen = ids.includes(chosen ?? "")
  return (
    <span
      data-slot="answer-claim"
      role="button"
      tabIndex={0}
      aria-pressed={isChosen}
      data-seen={ids.includes(seen ?? chosen ?? "") ? "" : undefined}
      onClick={go}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return
        event.preventDefault()
        go()
      }}
      onPointerEnter={() => setSeen(own.some(({ id }) => id === chosen) ? chosen : own[0]?.id)}
      onPointerLeave={() => setSeen(undefined)}
      className={cn(
        "-ms-[0.25em] cursor-default rounded-[0.4em] box-decoration-clone px-[0.25em] py-[0.14em] transition-colors duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-seen:bg-bed motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {children}
      {own.map(({ id, name, icon, changed }) => (
        <span key={id} className="relative ms-[0.2em] px-[0.675em]">
          {joiner}
          <span
            data-slot="answer-mark"
            data-changed={changed ? "" : undefined}
            className="absolute inset-0 m-auto grid size-[1.35em] place-items-center rounded-full bg-bed text-muted-foreground transition-colors duration-200 data-changed:bg-warning/16 data-changed:text-warning motion-reduce:transition-none [&_svg]:size-[0.85em]"
          >
            {icon ?? <FileIcon />}
            <span className="sr-only">
              {" "}
              {name}
              {changed && `, ${changed}`}
            </span>
          </span>
        </span>
      ))}
    </span>
  )
}

type AnswerOpinionProps = React.ComponentProps<"span"> & {
  /** Says that it rests on no source, such as "The agent's view". */
  label: string
}

/** What the agent thinks. No source says it, so it is softer and says so. */
function AnswerOpinion({ className, label, children, ...props }: AnswerOpinionProps) {
  return (
    <span data-slot="answer-opinion" className={cn("text-muted-foreground", className)} {...props}>
      {children}
      {joiner}
      <span className="relative -top-px ms-[0.6em] rounded-pill bg-bed px-[0.6em] py-[0.2em] text-[0.8em] whitespace-nowrap">
        <span className="sr-only"> </span>
        {label}
      </span>
    </span>
  )
}

interface AnswerSourcesProps {
  className?: string
  /** Names the list for screen readers, such as "Sources". */
  label: string
}

/** The sources, and the passage of the one that is chosen. It keeps its size, whichever is shown. */
function AnswerSources({ className, label }: AnswerSourcesProps) {
  const { sources, chosen, choose, setSeen, refresh } = useSources()
  if (!sources.length) return null
  return (
    <div
      data-slot="answer-sources"
      className={cn(
        "grid min-w-0 gap-x-(--space-item) rounded-2xl bg-bed p-(--plate-inset) @lg/answer:grid-cols-[minmax(0,auto)_minmax(0,1fr)]",
        className,
      )}
    >
      <RadioGroup
        aria-label={label}
        value={chosen}
        onValueChange={(id) => choose(id as string)}
        className="relative isolate flex max-h-64 min-w-0 flex-col overflow-y-auto rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] @lg/answer:max-w-64"
      >
        <span
          ref={smoothPlate}
          aria-hidden="true"
          data-under="[data-checked]"
          className="nacre absolute -z-1 rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] bg-plate opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
        />
        {sources.map(({ id, name, icon, changed }) => (
          <Radio.Root
            key={id}
            value={id}
            data-slot="answer-source"
            onPointerEnter={() => setSeen(id)}
            onPointerLeave={() => setSeen(undefined)}
            className="flex min-h-(--row-height) shrink-0 cursor-default items-center gap-(--space-item) rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] px-[calc(var(--space-inset)*0.75)] text-start font-medium text-muted-foreground transition-colors outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground motion-reduce:transition-none forced-colors:data-checked:outline-2 [&_svg]:size-(--icon-size) [&_svg]:shrink-0"
          >
            {icon ?? <FileIcon />}
            <span className="min-w-0 truncate">{name}</span>
            <span
              aria-hidden="true"
              className={cn(
                "ms-auto size-1.5 shrink-0 scale-0 rounded-full bg-warning transition-transform duration-200 motion-reduce:transition-none",
                changed && "scale-100",
              )}
            />
          </Radio.Root>
        ))}
      </RadioGroup>
      {/* All of them lie on one another. */}
      <div className="grid min-w-0 items-center px-[calc(var(--space-inset)*0.75)] py-(--space-item) *:[grid-area:1/1] @lg/answer:px-(--space-item)">
        {sources.map((source) => (
          <Passage key={source.id} source={source} isShown={source.id === chosen} refresh={refresh} />
        ))}
      </div>
    </div>
  )
}

function Passage({
  source,
  isShown,
  refresh,
}: {
  source: AnswerSource
  isShown: boolean
  refresh: { label: string; onClick: () => void; pending?: boolean } | undefined
}) {
  const { name, passage, origin, changed } = source
  // The words and the button stay while they fade out, so the place keeps its size.
  const [said, setSaid] = React.useState(changed)
  if (changed && changed !== said) setSaid(changed)
  return (
    <div
      data-slot="answer-passage"
      role="group"
      aria-label={name}
      inert={!isShown}
      className={cn(
        "flex min-w-0 flex-col gap-1.5 leading-relaxed wrap-anywhere opacity-0 transition-opacity duration-200 motion-reduce:transition-none",
        isShown && "opacity-100",
      )}
    >
      <div className="text-muted-foreground [&_mark]:bg-transparent [&_mark]:text-foreground">{passage}</div>
      {origin && <p className="text-xs text-muted-foreground">{origin}</p>}
      {said && (
        <div
          inert={!changed}
          className={cn(
            "flex flex-wrap items-center gap-x-(--space-item) gap-y-1.5 transition-opacity duration-200 motion-reduce:transition-none",
            !changed && "opacity-0",
          )}
        >
          <span className="font-medium text-warning">{said}</span>
          {refresh && (
            <Button size="sm" variant="outline" pending={refresh.pending ?? false} onClick={refresh.onClick}>
              <RotateCcwIcon />
              {refresh.label}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

/** A number or a word in the answer that may change. The new one fades in. */
function AnswerValue({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      ref={smoothText}
      data-slot="answer-value"
      className={cn("inline-block font-semibold tabular-nums", className)}
      {...props}
    />
  )
}

export { AnswerClaim, AnswerOpinion, type AnswerSource, AnswerSources, AnswerText, AnswerValue, SourcedAnswer }
