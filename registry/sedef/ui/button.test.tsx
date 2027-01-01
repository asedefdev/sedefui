import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { SearchIcon } from "../lib/icons"
import { Button, type ButtonProps } from "./button"
import { Dialog, DialogTrigger } from "./dialog"

const variants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const
const sizes = ["default", "sm", "lg"] as const

test("defaults to type=button, so it never submits a form by accident", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Button>Preview</Button>
    </form>,
  )
  await screen.getByRole("button", { name: "Preview" }).click()
  expect(onSubmit).not.toHaveBeenCalled()
})
test("submits when type=submit", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Button type="submit">Save</Button>
    </form>,
  )
  await screen.getByRole("button", { name: "Save" }).click()
  expect(onSubmit).toHaveBeenCalledOnce()
})
test("activates with Enter and Space", async () => {
  const onClick = vi.fn()
  await render(<Button onClick={onClick}>Save</Button>)
  await userEvent.tab()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  expect(onClick).toHaveBeenCalledTimes(2)
})
test("does not fire onClick when disabled", async () => {
  const onClick = vi.fn()
  const screen = await render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  )
  const button = screen.getByRole("button", { name: "Save" })
  await expect.element(button).toBeDisabled()
  ;(button.element() as HTMLElement).click()
  expect(onClick).not.toHaveBeenCalled()
})
test("its icon follows --icon-size and --icon-stroke", async () => {
  await render(
    <div style={{ "--icon-size": "1.25rem", "--icon-stroke": "1.5" } as React.CSSProperties}>
      <Button>
        <SearchIcon />
        Search
      </Button>
    </div>,
  )
  const icon = document.querySelector("svg")!
  expect(icon.getBoundingClientRect().width).toBe(20)
  expect(getComputedStyle(icon).strokeWidth).toBe("1.5px")
})
test("while pending it is busy, keeps its size, its name and the focus, and starts nothing twice", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const example = (pending: boolean) => (
    <form onSubmit={onSubmit}>
      <Button type="submit" pending={pending}>
        Save
      </Button>
    </form>
  )
  const screen = await render(example(false))
  const button = screen.getByRole("button", { name: "Save" })
  const width = () => button.element().getBoundingClientRect().width
  const before = width()
  ;(button.element() as HTMLElement).focus()
  await screen.rerender(example(true))
  await expect.element(button).toHaveAttribute("aria-busy", "true")
  await expect.element(button).toHaveAttribute("aria-disabled", "true")
  expect(width()).toBe(before)
  await userEvent.keyboard("{Enter}")
  ;(button.element() as HTMLElement).click()
  expect(onSubmit).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(button.element())
  await screen.rerender(example(false))
  await userEvent.keyboard("{Enter}")
  expect(onSubmit).toHaveBeenCalledOnce()
})
test("a finger may land above and below it, also on a button that can wait", async () => {
  // The room is there for a coarse pointer only, and the one of the test is fine. So its size stands here once more.
  const style = document.createElement("style")
  style.textContent =
    "[data-slot=button]::before { content: ''; position: absolute; inset: min(0px, calc((100% - 2.5rem) / 2)) 0 }"
  document.head.append(style)
  try {
    const example = (pending?: boolean) => (
      <div style={{ padding: 40 }}>
        <Button pending={pending}>Save</Button>
      </div>
    )
    const screen = await render(example())
    const button = screen.getByRole("button", { name: "Save" }).element()
    const reach = () => {
      const { left, width, top, height } = button.getBoundingClientRect()
      const [x, y] = [left + width / 2, top + height / 2]
      return Array.from({ length: 81 }, (_, step) => step - 40).filter((by) =>
        button.contains(document.elementFromPoint(x, y + by)),
      ).length
    }
    for (const pending of [undefined, false]) {
      await screen.rerender(example(pending))
      for (const density of ["dense", "standard"]) {
        document.documentElement.dataset.density = density
        await expect.poll(reach, { message: `${pending} ${density}` }).toBeGreaterThanOrEqual(39)
      }
    }
    // While it runs, its light stays inside.
    await screen.rerender(example(true))
    const light = button.querySelector(".nacre-wait")!
    expect(light.getBoundingClientRect().height).toBeLessThanOrEqual(button.getBoundingClientRect().height)
    expect(getComputedStyle(light).overflow).toBe("hidden")
  } finally {
    style.remove()
  }
})
test("its height follows the three densities", async () => {
  const screen = await render(<Button>Save</Button>)
  const height = () => screen.getByRole("button").element().getBoundingClientRect().height
  expect(height()).toBe(36)
  for (const [density, size] of [
    ["dense", 24],
    ["compact", 28],
    ["cozy", 32],
    ["comfortable", 44],
    ["standard", 36],
  ] as const) {
    document.documentElement.dataset.density = density
    await expect.poll(height).toBe(size)
  }
})
test("words that are wider than their place go on in a second line, and the button grows with them", async () => {
  const screen = await render(
    <div style={{ width: 160 }} className="flex">
      <Button>Hand over thirty-seven records</Button>
      <Button size="icon" aria-label="Close" className="-me-4" />
    </div>,
  )
  const sizes = () =>
    screen
      .getByRole("button")
      .elements()
      .map((one) => one.getBoundingClientRect())
      .map(({ width, height }) => [width, height])
  // The density of the test before may still be on its way back.
  await expect.poll(sizes).toEqual([
    [expect.any(Number), 56],
    [36, 36],
  ])
  expect(sizes()[0]![0]).toBeLessThanOrEqual(160)
})
test("an icon without words makes it as tall as words do", async () => {
  const screen = await render(
    <>
      <Button>Enter</Button>
      <Button aria-label="Left">
        <svg viewBox="0 0 16 16" />
      </Button>
    </>,
  )
  const heights = () =>
    screen
      .getByRole("button")
      .elements()
      .map((one) => one.getBoundingClientRect().height)
  await expect.poll(heights).toEqual([36, 36])
})
test("controls are capsules: the corner is half the height in every density", async () => {
  const screen = await render(<Button>Save</Button>)
  const corner = () => getComputedStyle(screen.getByRole("button").element()).borderRadius
  expect(corner()).toBe("18px")
  document.documentElement.dataset.density = "compact"
  await expect.poll(corner).toBe("14px")
})
test("a standard part inside a compact container gets full-size controls", async () => {
  const screen = await render(
    <div data-density="compact">
      <div data-density="standard">
        <Button>Save</Button>
      </div>
    </div>,
  )
  expect(getComputedStyle(screen.getByRole("button").element()).height).toBe("36px")
})
test("native controls and scrollbars follow the theme", () => {
  expect(getComputedStyle(document.documentElement).colorScheme).toBe("light")
  document.documentElement.classList.add("dark")
  expect(getComputedStyle(document.documentElement).colorScheme).toBe("dark")
})
test("the smallest button is still 24px in dense", async () => {
  document.documentElement.dataset.density = "dense"
  const screen = await render(<Button size="icon-sm" aria-label="Close" />)
  const size = () => {
    const box = screen.getByRole("button").element().getBoundingClientRect()
    return [box.width, box.height]
  }
  await expect.poll(size).toEqual([24, 24])
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
  const screen = await render(
    <div>
      {variants.flatMap((variant) =>
        sizes.map((size) => <Button key={variant + size} variant={variant} size={size}>{`${variant} ${size}`}</Button>),
      )}
      <Button disabled>Disabled</Button>
      <Button size="icon" aria-label="Delete" />
    </div>,
  )
  await expectNoAxeViolations(screen.container)
})
/** A server component calls the button itself, and hands over what comes out of it. */
const fromServer = (props: ButtonProps) => Button(props)
test.each([{}, { pending: false }])(
  "as the look of a trigger in a server component, it takes the words of the trigger: %o",
  async (props) => {
    await render(
      <Dialog>
        <DialogTrigger render={fromServer(props)}>Invite</DialogTrigger>
      </Dialog>,
    )
    await expect.element(page.getByRole("button", { name: "Invite" })).toBeVisible()
  },
)
