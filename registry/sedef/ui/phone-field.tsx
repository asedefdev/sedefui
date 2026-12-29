"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { Field as FieldPrimitive } from "@base-ui/react/field"

import { ChevronDownIcon, SearchIcon } from "@/registry/sedef/lib/icons"
import { latinDigits } from "@/registry/sedef/lib/masks"
import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { plainOf } from "@/registry/sedef/lib/names"
import {
  codeOf,
  isWhole,
  lengthsOf,
  phoneCountries,
  phoneShape,
  phoneText,
  phoneValue,
  readPhone,
} from "@/registry/sedef/lib/phones"
import { ShapedInput } from "@/registry/sedef/lib/shaped-input"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList } from "@/registry/sedef/ui/combobox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"

interface PhoneFieldLabels {
  /** Names the button with the code, such as "Country, Türkiye". The code follows it. */
  country: (name: string) => string
  /** Asks for a country in its list, such as "Country or code". */
  search: string
  /** No country has this name or code. */
  none: string
  /** Said when somebody leaves a number that cannot be right, such as "Numbers in Türkiye have 10 digits". least and most are the same where all are equally long. */
  wrong: (country: string, least: number, most: number) => string
  /** Said when the code belongs to no country, such as "No country has this code". */
  unknown: string
}

type PhoneFieldProps = {
  label: string
  /** With its code and without spaces, such as "+905321234567". The form gets the same. Empty while there is no number. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Where a number belongs that is written without a code, such as "TR". */
  home: string
  /** Such as "en". The names of the countries come from it. */
  locale: string
  labels: PhoneFieldLabels
  /** Stands beneath until there is a number, such as "For the code when you pay". */
  help?: string
  /** What the app knows beyond the digits, such as "This number belongs to another supplier". */
  error?: string
  name?: string
  /** "tel" unless the number is somebody else's. */
  autoComplete?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

interface Country {
  value: string
  label: string
  code: string
}
const isDigit = (character: string) => /\d/.test(character)
/** A country is found by its name in any spelling, by its letters and by its code, with or without the plus. */
const finds = (item: unknown, query: string) => {
  const { value, label, code } = item as Country
  const typed = plainOf(query.trim())
  const digits = latinDigits(typed).replace(/^(?:\+|00)/, "")
  return isDigit(digits[0] ?? "") ? code.startsWith(digits) : plainOf(label).includes(typed) || plainOf(value) === typed
}

/** The list opens where the country stands that is chosen now. */
const toChosen = (list: HTMLElement | null) => {
  // Its rows and its height are there a frame later.
  const wait = requestAnimationFrame(() => {
    const chosen = list?.querySelector<HTMLElement>("[data-selected]")
    if (list && chosen) list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2
  })
  return () => cancelAnimationFrame(wait)
}

/** A phone number and its country in one field. What is typed or pasted, in any form, falls into its place, and its code finds the country. */
function PhoneField({
  label,
  value: given,
  defaultValue,
  onValueChange,
  home,
  locale,
  labels,
  help,
  error,
  name,
  autoComplete = "tel",
  required,
  disabled,
  className,
}: PhoneFieldProps) {
  const bed = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue(bed, given, defaultValue, onValueChange)
  // Whoever owns it may have written it with spaces.
  const value = phoneValue(readPhone(known ?? "", home))
  // A country alone is no number yet, so the field remembers it itself.
  const [chosen, setChosen] = React.useState(home)
  // "+4" and "0" are the beginning of something. They stand there until it is clear of what.
  const [begun, setBegun] = React.useState<{ text: string; value: string }>()
  const [isLeft, setIsLeft] = React.useState(Boolean(value))
  const number = value ? readPhone(value, chosen) : { country: chosen, national: "" }
  if (number.country && number.country !== chosen) setChosen(number.country)
  const text = begun && begun.value === value ? begun.text : number.country ? phoneText(number) : `+${number.national}`
  const country = number.country ?? chosen
  const isAbroad = text.startsWith("+")
  const whole = isWhole(number)

  const countries = React.useMemo(() => {
    const names = new Intl.DisplayNames(locale, { type: "region" })
    return phoneCountries
      .map((one): Country => ({ value: one, label: names.of(one) ?? one, code: codeOf(one) }))
      .toSorted((a, b) => a.label.localeCompare(b.label, locale))
  }, [locale])
  const here = countries.find((one) => one.value === country)
  const countryName = here?.label ?? country

  React.useEffect(() => {
    if (whole && bed.current?.contains(document.activeElement)) passLight(bed.current)
  }, [whole, country])

  const write = (typed: string) => {
    const plain = latinDigits(typed).trim()
    const next = readPhone(plain, country)
    // Two zeros are the plus of a phone, so they become one.
    const start = /^00?$/.test(plain) ? plain : next.country ? undefined : `+${next.national}`
    const after = start ? (next.country ? "" : phoneValue(next)) : phoneValue(next)
    setBegun(start ? { text: start, value: after } : undefined)
    if (next.country) setChosen(next.country)
    setIsLeft(false)
    if (after !== value) change(after)
    return start ?? phoneText(next)
  }

  const { least, most } = lengthsOf(country) ?? { least: 4, most: 14 }
  const problem = disabled
    ? undefined
    : (error ??
      (!isLeft || whole || !(value || isAbroad)
        ? undefined
        : isAbroad || !number.country
          ? labels.unknown
          : labels.wrong(countryName, least, most)))
  return (
    <Field name={name} invalid={Boolean(problem)} disabled={disabled} className={className}>
      <FieldLabel>{label}</FieldLabel>
      {/* A number is read from left to right in every language. */}
      <div
        ref={bed}
        data-slot="phone-field"
        dir="ltr"
        className="nacre well relative isolate flex h-(--control-height) items-center rounded-lg text-base tabular-nums transition has-[input:disabled]:opacity-50 motion-reduce:transition-none md:text-sm"
      >
        {/* A field of its own, so that the list takes neither the name nor the words of the number. */}
        <FieldPrimitive.Root disabled={disabled} className="h-full shrink-0">
          <Combobox
            items={countries}
            value={here ?? null}
            onValueChange={(next) => {
              if (!next) return
              const { value: country } = next as Country
              const moved = phoneValue({ country, national: number.national })
              setChosen(country)
              setBegun(undefined)
              if (moved !== value) change(moved)
            }}
            filter={finds}
            disabled={disabled}
          >
            <ComboboxPrimitive.Trigger
              // The browser calls it a combobox, which takes no name from the words in it.
              aria-label={`${labels.country(countryName)}, +${codeOf(country)}`}
              aria-labelledby={undefined}
              className="group/country flex h-full cursor-default items-center gap-1 rounded-[inherit] ps-(--control-padding) pe-1.5 text-muted-foreground transition-colors duration-200 outline-hidden hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:text-foreground motion-reduce:transition-none"
            >
              <span
                ref={smoothText}
                data-off={isAbroad ? "" : undefined}
                className="text-foreground tabular-nums transition-opacity duration-200 data-off:opacity-0 motion-reduce:transition-none"
              >
                +{codeOf(country)}
              </span>
              <ChevronDownIcon className="size-3.5 transition-transform duration-200 group-data-popup-open/country:rotate-180 motion-reduce:transition-none" />
            </ComboboxPrimitive.Trigger>
            <ComboboxContent
              aria-label={labels.search}
              className="w-80"
              finalFocus={() => bed.current?.querySelector<HTMLElement>("input:not([aria-hidden])") ?? true}
            >
              <div className="p-1.5 pb-0">
                <span className="flex h-(--control-height) items-center gap-2 rounded-lg bg-bed px-(--control-padding)">
                  <SearchIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
                  <ComboboxPrimitive.Input
                    aria-label={labels.search}
                    placeholder={labels.search}
                    className="h-full w-full min-w-0 bg-transparent text-base outline-hidden placeholder:text-muted-foreground md:text-sm"
                  />
                </span>
              </div>
              <ComboboxEmpty>{labels.none}</ComboboxEmpty>
              <ComboboxList ref={toChosen}>
                {(one: Country) => (
                  <ComboboxItem key={one.value} value={one} note={<bdi dir="ltr">+{one.code}</bdi>}>
                    {one.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </FieldPrimitive.Root>
        <span className="relative grid h-full min-w-0 flex-1 items-center overflow-hidden pe-(--control-padding) *:col-start-1 *:row-start-1">
          <span aria-hidden="true" className="pointer-events-none overflow-hidden whitespace-pre">
            <span className="invisible">{text}</span>
            <span className="text-foreground/22">{begun ? "" : phoneShape(number).slice(text.length)}</span>
          </span>
          <ShapedInput
            text={text}
            value={value}
            isMeant={(character) => isDigit(character) || character === "+"}
            onText={(next, { nativeEvent }) => {
              // A plus in front of a number that is already there says nothing.
              const isPlus = (nativeEvent as InputEvent).data === "+" && /\d/.test(next)
              const written = write(isPlus ? text : next)
              // The caret is counted in what was typed, unless a code or a 0 has fallen away in front of it.
              const digits = (one: string) => latinDigits(one).replace(/\D/g, "").length
              return digits(written) === digits(next) ? next : written
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text")
              const digits = latinDigits(pasted).replace(/\D/g, "")
              // A few digits go where the caret is. A whole number takes the place of what was there.
              if (digits.length < 7 && !/^\s*[+\uff0b]/.test(pasted)) return
              event.preventDefault()
              write(pasted)
            }}
            onBlur={() => setIsLeft(true)}
            inputMode="tel"
            autoComplete={autoComplete}
            required={required}
            className="h-full w-full min-w-0 bg-transparent text-foreground outline-hidden"
          />
        </span>
      </div>
      <FieldDescription>
        {/* The line is there from the start, so nothing beneath moves while somebody types. */}
        <span ref={smoothText} className="block min-h-lh">
          {value && number.country ? countryName : help}
        </span>
      </FieldDescription>
      {problem ? <FieldError match>{problem}</FieldError> : <FieldError />}
    </Field>
  )
}

export { PhoneField, type PhoneFieldLabels, type PhoneFieldProps }
