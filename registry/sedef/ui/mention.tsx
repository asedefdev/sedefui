"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { MentionSign, mentionChip } from "@/registry/sedef/lib/mention-chip"
import {
  hiddenLetters,
  type Mentionable,
  MentionLayer,
  MentionList,
  useMentions,
} from "@/registry/sedef/lib/mention-field"
import { type Callable, splitCalls, whoIsMeant } from "@/registry/sedef/lib/mentions"
import { smoothText } from "@/registry/sedef/lib/motion"

type MentionProps = useRender.ComponentProps<"span"> & {
  /** A small Avatar. It takes the place of the @. */
  face?: React.ReactNode
  /** Makes it a link to the page of that person or agent. For a router link, pass render={<Link href="…" />} instead. */
  href?: string
}

/** One name in a text. It never makes a line higher, and it may break at the end of one. */
function Mention({ className, face, href, render, children, ...props }: MentionProps) {
  const isLink = Boolean(href || render)
  return useRender({
    defaultTagName: "span",
    render: render ?? (href ? <a href={href} /> : undefined),
    props: mergeProps<"span">(
      {
        className: cn(
          mentionChip,
          "mx-[0.12em]",
          isLink &&
            // Its weight tells it from a name that leads nowhere, also without the ground.
            "font-medium no-underline! outline-hidden transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none hover:[--tint:color-mix(in_srgb,currentColor_18%,transparent)] focus-visible:shadow-[0_0_0_0.15em_var(--ring)]",
          className,
        ),
        children: (
          <>
            <MentionSign face={face} />
            {children}
          </>
        ),
        // A name keeps its own direction, also in a text of the other one.
        dir: "auto",
        ...{ "data-slot": "mention" },
      },
      props,
    ),
  })
}

/** Somebody who is called in a text that was sent. */
interface MentionedPerson extends Callable {
  /** A small Avatar. It takes the place of the @. */
  face?: React.ReactNode
  /** Their page. */
  href?: string
}

interface MentionTextProps<P extends MentionedPerson> {
  text: string
  people: P[]
  /** One id for each call, in the order of the text, as onCalledChange gave them. It tells two people with the same name apart. */
  called?: string[]
  /** Draws a name in another way, such as with the link of a router: <Mention face={…} render={<Link href="…" />}>{name}</Mention> */
  renderMention?: (person: P, name: string) => React.ReactNode
}

/** The words of a person, with a chip for everyone who is called. An @ in code, in a link or in an address stays as it is, and so does a name that nobody has. */
function MentionText<P extends MentionedPerson>({ text, people, called, renderMention }: MentionTextProps<P>) {
  return splitCalls(text, people, whoIsMeant(people, called)).map(({ text, person }, index) => (
    <React.Fragment key={index}>
      {!person
        ? text
        : (renderMention?.(person, text) ?? (
            <Mention face={person.face} href={person.href}>
              {text}
            </Mention>
          ))}
    </React.Fragment>
  ))
}

type MentionInputProps<P extends Mentionable> = Omit<
  React.ComponentProps<"textarea">,
  "value" | "defaultValue" | "ref"
> & {
  value: string
  onValueChange: (value: string) => void
  /** Those who can be called. An @ opens the list. */
  people: P[]
  /** Names that list for screen readers, such as "People and agents". */
  listLabel: string
  /** Who is called, for a text that comes from elsewhere, such as a draft: one id for each call, in the order of the text. */
  called?: string[]
  /** Says who is called whenever that changes, one id for each call. */
  onCalledChange?: (called: string[]) => void
  /** Says who will hear of it and who will not, such as "Lena Vogt will be told". It stands beneath, and is read out when it changes. */
  status?: (told: P[], blocked: P[]) => string
}

/** A text in which people and agents are called with an @. The names stand out while somebody writes, and beneath stands who will hear of it. */
function MentionInput<P extends Mentionable>({
  className,
  value,
  onValueChange,
  people,
  listLabel,
  called,
  onCalledChange,
  status,
  disabled,
  onChange,
  onSelect,
  onBlur,
  onKeyDown,
  ...props
}: MentionInputProps<P>) {
  const area = React.useRef<HTMLTextAreaElement>(null)
  const marker = React.useRef<HTMLSpanElement>(null)
  const mentions = useMentions({ area, text: value, people, called, onCalledChange })
  const known = [...new Set(mentions.ids)].flatMap((id) => people.find((one) => one.id === id) ?? [])
  return (
    <div data-slot="mention-input" className={cn("flex w-full min-w-0 flex-col gap-(--space-item) text-sm", className)}>
      <div className="well relative flex rounded-xl transition has-disabled:opacity-50 motion-reduce:transition-none">
        <FieldPrimitive.Control
          disabled={disabled}
          {...mentions.aria}
          value={value}
          render={
            <textarea
              // In the direction of what is written. While it is empty, in that of the page.
              dir={value ? "auto" : undefined}
              rows={3}
              {...props}
              onChange={(event) => {
                onChange?.(event)
                mentions.onChange(event)
                onValueChange(event.target.value)
              }}
              onSelect={(event) => {
                onSelect?.(event)
                mentions.onSelect(event)
              }}
              onBlur={(event) => {
                onBlur?.(event)
                mentions.onBlur()
              }}
              onKeyDown={(event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented || event.nativeEvent.isComposing) return
                mentions.onKeyDown(event)
              }}
            />
          }
          ref={area}
          className={cn(
            "field-sizing-content max-h-80 w-full min-w-0 resize-none bg-transparent px-(--control-padding) py-(--space-item) text-base leading-relaxed text-foreground outline-hidden placeholder:text-muted-foreground md:text-sm md:leading-relaxed",
            mentions.calls.length > 0 && hiddenLetters,
          )}
        />
        <MentionLayer area={area} text={value} people={people} mentions={mentions} marker={marker} />
        <MentionList
          list={mentions.list}
          label={listLabel}
          // It hangs where the @ stands.
          anchor={() => marker.current}
          side="bottom"
          className="w-72"
        />
      </div>
      {status && (
        <p role="status" className="min-h-[2lh] px-(--control-padding) text-pretty text-muted-foreground">
          <span ref={smoothText} className="tabular-nums">
            {status(
              known.filter(({ blocked }) => !blocked),
              known.filter(({ blocked }) => blocked),
            )}
          </span>
        </p>
      )}
    </div>
  )
}

export {
  Mention,
  type Mentionable,
  type MentionedPerson,
  MentionInput,
  type MentionInputProps,
  type MentionProps,
  MentionText,
  type MentionTextProps,
}
