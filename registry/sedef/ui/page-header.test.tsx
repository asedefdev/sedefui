import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { DropdownMenuItem } from "./dropdown-menu"
import { PageHeader, PageHeaderBack, PageState } from "./page-header"

const Example = ({ thin, onCopy }: { thin?: boolean; onCopy?: () => void }) => (
  <PageHeader
    path={
      <nav aria-label="Yeri">
        <a href="#requests">Talepler</a>
      </nav>
    }
    title="Bilecik fırını için malzeme"
    state="Onay bekliyor"
    tone="waiting"
    facts="PR-3291, 48.210 €"
    action={<Button>Onayla</Button>}
    more={<DropdownMenuItem onClick={onCopy}>Kopyala</DropdownMenuItem>}
    moreLabel="Daha fazlası"
    thin={thin}
  />
)
const Page = ({ thin }: { thin?: boolean }) => (
  <main data-testid="page" tabIndex={0} className="h-80 w-full overflow-y-auto bg-card text-sm">
    <Example thin={thin} />
    <p className="h-200">Kalemler</p>
  </main>
)
const root = () => document.querySelector<HTMLElement>("[data-slot=page-header]")!
const bar = () => root().querySelector("header")!
const scroll = (top: number) => page.getByTestId("page").element().scrollTo(0, top)

test("it gets thin when the page is scrolled, and comes back at the top", async () => {
  await render(<Page />)
  await settle()
  const height = bar().offsetHeight
  scroll(30)
  await settle()
  expect(root().dataset.thin).toBeUndefined()
  scroll(200)
  await expect.poll(() => root().dataset.thin).toBe("")
  await settle()
  expect(bar().offsetHeight).toBeLessThan(height * 0.7)
  await expect.element(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Onayla" })).toBeVisible()
  scroll(20)
  await settle()
  expect(root().dataset.thin).toBe("")
  scroll(0)
  await expect.poll(() => root().dataset.thin).toBeUndefined()
  await settle()
  expect(bar().offsetHeight).toBe(height)
})
test("nothing below it moves when it gets thin", async () => {
  await render(<Page />)
  await settle()
  const box = page.getByTestId("page").element()
  const place = () => page.getByText("Kalemler").element().getBoundingClientRect().top + box.scrollTop
  const before = place()
  scroll(200)
  await expect.poll(() => root().dataset.thin).toBe("")
  await settle()
  expect(place()).toBeCloseTo(before, 0)
  expect(bar().getBoundingClientRect().top).toBeCloseTo(box.getBoundingClientRect().top, 0)
})
test("nothing below it moves, also when the page is scrolled before its first frame", async () => {
  const box = document.createElement("div")
  document.body.append(box)
  const app = createRoot(box)
  flushSync(() => app.render(<Page />))
  const text = () => page.getByText("Kalemler").element().getBoundingClientRect().top
  const scroller = page.getByTestId("page").element()
  const before = text()
  // As a browser does that goes back to where somebody was.
  flushSync(() => {
    scroller.scrollTo(0, 200)
    scroller.dispatchEvent(new Event("scroll"))
  })
  expect(root().dataset.thin).toBe("")
  await settle()
  const after = text() + scroller.scrollTop
  app.unmount()
  box.remove()
  expect(after).toBeCloseTo(before, 0)
})
test("the path cannot be reached while it is thin", async () => {
  await render(<Page />)
  const link = () => document.querySelector("a")!
  expect(link().closest("[inert]")).toBeNull()
  scroll(200)
  await expect.poll(() => link().closest("[inert]")).not.toBeNull()
})
test("the app can decide that it never gets thin, or is at once", async () => {
  const screen = await render(<Page thin={false} />)
  scroll(200)
  await settle()
  expect(root().dataset.thin).toBeUndefined()
  await screen.rerender(<Page thin />)
  expect(root().dataset.thin).toBe("")
})
test("whatever else can be done stands behind the three dots", async () => {
  const onCopy = vi.fn()
  await render(<Example onCopy={onCopy} />)
  await page.getByRole("button", { name: "Daha fazlası" }).click()
  await page.getByRole("menuitem", { name: "Kopyala" }).click()
  expect(onCopy).toHaveBeenCalledOnce()
})
test("with a name alone there is nothing else", async () => {
  await render(<PageHeader title="Ayarlar" level={2} />)
  await expect.element(page.getByRole("heading", { level: 2, name: "Ayarlar" })).toBeVisible()
  expect(document.querySelectorAll("button")).toHaveLength(0)
  expect(bar().textContent).toBe("Ayarlar")
})
const long = "Bilecik fabrikasının ikinci fırını için raf, sır ve taşıma malzemeleri"
test.each([320, 390])(
  "on a phone of %i px a long name has the whole width, and no word of the state is cut",
  async (width) => {
    await render(
      <div style={{ width }}>
        <PageHeader
          title={long}
          state="Finans müdürünün onayını bekliyor, sonra satın almaya gider"
          thin={false}
          action={<Button>Onayla</Button>}
          tools={<Button variant="ghost" size="icon" aria-label="Ara" />}
          more={<DropdownMenuItem>Kopyala</DropdownMenuItem>}
          moreLabel="Daha fazlası"
        />
      </div>,
    )
    await settle()
    const [title, header] = [page.getByRole("heading").element(), bar()]
    const inset = parseFloat(getComputedStyle(header).paddingLeft)
    expect(title.parentElement!.clientWidth).toBeCloseTo(width - 2 * inset, 0)
    const state = page.getByText(/onayını bekliyor/).element()
    expect(state.scrollWidth).toBeLessThanOrEqual(state.clientWidth + 1)
    // What can be done stands in one row below, the main thing first.
    const rows = ["Onayla", "Ara", "Daha fazlası"].map((name) =>
      page.getByRole("button", { name }).element().getBoundingClientRect(),
    )
    for (const one of rows) {
      expect(one.top + one.height / 2).toBeCloseTo(rows[0]!.top + rows[0]!.height / 2, 0)
      expect(one.top).toBeGreaterThan(state.getBoundingClientRect().bottom - 1)
    }
    expect(rows[1]!.left).toBeGreaterThanOrEqual(rows[0]!.right)
  },
)
test("without a main thing to do, the dots stay beside the name", async () => {
  await render(
    <div style={{ width: 320 }}>
      <PageHeader title="Ayarlar" more={<DropdownMenuItem>Kopyala</DropdownMenuItem>} moreLabel="Daha fazlası" />
    </div>,
  )
  const [title, dots] = [page.getByRole("heading"), page.getByRole("button")].map((one) =>
    one.element().getBoundingClientRect(),
  )
  expect(dots!.top).toBeLessThan(title!.bottom)
})
const Small = ({ state = "burada", dir = "ltr" }) => (
  <div dir={dir} style={{ width: 360 }}>
    <PageHeader
      size="small"
      back={<PageHeaderBack label="Mesajlara dön" render={<a href="#messages" />} />}
      face={<span className="size-8" data-testid="face" />}
      level={2}
      title="Muhammed Abdurrahman Karaosmanoğlu ve bütün ekibi"
      state={state}
      tone="good"
      tools={
        <>
          <Button variant="ghost" size="icon" aria-label="Ara" />
          <Button variant="ghost" size="icon" aria-label="Dosyalar" />
        </>
      }
      more={<DropdownMenuItem>Sessize al</DropdownMenuItem>}
      moreLabel="Daha fazlası"
    />
  </div>
)
test("as a small row it goes back with a named link that the keyboard reaches first", async () => {
  await render(<Small />)
  const back = page.getByRole("link", { name: "Mesajlara dön" })
  await userEvent.tab()
  await expect.element(back).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => location.hash).toBe("#messages")
})
test.each(["ltr", "rtl"])("a long name is cut in the small row, and every button stays whole, %s", async (dir) => {
  const screen = await render(<Small dir={dir} />)
  await settle()
  const box = bar().getBoundingClientRect()
  expect(box.width).toBeCloseTo(360, 0)
  const buttons = [...document.querySelectorAll("header :is(a, button)")].map((one) => one.getBoundingClientRect())
  expect(buttons).toHaveLength(4)
  for (const one of buttons) {
    expect(one.width).toBeCloseTo(one.height, 0)
    expect(one.left).toBeGreaterThanOrEqual(box.left)
    expect(one.right).toBeLessThanOrEqual(box.right)
    expect(one.top).toBeCloseTo(buttons[0]!.top, 0)
  }
  const title = page.getByRole("heading").element()
  expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
  const height = bar().offsetHeight
  await screen.rerender(<Small dir={dir} state="yazıyor" />)
  await expect.element(page.getByText("yazıyor")).toBeVisible()
  await settle()
  expect(bar().offsetHeight).toBe(height)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <>
      <Page />
      <Small />
    </>,
  )
  await settle()
  await expectNoAxeViolations(screen.container)
  scroll(200)
  await expect.poll(() => root().dataset.thin).toBe("")
  await settle()
  await expectNoAxeViolations(screen.container)
})

const Site = ({ ready }: { ready: boolean }) => (
  <div className="w-80">
    <PageState
      title={ready ? "Siteniz hazır" : "Siteniz hazırlanıyor, bu yarım saat kadar sürebilir"}
      text={ready ? "Bir göz atın." : "Bu sayfayı kapatabilirsiniz."}
      actions={ready && <Button>Yayına al</Button>}
    />
    <p>Sayfanın kalanı</p>
  </div>
)
test("the state of a page is said where it changes, and what is below moves smoothly", async () => {
  const screen = await render(<Site ready={false} />)
  const status = page.getByRole("status").element()
  const heading = page.getByRole("heading", { level: 1 }).element()
  const rest = () => page.getByText("Sayfanın kalanı").element().getBoundingClientRect().top
  const before = rest()
  await screen.rerender(<Site ready />)
  // Nothing is mounted anew, so a screen reader hears it once.
  expect(page.getByRole("status").element()).toBe(status)
  expect(page.getByRole("heading", { level: 1 }).element()).toBe(heading)
  expect(status.textContent).toContain("Siteniz hazır")
  expect(Math.abs(rest() - before)).toBeLessThan(12)
  await settle()
  expect(Math.abs(rest() - before)).toBeGreaterThan(4)
  await expect.element(page.getByRole("button", { name: "Yayına al" })).toBeVisible()
  await expectNoAxeViolations(screen.container)
})
