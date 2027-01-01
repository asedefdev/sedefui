"use client"

import * as React from "react"
import { cn } from "cn"

import { useFieldOrigins } from "@/registry/sedef/lib/field-origins"
import { BotIcon, CheckIcon } from "@/registry/sedef/lib/icons"
import { formatMonths } from "@/registry/sedef/lib/months"
import { smoothHeight, smoothText } from "@/registry/sedef/lib/motion"
import { Blocked, BlockedReason } from "@/registry/sedef/ui/blocked"
import { Button } from "@/registry/sedef/ui/button"
import { FieldOrigin, FieldOriginActions, FieldOriginSource } from "@/registry/sedef/ui/field-origin"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { MonthPicker } from "@/registry/sedef/ui/month-picker"
import { NumberField } from "@/registry/sedef/ui/number-field"
import { Rating, RatingValue } from "@/registry/sedef/ui/rating"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { ValuesInput } from "@/registry/sedef/ui/values-input"
import { contents, currencies } from "./form"
import { type Language, languages } from "./language"

const isMail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)
const card = "rounded-3xl bg-card p-(--space-inset) shadow-raised"
type Values = { period: string; limit: number | null; days: number | null; people: string[] }

/** A person sets up the report of an agent. The plan of the agent changes with every value. */
export function FormScreen({ language }: { language: Language }) {
  const words = contents[language]
  const { locale } = languages[language]
  const currency = currencies[language]
  const money: Intl.NumberFormatOptions = { style: "currency", currency, maximumFractionDigits: 0 }
  const [values, setValues] = React.useState<Values>({
    period: "2026-10/2026-12",
    limit: 50000,
    days: 3,
    people: [...words.addresses],
  })
  const origins = useFieldOrigins<Values>({
    values,
    onChange: (name, value) => setValues((old) => ({ ...old, [name]: value })),
  })
  const { propose } = origins
  React.useEffect(() => {
    propose("limit", { value: 120000, source: { label: words.source } })
  }, [propose, words])
  const [note, setNote] = React.useState<string>()
  const [isScheduled, setIsScheduled] = React.useState(false)
  const [score, setScore] = React.useState<number | null>(null)
  const [reasons, setReasons] = React.useState<string[]>([])
  const entry = origins.entry("limit")
  const wrong = values.people.filter((one) => !isMail(one)).length
  const missing = wrong > 0 ? words.peopleWrong(wrong) : values.people.length === 0 ? words.nobody : undefined
  const change = <K extends keyof Values>(name: K, value: Values[K]) => {
    setIsScheduled(false)
    origins.change(name, value)
  }
  const average = words.average((3.6).toLocaleString(locale), (5).toLocaleString(locale))
  const plan = {
    period: formatMonths(values.period, locale),
    limit: new Intl.NumberFormat(locale, money).format(values.limit ?? 0),
    days: `${new Intl.NumberFormat(locale).format(values.days ?? 0)} ${words.day}`,
    people: words.persons(values.people.length - wrong),
  }

  return (
    <div className="grid grid-cols-1 items-start gap-(--space-section) lg:grid-cols-[1.15fr_1fr]">
      <div className={cn(card, "flex flex-col gap-(--space-section)")}>
        <div>
          <h2 className="text-xl font-semibold">{words.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{words.lead}</p>
        </div>
        <Field>
          <FieldLabel>{words.period}</FieldLabel>
          <MonthPicker
            range
            placeholder={words.months}
            value={values.period}
            onValueChange={(period) => change("period", period)}
            now="2026-12"
            min="2024-01"
            max="2027-12"
            locale={locale}
            quarterLabel={words.quarter}
            previousLabel={words.previous}
            nextLabel={words.next}
          />
        </Field>
        <Field>
          <FieldLabel>{words.limit}</FieldLabel>
          <FieldOrigin state={entry?.state} stateLabel={entry && words[entry.state]}>
            <NumberField
              scale
              min={0}
              max={400000}
              step={5000}
              stops={[120000]}
              locale={locale}
              format={money}
              value={values.limit}
              onValueChange={(limit) => change("limit", limit)}
            />
            {entry && <FieldOriginSource>{entry.proposal.source.label}</FieldOriginSource>}
            {entry && (
              <FieldOriginActions
                acceptLabel={words.accept}
                revertLabel={words.revert}
                onAccept={() => origins.accept("limit")}
                onRevert={() => origins.revert("limit")}
              />
            )}
          </FieldOrigin>
        </Field>
        <Field>
          <FieldLabel>{words.days}</FieldLabel>
          <NumberField
            min={1}
            max={30}
            locale={locale}
            unit={words.day}
            decreaseLabel={words.less}
            increaseLabel={words.more}
            value={values.days}
            onValueChange={(days) => change("days", days)}
            className="max-w-52"
          />
        </Field>
        <Field invalid={wrong > 0}>
          <FieldLabel>{words.people}</FieldLabel>
          <ValuesInput
            inputMode="email"
            separator={/[\s,;]+/}
            isValid={isMail}
            invalidLabel={words.wrong}
            value={values.people}
            removeLabel={words.remove}
            editLabel={words.edit}
            onValueChange={(people) => {
              setNote(undefined)
              change("people", people)
            }}
            onNote={({ kind, values: which }) =>
              setNote(
                kind === "known" ? words.known(which[0]!) : kind === "added" ? words.added(which.length) : undefined,
              )
            }
          />
          <p
            ref={smoothText}
            role="status"
            className={cn(
              "text-sm transition-colors duration-200",
              wrong > 0 ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {[note, wrong > 0 && words.peopleWrong(wrong)].filter(Boolean).join(" ") || words.peopleHelp}
          </p>
        </Field>
      </div>

      <div className="flex min-w-0 flex-col gap-(--space-section)">
        <div className={cn(card, "flex flex-col gap-(--space-stack)")}>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <span className="grid size-[calc(var(--mark-size)+0.5rem)] place-items-center rounded-sm bg-bed text-foreground">
              <BotIcon className="size-(--icon-size)" />
            </span>
            {words.plan}
          </p>
          <p ref={smoothHeight} className="text-lg leading-relaxed text-pretty text-muted-foreground">
            {words.sentence.map((part, index) =>
              index % 2 === 1 ? (
                <strong key={index} className="font-medium text-foreground">
                  <RollingNumber>{plan[part as keyof typeof plan]}</RollingNumber>
                </strong>
              ) : (
                <React.Fragment key={index}>{part}</React.Fragment>
              ),
            )}
          </p>
          <div className="flex">
            <Blocked
              when={missing !== undefined}
              render={
                <Button onClick={() => setIsScheduled(true)}>
                  <span className="grid place-items-center">
                    {[words.start, words.started].map((one, index) => (
                      <span
                        key={one}
                        aria-hidden={isScheduled !== (index === 1)}
                        data-on={isScheduled === (index === 1) ? "" : undefined}
                        className="col-start-1 row-start-1 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 motion-reduce:transition-none data-on:opacity-100"
                      >
                        {index === 1 && <CheckIcon className="size-(--icon-size)" />}
                        {one}
                      </span>
                    ))}
                  </span>
                </Button>
              }
            >
              <BlockedReason>{missing}</BlockedReason>
            </Blocked>
          </div>
        </div>
        <div className={cn(card, "flex flex-col gap-(--space-item)")}>
          <Field>
            <FieldLabel>{words.last}</FieldLabel>
            <Rating words={words.words} placeholder={words.pick} value={score} onValueChange={setScore} />
          </Field>
          {/* Its room opens only for a low score, below everything else. */}
          <div
            inert={score === null || score > 3}
            data-open={score !== null && score <= 3 ? "" : undefined}
            className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-250 ease-out data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-none"
          >
            <div className="overflow-hidden">
              <p className="pt-2 pb-2 text-sm text-muted-foreground">{words.missing}</p>
              <div className="flex flex-wrap gap-1.5">
                {words.reasons.map((reason) => {
                  const isOn = reasons.includes(reason)
                  return (
                    <Button
                      key={reason}
                      variant="ghost"
                      size="sm"
                      aria-pressed={isOn}
                      onClick={() => setReasons(isOn ? reasons.filter((one) => one !== reason) : [...reasons, reason])}
                      className="bg-bed font-normal text-foreground hover:bg-bed-hover aria-pressed:bg-brand aria-pressed:text-brand-foreground"
                    >
                      {reason}
                    </Button>
                  )
                })}
              </div>
              <p className="pt-3 pb-2 text-sm text-muted-foreground">{words.learned}</p>
            </div>
          </div>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <RatingValue value={3.6} aria-label={average} className="[--control-height:var(--control-height-sm)]" />
            <span aria-hidden="true">{average}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
