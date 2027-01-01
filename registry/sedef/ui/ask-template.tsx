"use client"

import * as React from "react"
import { cn } from "cn"

import { filled, joins, piecesOf, toBlanks, wordsOf } from "@/registry/sedef/lib/blanks"
import { ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { usePull } from "@/registry/sedef/lib/pull"
import { wayOf } from "@/registry/sedef/lib/rove"
import { useOnce } from "@/registry/sedef/lib/use-once"
import { Button } from "@/registry/sedef/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One blank of the sentence. It stands there as {id}. */
interface AskBlank {
  id: string
  /** What belongs there, such as "supplier". It stands in the blank while it is empty, and in the list of what is missing. */
  name: string
  /** Leave it out for words that are written. With it, one of these is chosen. */
  options?: string[]
  /** It may stay empty. Write the sentence so that it reads well without it. */
  optional?: boolean
}
interface AskTemplateLabels {
  /** Sends it, such as "Ask Ledger". */
  ask: string
  /** Names what is still empty, such as "Still missing: supplier and month". */
  missing: (names: string[]) => string
  /** When nothing is missing, such as "Nothing is missing". */
  ready: string
}
interface AskTemplateProps extends Omit<React.ComponentProps<"form">, "children" | "onSubmit"> {
  /** The request, with each blank as {id}, such as "Compare the prices of {supplier} with {month}". */
  sentence: string
  blanks: AskBlank[]
  /** What stands in the blanks. Begin with what was asked last time, where that is likely again. */
  value: Record<string, string>
  onValueChange: (value: Record<string, string>) => void
  /** Gets the whole sentence. It is called only when nothing is missing. With a promise, the button waits. */
  onAsk: (text: string) => void | Promise<void>
  labels: AskTemplateLabels
}

const sentenceText = "text-lg leading-[2.1] text-pretty wrap-anywhere @md/ask:text-xl @md/ask:leading-[2.1]"
const blank =
  "max-w-full rounded-lg bg-bed shadow-[inset_0_0_0_1px_var(--edge)] px-2 align-baseline font-medium outline-hidden transition duration-200 hover:bg-bed-hover focus-within:bg-bed-hover motion-reduce:transition-none"

/** A request that comes again and again, as a sentence with blanks. They are filled in where they stand, and what is missing is said. */
function AskTemplate({ className, sentence, blanks, value, onValueChange, onAsk, labels, ...props }: AskTemplateProps) {
  const form = React.useRef<HTMLFormElement>(null)
  const [isAsking, run] = useOnce()
  const ids = blanks.map((one) => one.id)
  const pieces = piecesOf(sentence, ids)
  const missing = pieces
    .flatMap((piece) => (typeof piece === "string" ? [] : (blanks.find((one) => one.id === piece.id) ?? [])))
    .filter((one, at, all) => !one.optional && !value[one.id]?.trim() && all.indexOf(one) === at)
  const put = (id: string, next: string) => onValueChange({ ...value, [id]: next })
  return (
    <form
      ref={form}
      data-slot="ask-template"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        // Nobody has to look for what is missing: the next empty blank takes the focus.
        const [first] = missing
        if (first)
          [...form.current!.querySelectorAll<HTMLElement>("[data-blank]")]
            .find((one) => one.dataset.blank === first.id)
            ?.focus()
        else void run(() => onAsk(filled(sentence, value, ids)))
      }}
      className={cn("@container/ask flex min-w-0 flex-col gap-4", className)}
      {...props}
    >
      <p className={cn(sentenceText, "whitespace-pre-line")}>
        {pieces.map((piece, at) => {
          if (typeof piece === "string") return <React.Fragment key={at}>{piece}</React.Fragment>
          const { id, name, options } = blanks.find((one) => one.id === piece.id)!
          const now = value[id] ?? ""
          return options ? (
            <DropdownMenu key={at}>
              <DropdownMenuTrigger
                data-blank={id}
                disabled={isAsking}
                className={cn(
                  blank,
                  "relative inline-flex cursor-default items-center gap-1.5 leading-[1.6] pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:inset-y-[min(0px,calc((100%-2.5rem)/2))] select-none transition duration-200 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-bed-hover motion-reduce:transition-none",
                )}
              >
                {now && <span className="sr-only">{name}: </span>}
                <span
                  ref={smoothText}
                  className={cn(
                    "min-w-0 truncate transition-colors duration-200 motion-reduce:transition-none",
                    !now && "font-normal text-muted-foreground",
                  )}
                >
                  {now || name}
                </span>
                <ChevronDownIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-44">
                {options.map((one) => (
                  <DropdownMenuItem key={one} onClick={() => put(id, one)}>
                    {one}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            // The hidden words give the field its width, so that it is as long as what stands in it.
            <span
              key={at}
              className={cn(
                blank,
                "inline-grid leading-[1.6] transition duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none",
              )}
            >
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1 min-w-[2ch] overflow-hidden whitespace-pre"
              >
                {now || name}
              </span>
              <input
                data-blank={id}
                size={1}
                aria-label={name}
                aria-required={blanks.find((one) => one.id === id)?.optional ? undefined : true}
                placeholder={name}
                value={now}
                readOnly={isAsking}
                autoComplete="off"
                onChange={(event) => put(id, event.target.value)}
                className="col-start-1 row-start-1 w-full min-w-0 bg-transparent outline-hidden placeholder:font-normal placeholder:text-muted-foreground"
              />
            </span>
          )
        })}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p role="status" className="min-w-0 flex-1 basis-48 text-sm text-pretty text-muted-foreground">
          <RollingNumber>
            {missing.length ? labels.missing(missing.map((one) => one.name)) : labels.ready}
          </RollingNumber>
        </p>
        <Button type="submit" pending={isAsking} className="pointer-coarse:min-h-10">
          {labels.ask}
        </Button>
      </div>
    </form>
  )
}

interface AskTemplateMakerLabels {
  /** Says how it is done, such as "Press the words that change each time. Pull across several to make one blank." */
  how: string
  /** How many blanks it has now, such as "2 blanks". */
  count: (count: number) => string
  /** Keeps it, such as "Keep it as a template". */
  keep: string
}
interface AskTemplateMakerProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** What the person wrote in their own words. */
  text: string
  /** Gets the sentence and its blanks. Each blank has as its name the words that stood there. Give it a better one, such as "supplier", or let an agent do it. With a promise, the button waits. */
  onKeep: (template: { sentence: string; blanks: AskBlank[] }) => void | Promise<void>
  labels: AskTemplateMakerLabels
}

/** Makes a template out of a sentence that somebody wrote. The words that change are pressed, and sink into a blank. */
function AskTemplateMaker({ className, text, onKeep, labels, ...props }: AskTemplateMakerProps) {
  const id = React.useId()
  const list = React.useRef<HTMLParagraphElement>(null)
  const pull = usePull()
  const [isKeeping, run] = useOnce()
  const [marked, setMarked] = React.useState<ReadonlySet<number>>(new Set())
  const [focused, setFocused] = React.useState(0)
  const words = React.useMemo(() => wordsOf(text), [text])
  // Another text has other words.
  const [last, setLast] = React.useState(text)
  if (last !== text) {
    setLast(text)
    setMarked(new Set())
    setFocused(0)
  }
  const { sentence, blanks } = toBlanks(text, marked)
  /** All words from one to another become part of a blank, or all of them stop being one. */
  const mark = (from: number, to: number, isIn: boolean, before = marked) => {
    const next = new Set(before)
    for (let at = Math.min(from, to); at <= Math.max(from, to); at++)
      if (isIn) next.add(at)
      else next.delete(at)
    setMarked(next)
  }
  return (
    <section
      data-slot="ask-template-maker"
      aria-labelledby={`${id}-how`}
      className={cn("@container/ask flex min-w-0 flex-col gap-4", className)}
      {...props}
    >
      <p id={`${id}-how`} className="text-sm text-pretty text-muted-foreground">
        {labels.how}
      </p>
      <p
        ref={list}
        role="group"
        aria-labelledby={`${id}-how`}
        className={cn(sentenceText, "touch-pan-y select-none")}
        onKeyDown={(event) => {
          const by = event.key === "ArrowUp" || event.key === "ArrowDown" ? 0 : wayOf(event)
          const to = event.key === "Home" ? 0 : event.key === "End" ? words.length - 1 : focused + by
          if (to === focused || !words[to]) return
          event.preventDefault()
          if (event.shiftKey) mark(focused, to, true)
          list.current!.querySelectorAll<HTMLElement>("[data-word]")[to]?.focus()
        }}
      >
        {words.map(({ before, word, after, space }, at) => {
          const isIn = marked.has(at)
          const [fromLast, toNext] = [at > 0 && joins(words, marked, at - 1), joins(words, marked, at)]
          return (
            <React.Fragment key={at}>
              {before}
              {/* A button of the page is a block of its own, which turns "Marta Nowak" around inside an Arabic sentence. */}
              <span
                role="button"
                data-word={at}
                aria-pressed={isIn}
                aria-disabled={isKeeping || undefined}
                tabIndex={at === focused ? 0 : -1}
                onFocus={() => setFocused(at)}
                onClick={() => !isKeeping && mark(at, at, !isIn)}
                onKeyDown={(event) => {
                  if (event.key !== " " && event.key !== "Enter") return
                  event.preventDefault()
                  event.currentTarget.click()
                }}
                onPointerDown={(event) =>
                  !isKeeping &&
                  pull(event, {
                    // Up and down still scrolls the page.
                    isPull: (x, y) =>
                      Math.hypot(x, y) < 5 ? undefined : event.pointerType !== "touch" || Math.abs(x) > Math.abs(y),
                    onPull: (_x, _y, { clientX, clientY }) => {
                      const under = document
                        .elementsFromPoint(clientX, clientY)
                        .find((one) => list.current?.contains(one) && one instanceof HTMLElement && one.dataset.word)
                      if (under) mark(at, Number((under as HTMLElement).dataset.word), !isIn, marked)
                    },
                    onEnd: (isMeant) => !isMeant && setMarked(marked),
                  })
                }
                className={cn(
                  "relative cursor-default px-[0.14em] leading-[1.6] outline-hidden transition-[background-color,border-radius,box-shadow] duration-200 not-aria-pressed:hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  isIn && "bg-bed",
                  fromLast ? "rounded-s-none" : "rounded-s-lg",
                  toNext ? "rounded-e-none" : "rounded-e-lg",
                )}
              >
                {word}
              </span>
              {after && <span className="-ms-[0.1em]">{after}</span>}
              {/* The words bring their own room, so that those of one blank touch. */}
              {space.includes("\n") ? <br /> : after ? " " : <wbr />}
            </React.Fragment>
          )
        })}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p role="status" className="text-sm text-muted-foreground">
          <RollingNumber>{labels.count(blanks.length)}</RollingNumber>
        </p>
        <Button
          pending={isKeeping}
          className="pointer-coarse:min-h-10"
          onClick={() =>
            void run(() => onKeep({ sentence, blanks: blanks.map(({ id, words }) => ({ id, name: words })) }))
          }
        >
          {labels.keep}
        </Button>
      </div>
    </section>
  )
}

export {
  AskTemplate,
  AskTemplateMaker,
  type AskBlank,
  type AskTemplateLabels,
  type AskTemplateMakerLabels,
  type AskTemplateMakerProps,
  type AskTemplateProps,
}
