import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { tones } from "@/registry/sedef/theme.tokens"
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, AvatarTeam, avatarTones } from "./avatar"

const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
const avatar = (src: string, label?: string) => (
  <Avatar aria-label={label}>
    <AvatarImage src={src} />
    <AvatarFallback>AL</AvatarFallback>
  </Avatar>
)

test("shows the image once it has loaded", async () => {
  const screen = await render(avatar(pixel, "Ada Lovelace"))
  await expect.poll(() => screen.container.querySelector("img")).not.toBeNull()
  await expect.element(page.getByText("AL")).not.toBeInTheDocument()
  await expect.element(page.getByRole("img", { name: "Ada Lovelace" })).toBeVisible()
})
test("shows the fallback when the image fails, with the same name", async () => {
  await render(avatar("data:image/png;base64,broken", "Ada Lovelace"))
  await expect.element(page.getByText("AL")).toBeVisible()
  await expect.element(page.getByRole("img", { name: "Ada Lovelace" })).toBeVisible()
})
test("is hidden from screen readers beside a visible name", async () => {
  const screen = await render(avatar(pixel))
  expect(screen.container.querySelector("[data-slot=avatar]")!.getAttribute("aria-hidden")).toBe("true")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <AvatarGroup aria-label="Editors">
      {avatar("", "Ada Lovelace")}
      {avatar("", "Alan Turing")}
    </AvatarGroup>,
  )
  await expect.element(page.getByRole("group", { name: "Editors" })).toBeVisible()
  await expectNoAxeViolations(screen.container)
  // The first is cut out around the second, so no ring in the color of a ground is needed.
  const cuts = [...document.querySelectorAll("[data-slot=avatar-group] > *")].map(
    (one) => getComputedStyle(one).maskImage,
  )
  expect(cuts).toEqual([expect.stringContaining("radial-gradient"), "none"])
})
test("an agent is a tile in ink, and light passes while it works", async () => {
  const agent = (busy: boolean) => (
    <Avatar kind="agent" size="sm" busy={busy} aria-label="Stock">
      <AvatarFallback>St</AvatarFallback>
    </Avatar>
  )
  const screen = await render(
    <>
      {agent(true)}
      {avatar("", "Ada Lovelace")}
    </>,
  )
  const [tile, person] = [...document.querySelectorAll<HTMLElement>("[data-slot=avatar]")] as [HTMLElement, HTMLElement]
  expect(getComputedStyle(tile).backgroundColor).not.toBe(getComputedStyle(person).backgroundColor)
  expect(parseFloat(getComputedStyle(tile).borderTopLeftRadius)).toBeLessThan(50)
  expect(getComputedStyle(tile, "::after").animationPlayState).toBe("running")
  await screen.rerender(agent(false))
  expect(getComputedStyle(document.querySelector("[data-slot=avatar]")!, "::after").animationPlayState).toBe("paused")
  await expectNoAxeViolations(screen.container)
})

const agents = () => [...document.querySelectorAll<HTMLElement>("[data-slot=avatar]")]
const styleOf = (tile: Element) => getComputedStyle(tile)
/** What a person sees: the colors and where the star lies. */
const faceOf = (tile: Element) => {
  const style = styleOf(tile)
  return [...["1", "2", "3", "x", "y", "from"].map((name) => style.getPropertyValue(`--facet-${name}`))].join()
}

test("the theme has every tone that an agent can have", () => {
  expect([...avatarTones]).toEqual(Object.keys(tones))
})
test("eight tones and eight cuts give agents with the same letter different faces", async () => {
  await render(
    <>
      {avatarTones.flatMap((tone) =>
        ([1, 2, 3, 4, 5, 6, 7, 8] as const).map((cut) => (
          <Avatar key={tone + cut} kind="agent" tone={tone} cut={cut}>
            <AvatarFallback>B</AvatarFallback>
          </Avatar>
        )),
      )}
    </>,
  )
  await expect.poll(() => new Set(agents().map(faceOf)).size).toBe(64)
  for (const tile of agents()) expect(styleOf(tile).backgroundImage).toContain("conic-gradient")
})
test.each(["light", "dark"])(
  "the letter on a tone is dark in %s, and without a tone the tile stays ink",
  async (theme) => {
    setTheme(theme)
    const screen = await render(
      <>
        <Avatar kind="agent" tone="sunset" cut={3} aria-label="Budget">
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        <Avatar kind="agent" aria-label="Stock">
          <AvatarFallback>S</AvatarFallback>
        </Avatar>
        <Avatar tone="sunset" aria-label="Ada Lovelace">
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
      </>,
    )
    const [toned, ink, person] = agents() as [HTMLElement, HTMLElement, HTMLElement]
    await expect.poll(() => styleOf(toned).color).toBe("rgb(20, 22, 27)")
    const probe = document.createElement("i")
    probe.style.background = "var(--foreground)"
    screen.container.append(probe)
    expect(styleOf(ink).backgroundColor).toBe(styleOf(probe).backgroundColor)
    expect(styleOf(ink).getPropertyValue("--facet-1")).toBe("rgba(0, 0, 0, 0)")
    // Tones are for agents. A person never looks like one.
    expect(styleOf(person).backgroundImage).toBe("none")
    await expectNoAxeViolations(screen.container)
  },
)
test("another tone or cut comes with a transition", async () => {
  const one = (tone: "sea" | "rose", cut: 1 | 4) => (
    <Avatar kind="agent" tone={tone} cut={cut}>
      <AvatarFallback>B</AvatarFallback>
    </Avatar>
  )
  const screen = await render(one("sea", 1))
  const before = faceOf(agents()[0]!)
  await screen.rerender(one("rose", 4))
  const moving = agents()[0]!
    .getAnimations()
    .map((animation) => (animation as CSSTransition).transitionProperty)
  expect(moving).toEqual(expect.arrayContaining(["--facet-1", "--facet-3", "--facet-x", "--facet-from"]))
  await Promise.all(
    agents()[0]!
      .getAnimations()
      .map((animation) => animation.finished),
  )
  expect(faceOf(agents()[0]!)).not.toBe(before)
})
test("light passes under the letter, and over a picture", async () => {
  const one = (src?: string) => (
    <Avatar kind="agent" tone="lagoon" busy>
      {src && <AvatarImage src={src} />}
      <AvatarFallback>B</AvatarFallback>
    </Avatar>
  )
  const screen = await render(one())
  const light = () => getComputedStyle(agents()[0]!, "::after")
  expect([light().animationPlayState, light().zIndex]).toEqual(["running", "-1"])
  await screen.rerender(one(pixel))
  await expect.poll(() => light().zIndex).toBe("0")
})

test.each(["ltr", "rtl"])("in a group people overlap, and the tile of an agent covers nobody, in %s", async (dir) => {
  await render(
    <div dir={dir}>
      <AvatarGroup aria-label="Team">
        {avatar("", "Ada Lovelace")}
        <Avatar kind="agent" tone="moss" cut={4} aria-label="Cargo">
          <AvatarFallback>C</AvatarFallback>
        </Avatar>
        {avatar("", "Alan Turing")}
      </AvatarGroup>
    </div>,
  )
  const [first, tile, last] = agents().map((one) => ({
    mask: getComputedStyle(one).maskImage,
    box: one.getBoundingClientRect(),
  })) as [{ mask: string; box: DOMRect }, { mask: string; box: DOMRect }, { mask: string; box: DOMRect }]
  const between = (a: DOMRect, b: DOMRect) => (dir === "ltr" ? b.left - a.right : a.left - b.right)
  expect([first.mask, between(first.box, tile.box)]).toEqual(["none", 2])
  expect(tile.mask).toContain("radial-gradient")
  expect(between(tile.box, last.box)).toBe(-6)
})

test("the letters grow with the size, also with one that the app sets", async () => {
  const letters = (props: { size?: "sm" | "lg" | "xl"; className?: string }) => (
    <Avatar {...props}>
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  )
  await render(
    <>
      {letters({ size: "sm" })}
      {letters({})}
      {letters({ size: "lg" })}
      {letters({ size: "xl" })}
      {letters({ className: "size-24" })}
    </>,
  )
  const all = [...document.querySelectorAll<HTMLElement>("[data-slot=avatar-fallback]")]
  const wide = all.map((one) => one.parentElement!.getBoundingClientRect().width)
  const high = all.map((one) => Number.parseFloat(getComputedStyle(one).fontSize))
  expect(wide).toEqual([...wide].sort((a, b) => a - b))
  expect(new Set(wide).size).toBe(5)
  expect(high[0]).toBe(10)
  expect(high[1]).toBeCloseTo(12, 1)
  expect(high.slice(1)).toEqual([...high.slice(1)].sort((a, b) => a - b))
  expect(high[4]).toBeGreaterThan(36)
})
test.each([1, 2, 3, 4, 6])("a team of %i lies in the place of one", async (count) => {
  await render(
    <AvatarTeam size="xl" aria-label="Warehouse">
      {Array.from({ length: count }, (_, index) => (
        <Avatar key={index} kind={index % 2 ? "person" : "agent"}>
          <AvatarFallback>{index}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarTeam>,
  )
  const tile = document.querySelector("[data-slot=avatar-team]")!.getBoundingClientRect()
  const faces = [...document.querySelectorAll("[data-slot=avatar]")]
    .map((one) => one.getBoundingClientRect())
    .filter((one) => one.width > 0)
  expect(faces).toHaveLength(Math.min(4, count))
  await expect.element(page.getByRole("img", { name: "Warehouse" })).toBeVisible()
  for (const face of faces) {
    expect(face.width).toBeCloseTo(face.height, 1)
    expect(face.left).toBeGreaterThanOrEqual(tile.left - 0.1)
    expect(face.right).toBeLessThanOrEqual(tile.right + 0.1)
    expect(face.bottom).toBeLessThanOrEqual(tile.bottom + 0.1)
  }
  // Together they reach all four sides.
  expect(Math.min(...faces.map((one) => one.top))).toBeCloseTo(tile.top, 0)
  expect(Math.max(...faces.map((one) => one.bottom))).toBeCloseTo(tile.bottom, 0)
})
