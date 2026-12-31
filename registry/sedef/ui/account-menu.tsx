"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { cn } from "cn"

import { LaptopIcon, MoonIcon, SunIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/sedef/ui/popover"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** Three lines, as far apart as the rows of the app will be. */
const Lines = ({ gap }: { gap: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true">
    {[-1, 0, 1].map((row) => (
      <path key={row} d={`M6 ${12 + row * gap}h12`} />
    ))}
  </svg>
)

/** One stone of the star. It wears the theme it stands for, so it has the color of that brand in light and in dark. */
const Stone = ({ theme }: { theme: string }) => (
  <svg data-theme={theme} viewBox="38 14 20 33" aria-hidden="true" className="h-5!">
    <path d="M48 45.65 39.36 24.78 48 15.33l8.64 9.45z" className="fill-brand" />
  </svg>
)

/** Light, dark, or whatever the device says. */
type AccountTheme = "light" | "dark" | "device"
const densities = ["dense", "compact", "cozy", "standard", "comfortable"] as const
/** The five densities that a person can choose from. */
type AccountDensity = (typeof densities)[number]
/** A theme that a person can choose. */
interface AccountColor {
  /** The name it has in data-theme. */
  id: string
  /** Such as "Sea". */
  name: string
}
/** Whoever is signed in. */
interface AccountPerson {
  id: string
  name: string
  /** One or two letters. */ letters: string
}
/** A company or a team that the person can work in. */
interface AccountPlace {
  id: string
  name: string
  letters: string
  /** Such as how many work there. */ note?: string
  /** How many things wait for the person there. */ waiting: number
}
/** Who answers the agents instead of the person, and for how long. */
interface StandIn {
  id: string
  until: string
}

interface AccountMenuLabels {
  /** Names the list of workspaces. Needed with places, as is waiting. */
  places?: string
  waiting?: (count: number) => string
  /** The question over the people who can answer, such as "Who do agents ask?". Needed with others, as are the four after it. */
  ask?: string
  /** Under the name, while the person answers their agents. An app without agents leaves it out, and only the name is there. */
  mine?: string
  /** Under the name, while somebody else does. */
  answers?: (name: string) => string
  /** Follows how long it lasts, such as "Today" "questions go to Elif". */
  theirs?: (name: string) => string
  /** Says what a click on how long it lasts does. */
  change?: string
  /** Needed with colors. */
  color?: string
  theme: string
  themes: Record<AccountTheme, string>
  density: string
  densities: Record<AccountDensity, string>
}

type AccountMenuProps = {
  person: AccountPerson
  /** An app where everybody has one account leaves them out. */
  places?: AccountPlace[]
  place?: string
  onPlaceChange?: (id: string) => void
  /** Up to three people who can answer the agents while the person is away. */
  others?: AccountPerson[]
  /** How long that can last. The first is chosen at first. */
  untils?: { id: string; label: string }[]
  /** Nobody means that the person answers. */
  standIn?: StandIn
  onStandInChange?: (standIn: StandIn | undefined) => void
  /** The themes to choose from. Four or five fit. The app puts the chosen one into data-theme, and the menu follows. */
  colors?: AccountColor[]
  color?: string
  onColorChange?: (id: string) => void
  theme?: AccountTheme
  onThemeChange?: (theme: AccountTheme) => void
  density?: AccountDensity
  onDensityChange?: (density: AccountDensity) => void
  /** Only the face is left, as in a narrow Sidebar. */
  narrow?: boolean
  /** Buttons at the foot, such as settings and sign out. */
  children?: React.ReactNode
  labels: AccountMenuLabels
  locale: string
  className?: string
}

/** The person, the place they work in, who answers their agents, and how the app looks. */
function AccountMenu({
  className,
  person,
  places = [],
  place,
  onPlaceChange,
  others = [],
  untils = [],
  standIn,
  onStandInChange,
  colors = [],
  color,
  onColorChange,
  theme,
  onThemeChange,
  density,
  onDensityChange,
  narrow = false,
  children,
  labels,
  locale,
}: AccountMenuProps) {
  const askId = React.useId()
  const colorId = React.useId()
  const themeId = React.useId()
  const densityId = React.useId()
  const other = others.find(({ id }) => id === standIn?.id)
  // The small face goes with the name that was on it.
  const [last, setLast] = React.useState(other)
  if (other && other !== last) setLast(other)
  const row = "flex items-center justify-between gap-(--space-item)"
  const until = Math.max(
    0,
    untils.findIndex(({ id }) => id === standIn?.until),
  )
  const answer = (id: string, next = untils[until]) =>
    onStandInChange?.(id === person.id ? undefined : { id, until: next?.id ?? "" })
  const answers = other ? labels.answers?.(other.name) : labels.mine
  return (
    <Popover>
      <PopoverTrigger
        data-slot="account-menu"
        data-help="account"
        className={cn(
          "flex w-full min-w-0 cursor-default items-center gap-(--space-item) rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] p-0.5 text-start text-sm transition-colors duration-200 outline-hidden hover:bg-bed focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-popup-open:bg-bed motion-reduce:transition-none",
          className,
        )}
      >
        <span className="relative shrink-0">
          <Avatar
            className={cn("transition-opacity duration-200 motion-reduce:transition-none", other && "opacity-45")}
          >
            <AvatarFallback>{person.letters}</AvatarFallback>
          </Avatar>
          <span
            aria-hidden="true"
            className={cn(
              "absolute -end-0.5 -bottom-0.5 grid size-4 place-items-center rounded-full bg-foreground text-[0.5625rem] font-semibold text-background transition duration-200 motion-reduce:transition-none",
              !other && "scale-50 opacity-0",
            )}
          >
            {last?.letters}
          </span>
        </span>
        <span
          className={cn(
            "flex min-w-0 flex-1 flex-col leading-tight transition-opacity duration-200 motion-reduce:transition-none",
            narrow && "opacity-0",
          )}
        >
          <span className="truncate font-medium">{person.name}</span>
          {answers && (
            <span ref={smoothText} className="truncate text-xs text-muted-foreground">
              {answers}
            </span>
          )}
        </span>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} className="w-84 gap-(--space-section)">
        {places.length > 0 && (
          <RadioGroup
            value={place}
            onValueChange={(id) => onPlaceChange?.(id as string)}
            aria-label={labels.places}
            className="relative isolate flex flex-col rounded-xl bg-bed p-(--plate-inset)"
          >
            <span
              ref={smoothPlate}
              aria-hidden="true"
              data-under="[data-checked]"
              className="nacre absolute -z-1 rounded-[max(0px,calc(var(--radius)+var(--spacing)*1.5*min(1,var(--corner)*4)-var(--plate-inset)))] bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
            />
            {places.map((one) => (
              <Radio.Root
                key={one.id}
                value={one.id}
                aria-label={[one.name, one.note, labels.waiting?.(one.waiting)].filter(Boolean).join(", ")}
                className="group/place flex cursor-default items-center gap-[calc(var(--space-item)+0.125rem)] rounded-lg px-2 py-[calc(var(--space-item)-0.125rem)] text-muted-foreground transition-colors duration-200 outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground motion-reduce:transition-none"
              >
                <span
                  aria-hidden="true"
                  className="grid size-[calc(var(--control-height)-0.25rem)] shrink-0 place-items-center rounded-[calc(30%*min(1,var(--corner)*2))] bg-foreground/10 text-xs font-semibold text-foreground"
                >
                  {one.letters}
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate font-medium">{one.name}</span>
                  {one.note && <span className="truncate text-xs text-muted-foreground">{one.note}</span>}
                </span>
                <RollingNumber
                  className={cn(
                    "pe-1 text-xs",
                    one.waiting > 0 ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  {one.waiting.toLocaleString(locale)}
                </RollingNumber>
              </Radio.Root>
            ))}
          </RadioGroup>
        )}

        {others.length > 0 && (
          <div className="flex flex-col gap-(--space-item)">
            <p id={askId} className="px-1 font-medium">
              {labels.ask}
            </p>
            <SegmentedControl
              data-help="stand-in"
              aria-labelledby={askId}
              value={other?.id ?? person.id}
              onValueChange={(id) => answer(id as string)}
              className="w-full"
            >
              {[person, ...others].map((one) => (
                <SegmentedControlItem key={one.id} value={one.id} aria-label={one.name} className="gap-1 px-1 text-xs">
                  {one.name.split(" ")[0]}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <p className="flex h-6 items-center gap-1.5 px-1 text-muted-foreground">
              {other && untils.length > 0 && (
                <button
                  type="button"
                  aria-label={`${untils[until]!.label}. ${labels.change}`}
                  onClick={() => answer(other.id, untils[(until + 1) % untils.length])}
                  className="h-6 shrink-0 cursor-default rounded-full bg-bed px-2 font-medium text-foreground transition duration-200 outline-hidden hover:bg-bed-hover focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none starting:opacity-0"
                >
                  <span ref={smoothText} className="block">
                    {untils[until]!.label}
                  </span>
                </button>
              )}
              <span ref={smoothText} className="min-w-0 truncate">
                {other ? labels.theirs?.(other.name) : labels.mine}
              </span>
            </p>
          </div>
        )}

        {(colors.length > 0 || theme || density) && (
          <div className="flex flex-col gap-(--space-item)">
            {colors.length > 0 && (
              <div className={row}>
                <span id={colorId} className="px-1">
                  {labels.color}
                </span>
                <SegmentedControl
                  aria-labelledby={colorId}
                  value={color}
                  onValueChange={(next) => onColorChange?.(next as string)}
                  className="w-52"
                >
                  {colors.map(({ id, name }) => (
                    <SegmentedControlItem key={id} value={id} aria-label={name}>
                      <Stone theme={id} />
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </div>
            )}
            {theme && onThemeChange && (
              <div className={row}>
                <span id={themeId} className="px-1">
                  {labels.theme}
                </span>
                <SegmentedControl
                  aria-labelledby={themeId}
                  value={theme}
                  onValueChange={(next) => onThemeChange(next as AccountTheme)}
                  className="w-52"
                >
                  {(
                    [
                      ["light", SunIcon],
                      ["dark", MoonIcon],
                      ["device", LaptopIcon],
                    ] as const
                  ).map(([id, Icon]) => (
                    <SegmentedControlItem key={id} value={id} aria-label={labels.themes[id]}>
                      <Icon />
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </div>
            )}
            {density && onDensityChange && (
              <div className={row}>
                <span id={densityId} className="px-1">
                  {labels.density}
                </span>
                <SegmentedControl
                  aria-labelledby={densityId}
                  value={density}
                  onValueChange={(next) => onDensityChange(next as AccountDensity)}
                  className="w-52"
                >
                  {densities.map((id, index) => (
                    <SegmentedControlItem key={id} value={id} aria-label={labels.densities[id]} className="px-0">
                      <Lines gap={3.6 + index * 0.9} />
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </div>
            )}
          </div>
        )}

        {children && <div className="flex justify-between">{children}</div>}
      </PopoverContent>
    </Popover>
  )
}

export {
  AccountMenu,
  type AccountColor,
  type AccountDensity,
  type AccountMenuLabels,
  type AccountMenuProps,
  type AccountPerson,
  type AccountPlace,
  type AccountTheme,
  type StandIn,
}
