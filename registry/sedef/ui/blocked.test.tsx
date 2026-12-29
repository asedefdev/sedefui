import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Blocked, BlockedAction, BlockedReason, BlockedSection } from "./blocked"
import { Button } from "./button"

const example = (
  when: boolean,
  {
    onClick,
    onSubmit,
    onAsk,
  }: { onClick?: () => void; onSubmit?: (event: React.FormEvent) => void; onAsk?: () => void } = {},
) => (
  <form onSubmit={onSubmit}>
    <input aria-label="Ad" />
    <Blocked
      when={when}
      render={
        <Button type="submit" onClick={onClick}>
          Yayınla
        </Button>
      }
    >
      <BlockedReason>Yayınlamak için hukuk onayı gerekiyor.</BlockedReason>
      <BlockedAction onClick={onAsk}>Onay iste</BlockedAction>
    </Blocked>
    <a href="#sonra">Sonraki</a>
  </form>
)
const button = () => page.getByRole("button", { name: "Yayınla" })
/** Clicks although it is announced as disabled, as a person can. */
const anyway = { force: true }
const popup = () => document.querySelector("[data-slot=blocked-content][data-open]")

test("keeps the focus, is announced as disabled with its reason, and neither clicks nor submits", async () => {
  const onClick = vi.fn()
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  await render(example(true, { onClick, onSubmit }))
  await expect.element(button()).toHaveAttribute("aria-disabled", "true")
  await expect.element(button()).toHaveAccessibleDescription("Yayınlamak için hukuk onayı gerekiyor.")
  await button().click(anyway)
  ;(button().element() as HTMLElement).focus()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard(" ")
  expect(document.activeElement).toBe(button().element())
  await userEvent.type(page.getByRole("textbox"), "Ada{Enter}")
  expect(onClick).not.toHaveBeenCalled()
  expect(onSubmit).not.toHaveBeenCalled()
})
test("a wrapped action does not end up in the description", async () => {
  const Ask = () => <BlockedAction>Onay iste</BlockedAction>
  await render(
    <Blocked when render={<Button>Yayınla</Button>}>
      <BlockedReason>Onay gerekiyor.</BlockedReason>
      <Ask />
    </Blocked>,
  )
  await expect.element(button()).toHaveAccessibleDescription("Onay gerekiyor.")
})
test("hover opens the reason, and leaving closes it", async () => {
  await render(example(true))
  await userEvent.hover(button())
  await expect.poll(popup).not.toBeNull()
  await userEvent.hover(page.getByRole("textbox"))
  await expect.poll(popup).toBeNull()
})
test("keyboard focus opens the reason without taking the focus; Escape closes it", async () => {
  await render(example(true))
  await userEvent.click(page.getByRole("textbox"))
  await userEvent.tab()
  await expect.poll(popup).not.toBeNull()
  await settle()
  expect(document.activeElement).toBe(button().element())
  await userEvent.keyboard("{Escape}")
  await expect.poll(popup).toBeNull()
  expect(document.activeElement).toBe(button().element())
})
test("Tab reaches the action, then goes on, and the reason closes behind it", async () => {
  const onAsk = vi.fn()
  await render(example(true, { onAsk }))
  await userEvent.click(page.getByRole("textbox"))
  await userEvent.tab()
  await expect.poll(popup).not.toBeNull()
  await userEvent.tab()
  await expect.poll(() => document.activeElement?.textContent).toBe("Onay iste")
  await userEvent.keyboard("{Enter}")
  expect(onAsk).toHaveBeenCalledOnce()
  await userEvent.tab()
  await expect.poll(() => document.activeElement?.textContent).toBe("Sonraki")
  await expect.poll(popup).toBeNull()
})
test("a tap opens the reason, and a second tap keeps it", async () => {
  await render(example(true))
  await button().click(anyway)
  await expect.poll(popup).not.toBeNull()
  await button().click(anyway)
  await settle()
  expect(popup()).not.toBeNull()
})
test("when the block ends, the same button works in place and nothing says that it opens something", async () => {
  const onClick = vi.fn()
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const screen = await render(example(true, { onClick, onSubmit }))
  const before = button().element()
  const place = before.getBoundingClientRect().toJSON()
  await screen.rerender(example(false, { onClick, onSubmit }))
  expect(button().element()).toBe(before)
  await settle()
  expect(before.getBoundingClientRect().toJSON()).toEqual(place)
  expect(getComputedStyle(before).opacity).toBe("1")
  for (const name of ["aria-disabled", "aria-haspopup", "aria-expanded", "aria-describedby"])
    await expect.element(button()).not.toHaveAttribute(name)
  await button().click()
  expect(onClick).toHaveBeenCalledOnce()
  expect(onSubmit).toHaveBeenCalledOnce()
  expect(popup()).toBeNull()
})
test("a button that its own press has blocked opens the reason on hover, too", async () => {
  const onSubmit = (event: React.FormEvent) => event.preventDefault()
  const screen = await render(example(false, { onSubmit }))
  await button().click()
  await screen.rerender(example(true, { onSubmit }))
  await userEvent.hover(page.getByRole("textbox"))
  await userEvent.hover(button())
  await expect.poll(popup).not.toBeNull()
  await userEvent.hover(page.getByRole("textbox"))
  await expect.poll(popup).toBeNull()
})
test("a section says what is missing under a heading", async () => {
  await render(
    <BlockedSection title="Faturalar kapalı">
      <BlockedReason>Bu bölümü yalnızca hesap sahipleri görür.</BlockedReason>
      <BlockedAction>Erişim iste</BlockedAction>
    </BlockedSection>,
  )
  await expect.element(page.getByRole("heading", { name: "Faturalar kapalı" })).toBeVisible()
  await expect.element(page.getByText("Bu bölümü yalnızca hesap sahipleri görür.")).toBeVisible()
  const middle = (element: Element) => {
    const { left, width } = element.getBoundingClientRect()
    return left + width / 2
  }
  expect(
    Math.abs(
      middle(page.getByRole("button", { name: "Erişim iste" }).element()) - middle(page.getByRole("heading").element()),
    ),
  ).toBeLessThan(1)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(example(true))
  await button().click(anyway)
  await expect.poll(popup).not.toBeNull()
  await settle()
  await expectNoAxeViolations(document.body)
})
test("takes a button that a server component is still sending", async () => {
  // A large page arrives in pieces, and then the element is only a promise of one.
  const Sent = React.lazy(async () => ({
    default: (<Button>Publish</Button>) as unknown as React.ComponentType,
  })) as unknown as React.ReactElement<React.ComponentProps<typeof Button>>
  const screen = await render(
    <React.Suspense>
      <Blocked when render={Sent}>
        <BlockedReason>Legal has to approve this.</BlockedReason>
      </Blocked>
    </React.Suspense>,
  )
  await expect.element(screen.getByRole("button", { name: "Publish" })).toHaveAttribute("aria-disabled", "true")
})
