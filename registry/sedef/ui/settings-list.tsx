"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { ChevronRightIcon, FolderLockIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/registry/sedef/ui/popover"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** The name of the setting, for what stands in its row. */
const Title = React.createContext("")

/** Settings one under the other, in sections. It fits a phone and a wide page alike. */
function SettingsList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="settings-list"
      className={cn(
        "@container/settings flex min-w-0 flex-col gap-[calc(var(--space-section)*1.25)] text-sm",
        className,
      )}
      {...props}
    />
  )
}

interface SettingsSectionProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: string
  /** Which heading it is. */
  level?: 2 | 3 | 4
  /** What the settings have in common, in one sentence. */
  text?: React.ReactNode
}

/** Settings that belong together, under one heading. Five to ten of them can be taken in at a glance. */
function SettingsSection({ className, title, level = 3, text, children, ...props }: SettingsSectionProps) {
  const id = React.useId()
  const Heading = `h${level}` as "h3"
  return (
    <section data-slot="settings-section" aria-labelledby={id} className={cn("min-w-0", className)} {...props}>
      <Heading id={id} className="font-medium">
        {title}
      </Heading>
      {text !== undefined && <p className="text-pretty text-muted-foreground">{text}</p>}
      <div className="mt-1">{children}</div>
    </section>
  )
}

interface SettingProps {
  className?: string
  title: string
  /** What it does, in a few words. */
  text?: React.ReactNode
  /** An icon, a picture or an Avatar at the start. */
  media?: React.ReactNode
  /** How it is set now, for a row that opens something, such as "Every morning". */
  value?: string
  /** Makes the row a link, such as <a href="/settings/mail" />. */
  render?: React.ReactElement
  /** Makes the row a button. */
  onClick?: () => void
  /** Red words, for a row that ends or deletes something. */
  variant?: "default" | "destructive"
  /** A small bar under the text: how much is used, from 0 to 100, and the same in words. */
  usage?: { value: number; label: string }
  /** Who decided it, as a SettingOrigin. */
  origin?: React.ReactNode
  disabled?: boolean
  /** The control at the end, such as a Switch or a Select. The title names it. */
  children?: React.ReactNode
}

/** One row: what is set, and at its end a control, a value, or the way to a page of its own. */
function Setting({
  className,
  title,
  text,
  media,
  value,
  render,
  onClick,
  variant = "default",
  usage,
  origin,
  disabled = false,
  children,
}: SettingProps) {
  const id = React.useId()
  const isPressed = render !== undefined || onClick !== undefined
  const words = text !== undefined && <span id={`${id}-text`}>{text}</span>
  const cover = useRender({
    defaultTagName: "button",
    render,
    enabled: isPressed && !(disabled && render),
    props: {
      "aria-labelledby": value === undefined ? `${id}-title` : `${id}-title ${id}-value`,
      "aria-describedby": text === undefined ? undefined : `${id}-text`,
      ...(!render && { type: "button" as const, disabled, onClick }),
      "data-slot": "setting-cover",
      className:
        "absolute inset-y-0 -inset-x-3 cursor-default rounded-xl transition duration-200 outline-hidden hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
    },
  })
  return (
    <Title value={title}>
      <Field.Root
        disabled={disabled}
        data-slot="setting"
        className={cn(
          "relative grid min-h-[calc(var(--row-height)+0.5rem)] grid-cols-[minmax(min-content,1fr)_auto] items-center gap-x-(--space-stack) @max-[13rem]/settings:grid-cols-1 gap-y-0.5 py-(--space-item)",
          origin !== undefined && "@xl/settings:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_10rem]",
          className,
        )}
      >
        {cover}
        <div className="pointer-events-none relative flex min-w-0 items-center gap-3">
          {media !== undefined && (
            <span className="flex shrink-0 text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--mark-size)">
              {media}
            </span>
          )}
          <div
            data-title={title}
            className={cn(
              "min-w-0 flex-1 transition-opacity duration-200 motion-reduce:transition-none",
              // The control may take what a short title leaves. A long title keeps a good half of the row.
              "before:invisible before:block before:h-0 before:max-w-(--title) before:overflow-hidden before:whitespace-nowrap before:content-[attr(data-title)]",
              text !== undefined && "before:min-w-[35cqw]",
              media === undefined
                ? "[--title:calc(55cqw-var(--space-stack))]"
                : "[--title:calc(55cqw-var(--space-stack)-var(--mark-size)-0.75rem)]",
              disabled && isPressed && "opacity-50",
            )}
          >
            {children !== undefined ? (
              <Field.Label className="pointer-events-auto block w-fit max-w-full wrap-anywhere">{title}</Field.Label>
            ) : (
              <p id={`${id}-title`} className={cn("wrap-anywhere", variant === "destructive" && "text-destructive")}>
                {title}
              </p>
            )}
            {words &&
              (children !== undefined ? (
                <Field.Description className="text-pretty text-muted-foreground">{words}</Field.Description>
              ) : (
                <p className="text-pretty text-muted-foreground">{words}</p>
              ))}
            {usage && (
              <div
                role="meter"
                aria-label={title}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, Math.max(0, usage.value))}
                aria-valuetext={usage.label}
                className="mt-2 mb-1 h-1.5 max-w-64 overflow-hidden rounded-full bg-bed"
              >
                <div
                  style={{ width: `${Math.min(100, Math.max(0, usage.value))}%` }}
                  className={cn(
                    "h-full rounded-full bg-brand transition-[width] duration-500 ease-out motion-reduce:transition-none",
                    usage.value > 0 && "min-w-1.5",
                  )}
                />
              </div>
            )}
          </div>
        </div>
        {origin !== undefined && (
          <div
            className={cn(
              "relative flex min-w-0 @max-xl/settings:col-span-2 @max-xl/settings:row-start-2 @max-[13rem]/settings:col-span-1 @max-[13rem]/settings:row-start-3 @xl/settings:justify-end",
              // Under the title, also when an icon stands before it.
              media === undefined
                ? "@max-xl/settings:-ms-2.5"
                : "@max-xl/settings:ms-[calc(var(--mark-size)+var(--spacing)*0.5)]",
            )}
          >
            {origin}
          </div>
        )}
        {(children !== undefined || value !== undefined || isPressed) && (
          <div
            className={cn(
              "relative col-start-2 row-start-1 flex min-w-0 items-center justify-end gap-1.5 text-end @max-[13rem]/settings:col-start-1 @max-[13rem]/settings:row-start-2 @max-[13rem]/settings:justify-start @max-[13rem]/settings:text-start *:data-[slot=select-trigger]:w-[min(9rem,50cqw)] *:data-[slot=select-trigger]:max-w-full @xl/settings:*:data-[slot=select-trigger]:w-40",
              origin !== undefined && "@xl/settings:col-start-3",
              isPressed && children === undefined && "pointer-events-none text-muted-foreground",
              disabled && isPressed && "opacity-50",
            )}
          >
            {value !== undefined && (
              <RollingNumber id={`${id}-value`} className="truncate">
                {value}
              </RollingNumber>
            )}
            {children}
            {isPressed && <ChevronRightIcon className="size-(--icon-size) shrink-0 rtl:rotate-180" />}
          </div>
        )}
      </Field.Root>
    </Title>
  )
}

/** Somebody who can decide a setting, such as a company, a team or the user. */
interface SettingLevel {
  id: string
  name: string
  /** What this one decided, in words. Nothing when this one left it open. */
  value?: string
}
interface SettingOriginLabels {
  /** Names the button, such as "Morning summary was decided by Finance. See the others." */
  decided: (setting: string, name: string) => string
  /** What one says who left it open, such as "left open". */
  open: string
  /** Gives up the own choice, such as "Follow it again: at 08:30". */
  follow: (value: string) => string
  /** The user has not decided anything here, such as "You follow it". */
  follows: string
}
interface SettingOriginProps {
  className?: string
  /** From the widest to the nearest. The last one is the user, and the nearest one who decided counts. */
  levels: SettingLevel[]
  /** The id of the one who keeps the others from changing it, and who can be asked, as a sentence. */
  held?: { by: string; note: string }
  /** Gives up what the user decided. */
  onFollow: () => void
  labels: SettingOriginLabels
}

/** Who decided a setting. A press shows what each of them chose, and who can change what is held. */
function SettingOrigin({ className, levels, held, onFollow, labels }: SettingOriginProps) {
  const title = React.useContext(Title)
  const own = levels.at(-1)
  const by = levels.find(({ id }) => id === held?.by) ?? levels.findLast((one) => one.value !== undefined)
  const above = levels.slice(0, -1).findLast((one) => one.value !== undefined)
  if (!by) return null
  return (
    <Popover>
      <PopoverTrigger
        data-slot="setting-origin"
        aria-label={labels.decided(title, by.name)}
        className={cn(
          "flex h-(--control-height-sm) min-w-0 cursor-default items-center gap-1.5 rounded-full px-2.5 text-muted-foreground transition-colors duration-200 outline-hidden hover:bg-bed hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-bed data-popup-open:text-foreground motion-reduce:transition-none",
          className,
        )}
      >
        {held && <FolderLockIcon className="size-(--icon-size) shrink-0" />}
        <RollingNumber
          data-own={by === own ? "" : undefined}
          className="truncate transition-colors duration-200 data-own:font-medium data-own:text-foreground motion-reduce:transition-none"
        >
          {by.name}
        </RollingNumber>
      </PopoverTrigger>
      <PopoverContent align="end" className="gap-1">
        <PopoverTitle>{title}</PopoverTitle>
        <ol className="flex flex-col">
          {levels.map((level) => (
            <li
              key={level.id}
              data-on={level === by ? "" : undefined}
              className="flex min-h-(--control-height-sm) items-center justify-between gap-6 text-muted-foreground transition-colors duration-200 data-on:font-medium data-on:text-foreground motion-reduce:transition-none"
            >
              <span className="min-w-0 wrap-anywhere">{level.name}</span>
              <RollingNumber className="shrink-0">{level.value ?? labels.open}</RollingNumber>
            </li>
          ))}
        </ol>
        <div className="mt-1 flex min-h-(--control-height-sm) items-center">
          {held ? (
            <p className="text-pretty text-muted-foreground">{held.note}</p>
          ) : own?.value !== undefined && above?.value !== undefined ? (
            <Button
              variant="secondary"
              size="sm"
              className="starting:opacity-0"
              // The button goes away with its press. The focus stays in the panel.
              onClick={(event) => {
                event.currentTarget.closest<HTMLElement>("[role=dialog]")?.focus()
                onFollow()
              }}
            >
              {labels.follow(above.value)}
            </Button>
          ) : (
            <p className="text-pretty text-muted-foreground transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none">
              {labels.follows}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export {
  Setting,
  type SettingLevel,
  SettingOrigin,
  type SettingOriginLabels,
  type SettingOriginProps,
  type SettingProps,
  SettingsList,
  SettingsSection,
  type SettingsSectionProps,
}
