import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { createHoverDetails, HoverDetails, HoverDetailsContent, HoverDetailsTrigger } from "./hover-details"

const card = () => document.querySelector<HTMLElement>("[data-slot=hover-details-content]")
const name = (text: string) => page.getByRole("link", { name: text })
const one = (
  <main>
    <HoverDetails>
      <HoverDetailsTrigger href="#lena">Lena Vogt</HoverDetailsTrigger>
      <HoverDetailsContent>Accounts, Hamburg</HoverDetailsContent>
    </HoverDetails>
    <button type="button">Away</button>
  </main>
)
function Many() {
  const details = createHoverDetails<string>()
  return (
    <main data-density="compact" className="p-24">
      {["Lena Vogt", "Omar Haddad"].map((who) => (
        <HoverDetailsTrigger key={who} handle={details} payload={`About ${who}`} href="#who" className="me-8">
          {who}
        </HoverDetailsTrigger>
      ))}
      <HoverDetails handle={details}>
        {({ payload }) => <HoverDetailsContent>{payload}</HoverDetailsContent>}
      </HoverDetails>
    </main>
  )
}

test("waiting on a name opens its card, and going away closes it", async () => {
  await render(one)
  expect(card()).toBeNull()
  await name("Lena Vogt").hover()
  await expect.poll(() => card()?.textContent).toBe("Accounts, Hamburg")
  await page.getByRole("button", { name: "Away" }).hover()
  await expect.poll(card).toBeNull()
})
test("the focus opens it, too, it describes the name, and Escape closes it", async () => {
  await render(one)
  await userEvent.keyboard("{Tab}")
  await expect.poll(() => card()?.textContent).toBe("Accounts, Hamburg")
  await expect.element(name("Lena Vogt")).toHaveAccessibleDescription("Accounts, Hamburg")
  await userEvent.keyboard("{Escape}")
  await expect.poll(card).toBeNull()
  expect(name("Lena Vogt").element().hasAttribute("aria-describedby")).toBe(false)
})
test("many names share one card, which goes along and says who it is about", async () => {
  await render(<Many />)
  await name("Lena Vogt").hover()
  await expect.poll(() => card()?.textContent).toBe("About Lena Vogt")
  const first = card()
  await name("Omar Haddad").hover()
  await expect.poll(() => card()?.textContent).toBe("About Omar Haddad")
  expect(card()).toBe(first)
  await expect.element(name("Omar Haddad")).toHaveAccessibleDescription("About Omar Haddad")
  expect(first!.closest("[data-density]")!.getAttribute("data-density")).toBe("compact")
})
test("a click with the mouse opens the page", async () => {
  location.hash = ""
  await render(one)
  await name("Lena Vogt").click()
  expect(location.hash).toBe("#lena")
})
test("a first tap opens the card and a second one the page", async () => {
  location.hash = ""
  await render(one)
  const heard = vi.fn()
  addEventListener("click", heard)
  const tap = () =>
    name("Lena Vogt")
      .element()
      .dispatchEvent(new PointerEvent("click", { pointerType: "touch", bubbles: true, cancelable: true }))
  tap()
  await expect.poll(() => card()?.textContent).toBe("Accounts, Hamburg")
  expect(location.hash).toBe("")
  tap()
  await expect.poll(() => location.hash).toBe("#lena")
  expect(heard).toHaveBeenCalledTimes(2)
  removeEventListener("click", heard)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(one)
  await name("Lena Vogt").hover()
  await expect.poll(card).not.toBeNull()
  await settle()
  await expectNoAxeViolations(document.body)
})
