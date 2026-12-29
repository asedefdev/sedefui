import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { Setting, SettingOrigin, type SettingOriginLabels, SettingsList, SettingsSection } from "./settings-list"
import { Switch } from "./switch"

const labels: SettingOriginLabels = {
  decided: (setting, name) => `${setting} was decided by ${name}`,
  open: "left open",
  follow: (value) => `Follow it again: ${value}`,
  follows: "You follow it",
}
const times = ["Never", "At 07:00", "At 08:30"].map((value) => ({ value, label: value }))
function Example({ onOpen = () => {}, width = 720 }: { onOpen?: () => void; width?: number }) {
  const [isOn, setOn] = React.useState(false)
  const [own, setOwn] = React.useState<string | undefined>("At 07:00")
  return (
    <div style={{ width }}>
      <SettingsList>
        <SettingsSection title="Mail">
          <Setting title="Thousands" text="Only on screen">
            <Switch checked={isOn} onCheckedChange={setOn} />
          </Setting>
          <Setting
            title="Morning summary"
            origin={
              <SettingOrigin
                levels={[
                  { id: "org", name: "Marmara Group", value: "Never" },
                  { id: "team", name: "Finance", value: "At 08:30" },
                  { id: "you", name: "You", value: own },
                ]}
                onFollow={() => setOwn(undefined)}
                labels={labels}
              />
            }
          >
            <Select items={times} value={own ?? "At 08:30"} onValueChange={(value) => setOwn(value as string)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {times.map(({ value }) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Setting>
          <Setting title="Language" value="English" onClick={onOpen} />
          <Setting title="Devices" text="Where you are signed in" value="3" render={<a href="#devices" />} />
          <Setting title="This month" usage={{ value: 62, label: "62% used" }} />
          <Setting title="Closed" onClick={onOpen} disabled />
          <Setting
            title="Second step"
            disabled
            origin={
              <SettingOrigin
                levels={[
                  { id: "org", name: "Marmara Group", value: "On" },
                  { id: "you", name: "You" },
                ]}
                held={{ by: "org", note: "Ada can change it." }}
                onFollow={() => {}}
                labels={labels}
              />
            }
          >
            <Switch checked />
          </Setting>
        </SettingsSection>
      </SettingsList>
    </div>
  )
}

const panelText = () => document.querySelector("[role=dialog]")?.textContent ?? ""

test("the title names the control, and a press on it counts", async () => {
  await render(<Example />)
  const control = page.getByRole("switch", { name: "Thousands" })
  await expect.element(control).toHaveAccessibleDescription("Only on screen")
  await page.getByText("Thousands", { exact: true }).click()
  await expect.element(control).toBeChecked()
  await expect.element(page.getByRole("combobox", { name: "Morning summary" })).toBeVisible()
})
test("a row is a button or a link, and says how it is set", async () => {
  const onOpen = vi.fn()
  await render(<Example onOpen={onOpen} />)
  await page.getByRole("button", { name: "Language English" }).click()
  expect(onOpen).toHaveBeenCalledOnce()
  const link = page.getByRole("link", { name: "Devices 3" })
  await expect.element(link).toHaveAttribute("href", "#devices")
  await expect.element(link).toHaveAccessibleDescription("Where you are signed in")
  await expect.element(page.getByRole("button", { name: "Closed" })).toBeDisabled()
})
test("what is used is read out in words", async () => {
  await render(<Example />)
  await expect.element(page.getByRole("meter", { name: "This month" })).toHaveAttribute("aria-valuetext", "62% used")
})
test("the nearest one who decided stands beside it, and the own choice can be given up", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: "Morning summary was decided by You" }).click()
  const panel = page.getByRole("dialog", { name: "Morning summary" })
  await expect.poll(panelText).toContain("At 08:30")
  await panel.getByRole("button", { name: "Follow it again: At 08:30" }).click()
  await expect.poll(panelText).toContain("You follow it")
  expect(document.activeElement?.closest("[role=dialog]")).not.toBeNull()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("button", { name: "Morning summary was decided by Finance" })).toHaveFocus()
  await expect.element(page.getByRole("combobox", { name: "Morning summary" })).toHaveTextContent("At 08:30")
})
test("what is held says who can change it", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: "Second step was decided by Marmara Group" }).click()
  await expect.poll(panelText).toContain("Ada can change it")
  await expect.poll(panelText).toContain("left open")
})
test("on a phone who decided goes under the title, and nothing spills", async () => {
  await render(<Example width={340} />)
  const [title, origin, control] = [
    page.getByText("Morning summary", { exact: true }),
    page.getByRole("button", { name: "Morning summary was decided by You" }),
    page.getByRole("combobox"),
  ].map((one) => one.element().getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect]
  expect(origin.top).toBeGreaterThanOrEqual(title.bottom)
  expect(control.top).toBeLessThan(title.bottom)
  const list = document.querySelector("[data-slot=settings-list]")!
  expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth + 12)
})
function Choice({ width, title = "Dil", text }: { width: number; title?: string; text?: string }) {
  return (
    <div style={{ width }}>
      <SettingsList>
        <Setting title={title} text={text}>
          <SegmentedControl defaultValue="tr">
            <SegmentedControlItem value="tr">Türkçe</SegmentedControlItem>
            <SegmentedControlItem value="en">English</SegmentedControlItem>
          </SegmentedControl>
        </Setting>
      </SettingsList>
    </div>
  )
}
const isCut = (element: Element) => element.scrollWidth > element.clientWidth
test("the title names a group of choices, and each choice keeps its own name", async () => {
  const screen = await render(<Choice width={340} />)
  await expect.element(page.getByRole("radiogroup", { name: "Dil" })).toBeVisible()
  await expect.element(page.getByRole("radio", { name: "Türkçe" })).toBeChecked()
  await expect.element(page.getByRole("radio", { name: "English" })).not.toBeChecked()
  // A press on the title changes nothing.
  await page.getByText("Dil", { exact: true }).click()
  await expect.element(page.getByRole("radio", { name: "Türkçe" })).toBeChecked()
  await expectNoAxeViolations(screen.container)
})
test.each([
  { width: 340 },
  { width: 280 },
  { width: 340, text: "Panelde ve postalarda kullanılan dil" },
  { width: 280, text: "Panelde ve postalarda kullanılan dil" },
])("beside a short title the choices are not cut off: $width $text", async (one) => {
  await render(<Choice {...one} />)
  await settle()
  for (const name of ["Türkçe", "English"]) expect(isCut(page.getByText(name).element())).toBe(false)
})
test("a long title keeps a good half of the row", async () => {
  await render(<Choice width={340} title="Hatırlatmalar hangi dilde ve hangi biçimde gönderilsin" />)
  await settle()
  const row = document.querySelector("[data-slot=setting]")!.getBoundingClientRect().width
  const [title, choices] = [
    page.getByText("Hatırlatmalar hangi dilde ve hangi biçimde gönderilsin"),
    page.getByRole("radiogroup"),
  ].map((one) => one.element().getBoundingClientRect()) as [DOMRect, DOMRect]
  expect(choices.width).toBeLessThanOrEqual(row * 0.45 + 1)
  expect(title.width).toBeGreaterThan(row * 0.4)
  expect(title.right).toBeLessThanOrEqual(choices.left)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example />)
  await settle()
  await expectNoAxeViolations(screen.container)
})
