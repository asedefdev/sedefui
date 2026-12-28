import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Badge } from "./badge"

const variants = ["default", "secondary", "outline", "success", "warning", "destructive"] as const
const all = (
  <div>
    {variants.map((variant) => (
      <Badge key={variant} variant={variant}>
        {variant}
      </Badge>
    ))}
  </div>
)

test("every variant looks different", async () => {
  await render(all)
  const looks = variants.map((variant) => {
    const badge = page.getByText(variant, { exact: true }).element().closest("[data-slot=badge]")!
    const mark = badge.querySelector("[data-slot=badge-mark]")
    return `${getComputedStyle(badge).backgroundColor} ${mark && getComputedStyle(mark).backgroundImage} ${mark?.hasAttribute("data-cut")}`
  })
  expect(new Set(looks).size).toBe(variants.length)
})
test("every category looks different, and says nothing about status", async () => {
  await render(
    <div>
      {([1, 2, 3, 4, 5, 6] as const).map((category) => (
        <Badge key={category} category={category}>{`Group ${category}`}</Badge>
      ))}
    </div>,
  )
  const marks = [...document.querySelectorAll("[data-slot=badge-mark]")]
  expect(new Set(marks.map((mark) => getComputedStyle(mark).backgroundColor)).size).toBe(6)
  expect(marks.some((mark) => mark.classList.contains("pearl"))).toBe(false)
})
test("the words are ink, whatever they mean", async () => {
  await render(all)
  const colors = variants
    .slice(1)
    .map((variant) => getComputedStyle(page.getByText(variant, { exact: true }).element()).color)
  expect(new Set(colors).size).toBe(1)
})
test("the mark is as full as the thing has got, and an icon takes its place", async () => {
  const share = () => getComputedStyle(document.querySelector("[data-slot=badge-mark]")!).getPropertyValue("--share")
  const screen = await render(<Badge variant="secondary">In review</Badge>)
  expect(share()).toBe("0%")
  await screen.rerender(
    <Badge variant="secondary" share={0.5}>
      In review
    </Badge>,
  )
  await settle()
  expect(share()).toBe("50%")
  await screen.rerender(
    <Badge variant="success">
      <svg />
      Live
    </Badge>,
  )
  expect(getComputedStyle(document.querySelector("[data-slot=badge-mark]")!).display).toBe("none")
})
test("in a list or a table it lies on nothing", async () => {
  await render(
    <>
      <table>
        <tbody>
          <tr>
            <td>
              <Badge variant="success">Paid</Badge>
            </td>
          </tr>
        </tbody>
      </table>
      <Badge bare variant="success">
        Sent
      </Badge>
      <Badge variant="success">Alone</Badge>
    </>,
  )
  const isClear = [...document.querySelectorAll("[data-slot=badge]")].map(
    (badge) => getComputedStyle(badge).backgroundColor === "rgba(0, 0, 0, 0)",
  )
  expect(isClear).toEqual([true, true, false])
})
test("keeps a long text inside its container", async () => {
  await render(
    <div style={{ width: 120 }}>
      <Badge>Değerlendirme bekleniyor ve onaylanmadı</Badge>
    </div>,
  )
  expect(document.querySelector("[data-slot=badge]")!.getBoundingClientRect().width).toBeLessThanOrEqual(120)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(all)
  await expectNoAxeViolations(screen.container)
})
