"use client"

import { ImageIcon } from "@/registry/sedef/lib/more-icons"
import { Badge } from "@/registry/sedef/ui/badge"
import { PictureCard, PictureCards } from "@/registry/sedef/ui/picture-cards"

/** A drawing of a page, in place of a real picture. */
const page = (ground: string, ink: string, block: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="${ground}"/><rect x="24" y="18" width="42" height="7" rx="3.5" fill="${ink}"/><rect x="24" y="58" width="128" height="15" rx="5" fill="${ink}"/><rect x="24" y="80" width="92" height="15" rx="5" fill="${ink}"/><rect x="24" y="112" width="52" height="18" rx="9" fill="${ink}"/><rect x="180" y="46" width="116" height="100" rx="16" fill="${block}"/><rect x="24" y="168" width="84" height="32" rx="8" fill="${block}"/><rect x="118" y="168" width="84" height="32" rx="8" fill="${block}"/><rect x="212" y="168" width="84" height="32" rx="8" fill="${block}"/></svg>`,
  )}`
const sites = [
  { name: "Nordwerk Metall", address: "nordwerk.example", state: "Live", src: page("#f3efe6", "#26312b", "#c9b99a") },
  { name: "Hansa Spedition", address: "hansa.example", state: "Draft", src: page("#10202e", "#e8f1f6", "#2f5b77") },
  { name: "Lindgren Labs", address: "No address yet", state: "Being built" },
]

export function PictureCardsExample() {
  return (
    <PictureCards aria-label="Your sites" className="max-w-2xl">
      {sites.map(({ name, address, state, src }) => (
        <PictureCard
          key={name}
          name={name}
          note={address}
          src={src}
          fallback={<ImageIcon className="size-8" />}
          aside={<Badge>{state}</Badge>}
          render={<a href="#picture-cards" />}
        />
      ))}
    </PictureCards>
  )
}
