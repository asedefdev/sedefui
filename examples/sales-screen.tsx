"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Chart, ChartNote, type ChartRange } from "@/registry/sedef/ui/chart"
import { Filter, FilterBar, FilterChoice, FilterOption } from "@/registry/sedef/ui/filter-bar"
import { type Indicator, Indicators } from "@/registry/sedef/ui/indicators"
import { PopoverTitle } from "@/registry/sedef/ui/popover"
import { TreeList, type TreeListItem } from "@/registry/sedef/ui/tree-list"
import type { Language } from "./language"
import {
  everything,
  type Field,
  type Filter as Chosen,
  leavesOf,
  type Measure,
  monday,
  oddWeek,
  type Place,
  sayings,
  sum,
  total,
  weeks,
} from "./sales"

/** All that can be chosen. A person sets it through the four parts, and an agent can set it the same way. */
export interface View {
  measure: Measure
  range: ChartRange
  filter: Chosen
  place: string
}
export const start: View = { measure: "money", range: [36, 52], filter: everything, place: "all" }
const presets: ChartRange[] = [
  [0, 52],
  [26, 52],
  [36, 52],
  [48, 52],
]
const find = (place: Place, id: string): Place | undefined =>
  place.id === id ? place : place.inside?.map((one) => find(one, id)).find(Boolean)
/** Each month from the week in which it begins. */
const months = Array.from({ length: 12 }, (_, month) =>
  Array.from({ length: weeks }, (_, week) => week).find((week) => {
    const end = new Date(monday(week).getTime() + 6 * 86_400_000)
    return end.getUTCFullYear() === 2026 && end.getUTCMonth() === month
  })!,
)
const partners = sum({ ...everything, channel: [2], product: [1] })
const odd = {
  week: total(partners, ["ham"], "money", weeks + oddWeek, weeks + oddWeek + 1),
  usual: total(partners, ["ham"], "money", weeks, weeks + oddWeek) / oddWeek,
}

/** Everything that the four parts share: what is filtered, which number is shown, where, and when. */
export function useSales(language: Language = "en") {
  const words = sayings[language]
  const { world, fields, measures, span } = words
  const [view, setView] = React.useState(start)
  const change = (part: Partial<View>) => setView((view) => ({ ...view, ...part }))
  const { measure, range, filter, place } = view
  const setRange = (range: ChartRange) => change({ range })
  const setFilter = (filter: Chosen) => change({ filter })
  const [isNoteOpen, setNoteOpen] = React.useState(false)
  const [from, to] = range
  const { format, long, label } = measures[measure]
  const sums = React.useMemo(() => sum(filter), [filter])
  const here = React.useMemo(() => leavesOf(find(world, place)!), [world, place])
  const isWhole = from === 0 && to === weeks
  const over = (which: Chosen, inside: string[], id: Measure, isNow = true) =>
    total(which === filter ? sums : sum(which), inside, id, isNow ? weeks + from : from, isNow ? weeks + to : to)

  const bars = React.useMemo(
    () =>
      Array.from({ length: weeks }, (_, week) => ({
        id: String(week),
        label: `${words.week(week + 1)}${words.comma}${span(week, week)}`,
        value: total(sums, here, measure, weeks + week, weeks + week + 1),
        before: total(sums, here, measure, week, week + 1),
      })),
    [sums, here, measure, words, span],
  )
  const items = (Object.keys(measures) as Measure[]).map((id): Indicator => {
    const [value, before] = [over(filter, here, id), over(filter, here, id, false)]
    const change = id === "back" ? (value - before) * 100 : before ? (value / before - 1) * 100 : 0
    const size = Number(change.toFixed(id === "back" ? 1 : 0))
    const direction = size === 0 ? "same" : change < 0 ? "down" : "up"
    return {
      id,
      label: measures[id].label,
      value,
      format: measures[id].format,
      alert: id === "back" && value > 0.05 ? words.limit : undefined,
      change: { direction, text: direction === "same" ? words.same : words.change(size, id === "back") },
    }
  })
  const branch = (one: Place): TreeListItem => ({
    id: one.id,
    name: one.name,
    value: over(filter, leavesOf(one), measure),
    before: over(filter, leavesOf(one), measure, false),
    alwaysOpen: one === world,
    inside: one.inside?.map(branch).toSorted((a, b) => b.value! - a.value!),
  })

  return {
    words,
    label,
    view,
    change,
    filters: (
      <FilterBar
        label={words.filters}
        clearLabel={words.clearAll}
        active={!isWhole || Object.values(filter).some((one) => one.length > 0)}
        onClear={() => {
          setFilter(everything)
          setRange([0, weeks])
        }}
      >
        <Filter
          label={words.time}
          value={isWhole ? words.wholeYear : span(from, to - 1)}
          active={!isWhole}
          clearLabel={words.clear(words.time)}
          onClear={() => setRange([0, weeks])}
        >
          {presets.map((one) => (
            <FilterChoice
              key={one[0]}
              selected={one[0] === from && one[1] === to}
              onClick={() => setRange(one)}
              aside={span(one[0], one[1] - 1)}
            >
              {one[0] === 0 ? words.wholeYear : words.last(one[1] - one[0])}
            </FilterChoice>
          ))}
        </Filter>
        {(Object.keys(fields) as Field[]).map((field) => (
          <Filter
            key={field}
            className="@max-sm/filters:col-span-2"
            label={fields[field].label}
            value={filter[field].map((one) => fields[field].options[one]).join(", ") || words.all}
            active={filter[field].length > 0}
            clearLabel={words.clear(fields[field].label)}
            onClear={() => setFilter({ ...filter, [field]: [] })}
          >
            <Options
              names={fields[field].options}
              chosen={filter[field]}
              onChange={(chosen) => setFilter({ ...filter, [field]: chosen })}
              value={(option) => over({ ...filter, [field]: [option] }, here, measure)}
              format={format}
            />
          </Filter>
        ))}
      </FilterBar>
    ),
    indicators: (
      <Indicators
        label={words.shows}
        items={items}
        value={measure}
        onValueChange={(id) => change({ measure: id as Measure })}
      />
    ),
    chart: (
      <Chart
        label={words.byWeek(label)}
        bars={bars}
        format={format}
        formatFull={long}
        range={range}
        onRangeChange={setRange}
        marks={months.map((at, month) => ({ at, label: words.months[month]! }))}
        labels={words.chart}
        summary={
          <>
            <strong className="font-medium">{words.count(to - from)}</strong>{" "}
            <span className="ms-1 text-muted-foreground">
              {span(from, to - 1)}
              {words.comma}
              {place === "all" ? words.everywhere : words.names[place]}
            </span>
          </>
        }
      >
        {here.includes("ham") &&
          (filter.channel.length === 0 || filter.channel.includes(2)) &&
          (filter.product.length === 0 || filter.product.includes(1)) && (
            <ChartNote at={oddWeek} label={words.noticed(oddWeek + 1)} open={isNoteOpen} onOpenChange={setNoteOpen}>
              <PopoverTitle>{words.odd.title}</PopoverTitle>
              <p className="text-pretty text-muted-foreground">
                {words.odd.text(measures.money.long(odd.week), measures.money.long(odd.usual))}
              </p>
              <Button
                size="sm"
                className="self-start"
                onClick={() => {
                  change({ ...start, filter: { ...everything, channel: [2], product: [1] }, place: "ham" })
                  setNoteOpen(false)
                }}
              >
                {words.odd.show}
              </Button>
            </ChartNote>
          )}
      </Chart>
    ),
    places: (
      <TreeList
        label={words.places}
        items={[branch(world)]}
        value={place}
        onValueChange={(place) => change({ place })}
        format={format}
        defaultOpen={["eu", "tr"]}
      />
    ),
  }
}

/** Counted only while it is open. */
function Options({
  names,
  chosen,
  onChange,
  value,
  format,
}: {
  names: string[]
  chosen: number[]
  onChange: (chosen: number[]) => void
  value: (option: number) => number
  format: (value: number) => string
}) {
  const values = names.map((_, option) => value(option))
  const most = Math.max(...values, 1e-9)
  const pick = (option: number, checked: boolean) => {
    const next = checked ? [...chosen, option].toSorted((a, b) => a - b) : chosen.filter((one) => one !== option)
    // All of them is the same as no filter.
    onChange(next.length === names.length ? [] : next)
  }
  return names.map((name, option) => (
    <FilterOption
      key={name}
      checked={chosen.includes(option)}
      onCheckedChange={(checked) => pick(option, checked)}
      share={values[option]! / most}
      aside={format(values[option]!)}
    >
      {name}
    </FilterOption>
  ))
}

/** All four at work on the same sales. What is chosen in one narrows the others. */
export function SalesScreen({ language }: { language?: Language }) {
  const { words, filters, indicators, chart, places, label } = useSales(language)
  const card = "flex min-w-0 flex-col gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised"
  return (
    <div className="flex flex-col gap-(--space-section)">
      {filters}
      <div className="grid items-start gap-(--space-section) lg:grid-cols-[minmax(0,1fr)_23rem]">
        <section aria-label={words.overTime} className={card}>
          {indicators}
          {chart}
        </section>
        <section aria-labelledby="by-place" className={card}>
          <h2 id="by-place" className="-mb-(--space-item) text-sm font-medium">
            {words.byPlace(label)}
          </h2>
          {places}
        </section>
      </div>
    </div>
  )
}
