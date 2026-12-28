"use client"

import * as React from "react"
import { still } from "@/registry/sedef/lib/motion"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { looks } from "./agents"
import { type Language, speak } from "./language"

/** Somebody who writes a text with others. */
export type Writer = { id: string; name: string; short: string; isAgent?: boolean } & Pick<
  React.ComponentProps<typeof Avatar>,
  "tone" | "cut"
>

/** Two colleagues, an agent and the reader. */
export function peopleOf(language: Language): Writer[] {
  const t = speak(language)
  return [
    { id: "writer", name: t("Writer", "Editör", "الكاتب"), short: t("Wr", "Ed", "كت"), isAgent: true, ...looks.writer },
    { id: "nora", name: t("Nora", "Elif", "نورة"), short: t("N", "E", "ن") },
    { id: "tom", name: t("Tom", "Mert", "سامي"), short: t("T", "M", "س") },
    { id: "you", name: t("You", "Sen", "أنت"), short: t("Y", "S", "أ") },
  ]
}
/** Writes like an agent: a few letters at a time, and never quite evenly. */
export function useWriter() {
  const [writing, setWriting] = React.useState<{ id: number; length: number }>()
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const end = React.useRef<() => void>(undefined)
  const stop = React.useCallback(() => {
    clearTimeout(timer.current)
    setWriting(undefined)
    end.current?.()
    end.current = undefined
  }, [])
  const write = React.useCallback(
    (id: number, text: string, onEnd: (length: number) => void) => {
      if (still()) return onEnd(text.length)
      let length = 0
      end.current = () => onEnd(length)
      const step = () => {
        length = Math.min(text.length, length + 2 + Math.floor(Math.random() * 6))
        if (length >= text.length) return stop()
        setWriting({ id, length })
        timer.current = setTimeout(step, 30 + Math.random() * 35)
      }
      setWriting({ id, length: 0 })
      timer.current = setTimeout(step, 500)
    },
    [stop],
  )
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return { writing, write, stop }
}

export const faceOf = ({ isAgent, short, tone, cut }: Writer, busy = false) => (
  <Avatar kind={isAgent ? "agent" : "person"} tone={tone} cut={cut} size="sm" busy={busy}>
    <AvatarFallback>{short}</AvatarFallback>
  </Avatar>
)
