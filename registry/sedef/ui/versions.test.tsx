import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Avatar, AvatarFallback } from "./avatar"
import { Versions, type VersionsProps } from "./versions"

const versions = ["Elif", "Editör", "Mert", "Sen"].map((name, index) => ({
  id: `v${index}`,
  name,
  when: `Sal 0${index + 1}:00`,
  note: `${index + 1}. adımı yazdı`,
  face: (
    <Avatar size="sm" kind={index === 1 ? "agent" : "person"}>
      <AvatarFallback>{name[0]}</AvatarFallback>
    </Avatar>
  ),
}))
function Days({
  onChange,
  start = "v3",
  dir,
  width = 480,
  ...props
}: { onChange?: (id: string) => void; start?: string; dir?: "rtl"; width?: number } & Partial<VersionsProps>) {
  const [value, setValue] = React.useState(start)
  return (
    <div dir={dir} style={{ width }} className="bg-card p-4">
      <Versions
        label="Sürümler"
        versions={versions}
        value={value}
        onValueChange={(id) => {
          setValue(id)
          onChange?.(id)
        }}
        restoreLabel="Bu hale dön"
        {...props}
      />
    </div>
  )
}
const slider = () => page.getByRole("slider", { name: "Sürümler" })
const box = () => slider().element().getBoundingClientRect()
const plate = () => document.querySelector<HTMLElement>("[data-slot=versions-plate]")!
const send = (type: string, clientX: number) =>
  slider()
    .element()
    .dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === "pointerup" ? 0 : 1,
        pointerId: 1,
        isPrimary: true,
        clientX,
        clientY: box().top + 10,
      }),
    )

test.each([undefined, "rtl"] as const)("the arrow keys go through the days, dir=%s", async (dir) => {
  await render(<Days dir={dir} />)
  slider().element().focus()
  await userEvent.keyboard(dir ? "{ArrowRight}" : "{ArrowLeft}")
  await expect.element(slider()).toHaveAttribute("aria-valuetext", "Sal 03:00, Mert: 3. adımı yazdı")
  await userEvent.keyboard("{Home}")
  await expect.element(slider()).toHaveAttribute("aria-valuenow", "1")
  await userEvent.keyboard("{End}")
  await expect.element(slider()).toHaveAttribute("aria-valuenow", "4")
})
test.each([undefined, "rtl"] as const)(
  "the plate follows the hand and says each day on its way, dir=%s",
  async (dir) => {
    const onChange = vi.fn()
    vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {})
    await render(<Days dir={dir} onChange={onChange} />)
    await settle()
    const { left, right, width } = box()
    const at = (place: number) => (dir ? right - (place + 0.5) * (width / 4) : left + (place + 0.5) * (width / 4))
    const middle = () => {
      const own = plate().getBoundingClientRect()
      return own.left + own.width / 2
    }
    send("pointerdown", at(3) + 10)
    for (const place of [2.6, 2.1, 1.4, 1]) {
      send("pointermove", at(place) + 10)
      await expect.poll(() => Math.abs(middle() - at(place))).toBeLessThan(1.5)
    }
    expect(onChange.mock.calls.map(([id]) => id)).toEqual(["v2", "v1"])
    send("pointerup", at(1) + 10)
    await settle()
    expect(Math.abs(middle() - at(1))).toBeLessThan(1.5)
  },
)
test("an older day can be brought back, the one of now cannot", async () => {
  const onRestore = vi.fn()
  await render(<Days onRestore={onRestore} />)
  const button = page.getByText("Bu hale dön").element().closest("button")!
  const before = box().top
  expect(button.inert).toBe(true)
  await slider().click({ position: { x: 20, y: 10 } })
  await settle()
  expect(button.inert).toBe(false)
  expect(box().top).toBe(before)
  await userEvent.click(button)
  expect(onRestore).toHaveBeenCalledWith("v0")
})
test("without room for the times only the faces stay", async () => {
  await render(<Days width={190} />)
  await settle()
  const seen = () =>
    [...slider().element().querySelectorAll("span")].filter(
      (one) => one.textContent === "Sal 04:00" && !one.children.length && one.getBoundingClientRect().width > 0,
    )
  expect(seen()).toHaveLength(0)
  expect(slider().element().scrollWidth).toBeLessThanOrEqual(slider().element().clientWidth)
})
test("the track stays under the hand, however long a note is", async () => {
  await render(
    <Days
      width={240}
      versions={versions.map((one, index) =>
        index === 1
          ? { ...one, note: "adımları sıraladı, paranın ne zaman geleceğini ve kargoyu kimin ödeyeceğini ekledi" }
          : one,
      )}
    />,
  )
  await settle()
  const before = box().top
  slider().element().focus()
  for (const _ of versions) {
    await userEvent.keyboard("{ArrowLeft}")
    await settle()
    expect(box().top).toBe(before)
  }
})
test("very many days turn to dots instead of lying on each other", async () => {
  const many = Array.from({ length: 16 }, (_, index) => ({ ...versions[index % 4]!, id: `v${index}` }))
  await render(<Days width={300} versions={many} />)
  await settle()
  expect(
    [...slider().element().querySelectorAll("[data-slot=avatar]")].every(
      (one) => one.getBoundingClientRect().width === 0,
    ),
  ).toBe(true)
})
test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Days start="v1" onRestore={() => {}} />)
  await settle()
  await expectNoAxeViolations(container)
})
