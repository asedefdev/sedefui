"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import type * as React from "react"
import type { Language } from "../language"

/** What a page of states is asked for. */
export interface Asked {
  /** Long words, which are the Turkish ones. */
  long: boolean
  arabic?: boolean
}
export const languageOf = ({ long, arabic }: Asked): Language => (arabic ? "ar" : long ? "tr" : "en")

/** Everything in it is read in this language, and menus open on the right side. */
export function InLanguage({ language, children }: { language: Language; children: React.ReactNode }) {
  const isRtl = language === "ar"
  return (
    <DirectionProvider direction={isRtl ? "rtl" : "ltr"}>
      <div dir={isRtl ? "rtl" : undefined} lang={language} className="flex flex-col gap-10">
        {children}
      </div>
    </DirectionProvider>
  )
}
