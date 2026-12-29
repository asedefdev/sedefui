import { expect, test, vi } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Notice, NoticeLine } from "./notice"

const text = {
  what: "Banka bugün yavaş",
  whom: "Saat 14.00'te çıkacak 48 ödeme",
  todo: "Acil olanları 12.30'dan önce gönderin.",
}

test("it says what happened, whom it touches and what to do, in this order", async () => {
  await render(<Notice {...text} />)
  const said = document.querySelector("[data-slot=notice]")!.textContent
  const places = [text.what, text.whom, text.todo].map((one) => said.indexOf(one))
  expect(places[0]).toBe(0)
  expect(places).toEqual(places.toSorted((a, b) => a - b))
})
test.each([
  ["news", "status"],
  ["care", "alert"],
  ["stop", "alert"],
] as const)("%s is read out as %s", async (tone, role) => {
  await render(<Notice tone={tone} {...text} />)
  expect(page.getByRole(role).element().textContent).toContain(text.what)
})
test("it has one way on, and it can be closed only when the app says so", async () => {
  const [onAction, onClick] = [vi.fn(), vi.fn()]
  const action = <Button onClick={onAction}>48 ödemeyi göster</Button>
  const screen = await render(<Notice {...text} action={action} />)
  await page.getByRole("button", { name: "48 ödemeyi göster" }).click()
  expect(onAction).toHaveBeenCalledOnce()
  expect(document.querySelectorAll("button")).toHaveLength(1)
  await screen.rerender(<Notice {...text} action={action} close={{ label: "Kapat", onClick }} />)
  await page.getByRole("button", { name: "Kapat" }).click()
  expect(onClick).toHaveBeenCalledOnce()
})
test("long words stay inside, however narrow it is", async () => {
  await render(
    <div className="w-72">
      <Notice
        {...text}
        whom="Muvaffakiyetsizleştiricileştiriveremeyebileceklerimizdenmişsinizcesine çalışanlar"
        close={{ label: "Kapat", onClick: () => {} }}
      />
    </div>,
  )
  const notice = document.querySelector<HTMLElement>("[data-slot=notice]")!
  expect(notice.scrollWidth).toBeLessThanOrEqual(notice.clientWidth)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <>
      {(["news", "care", "stop"] as const).map((tone) => (
        <Notice
          key={tone}
          tone={tone}
          {...text}
          action={<Button variant="outline">Göster</Button>}
          close={{ label: "Kapat", onClick: () => {} }}
        />
      ))}
    </>,
  )
  await settle()
  await expectNoAxeViolations(screen.container)
})

test("a line keeps its place while it is empty, and says an error at once", async () => {
  const line = (words?: string, tone?: "stop") => <NoticeLine tone={tone}>{words}</NoticeLine>
  const screen = await render(line())
  const box = () => document.querySelector("[data-slot=notice-line]")!.getBoundingClientRect().height
  const empty = box()
  expect(empty).toBe(20)
  await screen.rerender(line("Not saved", "stop"))
  await expect.element(page.getByRole("alert")).toHaveTextContent("Not saved")
  expect(box()).toBe(empty)
  await screen.rerender(line())
  expect(document.querySelector("[role=alert]")!.textContent).toBe("")
  expect(box()).toBe(empty)
})
