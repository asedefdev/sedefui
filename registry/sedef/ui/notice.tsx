"use client"

import * as React from "react"
import { cn } from "cn"

import { BellIcon, CircleAlertIcon, TriangleAlertIcon, XIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** How serious it is: only news, something to be careful with, or something that has stopped. */
type NoticeTone = "news" | "care" | "stop"

const icons = { news: BellIcon, care: TriangleAlertIcon, stop: CircleAlertIcon }

type NoticeProps = Omit<React.ComponentProps<"div">, "children"> & {
  tone?: NoticeTone
  /** What happened, in a few words. */
  what: React.ReactNode
  /** Whom it touches, or how much of their work. */
  whom: React.ReactNode
  /** What to do, or that there is nothing to do. */
  todo: React.ReactNode
  /** One way on, such as a Button with variant="outline". */
  action?: React.ReactNode
  /** Without it, the notice stays until the app takes it away. */
  close?: { label: string; onClick: () => void }
}

/** Something everybody here should know: what happened, whom it touches and what to do, always in this order. */
function Notice({ className, tone = "news", what, whom, todo, action, close, ...props }: NoticeProps) {
  const Icon = icons[tone]
  return (
    <div
      role={tone === "news" ? "status" : "alert"}
      data-slot="notice"
      data-tone={tone}
      className={cn("@container/notice relative rounded-3xl bg-card text-sm shadow-raised", className)}
      {...props}
    >
      <div
        className={cn(
          "grid gap-x-(--space-section) gap-y-2 p-(--space-inset) @2xl/notice:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] @2xl/notice:items-center",
          close && "pe-12 @2xl/notice:pe-14",
        )}
      >
        <p className="flex min-w-0 items-center gap-3 text-base font-medium text-pretty @max-2xl/notice:items-start">
          <Icon
            className={cn(
              "size-5 shrink-0 transition-colors @max-2xl/notice:mt-0.5 duration-200 motion-reduce:transition-none",
              tone === "care" && "text-warning",
              tone === "stop" && "text-destructive",
            )}
          />
          <RollingNumber className="min-w-0 wrap-anywhere">{what}</RollingNumber>
        </p>
        <p className="min-w-0 text-pretty wrap-anywhere text-muted-foreground @max-2xl/notice:ps-8">
          <RollingNumber>{whom}</RollingNumber>
        </p>
        <p className="min-w-0 text-pretty wrap-anywhere @max-2xl/notice:ps-8">
          <RollingNumber>{todo}</RollingNumber>
        </p>
        {action && <span className="flex @max-2xl/notice:justify-self-start @max-2xl/notice:ps-8">{action}</span>}
      </div>
      {close && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={close.label}
          className="absolute end-2.5 top-2.5"
          onClick={close.onClick}
        >
          <XIcon />
        </Button>
      )}
    </div>
  )
}

interface NoticeLineProps extends Omit<React.ComponentProps<"p">, "children"> {
  /** An error is read out at once, news when there is time. */
  tone?: "news" | "stop"
  /** The words. Without them the line is empty and keeps its place. */
  children?: string
  /** For how many lines it keeps room. */
  lines?: 1 | 2
}

/** One line for a whole form, window or section: what went wrong, or what was done. It keeps its place while it is empty, so nothing jumps. */
function NoticeLine({ className, tone = "news", children, lines = 1, ...props }: NoticeLineProps) {
  const [kept, setKept] = React.useState({ words: children, tone })
  if (children && (kept.words !== children || kept.tone !== tone)) setKept({ words: children, tone })
  const isStop = kept.tone === "stop"
  return (
    <p
      data-slot="notice-line"
      data-on={children ? "" : undefined}
      data-tone={kept.tone}
      className={cn(
        "relative text-sm text-pretty wrap-anywhere text-muted-foreground opacity-0 transition duration-200 data-on:opacity-100 data-[tone=stop]:text-destructive motion-reduce:transition-none",
        lines === 2 ? "min-h-10" : "min-h-5",
        className,
      )}
      {...props}
    >
      {/* What fades away can be seen a little longer, but is not read out. */}
      <span aria-hidden="true">
        <RollingNumber>{kept.words}</RollingNumber>
      </span>
      <span role={isStop ? "alert" : "status"} className="sr-only">
        {children}
      </span>
    </p>
  )
}

export { Notice, NoticeLine, type NoticeLineProps, type NoticeProps, type NoticeTone }
