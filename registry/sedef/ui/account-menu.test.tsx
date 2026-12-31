import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { defineTheme, themeCss } from "../lib/define-theme"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  AccountMenu,
  type AccountDensity,
  type AccountMenuLabels,
  type AccountTheme,
  type StandIn,
} from "./account-menu"
import { Button } from "./button"

const labels: AccountMenuLabels = {
  places: "Çalışma alanı",
  waiting: (count) => `${count} iş bekliyor`,
  ask: "Ajanlar kime sorsun?",
  mine: "Sorular sana geliyor",
  answers: (name) => `Yanıtlayan: ${name}`,
  theirs: (name) => `sorular ${name} için`,
  change: "Süreyi değiştir",
  theme: "Tema",
  themes: { light: "Açık", dark: "Koyu", device: "Cihazla aynı" },
  density: "Sıklık",
  densities: { dense: "En sık", compact: "Sık", cozy: "Orta", standard: "Ferah", comfortable: "En ferah" },
}
const places = [
  { id: "shop", name: "Marmara", letters: "MA", note: "12 kişi", waiting: 3 },
  { id: "test", name: "Deneme", letters: "De", waiting: 0 },
]
const [onStandInChange, onPlaceChange, onThemeChange, onDensityChange] = [vi.fn(), vi.fn(), vi.fn(), vi.fn()]
beforeEach(() => {
  vi.clearAllMocks()
})

function Example({ bare = false, narrow }: { bare?: boolean; narrow?: boolean }) {
  const [place, setPlace] = React.useState("shop")
  const [standIn, setStandIn] = React.useState<StandIn>()
  const [theme, setThemeState] = React.useState<AccountTheme>("device")
  const [density, setDensity] = React.useState<AccountDensity>("standard")
  return (
    <main className="flex h-160 w-60 items-end bg-bed p-1">
      <AccountMenu
        person={{ id: "you", name: "Selin Acar", letters: "S" }}
        narrow={narrow}
        places={places}
        place={place}
        onPlaceChange={(id) => {
          onPlaceChange(id)
          setPlace(id)
        }}
        labels={labels}
        locale="tr-TR"
        {...(!bare && {
          others: [{ id: "elif", name: "Elif Kaya", letters: "E" }],
          untils: [
            { id: "today", label: "Bugün" },
            { id: "back", label: "Sen dönene kadar" },
          ],
          standIn,
          onStandInChange: (next: StandIn | undefined) => {
            onStandInChange(next)
            setStandIn(next)
          },
          theme,
          onThemeChange: (next: AccountTheme) => {
            onThemeChange(next)
            setThemeState(next)
          },
          density,
          onDensityChange: (next: AccountDensity) => {
            onDensityChange(next)
            setDensity(next)
          },
        })}
      >
        {!bare && <Button variant="ghost">Çıkış yap</Button>}
      </AccountMenu>
    </main>
  )
}
const trigger = () => document.querySelector<HTMLElement>("[data-slot=account-menu]")!
const radio = (name: string) => page.getByRole("radio", { name, exact: true })
const open = async (props: React.ComponentProps<typeof Example> = {}) => {
  await page.viewport(800, 760)
  await render(<Example {...props} />)
  await userEvent.click(trigger())
  await expect.element(page.getByRole("dialog")).toBeVisible()
  await settle()
}

test("somebody else answers, for as long as the person says, and it stands on their face", async () => {
  await open()
  await expect
    .element(page.getByRole("button", { name: "Selin Acar Sorular sana geliyor", exact: true }))
    .toBeInTheDocument()
  await radio("Elif Kaya").click()
  expect(onStandInChange).toHaveBeenLastCalledWith({ id: "elif", until: "today" })
  await expect
    .element(page.getByRole("button", { name: "Selin Acar Yanıtlayan: Elif Kaya", exact: true }))
    .toBeInTheDocument()
  await page.getByRole("button", { name: "Bugün. Süreyi değiştir" }).click()
  expect(onStandInChange).toHaveBeenLastCalledWith({ id: "elif", until: "back" })
  await expect.element(page.getByRole("button", { name: "Sen dönene kadar. Süreyi değiştir" })).toBeVisible()
  await radio("Selin Acar").click()
  expect(onStandInChange).toHaveBeenLastCalledWith(undefined)
  await expect
    .element(page.getByRole("button", { name: "Selin Acar Sorular sana geliyor", exact: true }))
    .toBeInTheDocument()
})
test("each workspace says how much waits there", async () => {
  await open()
  await expect.element(radio("Marmara, 12 kişi, 3 iş bekliyor")).toBeChecked()
  await radio("Deneme, 0 iş bekliyor").click()
  expect(onPlaceChange).toHaveBeenCalledWith("test")
})
test("theme and density tell the app, and the menu stays open", async () => {
  await open()
  await radio("Koyu").click()
  await radio("Sık").click()
  expect(onThemeChange).toHaveBeenCalledWith("dark")
  expect(onDensityChange).toHaveBeenCalledWith("compact")
  await expect.element(page.getByRole("dialog")).toBeVisible()
})
test("no choice of any kind changes the size of the menu", async () => {
  await open()
  const size = () => {
    const { width, height } = page.getByRole("dialog").element().getBoundingClientRect()
    return [width, height]
  }
  const before = size()
  await radio("Elif Kaya").click()
  await settle()
  expect(size()).toEqual(before)
})
test("what the app does not offer is not there", async () => {
  await open({ bare: true })
  expect(page.getByRole("radio").elements()).toHaveLength(2)
  await expect.element(page.getByText("Tema")).not.toBeInTheDocument()
  await expect.element(page.getByText("Ajanlar kime sorsun?")).not.toBeInTheDocument()
})
test("the keyboard opens it, chooses, and comes back", async () => {
  await page.viewport(800, 760)
  await render(<Example />)
  trigger().focus()
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByRole("dialog")).toBeVisible()
  ;(radio("Marmara, 12 kişi, 3 iş bekliyor").element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowDown}")
  expect(onPlaceChange).toHaveBeenCalledWith("test")
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  expect(document.activeElement).toBe(trigger())
})
const brands = { deniz: "#1e6a72", leylak: "#5b4b98" }
const css = Object.entries(brands).map(([name, brand]) => themeCss(name, defineTheme({ brand, ink: "#14304f" })))
function Alone() {
  const [color, setColor] = React.useState("deniz")
  return (
    <main data-theme={color} className="flex h-160 w-60 items-end bg-bed p-1">
      <style>{css.join("")}</style>
      <AccountMenu
        person={{ id: "you", name: "Selin Acar", letters: "S" }}
        colors={[
          { id: "deniz", name: "Deniz" },
          { id: "leylak", name: "Leylak" },
        ]}
        color={color}
        onColorChange={setColor}
        labels={{ color: "Renk", theme: "Tema", themes: labels.themes, density: "Sıklık", densities: labels.densities }}
        locale="tr-TR"
      >
        <Button variant="ghost">Çıkış yap</Button>
      </AccountMenu>
    </main>
  )
}
test("with one account and no agents, there is a name, a choice of colors, and nothing else", async () => {
  await page.viewport(800, 760)
  await render(<Alone />)
  expect(trigger().textContent).toBe("SSelin Acar")
  await userEvent.click(trigger())
  await settle()
  expect(
    page
      .getByRole("radio")
      .elements()
      .map((one) => one.getAttribute("aria-label")),
  ).toEqual(["Deniz", "Leylak"])
  await expect.element(page.getByRole("radiogroup", { name: "Renk" })).toBeVisible()
  await expectNoAxeViolations(document.body)
})
test("each stone has the color of its theme, and the open menu takes the chosen one", async () => {
  await page.viewport(800, 760)
  await render(<Alone />)
  await userEvent.click(trigger())
  await settle()
  const fills = [...document.querySelectorAll("[role=dialog] path.fill-brand")].map((one) => getComputedStyle(one).fill)
  expect(fills).toEqual(["rgb(30, 106, 114)", "rgb(91, 75, 152)"])
  const brand = () => getComputedStyle(page.getByRole("dialog").element()).getPropertyValue("--brand")
  expect(brand()).toBe(brands.deniz)
  await radio("Leylak").click()
  await expect.poll(brand).toBe(brands.leylak)
  await expect.element(radio("Leylak")).toBeChecked()
})
test("a narrow row keeps its name for screen readers", async () => {
  await render(<Example narrow />)
  await expect
    .element(page.getByRole("button", { name: "Selin Acar Sorular sana geliyor", exact: true }))
    .toBeInTheDocument()
})
test.each(["light", "dark"] as const)("has no axe violations while it is open, %s", async (theme) => {
  setTheme(theme)
  await open()
  await radio("Elif Kaya").click()
  await settle()
  await expectNoAxeViolations(document.body)
})
