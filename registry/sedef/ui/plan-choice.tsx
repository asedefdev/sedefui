"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"
import { fitOf, isSameInAll, type PlanValue, shortOf } from "@/registry/sedef/lib/plans"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"
import { rove } from "@/registry/sedef/lib/rove"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** How often somebody pays. */
type PlanPeriod = "month" | "year"
/** What somebody can choose and pay. */
interface Plan {
  id: string
  name: string
  /** Whom it is for, such as "For one team". */
  note?: string
  /** What is paid each time, for a month and for a whole year. Without prices, say in ask what to do. */
  price?: Record<PlanPeriod, number>
  /** Stands in the place of the price, such as "Ask us". */
  ask?: string
  /** What it has, by the id of the feature. A number is a limit, and Infinity has none. */
  values: Record<string, PlanValue | undefined>
}
/** One thing that plans have more or less of. */
interface PlanFeature {
  id: string
  /** Such as "People". */
  name: string
  /** Writes a limit, such as "100 GB". Without it, the number stands alone. */
  format?: (limit: number) => string
}
interface PlanChoiceLabels {
  /** Names the choice between monthly and yearly, such as "How often you pay". */
  period: string
  /** Such as "Monthly" and "Yearly". */
  periods: Record<PlanPeriod, string>
  /** Behind a price, such as "a month" and "a year". */
  per: Record<PlanPeriod, string>
  /** Instead of a price of 0, such as "Free". */
  free: string
  /** Beneath a monthly price: what twelve months cost, such as "€348 in a year". */
  inYear: (amount: string) => string
  /** Beneath a yearly price: what is saved, such as "€58 less than twelve months". less is undefined when nothing is. */
  saved: (less: string | undefined) => string
  /** Something without a limit, such as "No limit". */
  unlimited: string
  yes: string
  no: string
  /** Before what every plan has, such as "Every plan has". */
  same: string
  /** Stands at the plan that somebody has now, such as "Your plan". */
  current: string
  /** Stands at the smallest plan with enough of everything, such as "Enough for you". */
  fits: string
  /** Beneath a feature, such as "You use 8". */
  used: (amount: string) => string
  /** Says that the chosen plan has too little, such as "You use 8 people, and Starter has 3." */
  short: (plan: string, feature: string, used: string, limit: string) => string
}
interface PlanChoiceProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the choice, such as "Plan". */
  label: string
  /** Two to four, from the smallest to the largest. */
  plans: Plan[]
  /** In the order in which they matter. What is the same in every plan is said once, beneath. */
  features: PlanFeature[]
  value: string
  onValueChange: (id: string) => void
  period: PlanPeriod
  /** Without it, there is only this one. */
  onPeriodChange?: (period: PlanPeriod) => void
  /** What somebody uses today, by the id of the feature. It shows which plan is enough for them. */
  usage?: Record<string, number>
  /** The id of the plan that somebody has now. */
  current?: string
  /** What the price does not say, such as "Without VAT. You can end it any month." */
  terms?: React.ReactNode
  /** The one button, such as "Go on with Team". */
  action?: React.ReactNode
  /** Such as "EUR". */
  currency: string
  /** The user's language. */
  locale: string
  labels: PlanChoiceLabels
}

/** Plans side by side. Only what tells them apart is written, a yearly price is what is really paid, and no plan is praised above the others. */
function PlanChoice({
  label,
  plans,
  features,
  value,
  onValueChange,
  period,
  onPeriodChange,
  usage,
  current,
  terms,
  action,
  currency,
  locale,
  labels,
  className,
  ...props
}: PlanChoiceProps) {
  const id = React.useId()
  const money = React.useMemo(() => {
    // Whole prices are written whole, and all others with their cents.
    const [whole, cents] = [0, undefined].map(
      (digits) =>
        new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }),
    )
    return (amount: number) => (Number.isInteger(amount) ? whole! : cents!).format(amount).replace(/\s/g, " ")
  }, [locale, currency])

  const same = features.filter((feature) => isSameInAll(plans, feature.id))
  const apart = features.filter((feature) => !same.includes(feature))
  const fit = usage && fitOf(plans, usage)
  const chosen = plans.find((plan) => plan.id === value)
  const lacking = chosen && usage && features.find((feature) => shortOf(chosen, usage).includes(feature.id))

  const sayLimit = (feature: PlanFeature, limit: number) =>
    limit === Infinity ? labels.unlimited : feature.format ? feature.format(limit) : limit.toLocaleString(locale)
  const sayValue = (feature: PlanFeature, has: PlanValue | undefined) =>
    typeof has === "number" ? sayLimit(feature, has) : typeof has === "string" ? has : has ? labels.yes : labels.no
  const sayPrice = (plan: Plan) => {
    if (!plan.price) return { amount: plan.ask ?? "", per: "", below: "" }
    const { month, year } = plan.price
    if (plan.price[period] === 0) return { amount: labels.free, per: "", below: "" }
    const less = Math.round((month * 12 - year) * 100) / 100
    return {
      amount: money(plan.price[period]),
      per: labels.per[period],
      below: period === "month" ? labels.inYear(money(month * 12)) : labels.saved(less > 0 ? money(less) : undefined),
    }
  }
  const rows = { "--plans": plans.length, "--rows": apart.length + 1 } as React.CSSProperties

  return (
    <section
      data-slot="plan-choice"
      aria-label={label}
      className={cn("@container/plans flex min-w-0 flex-col gap-(--space-section) text-sm", className)}
      {...props}
    >
      {onPeriodChange && (
        <SegmentedControl
          aria-label={labels.period}
          value={period}
          onValueChange={(next) => onPeriodChange(next as PlanPeriod)}
          className="self-start"
        >
          <SegmentedControlItem value="month">{labels.periods.month}</SegmentedControlItem>
          <SegmentedControlItem value="year">{labels.periods.year}</SegmentedControlItem>
        </SegmentedControl>
      )}

      {/* On a phone the plans stand below each other, and beneath them only what the chosen one has. */}
      <div
        style={rows}
        className="relative isolate grid grid-cols-[minmax(0,1fr)_auto] rounded-2xl bg-bed p-(--plate-inset) @3xl/plans:grid-cols-[minmax(8rem,1.1fr)_repeat(var(--plans),minmax(0,1fr))] @3xl/plans:grid-rows-[repeat(var(--rows),auto)]"
      >
        <Plate under="[data-checked]" />
        <div role="radiogroup" aria-label={label} onKeyDown={rove} className="contents">
          {plans.map((plan, index) => {
            const isOn = plan.id === value
            const mark = plan.id === current ? labels.current : plan === fit ? labels.fits : undefined
            const { amount, per, below } = sayPrice(plan)
            const place = { "--at": index + 1 } as React.CSSProperties
            return (
              <React.Fragment key={plan.id}>
                <button
                  type="button"
                  role="radio"
                  data-one=""
                  data-checked={isOn ? "" : undefined}
                  aria-checked={isOn}
                  aria-labelledby={`${id}-${plan.id}`}
                  aria-describedby={`${id}-${plan.id}-price`}
                  tabIndex={isOn || (!chosen && index === 0) ? 0 : -1}
                  onClick={() => onValueChange(plan.id)}
                  style={place}
                  className={cn(
                    plateCorner,
                    "col-span-full row-(--at) cursor-default transition-colors duration-200 outline-hidden hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:hover:bg-transparent motion-reduce:transition-none @3xl/plans:col-[calc(var(--at)+1)] @3xl/plans:row-[1/-1]",
                  )}
                />
                <div
                  style={place}
                  className="pointer-events-none col-span-full row-(--at) flex min-w-0 items-start justify-between gap-x-4 px-4 py-3 @3xl/plans:col-[calc(var(--at)+1)] @3xl/plans:row-1 @3xl/plans:flex-col @3xl/plans:gap-y-4 @3xl/plans:pt-4 @3xl/plans:pb-5"
                >
                  <div className="min-w-0">
                    <p id={`${id}-${plan.id}`} className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-base font-medium">{plan.name}</span>
                      {mark && <span className="text-muted-foreground">{mark}</span>}
                    </p>
                    {plan.note && <p className="mt-0.5 text-pretty text-muted-foreground">{plan.note}</p>}
                  </div>
                  <div
                    id={`${id}-${plan.id}-price`}
                    className="shrink-0 text-end @3xl/plans:max-w-full @3xl/plans:shrink @3xl/plans:text-start"
                  >
                    <p className="flex flex-wrap items-baseline justify-end gap-x-1.5 @3xl/plans:justify-start">
                      <span
                        ref={smoothText}
                        className="text-lg font-medium tracking-tight tabular-nums @3xl/plans:text-3xl"
                      >
                        {amount}
                      </span>
                      {per && (
                        <span ref={smoothText} className="text-muted-foreground">
                          {per}
                        </span>
                      )}
                    </p>
                    <p ref={smoothText} className="mt-0.5 min-h-[1lh] text-pretty text-muted-foreground tabular-nums">
                      {below}
                    </p>
                  </div>
                </div>
              </React.Fragment>
            )
          })}
        </div>

        <div role="table" aria-label={label} className="contents">
          <div role="row" className="sr-only">
            <span role="columnheader">{label}</span>
            {plans.map((plan) => (
              <span key={plan.id} role="columnheader">
                {plan.name}
              </span>
            ))}
          </div>
          {apart.map((feature, index) => {
            const place = { "--row": index + 2, "--below": index + plans.length + 1 } as React.CSSProperties
            const row = "row-(--below) @3xl/plans:row-(--row)"
            const isLast = index === apart.length - 1
            const used = usage?.[feature.id]
            return (
              <div key={feature.id} role="row" className="contents">
                <span
                  role="rowheader"
                  style={place}
                  className={cn(
                    row,
                    "pointer-events-none px-4 py-2 text-pretty text-muted-foreground",
                    index === 0 && "pt-4 @3xl/plans:pt-2",
                    isLast && "pb-4",
                  )}
                >
                  {feature.name}
                  {used !== undefined && <span className="block text-xs">{labels.used(sayLimit(feature, used))}</span>}
                </span>
                {plans.map((plan, at) => {
                  const has = plan.values[feature.id]
                  const isShort = usage !== undefined && shortOf(plan, usage).includes(feature.id)
                  return (
                    <span
                      key={plan.id}
                      role="cell"
                      data-on={plan.id === value ? "" : undefined}
                      style={{ ...place, "--col": at + 2 } as React.CSSProperties}
                      className={cn(
                        row,
                        "pointer-events-none col-2 max-w-56 px-4 py-2 text-end text-pretty opacity-0 transition-[color,opacity] duration-200 data-on:opacity-100 motion-reduce:transition-none @3xl/plans:col-(--col) @3xl/plans:max-w-none @3xl/plans:text-start @3xl/plans:opacity-100",
                        index === 0 && "pt-4 @3xl/plans:pt-2",
                        isLast && "pb-4",
                        isShort ? "text-warning" : !has && "text-muted-foreground",
                      )}
                    >
                      {sayValue(feature, has)}
                    </span>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {(same.length > 0 || terms) && (
        <div className="flex flex-col gap-1 px-4 text-pretty text-muted-foreground">
          {same.length > 0 && (
            <p>
              {labels.same}{" "}
              <span className="text-foreground">
                {new Intl.ListFormat(locale).format(
                  same.map((feature) => {
                    const has = plans[0]!.values[feature.id]
                    return has === true ? feature.name : `${feature.name} ${sayValue(feature, has)}`
                  }),
                )}
              </span>
            </p>
          )}
          {terms && <div>{terms}</div>}
        </div>
      )}

      {(action || usage) && (
        <div className="flex min-h-(--control-height) flex-wrap items-center gap-x-4 gap-y-2 px-4">
          {action}
          <p role="status" ref={smoothText} className="min-w-0 flex-[1_1_14rem] text-pretty text-warning tabular-nums">
            {chosen && lacking && usage
              ? labels.short(
                  chosen.name,
                  lacking.name,
                  sayLimit(lacking, usage[lacking.id]!),
                  sayValue(lacking, chosen.values[lacking.id]),
                )
              : ""}
          </p>
        </div>
      )}
    </section>
  )
}

export {
  type Plan,
  PlanChoice,
  type PlanChoiceLabels,
  type PlanChoiceProps,
  type PlanFeature,
  type PlanPeriod,
  type PlanValue,
}
