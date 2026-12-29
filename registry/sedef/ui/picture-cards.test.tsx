import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { PictureCard, PictureCards } from "./picture-cards"

const good = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><rect width="160" height="100" fill="teal"/></svg>')}`
const cards = (count: number, src?: string) => (
  <main style={{ width: 700 }}>
    <PictureCards aria-label="Siteler">
      {Array.from({ length: count }, (_, at) => (
        <PictureCard
          key={at}
          name={`Site ${at + 1}`}
          note="example.com"
          aside="Yayında"
          src={src}
          fallback="Resim yok"
          render={<a href={`#${at + 1}`} />}
        />
      ))}
    </PictureCards>
  </main>
)
const boxes = () =>
  [...document.querySelectorAll("[data-slot=picture-card]")].map((card) => card.getBoundingClientRect())

test("one alone takes the whole width, more stand two by two", async () => {
  const screen = await render(cards(1))
  expect(boxes()[0]!.width).toBe(700)
  const place = document.querySelector("[data-slot=picture-card] > span")!.getBoundingClientRect()
  expect(place.width / place.height).toBeCloseTo(2, 1)
  await screen.rerender(cards(3))
  const [first, second, third] = boxes()
  expect(first!.top).toBe(second!.top)
  expect(third!.top).toBeGreaterThan(first!.bottom)
  expect(third!.width).toBe(first!.width)
})
test("the whole card is one link, with its name first", async () => {
  await render(cards(1))
  const link = page.getByRole("link", { name: "Site 1" })
  await expect.element(link).toHaveAccessibleDescription("example.com Yayında")
  expect(link.element().getBoundingClientRect().height).toBe(boxes()[0]!.height)
})
test("the drawing stays where a picture could not be loaded", async () => {
  await render(cards(1, "data:image/png;base64,no"))
  const picture = document.querySelector("img")!
  picture.scrollIntoView()
  await expect.poll(() => picture.hidden).toBe(true)
  await expect.element(page.getByText("Resim yok")).toBeVisible()
})
test.each(["light", "dark"] as const)("has no accessibility violations: %s", async (theme) => {
  setTheme(theme)
  await render(cards(2, good))
  await settle()
  await expectNoAxeViolations(document.body)
})
test("no drawing changes the shape of the place it stands in", async () => {
  const square = (
    <svg viewBox="0 0 100 100" style={{ width: "100%" }}>
      <rect width="100" height="100" />
    </svg>
  )
  await render(
    <PictureCards aria-label="Siteler" style={{ width: 700 }}>
      {[square, <div key="tall" style={{ height: 900 }} />].map((drawing, at) => (
        <PictureCard key={at} name={`Site ${at}`} fallback={drawing} render={<a href="#site" />} />
      ))}
    </PictureCards>,
  )
  for (const place of document.querySelectorAll("[data-slot=picture-card] > span:first-child")) {
    const { width, height } = place.getBoundingClientRect()
    expect(width / height).toBeCloseTo(1.6, 2)
  }
})
test("the picture can go along to the next page", async () => {
  await render(
    <PictureCards aria-label="Siteler">
      <PictureCard name="Site" fallback="Resim yok" viewTransitionName="site-1" render={<a href="#site" />} />
    </PictureCards>,
  )
  const place = document.querySelector("[data-slot=picture-card] > span")!
  expect(getComputedStyle(place).viewTransitionName).toBe("site-1")
})
test("a picture that was lost before the page woke up is left out too", async () => {
  const place = document.body.appendChild(document.createElement("div"))
  const card = cards(1, "data:image/png;base64,no")
  place.innerHTML = renderToString(card)
  const picture = place.querySelector("img")!
  picture.scrollIntoView()
  await expect.poll(() => picture.complete).toBe(true)
  const root = hydrateRoot(place, card)
  await expect.poll(() => picture.hidden).toBe(true)
  root.unmount()
  place.remove()
})
