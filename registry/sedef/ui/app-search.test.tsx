import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { FileIcon } from "../lib/icons"
import { AppSearch, type SearchHit, type SearchLens } from "./app-search"
import { Avatar, AvatarFallback } from "./avatar"
import { Button } from "./button"

const face = (
  <Avatar kind="agent" size="sm">
    <AvatarFallback>Fi</AvatarFallback>
  </Avatar>
)
const [onSelect, onAsk, onUndo] = [vi.fn(), vi.fn(), vi.fn()]
beforeEach(() => {
  vi.clearAllMocks()
})
const hits: SearchHit[] = [
  { id: "orders", kind: "places", title: "Siparişler", face: <FileIcon />, preview: <p>Bütün siparişler</p> },
  {
    id: "deniz",
    kind: "records",
    title: "Deniz Market",
    aside: "€1.240",
    face: <FileIcon />,
    preview: <p>Sipariş 1048</p>,
  },
  {
    id: "film",
    kind: "doings",
    title: "Fiyatı artırdı",
    aside: "bugün 09.12",
    face,
    lenses: ["price", "today"],
    preview: (
      <>
        <p>Alış fiyatı arttı</p>
        <Button onClick={onUndo}>Geri al</Button>
      </>
    ),
  },
  {
    id: "tape",
    kind: "doings",
    title: "İndirimi bitirdi",
    aside: "dün 16.20",
    face,
    lenses: ["price", "yesterday"],
    quiet: true,
    preview: <p>İndirim bitti</p>,
  },
]
const lenses: SearchLens[] = [
  { id: "price", kind: "agent", words: ["fiyat ajanı"] },
  { id: "today", kind: "day", words: ["bugün"] },
  { id: "yesterday", kind: "day", words: ["dün"] },
]
const labels = {
  title: "Ara",
  placeholder: "Yer ya da kayıt",
  ask: "Ajana sor",
  none: "Eşleşen yok",
  kinds: { places: "Yerler", records: "Kayıtlar", doings: "Ajanların yaptıkları" },
  recent: { doings: "Sen yokken" },
  open: "Aç",
}

function Example({ start = "" }: { start?: string }) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [text, setText] = React.useState(start)
  return (
    <main>
      <Button onClick={() => setIsOpen(true)}>Bul</Button>
      <AppSearch
        open={isOpen}
        onOpenChange={setIsOpen}
        text={text}
        onTextChange={setText}
        hits={hits}
        lenses={lenses}
        labels={labels}
        onSelect={onSelect}
        onAsk={onAsk}
        face={face}
      />
    </main>
  )
}
const open = async (start?: string, width = 1000) => {
  await page.viewport(width, 800)
  await render(<Example start={start} />)
  await page.getByRole("button", { name: "Bul" }).click()
  await expect.element(page.getByRole("dialog")).toBeVisible()
  await settle()
}
const input = () => page.getByRole("combobox", { name: "Ara" })
const titles = () =>
  page
    .getByRole("option")
    .elements()
    .map((one) => one.querySelector(".truncate.font-medium")!.textContent)
const plates = () =>
  [...document.querySelectorAll("[data-slot=dialog-content] .bg-plate.shadow-raised")].map(
    (one) => one.parentElement!.textContent,
  )

test("shows what is recent, and calls it so", async () => {
  await open()
  await expect.element(input()).toHaveFocus()
  expect(titles()).toEqual(["Siparişler", "Deniz Market", "Fiyatı artırdı"])
  await expect.element(page.getByText("Sen yokken")).toBeVisible()
})
test("an agent and a day narrow the search, and lie on a plate in the line", async () => {
  await open()
  await userEvent.keyboard("fiyat ajanı dün ne yaptı")
  await expect.poll(titles).toEqual(["İndirimi bitirdi", "fiyat ajanı dün ne yaptı"])
  expect(plates()).toEqual(["fiyat ajanı", "dün"])
  await expect.element(page.getByText("İndirim bitti")).toBeVisible()
})
test("the words under the line stand where the typed ones do", async () => {
  await open("fiyat ajanı dün")
  const mirror = document.querySelector<HTMLElement>("[data-slot=dialog-content] .whitespace-pre")!
  const [typed, drawn] = [input().element() as HTMLInputElement, mirror]
  const canvas = document.createElement("canvas").getContext("2d")!
  const { font, letterSpacing, wordSpacing } = getComputedStyle(typed)
  Object.assign(canvas, { font, letterSpacing, wordSpacing })
  expect(Math.abs(drawn.getBoundingClientRect().left - typed.getBoundingClientRect().left)).toBeLessThan(1)
  expect(Math.abs(drawn.getBoundingClientRect().width - canvas.measureText(typed.value).width)).toBeLessThan(1.5)
})
test("Enter opens the chosen hit, and the arrows choose what stands beside the list", async () => {
  await open()
  await expect.element(page.getByText("Bütün siparişler")).toBeVisible()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(page.getByText("Sipariş 1048")).toBeVisible()
  await userEvent.keyboard("{Enter}")
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(hits[1])
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
})
test("what an agent did can be undone without leaving the search", async () => {
  await open()
  await page.getByRole("option", { name: /Fiyatı artırdı/ }).hover()
  await page.getByRole("button", { name: "Geri al" }).click()
  expect(onUndo).toHaveBeenCalledOnce()
  await expect.element(page.getByRole("dialog")).toBeVisible()
})
test("without a match it says so, and hands the question to the agent", async () => {
  await open()
  await userEvent.keyboard("faturayı kim keser")
  await expect.element(page.getByText("Eşleşen yok")).toBeVisible()
  await userEvent.keyboard("{Enter}")
  expect(onAsk).toHaveBeenCalledExactlyOnceWith("faturayı kim keser")
  expect(onSelect).not.toHaveBeenCalled()
})
test("the app can open it with a question, and it is empty the next time", async () => {
  await open("fiyat ajanı ")
  expect(titles().slice(0, 2)).toEqual(["Fiyatı artırdı", "İndirimi bitirdi"])
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  await page.getByRole("button", { name: "Bul" }).click()
  await expect.element(input()).toHaveValue("")
})
test("on a phone only the list is there", async () => {
  await open("", 390)
  expect(page.getByText("Bütün siparişler").element().checkVisibility()).toBe(false)
  await expect.element(page.getByRole("option", { name: /Siparişler/ })).toBeVisible()
})
test.each(["light", "dark"] as const)("has no axe violations, %s", async (theme) => {
  setTheme(theme)
  await open("fiyat ajanı bugün")
  await expectNoAxeViolations(document.body)
})
