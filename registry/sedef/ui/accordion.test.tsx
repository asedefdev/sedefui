import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion"

const example = (props: { multiple?: boolean; level?: 2 | 3 } = {}, extra?: React.ReactNode) => (
  <Accordion defaultValue={["billing"]} multiple={props.multiple}>
    <AccordionItem value="billing">
      <AccordionTrigger level={props.level}>Faturalama</AccordionTrigger>
      <AccordionContent>
        <p>Faturalar her ayın birinde gelir.</p>
        {extra}
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="access">
      <AccordionTrigger level={props.level}>Erişim</AccordionTrigger>
      <AccordionContent>
        <p>Yöneticiler üye ekler.</p>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
)
const trigger = (name: string) => page.getByRole("button", { name })
afterEach(() => page.viewport(1024, 768))

test("opens and closes with Enter and Space, one section at a time", async () => {
  await render(example())
  await expect.element(trigger("Faturalama")).toHaveAttribute("aria-expanded", "true")
  ;(trigger("Erişim").element() as HTMLElement).focus()
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByText("Yöneticiler üye ekler.")).toBeVisible()
  await expect.element(trigger("Faturalama")).toHaveAttribute("aria-expanded", "false")
  await userEvent.keyboard(" ")
  await expect.element(trigger("Erişim")).toHaveAttribute("aria-expanded", "false")
})
test("keeps the others open when multiple", async () => {
  await render(example({ multiple: true }))
  await trigger("Erişim").click()
  await expect.element(trigger("Faturalama")).toHaveAttribute("aria-expanded", "true")
  await expect.element(trigger("Erişim")).toHaveAttribute("aria-expanded", "true")
})
test("the trigger sits in a heading of the chosen level, h3 when none is chosen", async () => {
  const screen = await render(example())
  await expect.element(page.getByRole("heading", { level: 3, name: "Faturalama" })).toBeVisible()
  await screen.rerender(example({ level: 2 }))
  await expect.element(page.getByRole("heading", { level: 2, name: "Faturalama" })).toBeVisible()
})
test("an open section is named by its trigger", async () => {
  await render(example())
  await expect.element(page.getByRole("region", { name: "Faturalama" })).toBeVisible()
})
test("content that grows while it is open is not cut off", async () => {
  const screen = await render(example())
  await settle()
  await screen.rerender(example({}, <div data-testid="more" style={{ height: 300 }} />))
  await settle()
  const more = page.getByTestId("more").element().getBoundingClientRect()
  const panel = document.querySelector("[data-slot=accordion-content]")!.getBoundingClientRect()
  expect(panel.bottom).toBeGreaterThanOrEqual(more.bottom)
})
test("a long title wraps and leaves room for the arrow", async () => {
  await page.viewport(320, 600)
  await render(
    <Accordion>
      <AccordionItem value="a">
        <AccordionTrigger>Uluslararası satın alma sözleşmelerinin değerlendirilmesi ve onaylanması</AccordionTrigger>
        <AccordionContent>Metin</AccordionContent>
      </AccordionItem>
    </Accordion>,
  )
  const box = page.getByRole("button").element()
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  const mark = box.querySelector("svg")!.parentElement!.getBoundingClientRect()
  expect(mark.width).toBe(mark.height)
  expect(mark.width).toBeGreaterThan(20)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example())
  await settle()
  await expectNoAxeViolations(screen.container)
})
