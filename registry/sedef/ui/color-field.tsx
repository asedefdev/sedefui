"use client"

import * as React from "react"
import { cn } from "cn"

import {
  hexOfHsv,
  type Hsv,
  hsvOf,
  nearestReadable,
  readable,
  readableFrom,
  readColor,
} from "@/registry/sedef/lib/color"
import { contrast } from "@/registry/sedef/lib/define-theme"
import { clamp } from "@/registry/sedef/lib/draw"
import { smoothText } from "@/registry/sedef/lib/motion"
import { usePull } from "@/registry/sedef/lib/pull"
import { ShapedInput } from "@/registry/sedef/lib/shaped-input"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { Field, FieldDescription, FieldError, FieldFix, FieldLabel } from "@/registry/sedef/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/sedef/ui/popover"

interface ColorFieldLabels {
  /** Names the button that opens the colors, such as "Pick a color". */
  pick: string
  /** Names the area, such as "Strength and lightness". */
  area: string
  /** What the area stands at, both from 0 to 100, such as "Strength 80, lightness 60". */
  areaAt: (strength: number, lightness: number) => string
  /** Names the bar, such as "Hue". */
  hue: string
  /** Words can be read on it, such as "White words can be read on it, 6.2 to 1". */
  readable: (ratio: string) => string
  /** They cannot, or only with effort. The nearest color where they can stands beside it. */
  unreadable: (ratio: string) => string
  /** Stands in the part of the area where words can be read, such as "Readable from here". */
  readableArea: string
  /** What was typed is not a color, such as "This is not a color such as #1d5fae". */
  wrong: string
}

type ColorFieldProps = {
  label: string
  /** Such as "#1d5fae", always written like this. Empty while there is none. The form gets the same. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The color of the words that will stand on it. */
  words?: string
  /** Such as "en". It decides how the contrast is written. */
  locale: string
  labels: ColorFieldLabels
  /** Stands beneath while there is no color. */
  help?: string
  /** Why this one cannot be, such as "Customers already know this color from Rhein Bank". */
  error?: string
  name?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

/** A place that is felt out by pulling, by a click or with the arrow keys. x and y go from 0 to 1, from where the text begins and from the bottom. */
function Feel({
  at: [x, y],
  onAt,
  now,
  step,
  isBar,
  color,
  thumb,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "color"> & {
  at: [x: number, y: number]
  onAt: (x: number, y: number) => void
  /** Said as the value of the slider. */
  now: number
  /** What an arrow key changes it by. */
  step: number
  isBar?: boolean
  /** What the thumb is filled with. */
  color: string
  thumb?: React.ReactNode
}) {
  const pull = usePull()
  const [isPulled, setPulled] = React.useState(false)
  const put = (nextX: number, nextY: number) => onAt(clamp(nextX, 0, 1), clamp(nextY, 0, 1))
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-valuenow={now}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        const box = event.currentTarget.getBoundingClientRect()
        const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
        const go = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
          const along = (clientX - box.left) / box.width
          put(isRight ? 1 - along : along, isBar ? y : 1 - (clientY - box.top) / box.height)
        }
        go(event)
        pull(event, {
          isPull: () => true,
          onPull: (_x, _y, pointer) => {
            setPulled(true)
            go(pointer)
          },
          onEnd: (isMeant) => {
            setPulled(false)
            if (!isMeant) put(x, y)
          },
        })
      }}
      onKeyDown={(event) => {
        const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
        const by = step * (event.shiftKey ? 10 : 1)
        const ahead = isRight ? -by : by
        const steps: Record<string, [x: number, y: number]> = {
          ArrowRight: [ahead, 0],
          ArrowLeft: [-ahead, 0],
          ArrowUp: isBar ? [by, 0] : [0, by],
          ArrowDown: isBar ? [-by, 0] : [0, -by],
          PageUp: isBar ? [step * 10, 0] : [0, step * 10],
          PageDown: isBar ? [-step * 10, 0] : [0, -step * 10],
          Home: [-1, 0],
          End: [1, 0],
        }
        const go = steps[event.key]
        if (!go) return
        event.preventDefault()
        put(x + go[0], y + go[1])
      }}
      data-pulled={isPulled ? "" : undefined}
      className={cn(
        "group/feel relative cursor-default touch-none transition-[background-color,box-shadow] duration-200 outline-hidden select-none focus-visible:ring-3 focus-visible:ring-ring/50 data-pulled:duration-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        style={{ insetInlineStart: `${x * 100}%`, bottom: isBar ? "50%" : `${y * 100}%` }}
        className="absolute grid size-9 -translate-x-1/2 translate-y-1/2 rounded-full bg-plate p-[3px] shadow-raised transition-[inset-inline-start,bottom,box-shadow] duration-200 group-data-pulled/feel:shadow-lifted group-data-pulled/feel:duration-0 motion-reduce:transition-none rtl:translate-x-1/2"
      >
        <span
          style={{ backgroundColor: color }}
          className="grid place-items-center rounded-full text-xs font-semibold transition-colors duration-200 group-data-pulled/feel:duration-0 motion-reduce:transition-none"
        >
          {thumb}
        </span>
      </span>
    </div>
  )
}

/** Chooses a color, such as that of a company. It says whether words can be read on it, and offers the nearest color where they can. */
function ColorField({
  label,
  value: given,
  defaultValue = "",
  onValueChange,
  words = "#ffffff",
  locale,
  labels,
  help,
  error,
  name,
  required,
  disabled,
  className,
}: ColorFieldProps) {
  const bed = React.useRef<HTMLDivElement>(null)
  const area = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue(bed, given, defaultValue, onValueChange)
  const value = readColor(known ?? "") ?? ""
  // Black and gray have no hue of their own, so what was felt out is kept beside the color.
  const [felt, setFelt] = React.useState<Hsv>(() => hsvOf(value || "#3f6fb5"))
  if (value && hexOfHsv(felt) !== value) setFelt(hsvOf(value, felt))
  // What was typed stays as it is while it means the same color.
  const [typed, setTyped] = React.useState<{ text: string; value: string }>()
  /** The last color, once something was typed that is none. */
  const [lost, setLost] = React.useState<string>()
  const isTyped = typed !== undefined && typed.value === value
  const isWrong = isTyped && lost !== undefined

  const choose = (next: string) => {
    setTyped(undefined)
    setLost(undefined)
    if (next !== value) change(next)
  }
  const feel = (next: Hsv) => {
    setFelt(next)
    choose(hexOfHsv(next))
  }
  /** When somebody is done typing, three digits are a color too, and anything else is wrong. */
  const settle = () => {
    if (!isTyped || isWrong) return
    const read = readColor(typed.text)
    if (read || !typed.text.trim()) return choose(read ?? "")
    setLost(value)
    setTyped({ ...typed, value: "" })
    if (value) change("")
  }

  const ratio = value ? contrast(value, words) : 0
  const isReadable = ratio >= readable
  const nearest = value && !isReadable ? nearestReadable(value, words) : undefined
  // Rounded down, so that 4.49 does not look as if it were enough.
  const written = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(Math.floor(ratio * 10) / 10)
  const line = React.useMemo(() => readableFrom(felt.h, words), [felt.h, words])
  const isDarkWords = contrast(words, "#ffffff") > contrast(words, "#000000")

  const swatch = (color: string) => (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className="size-3.5 shrink-0 rounded-[4px] transition-colors duration-200 motion-reduce:transition-none"
    />
  )
  const verdict = (isInside: boolean) => (
    <span
      className={cn(
        "flex items-center gap-x-2 gap-y-1",
        isInside ? "min-h-[2lh] justify-between" : "min-h-(--control-height-xs) flex-wrap",
      )}
    >
      <span ref={smoothText} className="tabular-nums">
        {value ? (isReadable ? labels.readable(written) : labels.unreadable(written)) : help}
      </span>
      {nearest && (
        <FieldFix
          disabled={disabled}
          onClick={() => {
            choose(nearest)
            // The button goes away, and the focus must not go with it.
            if (isInside) area.current?.focus({ preventScroll: true })
          }}
          className="my-0 shrink-0 transition-[background-color,box-shadow,color,opacity,scale] duration-200 motion-reduce:transition-none starting:opacity-0"
        >
          {swatch(nearest)}
          <span dir="ltr">{nearest}</span>
        </FieldFix>
      )}
    </span>
  )

  return (
    <Field name={name} invalid={Boolean(error) || isWrong} disabled={disabled} className={cn("min-w-0", className)}>
      <FieldLabel>{label}</FieldLabel>
      <div
        ref={bed}
        data-slot="color-field"
        className="well flex h-(--control-height) items-center rounded-lg ps-(--plate-inset) transition has-[input:disabled]:opacity-50 motion-reduce:transition-none"
      >
        <Popover>
          <PopoverTrigger
            aria-label={labels.pick}
            disabled={disabled}
            style={{ backgroundColor: value || undefined, color: words }}
            className="relative grid h-[calc(100%-2*var(--plate-inset))] w-11 shrink-0 pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:inset-y-[min(0px,calc((100%-2.5rem)/2))] cursor-default place-items-center rounded-md bg-foreground/10 text-xs font-semibold transition-[background-color,box-shadow] duration-200 outline-hidden select-none hover:shadow-raised focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover data-popup-open:shadow-raised motion-reduce:transition-none"
          >
            <span
              aria-hidden="true"
              className={cn("transition-opacity duration-200 motion-reduce:transition-none", !value && "opacity-0")}
            >
              Aa
            </span>
          </PopoverTrigger>
          <PopoverContent align="start" sideOffset={8} aria-label={labels.pick} className="w-80 gap-3 p-3">
            <Feel
              ref={area}
              aria-label={labels.area}
              now={Math.round(felt.s * 100)}
              aria-valuetext={labels.areaAt(Math.round(felt.s * 100), Math.round(felt.v * 100))}
              at={[felt.s, felt.v]}
              onAt={(s, v) => feel({ ...felt, s, v })}
              step={0.01}
              color={hexOfHsv(felt)}
              thumb={<span style={{ color: words }}>Aa</span>}
              style={{ backgroundColor: hexOfHsv({ h: felt.h, s: 1, v: 1 }) }}
              className="h-48 rounded-lg"
            >
              {/* The colors themselves are what is chosen here: strong to the end, light to the top. */}
              <span
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
                }}
                className="absolute inset-0 rounded-[inherit] rtl:-scale-x-100"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 1 1"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-hidden rounded-[inherit] rtl:-scale-x-100"
              >
                <path
                  d={line.map(({ s, v }, at) => `${at ? "L" : "M"}${s} ${1 - v}`).join("")}
                  fill="none"
                  stroke={words}
                  strokeOpacity={0.7}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <span
                aria-hidden="true"
                style={{ color: words }}
                className={cn("absolute start-3 text-xs font-medium", isDarkWords ? "top-2.5" : "bottom-2.5")}
              >
                {labels.readableArea}
              </span>
            </Feel>
            <Feel
              aria-label={labels.hue}
              aria-valuemin={0}
              aria-valuemax={360}
              now={Math.round(felt.h)}
              isBar
              at={[felt.h / 360, 0]}
              onAt={(x) => feel({ ...felt, h: Math.min(359.9, x * 360) })}
              step={1 / 360}
              color={hexOfHsv({ h: felt.h, s: 1, v: 1 })}
              className="my-1 h-7 rounded-full"
            >
              <span
                aria-hidden="true"
                style={{ backgroundImage: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
                className="absolute inset-0 rounded-[inherit] rtl:-scale-x-100"
              />
            </Feel>
            <div className="text-muted-foreground">
              {/* As tall with the offer as without it, because it comes and goes while somebody pulls. */}
              {verdict(true)}
            </div>
          </PopoverContent>
        </Popover>
        <ShapedInput
          text={isTyped ? typed.text : value}
          value={value}
          isMeant={() => true}
          dir="ltr"
          spellCheck={false}
          autoCapitalize="none"
          placeholder="#"
          required={required}
          onText={(text) => {
            const read = readColor(text, false) ?? (text.trim() ? value : "")
            setLost(undefined)
            setTyped({ text, value: read })
            if (read !== value) change(read)
          }}
          onBlur={settle}
          onKeyDown={(event) => event.key === "Enter" && settle()}
          className="h-full w-full min-w-0 bg-transparent px-2.5 text-base text-foreground tabular-nums outline-hidden placeholder:text-muted-foreground md:text-sm rtl:text-right"
        />
      </div>
      <FieldDescription>{verdict(false)}</FieldDescription>
      {error ? (
        <FieldError match>{error}</FieldError>
      ) : isWrong ? (
        <FieldError match>
          <span>{labels.wrong}</span>
          {lost && (
            <FieldFix onClick={() => choose(lost)}>
              {swatch(lost)}
              <span dir="ltr">{lost}</span>
            </FieldFix>
          )}
        </FieldError>
      ) : (
        <FieldError />
      )}
    </Field>
  )
}

export { ColorField, type ColorFieldLabels, type ColorFieldProps }
