"use client"

import * as React from "react"
import { cn } from "cn"

import { FolderLockIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner, pressRow } from "@/registry/sedef/lib/plate"
import { rove } from "@/registry/sedef/lib/rove"
import { Button } from "@/registry/sedef/ui/button"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import { Progress } from "@/registry/sedef/ui/progress"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** Which rows, such as those that are chosen, those in this view, or all. */
interface ExportScope {
  id: string
  name: string
  rows: number
}
/** A column that can go along. */
interface ExportColumn {
  id: string
  name: string
  /** What makes it private, such as "Names a person". */
  secret?: string
}
/** What a person has chosen to send out. */
interface ExportChoice {
  /** The id of the scope. */
  scope: string
  /** The ids of the columns, in the order of the table. */
  columns: string[]
  /** Private values leave covered. The app covers them. */
  covered: boolean
  /** The id of the format. */
  format: string
}
interface ExportLabels {
  /** Asks which rows. */
  rows: string
  /** Such as "8 columns". */
  columns: (count: string, columns: number) => string
  /** Such as "IBAN and Contact are private." */
  secret: (names: string, count: number) => string
  noSecret: string
  /** Asks what happens to the private columns. */
  secrets: string
  cover: string
  show: string
  format: string
  /** Such as "Export 3,118 rows". */
  action: (rows: string) => string
  again: string
  /** Names the bar for screen readers. */
  progress: string
  /** Such as "1,200 of 3,118 invoices". */
  count: (done: string, total: string) => string
  /** Such as "3,118 invoices". */
  waiting: (total: string) => string
}
interface ExportProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Two or three. */
  scopes: ExportScope[]
  columns: ExportColumn[]
  /** Two to five. */
  formats: { id: string; name: string }[]
  value: ExportChoice
  onValueChange: (value: ExportChoice) => void
  onExport: (value: ExportChoice) => void
  /** How many rows have left. Nothing until it begins, and all of them when it is over. */
  done?: number
  /** One sentence below the bar: how large it will be, what is written down, and in the end where the file is. */
  note?: React.ReactNode
  locale: string
  labels: ExportLabels
}

/** Says what leaves the house before it does: how many rows, which columns, and what in them is private. */
function Export({
  className,
  scopes,
  columns,
  formats,
  value,
  onValueChange,
  onExport,
  done,
  note,
  locale,
  labels,
  ...props
}: ExportProps) {
  const number = (count: number) => count.toLocaleString(locale)
  const names = React.useMemo(() => new Intl.ListFormat(locale, { type: "conjunction" }), [locale])
  const rows = scopes.find(({ id }) => id === value.scope)?.rows ?? 0
  const taken = columns.filter(({ id }) => value.columns.includes(id))
  const secret = taken.filter((one) => one.secret)
  const isOver = done !== undefined && done >= rows
  const isLeaving = done !== undefined && !isOver
  const change = (part: Partial<ExportChoice>) => onValueChange({ ...value, ...part })
  return (
    <div
      data-slot="export"
      className={cn("@container/export flex min-w-0 flex-col gap-(--space-section) text-sm", className)}
      {...props}
    >
      <div
        inert={isLeaving}
        className={cn(
          "flex flex-col gap-(--space-section) transition-opacity duration-200 motion-reduce:transition-none",
          isLeaving && "opacity-60",
        )}
      >
        <div
          role="radiogroup"
          aria-label={labels.rows}
          onKeyDown={rove}
          className="relative isolate grid auto-cols-fr rounded-2xl bg-bed p-(--plate-inset) @xs/export:grid-flow-col"
        >
          <Plate under="[data-checked]" />
          {scopes.map((one) => {
            const isOn = one.id === value.scope
            return (
              <button
                key={one.id}
                type="button"
                role="radio"
                aria-checked={isOn}
                data-checked={isOn ? "" : undefined}
                data-one={one.rows ? "" : undefined}
                disabled={!one.rows}
                tabIndex={isOn ? 0 : -1}
                onClick={() => change({ scope: one.id })}
                className={cn(
                  "flex min-w-0 flex-col px-3 py-2 text-start text-muted-foreground transition duration-200 disabled:pointer-events-none disabled:opacity-60 data-checked:text-foreground motion-reduce:transition-none",
                  pressRow,
                  plateCorner,
                )}
              >
                <RollingNumber className="text-lg font-medium tracking-tight text-foreground">
                  {number(one.rows)}
                </RollingNumber>
                <span className="text-pretty">{one.name}</span>
              </button>
            )
          })}
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-1 text-muted-foreground">
            <RollingNumber>{labels.columns(number(taken.length), taken.length)}</RollingNumber>
          </legend>
          <div className="relative -my-1.5 -ms-1.5 grid max-h-[calc(var(--control-height)*7+0.75rem)] grid-cols-2 gap-x-4 overflow-y-auto p-1.5 @max-[13rem]/export:grid-cols-1 @md/export:grid-cols-3">
            {columns.map((one) => (
              <label
                key={one.id}
                title={one.secret}
                className="group/choice flex min-h-(--control-height) min-w-0 cursor-default items-center gap-2.5"
              >
                <Checkbox
                  checked={value.columns.includes(one.id)}
                  onCheckedChange={(isTaken) =>
                    change({
                      columns: columns
                        .filter(({ id }) => (id === one.id ? isTaken : value.columns.includes(id)))
                        .map(({ id }) => id),
                    })
                  }
                />
                <span className="min-w-0 truncate">{one.name}</span>
                {one.secret && (
                  <>
                    <FolderLockIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="sr-only">{one.secret}</span>
                  </>
                )}
              </label>
            ))}
          </div>
        </fieldset>
        <div
          className={cn(
            "flex min-h-(--control-height) flex-wrap items-center justify-between gap-x-4 gap-y-2 transition-opacity duration-200 motion-reduce:transition-none",
            !secret.length && "text-muted-foreground",
          )}
        >
          <p ref={smoothText} aria-live="polite" className="min-w-0 text-pretty">
            {secret.length
              ? labels.secret(names.format(secret.map(({ name }) => name)), secret.length)
              : labels.noSecret}
          </p>
          <SegmentedControl
            aria-label={labels.secrets}
            disabled={!secret.length}
            value={value.covered ? "cover" : "show"}
            onValueChange={(next) => change({ covered: next === "cover" })}
          >
            <SegmentedControlItem value="cover">{labels.cover}</SegmentedControlItem>
            <SegmentedControlItem value="show">{labels.show}</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Progress
          label={labels.progress}
          done={done ?? 0}
          total={rows}
          state={done === undefined ? "waiting" : isOver ? "done" : "running"}
          note={note}
          locale={locale}
          labels={{
            count: (now, total) => labels.count(now, total!),
            waiting: labels.waiting,
            failed: String,
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            aria-label={labels.format}
            disabled={isLeaving}
            value={value.format}
            onValueChange={(format) => change({ format: format as string })}
          >
            {formats.map((one) => (
              <SegmentedControlItem key={one.id} value={one.id}>
                {one.name}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <Button
            pending={isLeaving}
            disabled={!taken.length || !rows}
            onClick={() => onExport({ ...value, columns: taken.map(({ id }) => id) })}
            className="min-w-[min(11rem,60vw)]"
          >
            <RollingNumber>{isOver ? labels.again : labels.action(number(rows))}</RollingNumber>
          </Button>
        </div>
      </div>
    </div>
  )
}

export { Export, type ExportChoice, type ExportColumn, type ExportLabels, type ExportProps, type ExportScope }
