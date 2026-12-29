"use client"

import * as React from "react"

import { amountInWords, amountsOf } from "@/registry/sedef/lib/amount"
import { ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { ShapedInput } from "@/registry/sedef/lib/shaped-input"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"

interface MoneyFieldLabels {
  /** Names the button with the currency, such as "Currency, Euro". */
  currency: (name: string) => string
  /** Stands where the words will be, such as "The amount in words stands here". */
  empty: string
}

type MoneyFieldProps = {
  label: string
  /** null while the field is empty. */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | null) => void
  /** Such as "EUR". */
  currency: string
  /** Those one can choose from. Another one does not convert the amount. */
  currencies?: readonly string[]
  onCurrencyChange?: (currency: string) => void
  /** Such as "tr-TR". It decides which mark stands between the thousands, and how the words are written. */
  locale: string
  labels: MoneyFieldLabels
  /** Whether it can be below zero, as on a credit note. Then "-1.250", "1.250-" and "(1.250)" are read as such. */
  negative?: boolean
  /** Writes the amount in words. By default amountInWords from lib/amount does. */
  words?: (value: number, currency: string) => string
  /** What follows from this amount and is no mistake, such as "Above 10,000 Omar Haddad has to say yes too". */
  note?: string
  /** Why this amount cannot be, such as "The invoice is only €48,210". */
  error?: string
  name?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

/** An amount and its currency. Beneath it stands in words what was typed, so a zero too many is seen before it is paid. */
function MoneyField({
  label,
  value: given,
  defaultValue,
  onValueChange,
  currency,
  currencies = [],
  onCurrencyChange,
  locale,
  labels,
  negative = false,
  words = (value, currency) => amountInWords(value, currency, locale),
  note,
  error,
  name,
  required,
  disabled,
  className,
}: MoneyFieldProps) {
  const bed = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue<number | null>(bed, given, defaultValue, onValueChange)
  const value = known ?? null
  const amounts = React.useMemo(() => amountsOf(locale, currency, { negative: true }), [locale, currency])
  // "12." and "12" are the same amount, so what was typed is kept beside it.
  const [typed, setTyped] = React.useState<{ text: string; value: number | null; isRefused?: boolean }>()
  const text = typed && typed.value === value ? amounts.shape(typed.text) : amounts.textOf(value)
  const isRefused = Boolean(typed?.isRefused) && typed!.value === value && !negative
  const write = (next: string) => {
    const shaped = amounts.shape(next)
    // A minus that cannot be is not left out, since that would make another amount of it. It stays there, and the value stays as it was.
    if (!negative && shaped.includes(amounts.minus)) return setTyped({ text: shaped, value, isRefused: true })
    const amount = amounts.valueOf(shaped)
    setTyped({ text: shaped, value: amount })
    if (amount !== value) change(amount)
  }
  // The note fades with its words.
  const [kept, setKept] = React.useState(note)
  if (note && note !== kept) setKept(note)
  const code = (
    <span ref={smoothText} className="tabular-nums">
      {currency}
    </span>
  )
  return (
    <Field
      data-slot="money-field"
      name={name}
      invalid={Boolean(error) || isRefused}
      disabled={disabled}
      className={className}
    >
      <FieldLabel>{label}</FieldLabel>
      <div
        ref={bed}
        dir="ltr"
        className="well flex h-[calc(var(--control-height)+0.5rem)] items-center rounded-xl pe-(--plate-inset) transition has-[input:disabled]:opacity-50 motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          className="grid min-w-9 justify-items-center ps-3 text-lg text-muted-foreground has-[span:empty]:min-w-2"
        >
          <span
            key={amounts.sign}
            className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
          >
            {/* The code stands at the end already. */}
            {amounts.sign !== currency && amounts.sign}
          </span>
        </span>
        <ShapedInput
          text={text}
          value={value === null ? "" : String(value)}
          isMeant={(character) => /\d/.test(character) || character === amounts.point || /[-\u2212]/.test(character)}
          // The keypad of an iPhone for decimals has no minus.
          inputMode={negative ? "text" : "decimal"}
          placeholder="0"
          required={required}
          onText={(next, { target, nativeEvent }) => {
            // A numeric keypad has only one of the two marks. Whoever types it means cents.
            const at = (target.selectionEnd ?? next.length) - 1
            const isMark = /^[.,\u066b]$/.test((nativeEvent as InputEvent).data ?? "")
            const rest = next.slice(0, at) + next.slice(at + 1)
            const read =
              isMark && !rest.includes(amounts.point) ? next.slice(0, at) + amounts.point + next.slice(at + 1) : next
            write(read)
            return read
          }}
          onPaste={(event) => {
            const copied = event.clipboardData.getData("text")
            const pasted = amounts.read(copied)
            // Two numbers, or one that is too long, would run together into an amount that nobody has written.
            if (!pasted && /\p{Nd}/u.test(copied)) return event.preventDefault()
            const { selectionStart: from, selectionEnd: to, value: all } = event.currentTarget
            // Into the middle of an amount it goes as it is.
            if (!pasted || (from !== 0 && all) || to !== all.length) return
            event.preventDefault()
            write(pasted)
          }}
          // What was typed becomes a tidy amount: "12.5" is "12.50".
          onBlur={() => !isRefused && setTyped(undefined)}
          onKeyDown={(event) => {
            // 12k is quicker than three zeros.
            const by = { k: 1e3, m: 1e6 }[event.key.toLowerCase()]
            if (!by || event.metaKey || event.ctrlKey || event.altKey) return
            event.preventDefault()
            if (value && !isRefused && Math.abs(value * by) < 1e13)
              write(amounts.textOf(Number((value * by).toFixed(2))))
          }}
          data-refused={isRefused ? "" : undefined}
          className="h-full w-0 min-w-0 flex-1 bg-transparent px-1.5 text-lg font-medium text-foreground tabular-nums outline-hidden transition-colors duration-200 placeholder:text-muted-foreground data-refused:text-warning motion-reduce:transition-none"
        />
        {onCurrencyChange && currencies.length > 1 ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={disabled}
              aria-label={`${labels.currency(amounts.name)}, ${currency}`}
              className="group/coin flex h-[calc(100%-2*var(--plate-inset))] shrink-0 cursor-default items-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors duration-200 outline-hidden hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-foreground/6 motion-reduce:transition-none"
            >
              {code}
              <ChevronDownIcon className="size-(--icon-size) text-muted-foreground transition-transform duration-200 group-data-popup-open/coin:rotate-180 motion-reduce:transition-none" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={currency} onValueChange={(next) => onCurrencyChange(next as string)}>
                {currencies.map((one) => (
                  <DropdownMenuRadioItem key={one} value={one} closeOnClick>
                    <span className="w-9 font-medium">{one}</span>
                    <span className="text-muted-foreground">{amountsOf(locale, one).name}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span className="px-3 text-sm font-medium">
            {code}
            <span className="sr-only">{amounts.name}</span>
          </span>
        )}
      </div>
      <FieldDescription>
        {/* Two lines have their place from the start, so nothing beneath moves while somebody types. */}
        <span className="block min-h-[2lh] text-pretty">
          <span ref={smoothText}>{value === null ? labels.empty : words(value, currency)}</span>
          <span
            data-on={note ? "" : undefined}
            aria-hidden={note ? undefined : true}
            className="block text-foreground opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
          >
            {kept}
          </span>
        </span>
      </FieldDescription>
      {error ? <FieldError match>{error}</FieldError> : <FieldError />}
    </Field>
  )
}

export { MoneyField, type MoneyFieldLabels, type MoneyFieldProps }
