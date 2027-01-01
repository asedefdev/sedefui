"use client"

import * as React from "react"
import { cn } from "cn"

import { Choice } from "@/registry/sedef/lib/choice"
import { splitName } from "@/registry/sedef/lib/files"
import { UploadIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothHeight } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner, pressRow } from "@/registry/sedef/lib/plate"
import { rove } from "@/registry/sedef/lib/rove"
import { sayNumber } from "@/registry/sedef/lib/time"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** One version of a document. */
interface FileVersion {
  number: number
  /** Who added it, a person or an agent. */
  by: string
  /** Such as "18 Dec". */
  when: string
  /** Such as "212 KB". */
  size?: string
}
/** A field of the record whose value was read from a document, and where it stands there. */
interface FileReading {
  field: string
  value: string
  /** The line of the page, counted from 0, and where on it, as shares of the width. */
  line: number
  from: number
  to: number
}
/** A document that belongs to a record. */
interface ListedFile {
  id: string
  name: string
  /** From the first to the last. */
  versions: FileVersion[]
  /** How the page is drawn: how long each line is, as a share of the width, and 0 for a gap. About twelve of them. */
  lines?: number[]
  /** What was read from the last version. */
  read?: FileReading[]
  /** It is being added or read. */
  pending?: boolean
}
interface FileListLabels {
  /** Such as "Version 3". */
  version: (number: number) => string
  /** Names the choice of a version. */
  versions: string
  /** Such as "3 fields", and "nothing read" for 0. */
  read: (count: number) => string
  /** Above the fields, such as "Read from it". */
  readings: string
  /** When no field takes its value from it. */
  none: string
  /** While an older version is shown, such as "The fields are read from version 3, not from this one." */
  old: (last: number) => string
  /** Such as "Drop a file on a document to make it the new version." Needed with onAdd. */
  hint?: string
  /** While a file is held over a document, such as "Let go to add version 4". */
  drop?: (number: number) => string
  /** The button that asks for a file, such as "New version". */
  add?: string
  /** Such as "Open". Needed with onOpen. */
  open?: string
}
interface FileListProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names it, such as "Documents of INV-20902". */
  label: string
  files: ListedFile[]
  /** The id of the chosen document. */
  value: string
  onValueChange: (id: string) => void
  /** A file was dropped on a document, or chosen for it. Check its kind and size, then add it as the last version. */
  onAdd?: (id: string, file: File) => void
  /** What the button lets people choose, such as ".pdf,image/*". */
  accept?: string
  /** Shows the document itself, in the version that is chosen. */
  onOpen?: (id: string, version: number) => void
  /** Stands there while there are no documents. */
  empty?: React.ReactNode
  locale: string
  labels: FileListLabels
}

const usual = [0.5, 0.35, 0, 0.9, 0.75, 0.85, 0.6]

/** A page made small. Where something was read from it, the line is dark. */
function Page({
  file: { lines = usual, read = [] },
  at,
  large = false,
  onAt,
}: {
  file: ListedFile
  at?: number
  large?: boolean
  onAt?: (index?: number) => void
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 flex-col",
        large
          ? "aspect-[1/1.3] w-full max-w-60 gap-[4.2%] rounded-lg bg-plate p-[11%] shadow-raised"
          : "h-9 w-7 gap-0.5 rounded-sm bg-foreground/8 p-1.5",
      )}
    >
      {(large ? lines.slice(0, 14) : lines.slice(0, 5)).map((wide, line) => (
        <span key={line} className={cn("relative w-full shrink-0", large ? "h-[3.4%]" : "h-0.5")}>
          <span
            style={{ width: `${wide * 100}%` }}
            className={cn(
              "absolute inset-y-0 start-0 rounded-full bg-foreground/15 transition-[width] duration-300 motion-reduce:transition-none",
              !large && read.some((one) => one.line === line) && "bg-foreground/50",
            )}
          />
          {large &&
            read.map(
              (one, index) =>
                one.line === line && (
                  <span
                    key={one.field}
                    onPointerEnter={() => onAt?.(index)}
                    onPointerLeave={() => onAt?.(undefined)}
                    style={{ insetInlineStart: `${one.from * 100}%`, width: `${(one.to - one.from) * 100}%` }}
                    className={cn(
                      "absolute -inset-y-[60%] rounded-sm bg-foreground/30 transition-colors duration-200 motion-reduce:transition-none",
                      at === index && "bg-foreground",
                    )}
                  />
                ),
            )}
        </span>
      ))}
    </span>
  )
}

/** The documents of a record: which version counts, who added it, and which fields were read from it. */
function FileList({
  label,
  files,
  value,
  onValueChange,
  onAdd,
  accept,
  onOpen,
  empty,
  locale,
  labels,
  className,
  ...props
}: FileListProps) {
  const [chosen, setChosen] = React.useState<{ id: string; number: number }>()
  const [field, setField] = React.useState<number>()
  const [over, setOver] = React.useState<string>()
  const input = React.useRef<HTMLInputElement>(null)
  const file = files.find(({ id }) => id === value) ?? files[0]
  const last = file?.versions.at(-1)
  const picked = file && chosen?.id === file.id ? file.versions.find((one) => one.number === chosen.number) : undefined
  const shown = picked ?? last
  const isOld = shown !== last
  const read = file?.read ?? []
  const choose = (id: string) => {
    onValueChange(id)
    setChosen(undefined)
    setField(undefined)
  }
  const add = (id: string, given: File | undefined) => {
    if (!given) return
    choose(id)
    onAdd?.(id, given)
  }
  if (!file || !shown || !last)
    return (
      <section data-slot="file-list" aria-label={label} className={cn("min-w-0 text-sm", className)} {...props}>
        <div className="grid min-h-40 place-items-center rounded-2xl bg-bed p-(--space-inset) text-center text-pretty text-muted-foreground">
          {empty}
        </div>
      </section>
    )
  return (
    <section
      data-slot="file-list"
      aria-label={label}
      className={cn("@container min-w-0 text-sm", className)}
      {...props}
    >
      <div className="grid gap-(--space-section) @2xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col gap-(--space-item)">
          <div onKeyDown={rove} className="relative isolate min-w-0 rounded-2xl bg-bed p-(--plate-inset)">
            <Plate under="[data-checked]" />
            {files.map((one) => {
              const now = one.versions.at(-1)
              const isOn = one === file
              const isOver = over === one.id
              const [name, ending] = splitName(one.name)
              return (
                <button
                  key={one.id}
                  type="button"
                  data-one=""
                  aria-pressed={isOn}
                  aria-busy={one.pending || undefined}
                  data-busy={one.pending ? "" : undefined}
                  data-checked={isOn ? "" : undefined}
                  data-over={isOver ? "" : undefined}
                  onClick={() => choose(one.id)}
                  onDragOver={(event) => {
                    if (!onAdd || one.pending || !event.dataTransfer.types.includes("Files")) return
                    event.preventDefault()
                    event.dataTransfer.dropEffect = "copy"
                    setOver(one.id)
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(undefined)
                  }}
                  onDrop={(event) => {
                    if (!onAdd || one.pending) return
                    event.preventDefault()
                    setOver(undefined)
                    const [given] = event.dataTransfer.files
                    if (given) passLight(event.currentTarget)
                    add(one.id, given)
                  }}
                  className={cn(
                    "nacre-wait relative flex w-full items-center gap-3 @max-[13rem]:flex-wrap @max-[13rem]:gap-y-0.5 px-3 py-2.5 text-start transition-colors duration-200 data-over:bg-foreground/8 motion-reduce:transition-none",
                    pressRow,
                    plateCorner,
                  )}
                >
                  <Page file={one} />
                  <span className="min-w-0 flex-1 @max-[13rem]:basis-[calc(100%-2.5rem)]">
                    {/* A name keeps its own direction, so that the ending stays behind it. */}
                    <span className="flex">
                      <span dir="auto" title={one.name} className="flex min-w-0 font-medium">
                        <span className="truncate">{name}</span>
                        <span className="shrink-0">{ending}</span>
                      </span>
                    </span>
                    <RollingNumber className="block truncate text-xs text-muted-foreground">
                      {isOver && now ? labels.drop?.(now.number + 1) : now && `${now.by}, ${now.when}`}
                    </RollingNumber>
                  </span>
                  <span className="shrink-0 text-end text-xs text-muted-foreground @max-[13rem]:flex @max-[13rem]:basis-full @max-[13rem]:flex-wrap @max-[13rem]:gap-x-2 @max-[13rem]:ps-10">
                    <RollingNumber className="block">{now && labels.version(now.number)}</RollingNumber>
                    <RollingNumber className="block">{labels.read(one.read?.length ?? 0)}</RollingNumber>
                  </span>
                </button>
              )
            })}
          </div>
          {onAdd && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 flex-1 basis-48 ps-3 text-pretty text-muted-foreground">{labels.hint}</span>
              <input
                ref={input}
                type="file"
                accept={accept}
                hidden
                aria-label={labels.add}
                onChange={(event) => {
                  add(file.id, event.target.files?.[0])
                  event.target.value = ""
                }}
              />
              <Button variant="outline" disabled={file.pending} onClick={() => input.current?.click()}>
                <UploadIcon /> {labels.add}
              </Button>
            </div>
          )}
          <div className="mt-2 px-3">
            <p className="mb-1 text-xs text-muted-foreground">{labels.readings}</p>
            <div ref={smoothHeight}>
              <div className="min-h-[calc(3*var(--control-height))]">
                <dl>
                  {read.map((one, index) => (
                    <div
                      key={`${file.id}${one.field}`}
                      onPointerEnter={() => setField(index)}
                      onPointerLeave={() => setField(undefined)}
                      className="flex min-h-(--control-height) items-center justify-between gap-3 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none"
                    >
                      <dt className="min-w-0 truncate text-muted-foreground">{one.field}</dt>
                      <dd
                        title={one.value}
                        className={cn(
                          "min-w-0 truncate transition-colors duration-200 motion-reduce:transition-none",
                          isOld ? "text-muted-foreground" : "font-medium",
                        )}
                      >
                        <bdi>
                          <RollingNumber>{one.value}</RollingNumber>
                        </bdi>
                      </dd>
                    </div>
                  ))}
                </dl>
                {!read.length && (
                  <p className="flex min-h-(--control-height) items-center text-pretty text-muted-foreground">
                    {labels.none}
                  </p>
                )}
              </div>
            </div>
            <p role="status" className="min-h-[1lh] text-pretty text-muted-foreground">
              <RollingNumber>{isOld ? labels.old(last.number) : ""}</RollingNumber>
            </p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-(--space-item)">
          <div className="flex justify-center rounded-2xl bg-bed px-6 py-5">
            <Page file={file} at={field} large onAt={setField} />
          </div>
          <div className="flex min-h-(--control-height) flex-wrap items-center justify-between gap-2">
            <RollingNumber className="min-w-0 flex-1 basis-28 ps-1 text-pretty text-muted-foreground">
              {[shown.by, shown.size ?? shown.when].join(", ")}
            </RollingNumber>
            {file.versions.length > 4 ? (
              <Choice
                key={file.id}
                label={labels.versions}
                value={String(shown.number)}
                options={file.versions.toReversed().map(({ number, by, when }) => ({
                  value: String(number),
                  name: labels.version(number),
                  note: `${by}, ${when}`,
                }))}
                onChange={(next) => setChosen({ id: file.id, number: Number(next) })}
              />
            ) : (
              file.versions.length > 1 && (
                <SegmentedControl
                  key={file.id}
                  aria-label={labels.versions}
                  value={String(shown.number)}
                  onValueChange={(next) => setChosen({ id: file.id, number: Number(next) })}
                >
                  {file.versions.map(({ number }) => (
                    <SegmentedControlItem key={number} value={String(number)} aria-label={labels.version(number)}>
                      {sayNumber(number, locale)}
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              )
            )}
          </div>
          {onOpen && (
            <Button variant="outline" onClick={() => onOpen(file.id, shown.number)}>
              {labels.open}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

export { FileList, type FileListLabels, type FileListProps, type FileReading, type FileVersion, type ListedFile }
