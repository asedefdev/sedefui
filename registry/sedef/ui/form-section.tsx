"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon } from "@/registry/sedef/lib/icons"
import { Mark } from "@/registry/sedef/lib/mark"
import { still } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface FormSectionProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode
  /** Which heading it is. */
  level?: 2 | 3 | 4
  /** What it is for, in one sentence. */
  text?: React.ReactNode
}

/** A heading, one sentence and what belongs to them, with nothing to save. Fields in it stand side by side when there is room. */
function FormSection({ className, title, level = 3, text, children, ...props }: FormSectionProps) {
  const id = React.useId()
  const Title = `h${level}` as "h3"
  return (
    <section
      data-slot="form-section"
      aria-labelledby={id}
      className={cn("@container/section min-w-0 text-sm", className)}
      {...props}
    >
      <Title id={id} className="text-lg font-medium tracking-tight text-pretty">
        {title}
      </Title>
      {text && <p className="text-pretty text-muted-foreground">{text}</p>}
      <div className="mt-(--space-stack) grid gap-(--space-stack) @md/section:has-[>[data-slot=field]]:grid-cols-2 [&_[data-slot=field-label]:has([data-slot=form-need])]:flex [&_[data-slot=field-label]:has([data-slot=form-need])]:w-full [&_[data-slot=field-label]:has([data-slot=form-need])]:items-baseline [&_[data-slot=field-label]:has([data-slot=form-need])]:justify-between [&_[data-slot=field-label]:has([data-slot=form-need])]:gap-2">
        {children}
      </div>
    </section>
  )
}

/** One section of a long form. */
interface FormPart {
  id: string
  /** One or two words. It stands in the list and over the section. */
  name: string
  /** What the section is for, in one sentence. */
  text?: string
  /** Its Fields. Give what has to be filled in the attribute required, and a name. */
  children: React.ReactNode
}
interface SectionedFormLabels {
  /** Names the list of sections for screen readers. */
  sections: string
  /** Read out for a section in which nothing is missing, such as "complete". */
  complete: string
  /** Such as "4 fields missing in 3 sections". */
  missing: (fields: number, sections: number) => string
  /** Stands there when nothing is missing. */
  ready: string
  /** Goes to the next field that is missing. */
  next: string
  /** Says what the button does, such as "Send it in". */
  save: string
  /** What the button says when it is done. */
  saved?: string
  /** What happens now that it is done, such as "Sent. Lena Vogt looks at it first." */
  after?: string
}
interface SectionedFormProps extends Omit<React.ComponentProps<"form">, "children" | "onSubmit"> {
  /** Names the form, such as "New supplier". */
  label: string
  sections: FormPart[]
  /** Called when nothing is missing. */
  onSave: (event: React.SubmitEvent<HTMLFormElement>) => void
  /** Where saving stands. Set it back to "open" when somebody changes something. */
  state?: "open" | "saving" | "saved"
  /** The user's language, for the numbers. */
  locale: string
  labels: SectionedFormLabels
}

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
interface Need {
  name: string
  section: string
  isMissing: boolean
}

const Needs = React.createContext<{ needs: Need[] | undefined; isAsked: boolean }>({ needs: undefined, isAsked: false })

/** What has to be filled in, as it stands on the page. So the app does not have to say it twice. */
function readNeeds(box: HTMLElement) {
  const needs = new Map<string, Need & { control: Control }>()
  for (const control of box.querySelectorAll<Control>(":is(input, textarea, select)[required]:not(:disabled)")) {
    const section = control.closest<HTMLElement>("[data-section]")?.dataset.section
    if (section === undefined) continue
    const isMark = control.type === "checkbox" || control.type === "radio"
    const isFilled = isMark ? (control as HTMLInputElement).checked : control.value.trim() !== ""
    // The choices of one group have one name, and one of them is enough.
    const key = control.name || `${section} ${needs.size}`
    const known = needs.get(key)
    if (known) known.isMissing &&= !isFilled
    else needs.set(key, { name: control.name, section, isMissing: !isFilled, control })
  }
  return [...needs.values()]
}

/** Many fields in sections, with what is still missing and the line that saves them in one place, so nobody has to search for either. */
function SectionedForm({
  className,
  label,
  sections,
  onSave,
  state = "open",
  locale,
  labels,
  ...props
}: SectionedFormProps) {
  const [needs, setNeeds] = React.useState<Need[]>()
  const [at, setAt] = React.useState(sections[0]?.id)
  const [isAsked, setAsked] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  const going = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(going.current), [])

  React.useLayoutEffect(() => {
    const element = box.current!
    const read = () => {
      const now = readNeeds(element).map(({ name, section, isMissing }) => ({ name, section, isMissing }))
      setNeeds((old) => (JSON.stringify(old) === JSON.stringify(now) ? old : now))
    }
    read()
    // Typing is an event. A value that the app or another control sets is a change of the page.
    const changes = new MutationObserver(read)
    changes.observe(element, {
      subtree: true,
      childList: true,
      attributeFilter: ["value", "required", "disabled", "aria-checked"],
    })
    const later = () => setTimeout(read)
    element.addEventListener("input", read)
    element.addEventListener("change", read)
    element.closest("form")!.addEventListener("reset", later)
    return () => {
      changes.disconnect()
      element.removeEventListener("input", read)
      element.removeEventListener("change", read)
      element.closest("form")?.removeEventListener("reset", later)
    }
  }, [])

  const missing = needs?.filter((need) => need.isMissing) ?? []
  const number = new Intl.NumberFormat(locale)
  const go = (id: string, control?: Control) => {
    const element = box.current!
    const section = element.querySelector<HTMLElement>(`[data-section="${CSS.escape(id)}"]`)!
    // While it is on its way, the list does not follow what passes.
    setAt(id)
    clearTimeout(going.current)
    going.current = setTimeout(() => (going.current = undefined), 600)
    const field = control?.closest<HTMLElement>("[data-slot=field]") ?? control
    const place = (one: HTMLElement) => one.getBoundingClientRect().top - element.getBoundingClientRect().top
    let top = place(section)
    // In a long section, the field comes before the heading.
    if (field) top = Math.max(top, place(field) + field.offsetHeight + 32 - element.clientHeight)
    element.scrollTo({ top: element.scrollTop + top, behavior: still() ? "auto" : "smooth" })
    control?.focus({ preventScroll: true })
  }
  const goToMissing = () => {
    const all = readNeeds(box.current!)
    const next = all.find((need) => need.isMissing)
    if (next) go(next.section, next.control)
    return next !== undefined
  }
  const follow = () => {
    if (going.current) return
    const { scrollTop, clientHeight, scrollHeight } = box.current!
    const all = [...box.current!.querySelectorAll<HTMLElement>("[data-section]")]
    const now =
      scrollTop + clientHeight >= scrollHeight - 4
        ? all.at(-1)
        : all.findLast((one) => one.offsetTop <= scrollTop + clientHeight / 3)
    if (now?.dataset.section) setAt(now.dataset.section)
  }
  return (
    <form
      data-slot="sectioned-form"
      aria-label={label}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (state !== "open") return
        // The button is never closed. When something is missing, it shows where.
        if (goToMissing()) setAsked(true)
        else onSave(event)
      }}
      className={cn("@container/form flex h-108 min-w-0 flex-col text-sm", className)}
      {...props}
    >
      <div className="grid grid-cols-1 min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-(--space-section) @2xl/form:grid-cols-[12rem_minmax(0,1fr)] @2xl/form:grid-rows-[minmax(0,1fr)]">
        <nav
          aria-label={labels.sections}
          className="relative isolate -ms-3 flex min-w-0 gap-0.5 self-start overflow-x-auto [scrollbar-width:none] @max-2xl/form:-me-3 @2xl/form:max-h-full @2xl/form:flex-col @2xl/form:overflow-y-auto"
        >
          <Mark under="[aria-current]" className="rounded-full" />
          {sections.map(({ id, name }) => {
            const many = missing.filter((need) => need.section === id).length
            return (
              <button
                key={id}
                type="button"
                aria-current={at === id ? "true" : undefined}
                onClick={() => go(id)}
                className="flex h-(--control-height) shrink-0 cursor-default items-center gap-3 rounded-full px-3 text-start text-muted-foreground transition-colors duration-200 outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current]:text-foreground motion-reduce:transition-none"
              >
                <span className="me-auto min-w-0 truncate">{name}</span>
                <span
                  className={cn(
                    "grid shrink-0 justify-items-end transition-opacity duration-200 *:col-start-1 *:row-start-1 motion-reduce:transition-none",
                    !needs && "opacity-0",
                  )}
                >
                  <RollingNumber
                    className={cn(
                      "transition-opacity duration-200 motion-reduce:transition-none",
                      many === 0 && "opacity-0",
                    )}
                  >
                    {many > 0 ? number.format(many) : ""}
                  </RollingNumber>
                  <CheckIcon
                    aria-label={many === 0 ? labels.complete : undefined}
                    className={cn(
                      "size-(--icon-size) transition-opacity duration-200 motion-reduce:transition-none",
                      many > 0 && "opacity-0",
                    )}
                  />
                </span>
              </button>
            )
          })}
        </nav>
        <Needs value={React.useMemo(() => ({ needs, isAsked }), [needs, isAsked])}>
          <div
            ref={box}
            onScroll={follow}
            tabIndex={-1}
            className="relative -mx-3 min-h-0 overflow-y-auto px-3 outline-hidden [mask-image:linear-gradient(transparent,#000_0.5rem,#000_calc(100%-1.5rem),transparent)]"
          >
            {sections.map(({ id, name, text, children }) => (
              <FormSection key={id} data-section={id} title={name} text={text} className="pt-2 pb-10 last:min-h-full">
                {children}
              </FormSection>
            ))}
          </div>
        </Needs>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-(--space-stack)">
        {/* One part for each section, as full as it is. */}
        <span aria-hidden="true" className="flex w-24 gap-1">
          {sections.map(({ id }) => {
            const own = needs?.filter((need) => need.section === id) ?? []
            const share = own.length > 0 ? own.filter((need) => !need.isMissing).length / own.length : needs ? 1 : 0
            return (
              <span key={id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-bed">
                <span
                  style={{ width: `${share * 100}%` }}
                  className="block h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none"
                />
              </span>
            )
          })}
        </span>
        <p className="me-auto min-w-0 text-pretty text-muted-foreground" role="status">
          <RollingNumber>
            {state === "saved" && labels.after
              ? labels.after
              : !needs
                ? ""
                : missing.length > 0
                  ? labels.missing(missing.length, new Set(missing.map(({ section }) => section)).size)
                  : labels.ready}
          </RollingNumber>
        </p>
        <span className="ms-auto flex flex-wrap justify-end gap-3">
          <Button
            variant="ghost"
            inert={missing.length === 0}
            className="inert:opacity-0"
            onClick={() => {
              goToMissing()
            }}
          >
            {labels.next}
          </Button>
          <Button
            type="submit"
            className="min-w-[min(8rem,60vw)]"
            pending={state === "saving"}
            disabled={state === "saved"}
          >
            <RollingNumber>{state === "saved" ? (labels.saved ?? labels.save) : labels.save}</RollingNumber>
          </Button>
        </span>
      </div>
    </form>
  )
}

interface FormNeedProps {
  className?: string
  /** The name of the control it speaks about. */
  name: string
  /** What stands there when it may stay empty, such as "if you like". */
  optional: string
  /** What stands there when somebody tried to save without it, such as "is missing". */
  missing: string
}

/** Stands in a FieldLabel and says whether the field may stay empty, and that it is missing once somebody tried to save. */
function FormNeed({ className, name, optional, missing }: FormNeedProps) {
  const { needs, isAsked } = React.useContext(Needs)
  const need = needs?.find((one) => one.name === name)
  const isBad = isAsked && need?.isMissing
  return (
    <span
      data-slot="form-need"
      className={cn(
        "shrink-0 text-xs font-normal transition-colors duration-200 motion-reduce:transition-none",
        isBad ? "text-destructive" : "text-muted-foreground",
        className,
      )}
    >
      <RollingNumber>{needs && !need ? optional : isBad ? missing : ""}</RollingNumber>
    </span>
  )
}

export {
  FormNeed,
  type FormPart,
  FormSection,
  type FormSectionProps,
  SectionedForm,
  type SectionedFormLabels,
  type SectionedFormProps,
}
