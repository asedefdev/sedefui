import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { QrCode } from "./qr-code"

const labels = {
  code: "QR code",
  making: "Making the code",
  until: (when: string) => `Works until ${when}`,
  ended: "This code has ended",
  renew: "New code",
  tooLong: "Too long for a code",
}
const same = { value: "https://sedefui.dev/s/8f2c", label: "Sign on your phone", locale: "en-GB", labels }
const code = () => page.getByRole("img", { name: "QR code" })
const at = (time: string) =>
  vi.setSystemTime(new Date(2026, 11, 29, ...(time.split(":").map(Number) as [number, number])))

afterEach(() => {
  vi.useRealTimers()
})

test("it says what the code opens, and until when", async () => {
  vi.useFakeTimers({ toFake: ["Date"] })
  at("14:10")
  const { rerender } = await render(<QrCode {...same} until="2026-12-29T14:30" />)
  await expect.element(code()).toHaveAccessibleDescription("Sign on your phone")
  await expect.element(page.getByText("Works until 14:30")).toBeVisible()
  await rerender(<QrCode {...same} until="2027-01-04T09:00" />)
  await expect.element(page.getByText("Works until 4 January, 09:00")).toBeVisible()
})

test("when it ends it says so by itself, and the button for a new one comes", async () => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] })
  at("14:29")
  await render(<QrCode {...same} until="2026-12-29T14:30" onRenew={() => {}} />)
  await vi.waitFor(() => expect(document.body.textContent).toContain("Works until 14:30"))
  const button = () => [...document.querySelectorAll("button")].find((one) => one.textContent === "New code")!
  expect(button().closest("[inert]")).not.toBeNull()
  vi.advanceTimersByTime(60_000)
  vi.useRealTimers()
  vi.useFakeTimers({ toFake: ["Date"] })
  at("14:30")
  await expect.element(page.getByText("This code has ended")).toBeVisible()
  expect(button().closest("[inert]")).toBeNull()
})

test("a new code is waited for, and then it is there", async () => {
  let done = () => {}
  function Renewed() {
    const [until, setUntil] = React.useState("2020-01-01T09:00")
    return (
      <QrCode
        {...same}
        until={until}
        onRenew={() =>
          new Promise<void>((resolve) => {
            done = () => {
              setUntil("2090-01-01T09:00")
              resolve()
            }
          })
        }
      />
    )
  }
  await render(<Renewed />)
  await page.getByRole("button", { name: "New code" }).click()
  await expect.element(page.getByRole("button", { name: "New code" })).toHaveAttribute("aria-busy", "true")
  done()
  await expect.element(page.getByText("Works until 1 January, 09:00")).toBeVisible()
})

test("without a value it waits, and a text that is too long says so", async () => {
  const { rerender } = await render(<QrCode {...same} value={undefined} />)
  await expect.element(page.getByText("Making the code")).toBeVisible()
  expect(code().elements()).toHaveLength(0)
  await rerender(<QrCode {...same} value={"a".repeat(3000)} />)
  await expect.element(page.getByText("Too long for a code")).toBeVisible()
  await rerender(<QrCode {...same} />)
  await expect.element(code()).toBeVisible()
})

test.each(["light", "dark"] as const)("it is dark on light in %s, with room around it", async (theme) => {
  setTheme(theme)
  await render(<QrCode {...same} />)
  await expect.element(code()).toBeVisible()
  await settle()
  const lightness = (color: string) => Number(/^oklch\(([\d.]+)/.exec(color)![1])
  const svg = code().element()
  expect(lightness(getComputedStyle(svg).fill)).toBeLessThan(0.3)
  expect(lightness(getComputedStyle(svg.parentElement!).backgroundColor)).toBeGreaterThan(0.95)
  // Version 2 has 25 modules on a side.
  expect(svg.getAttribute("viewBox")).toBe("-4 -4 33 33")
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main className="grid gap-4 bg-background p-4 text-foreground">
      <QrCode {...same} until="2090-01-01T09:00" onRenew={() => {}} />
      <QrCode {...same} label="An old one" until="2020-01-01T09:00" onRenew={() => {}} />
    </main>,
  )
  await expect.element(page.getByText("This code has ended")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
