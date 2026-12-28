import { afterEach } from "vitest"
import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "../sedef/preview.css"

// The same letters on every machine, and there before anything is measured. Otherwise each system would bring its own.
for (const font of ["Geist Variable", "Geist Mono Variable"])
  for (const letters of ["aA", "ğŞ"])
    if ((await document.fonts.load(`1rem "${font}"`, letters)).length === 0) throw new Error(`${font} is missing.`)

afterEach(() => {
  document.documentElement.classList.remove("dark")
  delete document.documentElement.dataset.density
})
