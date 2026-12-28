import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { FileIcon, UserIcon } from "../lib/icons"
import { Avatar, AvatarFallback } from "./avatar"
import { Sidebar, SidebarGroup, SidebarItem } from "./sidebar"

function Example({
  dir,
  first = "mine",
  startsNarrow = false,
}: {
  dir?: "rtl"
  first?: string
  startsNarrow?: boolean
}) {
  const [current, setCurrent] = React.useState(first)
  const [narrow, setNarrow] = React.useState(startsNarrow)
  const item = (id: string) => ({
    current: current === id,
    render: <button type="button" onClick={() => setCurrent(id)} />,
  })
  return (
    <div dir={dir} className="flex h-120">
      <Sidebar
        label="Ana menü"
        title="Ev Atölyesi"
        narrow={narrow}
        onNarrowChange={setNarrow}
        narrowLabel="Daralt"
        widenLabel="Genişlet"
      >
        <SidebarGroup>
          <SidebarItem {...item("mine")} icon={<UserIcon />} aside={3} attention>
            Seni bekleyenler
          </SidebarItem>
          <SidebarItem {...item("files")} icon={<FileIcon />} aside={12}>
            Dosyalar
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="Agent'lar">
          <SidebarItem
            {...item("stock")}
            icon={
              <Avatar kind="agent" size="sm" busy>
                <AvatarFallback>St</AvatarFallback>
              </Avatar>
            }
            aside="Çalışıyor"
            busy
          >
            Stok
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>
    </div>
  )
}
const item = (name: string) => page.getByRole("button", { name: new RegExp(`^${name}`) })
const box = (element: Element) => element.getBoundingClientRect()
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const icons = () =>
  [...document.querySelectorAll("[data-slot=sidebar-item] svg, [data-slot=sidebar-item] [data-slot=avatar]")].map(
    (icon) => Math.round(box(icon).left * 10) / 10,
  )
const rest = async () => {
  await settle()
  for (let i = 0; i < 30; i++) await new Promise(requestAnimationFrame)
  await settle()
}

test("names the place that is open, and the plate lies under it", async () => {
  await render(<Example />)
  await expect.element(page.getByRole("navigation", { name: "Ana menü" })).toBeVisible()
  await expect.element(item("Seni bekleyenler")).toHaveAttribute("aria-current", "page")
  await item("Dosyalar").click()
  await rest()
  await expect.element(item("Dosyalar")).toHaveAttribute("aria-current", "page")
  expect(document.querySelectorAll("[aria-current]")).toHaveLength(1)
  expect(box(slot("sidebar-plate")).top).toBeCloseTo(box(item("Dosyalar").element()).top, 0)
})
test.each([undefined, "rtl"] as const)("folds to its icons, which do not move from their side, dir=%s", async (dir) => {
  await render(<Example dir={dir} />)
  await rest()
  const side = () =>
    icons().map(
      (left) => Math.round((dir ? box(slot("sidebar")).right - left : left - box(slot("sidebar")).left) * 10) / 10,
    )
  const [before, wide] = [side(), slot("sidebar").offsetWidth]
  await page.getByRole("button", { name: "Daralt" }).click()
  await rest()
  expect(slot("sidebar").offsetWidth).toBeLessThan(wide / 3)
  expect(side()).toEqual(before)
  await expect.element(page.getByRole("button", { name: "Genişlet" })).toHaveFocus()
})
test("keeps its names for screen readers, shows a hint and a dot while it is narrow", async () => {
  await render(<Example startsNarrow />)
  await rest()
  await expect.element(item("Dosyalar")).toBeInTheDocument()
  const dots = [...document.querySelectorAll("[data-slot=sidebar-dot]")].map((dot) => box(dot).width > 0)
  expect(dots).toEqual([true, false, false])
  await item("Dosyalar").hover()
  await expect.element(page.getByRole("tooltip")).toHaveTextContent("Dosyalar 12")
})
test("shows no hint while the name is there", async () => {
  await render(<Example />)
  await item("Dosyalar").hover()
  await new Promise((done) => setTimeout(done, 500))
  expect(document.querySelector("[role=tooltip]")).toBeNull()
})
test("light passes over the item where an agent works", async () => {
  await render(<Example />)
  expect(
    [...document.querySelectorAll("[data-slot=sidebar-item]")].map((one) =>
      one.querySelector(".nacre-wait")!.hasAttribute("data-busy"),
    ),
  ).toEqual([false, false, true])
})
test("an item is a link unless told otherwise, and the keyboard opens it", async () => {
  const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
  await render(
    <Sidebar label="Ana menü">
      <SidebarGroup>
        <SidebarItem href="/dosyalar" icon={<FileIcon />} onClick={onClick}>
          Dosyalar
        </SidebarItem>
      </SidebarGroup>
    </Sidebar>,
  )
  await expect.element(page.getByRole("link", { name: "Dosyalar" })).toHaveAttribute("href", "/dosyalar")
  await userEvent.keyboard("{Tab}{Enter}")
  expect(onClick).toHaveBeenCalledOnce()
})
test.each([
  ["light", false],
  ["dark", false],
  ["light", true],
  ["dark", true],
])("has no axe violations in %s, narrow=%s", async (theme, narrow) => {
  setTheme(theme)
  const screen = await render(<Example startsNarrow={narrow} />)
  await rest()
  await expectNoAxeViolations(screen.container)
})
