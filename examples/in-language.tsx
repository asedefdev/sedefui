"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import type { ReactNode } from "react"
import { type Language, languages } from "./language"

/** Which language the states are shown in. */
export const languageOf = (long: boolean, arabic = false): Language => (arabic ? "ar" : long ? "tr" : "en")

/** Several states below each other, read in the direction of their language. */
export function InLanguage({ language, children }: { language: Language; children: ReactNode }) {
  const { dir } = languages[language]
  return (
    <DirectionProvider direction={dir}>
      <div dir={dir} lang={language} className="flex flex-col gap-14">
        {children}
      </div>
    </DirectionProvider>
  )
}
