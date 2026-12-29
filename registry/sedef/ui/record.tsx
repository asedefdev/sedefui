"use client"

import * as React from "react"
import { cn } from "cn"

import { BotIcon, PlusIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothHeight, smoothText } from "@/registry/sedef/lib/motion"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One field of a record. */
interface RecordField {
  id: string
  name: string
  /** As it is read. An empty one is "". */
  value: string
  /** Who changed it last, in words, such as "Lena Vogt, 12 Dec". */
  by?: string
  /** An agent wrote it. */
  agent?: boolean
  /** The system it comes from. It can only be changed there. */
  source?: string
  /** It has the whole width. */
  wide?: boolean
  /** It runs over several lines, and has the whole width. */
  long?: boolean
  /** Why the last value was not taken. It stands where the last change stood. */
  error?: string
  /** A field of the app, such as a Select. It gets the id that its name points to, and saves by itself. */
  control?: (id: string) => React.ReactNode
}
interface RecordLabels {
  /** Such as "3 empty". */
  empty: (count: string) => string
  /** Stands there when no field is empty. */
  full: string
  /** Stands in a field that has just been opened, such as "Write here". */
  hint: string
  /** Such as "from the tax office". */
  source: (name: string) => string
}
interface RecordFieldsProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the record for screen readers. */
  label: string
  /** In the order of the page. Empty ones too. */
  fields: RecordField[]
  /** Gets the new value. Without it everything can only be read. */
  onSave?: (id: string, value: string) => void
  locale: string
  labels: RecordLabels
}

/** All fields of a record. Reading and writing happen in the same place, in the same size. Empty ones wait together, by name. */
function RecordFields({ className, label, fields, onSave, locale, labels, ...props }: RecordFieldsProps) {
  const own = React.useId()
  const [draft, setDraft] = React.useState<{ id: string; value: string }>()
  /** An empty field that somebody has opened. */
  const [opened, setOpened] = React.useState<string>()
  const waiting = React.useRef<HTMLDivElement>(null)
  const isThere = (one: RecordField) => Boolean(one.value || one.control || one.error || one.id === opened)
  const empty = fields.filter((one) => !isThere(one))

  const close = (field: RecordField, element: HTMLElement) => {
    const value = draft?.id === field.id ? draft.value.trim() : field.value
    setDraft(undefined)
    setOpened(undefined)
    if (value === field.value) return
    onSave?.(field.id, value)
    passLight(element)
  }
  return (
    <section
      data-slot="record"
      aria-label={label}
      className={cn("@container/record flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div
        ref={smoothHeight}
        className="-my-1.5 -ms-1.5 grid gap-x-(--space-stack) gap-y-1 p-1.5 @md/record:grid-cols-2"
      >
        {fields.filter(isThere).map((field) => {
          const id = `${own}-${field.id}`
          const isRead = Boolean(field.source || (!onSave && !field.control))
          const text = field.error ?? (field.source ? labels.source(field.source) : field.by)
          const write = {
            id,
            value: draft?.id === field.id ? draft.value : field.value,
            placeholder: labels.hint,
            autoFocus: field.id === opened,
            "aria-invalid": field.error ? true : undefined,
            "aria-describedby": text ? `${id}-by` : undefined,
            onFocus: () => setDraft({ id: field.id, value: field.value }),
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              setDraft({ id: field.id, value: event.target.value }),
            onBlur: (event: React.FocusEvent<HTMLElement>) => close(field, event.currentTarget.parentElement!),
            onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
              const isBack = event.key === "Escape"
              // Enter also ends a word that is being put together, as in Japanese.
              const isDone =
                event.key === "Enter" &&
                !event.nativeEvent.isComposing &&
                (!field.long || event.metaKey || event.ctrlKey)
              if (!isBack && !isDone) return
              // It gives up the value, and does not also close what the record stands in.
              if (isBack) event.stopPropagation()
              const element = event.currentTarget
              const isGone = !field.value && (isBack || !draft?.value.trim())
              if (isBack) setDraft(undefined)
              // The draft has to be gone before the field is left, or leaving would save it.
              requestAnimationFrame(() => {
                element.blur()
                if (!isGone) return
                requestAnimationFrame(() =>
                  waiting.current?.querySelector<HTMLElement>(`[data-empty="${CSS.escape(field.id)}"]`)?.focus(),
                )
              })
            },
          }
          const look =
            "well block w-full min-w-0 rounded-lg px-(--control-padding) text-foreground not-focus-visible:not-hover:bg-transparent! placeholder:text-muted-foreground"
          return (
            <div
              key={field.id}
              data-slot="record-field"
              className={cn("group/field flex min-w-0 flex-col", (field.wide || field.long) && "@md/record:col-span-2")}
            >
              <div className="flex min-h-[1lh] items-center justify-between gap-3 px-[calc(var(--control-padding)+1px)] text-xs text-muted-foreground">
                {isRead ? (
                  <span className="shrink-0">{field.name}</span>
                ) : (
                  <label htmlFor={id} className="shrink-0">
                    {field.name}
                  </label>
                )}
                <span
                  id={`${id}-by`}
                  className={cn(
                    "flex min-w-0 items-center gap-1 opacity-0 transition-opacity duration-200 group-focus-within/field:opacity-100 group-hover/field:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100",
                    field.error && "text-destructive opacity-100",
                  )}
                >
                  {field.agent && !field.error && <BotIcon className="size-3 shrink-0" />}
                  <span ref={smoothText} className="truncate tabular-nums">
                    {text}
                  </span>
                </span>
              </div>
              {isRead ? (
                <p className="flex min-h-(--control-height) items-center border border-transparent px-(--control-padding) py-[calc((var(--control-height)-1lh)/2-1px)] wrap-anywhere whitespace-pre-line">
                  {field.value}
                </p>
              ) : field.control ? (
                <div className="[&_.well:not(:hover,:focus-visible,[data-popup-open])]:bg-transparent">
                  {field.control(id)}
                </div>
              ) : (
                <span className="nacre relative block rounded-lg">
                  {field.long ? (
                    <textarea
                      {...write}
                      rows={1}
                      className={cn(
                        look,
                        "field-sizing-content min-h-(--control-height) resize-none py-[calc((var(--control-height)-1lh)/2-1px)]",
                      )}
                    />
                  ) : (
                    <input
                      {...write}
                      type="text"
                      title={draft?.id === field.id ? undefined : field.value}
                      className={cn(look, "h-(--control-height) truncate")}
                    />
                  )}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <div
        ref={waiting}
        className="flex min-h-(--control-height-sm) flex-wrap items-center gap-1 ps-[calc(var(--control-padding)+1px)] text-muted-foreground"
      >
        <RollingNumber className="me-1">
          {empty.length > 0 ? labels.empty(empty.length.toLocaleString(locale)) : labels.full}
        </RollingNumber>
        {onSave ? (
          empty.map((field) => (
            <button
              key={field.id}
              type="button"
              data-empty={field.id}
              onClick={() => setOpened(field.id)}
              className="flex h-(--control-height-sm) max-w-full min-w-0 cursor-default items-center gap-1 rounded-full bg-bed px-3 text-foreground transition duration-200 outline-hidden hover:bg-bed-hover focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none starting:opacity-0"
            >
              <PlusIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{field.name}</span>
            </button>
          ))
        ) : (
          <span className="text-foreground">{empty.map(({ name }) => name).join(", ")}</span>
        )}
      </div>
    </section>
  )
}

export { RecordFields, type RecordField, type RecordFieldsProps, type RecordLabels }
