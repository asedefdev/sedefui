import { afterEach, expect } from "vitest"
import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "../sedef/preview.css"
import { escapes } from "./escapes"

// The same letters on every machine, and there before anything is measured. Otherwise each system would bring its own.
for (const font of ["Geist Variable", "Geist Mono Variable"])
  for (const letters of ["aA", "ğŞ"])
    if ((await document.fonts.load(`1rem "${font}"`, letters)).length === 0) throw new Error(`${font} is missing.`)

// Whatever a test leaves on the page is looked at: open windows, long lists, both directions.
afterEach(() => {
  expect(escapes(), "These are not clipped by the area that scrolls them. Give that area `relative`.").toEqual([])
})
afterEach(() => {
  document.documentElement.classList.remove("dark")
  delete document.documentElement.dataset.density
})
