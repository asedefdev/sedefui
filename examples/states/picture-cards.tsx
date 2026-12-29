"use client"

import * as React from "react"
import { ImageIcon } from "@/registry/sedef/lib/more-icons"
import { Badge } from "@/registry/sedef/ui/badge"
import { PictureCard, PictureCards } from "@/registry/sedef/ui/picture-cards"

const page = (ground: string, ink: string, block: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="${ground}"/><rect x="24" y="18" width="42" height="7" rx="3.5" fill="${ink}"/><rect x="24" y="58" width="128" height="15" rx="5" fill="${ink}"/><rect x="24" y="80" width="92" height="15" rx="5" fill="${ink}"/><rect x="24" y="112" width="52" height="18" rx="9" fill="${ink}"/><rect x="180" y="46" width="116" height="100" rx="16" fill="${block}"/><rect x="24" y="168" width="84" height="32" rx="8" fill="${block}"/><rect x="118" y="168" width="84" height="32" rx="8" fill="${block}"/><rect x="212" y="168" width="84" height="32" rx="8" fill="${block}"/></svg>`,
  )}`

export function PictureCardsStates({ long }: { long: boolean }) {
  const name = long ? "Karaosmanoğlu Mimarlık ve Restorasyon Uygulama Atölyesi" : "Nordwerk"
  const card = (key: string, src?: string, drawing: React.ReactNode = <ImageIcon className="size-8" />) => (
    <PictureCard
      key={key}
      name={name}
      note={long ? "karaosmanoglu-mimarlik.example.com" : "nordwerk.example"}
      src={src}
      fallback={drawing}
      aside={<Badge>{long ? "Yayında" : "Live"}</Badge>}
      render={<a href="#states" />}
    />
  )
  const light = page("#f3efe6", "#26312b", "#c9b99a")
  return (
    <div className="flex flex-col gap-10">
      <PictureCards aria-label="A">{card("one", light)}</PictureCards>
      <PictureCards aria-label="B">
        {card("light", light)}
        {card("dark", page("#10202e", "#e8f1f6", "#2f5b77"))}
        {card("none")}
        {card(
          "broken",
          "data:image/png;base64,no",
          <svg viewBox="0 0 100 100" className="w-full fill-current opacity-20">
            <circle cx="50" cy="50" r="50" />
          </svg>,
        )}
      </PictureCards>
    </div>
  )
}
