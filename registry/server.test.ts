import { type ComponentType, createElement } from "react"
import { renderToString } from "react-dom/server"
import { expect, test } from "vitest"

const files = import.meta.glob<Record<string, unknown>>("../examples/*.tsx")

// The first of them loads the whole library, which takes its time on a busy computer.
const patient = { timeout: 30_000 }

test.each(Object.keys(files))("%s is drawn on a server, where no window is", patient, async (file) => {
  expect(typeof window).toBe("undefined")
  const found = Object.entries(await files[file]!()).filter(([name]) => /(?:Example|Screen)$/.test(name))
  for (const [name, One] of found)
    expect(
      () => renderToString(createElement(One as ComponentType<{ language: string }>, { language: "en" })),
      name,
    ).not.toThrow()
})
