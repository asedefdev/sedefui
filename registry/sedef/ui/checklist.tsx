"use client"

import * as React from "react"
import { NumberField } from "@base-ui/react/number-field"
import { cn } from "cn"

import {
  type ChecklistAnswer,
  type ChecklistEntry,
  type ChecklistItem,
  type ChecklistNeed,
  lookAt,
  openItems,
} from "@/registry/sedef/lib/checklist"
import { ArrowDownIcon, ImageIcon, XIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"
import { wayOf } from "@/registry/sedef/lib/rove"
import { Button } from "@/registry/sedef/ui/button"
import { FileUpload, FileUploadTrigger } from "@/registry/sedef/ui/file-upload"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Textarea } from "@/registry/sedef/ui/textarea"
import { Unfold } from "@/registry/sedef/ui/unfold"

interface ChecklistLabels {
  /** How many questions are open, such as "3 questions are open", and for 0 "Everything is answered". */
  open: (count: number) => string
  /** How many answers are only on this device, such as "2 answers are not sent yet. They go as soon as there is a network." */
  unsent: (count: number) => string
  /** Goes to the next open question, such as "Next open one". */
  next: string
  /** Stands on an answer in place of the name until it was sent, such as "Not sent". */
  notSent: string
  /** Stands in the empty place for a number, such as "Write the number". */
  number: string
  /** On the button that takes a picture, such as "Photo". */
  photo: string
  /** Names the button that takes a picture away. */
  removePhoto: (name: string) => string
  /** Names the field for a note, and stands in it while it is empty, such as "What did you see?" */
  note: string
  /** What still has to come with an answer, such as "A photo is missing." */
  missing: (needs: ChecklistNeed[]) => string
  /** Takes an answer back, such as "Take the answer back". */
  clear: string
}
interface ChecklistProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the list, such as "Check of the loading gate". */
  label: string
  items: ChecklistItem[]
  /** Two to four answers, in the order of their places. */
  answers: ChecklistAnswer[]
  /** What was answered, by the id of the question. */
  value: Record<string, ChecklistEntry>
  /** Gets the whole new entry. The app puts in who and when, keeps it on the device, and sends it. */
  onValueChange: (id: string, entry: ChecklistEntry) => void
  /** Pictures that were taken for a question. The app adds them to its photos. Without it, no pictures can be taken. */
  onPhotos?: (id: string, files: File[]) => void
  /** Stands at the end, such as a Button that closes the check. */
  action?: React.ReactNode
  /** Stands there while there are no questions. */
  empty?: React.ReactNode
  /** The answers can only be read. */
  disabled?: boolean
  /** The user's language, for the numbers. */
  locale: string
  labels: ChecklistLabels
}

const place =
  "relative flex h-[calc(var(--control-height)+0.75rem)] min-w-0 flex-col items-center justify-center text-center transition-colors duration-200 pointer-coarse:h-[max(3.25rem,calc(var(--control-height)+0.75rem))] motion-reduce:transition-none"
/** The word goes up a little to make room for who and when. Nothing around it moves. */
const lift = "transition duration-200 ease-out data-by:-translate-y-2 motion-reduce:transition-none"

/** Who and when, under the answer. In a narrow place the time goes first: that something was not sent is never cut. */
function By({ entry, isOn, labels }: { entry: ChecklistEntry | undefined; isOn: boolean; labels: ChecklistLabels }) {
  const name = entry?.isUnsent ? labels.notSent : entry?.by
  const hasBy = name !== undefined || entry?.at !== undefined
  return (
    <span
      data-on={isOn && hasBy ? "" : undefined}
      className="pointer-events-none absolute inset-x-1 top-1/2 flex h-[1lh] min-w-0 translate-y-0.5 flex-wrap justify-center gap-x-[0.5ch] overflow-clip text-xs font-normal opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
    >
      {isOn && (
        <>
          <span ref={smoothText} className="max-w-full truncate">
            {name}
          </span>{" "}
          <RollingNumber className="shrink-0">{entry?.at}</RollingNumber>
        </>
      )}
    </span>
  )
}

interface QuestionProps extends Pick<
  ChecklistProps,
  "answers" | "onValueChange" | "onPhotos" | "disabled" | "locale" | "labels"
> {
  item: ChecklistItem
  entry: ChecklistEntry | undefined
}

/** One question, its answers, and what has to come with them. */
function Question({ item, answers, entry, onValueChange, onPhotos, disabled, locale, labels }: QuestionProps) {
  const id = React.useId()
  const { isAnswered, isBad, missing } = lookAt(item, answers, entry)
  const hasMore = Boolean(entry?.note || entry?.photos?.length)
  const [own, setOwn] = React.useState<boolean>()
  const isOpen = isAnswered && (own ?? (isBad || missing.length > 0 || hasMore))
  const change = (next: Partial<ChecklistEntry>) => onValueChange(item.id, { ...entry, ...next })
  const all = item.answers ?? answers
  const state = isAnswered ? (isBad ? "bad" : "good") : undefined
  const [typed, setTyped] = React.useState<number | null>(entry?.number ?? null)
  const [last, setLast] = React.useState(entry?.number)
  if (last !== entry?.number) {
    setLast(entry?.number)
    setTyped(entry?.number ?? null)
  }
  const hasBy = Boolean(entry?.by ?? entry?.at ?? entry?.isUnsent)
  return (
    <li data-item={item.id} className="grid min-w-0 gap-x-6 @2xl/checklist:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col justify-center py-2">
        <p id={`${id}-question`} className="font-medium text-pretty wrap-anywhere">
          {item.question}
        </p>
        {item.note !== undefined && (
          <p id={`${id}-note`} className="text-xs text-pretty wrap-anywhere text-muted-foreground">
            {item.note}
          </p>
        )}
      </div>
      <div
        role="group"
        aria-labelledby={`${id}-question`}
        aria-describedby={item.note === undefined ? undefined : `${id}-note`}
        data-answers=""
        className="relative isolate m-0 flex rounded-2xl bg-bed p-(--plate-inset) @2xl/checklist:my-auto @2xl/checklist:bg-transparent @2xl/checklist:py-0.5"
      >
        <Plate under="[data-checked=good]" />
        <Plate under="[data-checked=bad]" ink />
        {item.number ? (
          <NumberField.Root
            value={typed}
            onValueChange={setTyped}
            onValueCommitted={(number) => {
              if (number === (entry?.number ?? null)) return
              setOwn(undefined)
              change({ number })
            }}
            locale={locale}
            format={item.number.format}
            disabled={disabled}
            data-checked={state}
            className={cn(place, "w-full", state === "bad" && "text-brand-foreground")}
          >
            <NumberField.Input
              aria-labelledby={`${id}-question`}
              placeholder={labels.number}
              data-cell=""
              data-by={isAnswered && hasBy ? "" : undefined}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return
                // The keyboard of a phone goes away, and the number counts.
                event.preventDefault()
                event.currentTarget.blur()
              }}
              className={cn(
                "absolute inset-0 w-full rounded-xl bg-transparent shadow-[inset_0_0_0_1px_var(--edge)] text-center text-base font-medium outline-hidden placeholder:font-normal placeholder:text-muted-foreground",
                "transition-[color,padding] duration-200 data-by:pb-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none md:text-sm",
                plateCorner,
              )}
            />
            <By entry={entry} isOn={isAnswered} labels={labels} />
          </NumberField.Root>
        ) : (
          <div className="grid w-full auto-cols-fr grid-flow-col">
            {all.map((answer, index) => {
              const isOn = isAnswered && answer.id === entry?.answer
              const isStop = isAnswered ? isOn : index === 0
              return (
                <button
                  key={answer.id}
                  type="button"
                  data-cell=""
                  data-checked={isOn ? state : undefined}
                  disabled={disabled}
                  tabIndex={isStop ? 0 : -1}
                  aria-pressed={isOn}
                  aria-expanded={isOn ? isOpen : undefined}
                  aria-controls={isOn ? `${id}-more` : undefined}
                  title={answer.name}
                  onClick={() => {
                    // With gloves a press easily counts twice, so the second one takes nothing back. It opens what belongs to the answer.
                    if (isOn) return setOwn(!isOpen)
                    setOwn(undefined)
                    change({ answer: answer.id })
                  }}
                  className={cn(
                    place,
                    "cursor-default px-2 font-medium outline-hidden select-none enabled:not-data-checked:hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset transition duration-200 motion-reduce:transition-none",
                    isAnswered && !isOn && "font-normal text-muted-foreground",
                    isOn && isBad && "text-brand-foreground",
                    plateCorner,
                  )}
                >
                  <span data-by={isOn && hasBy ? "" : undefined} className={cn("max-w-full truncate", lift)}>
                    {answer.name}
                  </span>{" "}
                  <By entry={entry} isOn={isOn} labels={labels} />
                </button>
              )
            })}
          </div>
        )}
      </div>
      <Unfold id={`${id}-more`} className="@2xl/checklist:col-start-1">
        {isOpen && (
          <div className="flex min-w-0 flex-col gap-(--space-item) pt-(--space-item) pb-(--space-stack)">
            {isBad && item.todo !== undefined && <p className="text-pretty">{item.todo}</p>}
            <div className="flex min-w-0 flex-wrap gap-(--space-item)">
              {entry?.photos?.map((photo) => (
                <span
                  key={photo.id}
                  className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-bed transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none"
                >
                  <img src={photo.src} alt={photo.name} className="size-full object-cover" />
                  {!disabled && (
                    <button
                      type="button"
                      aria-label={labels.removePhoto(photo.name)}
                      onClick={() => change({ photos: entry.photos?.filter((one) => one !== photo) })}
                      className="group/off absolute end-0 top-0 grid size-10 place-items-center outline-hidden"
                    >
                      <span className="grid size-5 place-items-center rounded-full bg-plate shadow-raised transition-shadow duration-200 group-focus-visible/off:ring-2 group-focus-visible/off:ring-ring motion-reduce:transition-none">
                        <XIcon className="size-3" />
                      </span>
                    </button>
                  )}
                </span>
              ))}
              {onPhotos && !disabled && (
                <FileUpload accept="image/*" className="w-auto" onSelect={(files) => onPhotos(item.id, files)}>
                  <FileUploadTrigger variant="secondary" className="size-18 flex-col gap-1 rounded-xl px-0 text-xs">
                    <ImageIcon />
                    {labels.photo}
                  </FileUploadTrigger>
                </FileUpload>
              )}
              {disabled ? (
                entry?.note && <p className="min-w-40 flex-1 text-pretty text-muted-foreground">{entry.note}</p>
              ) : (
                <Textarea
                  aria-label={labels.note}
                  placeholder={labels.note}
                  value={entry?.note ?? ""}
                  onChange={(event) => change({ note: event.currentTarget.value })}
                  className="min-h-18 w-auto min-w-40 flex-1 rounded-xl"
                />
              )}
            </div>
            {!disabled && (
              <div className="flex min-h-(--control-height-sm) flex-wrap items-center justify-between gap-x-3">
                <p ref={smoothText} role="status" className="text-xs text-warning">
                  {missing.length > 0 && labels.missing(missing)}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="px-0 transition duration-200 hover:bg-transparent motion-reduce:transition-none"
                  onClick={() => {
                    setOwn(undefined)
                    change({ answer: undefined, number: null })
                  }}
                >
                  {labels.clear}
                </Button>
              </div>
            )}
          </div>
        )}
      </Unfold>
    </li>
  )
}

/** Questions that are answered on the spot. The answers share one bed, so whatever is not as it should be stands out of line. */
function Checklist({
  className,
  label,
  items,
  answers,
  value,
  onValueChange,
  onPhotos,
  action,
  empty,
  disabled = false,
  locale,
  labels,
  ...props
}: ChecklistProps) {
  const root = React.useRef<HTMLDivElement>(null)
  /** What was used last. */
  const last = React.useRef<Element>(null)
  const id = React.useId()
  const open = openItems(items, answers, value)
  const unsent = items.filter((item) => value[item.id]?.isUnsent).length
  const sections: { name?: string; items: ChecklistItem[] }[] = []
  for (const item of items) {
    if (sections.length === 0 || sections.at(-1)!.name !== item.section)
      sections.push({ name: item.section, items: [] })
    sections.at(-1)!.items.push(item)
  }
  const placeOf = (item: string) => root.current!.querySelector<HTMLElement>(`[data-item="${CSS.escape(item)}"]`)!
  const goOn = () => {
    // After the question that was used last, and from the top again when there is none below.
    const at = items.findIndex((item) => placeOf(item.id).contains(last.current))
    const next = open.find((item) => items.indexOf(item) > at) ?? open[0]
    if (!next) return
    const place = placeOf(next.id)
    place.scrollIntoView({ block: "center", behavior: "smooth" })
    place.querySelector<HTMLElement>("[data-cell][tabindex='0'], input")?.focus({ preventScroll: true })
  }
  /** Left and right go through the answers, up and down through the questions. A choice waits for the space bar, because it is written down. */
  const keys = (event: React.KeyboardEvent<HTMLElement>) => {
    const cell = (event.target as Element).closest<HTMLElement>("button[data-cell]")
    const way = wayOf(event)
    if (!cell || !way) return
    event.preventDefault()
    const groups = [...root.current!.querySelectorAll<HTMLElement>("[data-answers]")]
    const at = groups.findIndex((group) => group.contains(cell))
    const cells = (group: HTMLElement | undefined) => [...(group?.querySelectorAll<HTMLElement>("[data-cell]") ?? [])]
    const place = cells(groups[at]).indexOf(cell)
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const next = cells(groups[at - way])
      return next[Math.min(place, next.length - 1)]?.focus()
    }
    cells(groups[at])[place + way]?.focus()
  }
  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      data-slot="checklist"
      onKeyDown={keys}
      onFocus={(event) => {
        if (event.target.closest("[data-item]")) last.current = event.target
      }}
      className={cn("@container/checklist flex min-w-0 flex-col gap-(--space-section) text-sm", className)}
      {...props}
    >
      {items.length === 0 && <p className="py-(--space-section) text-center text-muted-foreground">{empty}</p>}
      {sections.map((section, index) => (
        <div key={section.items[0]!.id} className="min-w-0">
          {section.name !== undefined && (
            <p id={`${id}-${index}`} className="pb-(--space-item) text-xs text-muted-foreground">
              {section.name}
            </p>
          )}
          <ul
            aria-labelledby={section.name === undefined ? undefined : `${id}-${index}`}
            className="relative isolate flex min-w-0 flex-col gap-(--space-stack) before:absolute before:inset-y-0 before:end-0 before:-z-1 before:hidden before:w-84 before:rounded-2xl before:bg-bed @2xl/checklist:gap-0 @2xl/checklist:py-(--plate-inset) @2xl/checklist:before:block"
          >
            {section.items.map((item) => (
              <Question
                key={item.id}
                {...{ item, answers, onValueChange, onPhotos, disabled, locale, labels }}
                entry={value[item.id]}
              />
            ))}
          </ul>
        </div>
      ))}
      {items.length > 0 && (
        <div className="flex min-w-0 flex-wrap items-center gap-(--space-item)">
          <div role="status" className="min-w-52 flex-1">
            <p>
              <RollingNumber>{labels.open(open.length)}</RollingNumber>
            </p>
            <Unfold className="text-xs text-pretty text-muted-foreground">
              {unsent > 0 && <RollingNumber>{labels.unsent(unsent)}</RollingNumber>}
            </Unfold>
          </div>
          <div className="ms-auto flex flex-wrap justify-end gap-(--space-item)">
            {!disabled && (
              <Button
                variant="secondary"
                inert={open.length === 0}
                className={cn(
                  "transition duration-200 motion-reduce:transition-none",
                  open.length === 0 && "opacity-0",
                )}
                onClick={goOn}
              >
                {labels.next}
                <ArrowDownIcon />
              </Button>
            )}
            {action}
          </div>
        </div>
      )}
    </div>
  )
}

export {
  Checklist,
  type ChecklistAnswer,
  type ChecklistEntry,
  type ChecklistItem,
  type ChecklistLabels,
  type ChecklistNeed,
  type ChecklistProps,
}
