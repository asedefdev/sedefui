import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Certainty } from "./certainty"

const reason = "Son 14 fatura bu hesaba işlendi."
const word = page.getByRole("button", { name: "benzerlerinden tahmin" })
const example = (
  <main>
    <Certainty level="guessed" reason={reason}>
      benzerlerinden tahmin
    </Certainty>
  </main>
)

test("the word is there from the beginning, and the reason opens when somebody points at it", async () => {
  await render(example)
  await expect.element(word).toBeVisible()
  await expect.element(page.getByText(reason)).not.toBeInTheDocument()
  await word.hover()
  await expect.element(page.getByText(reason)).toBeVisible()
})
test("a press opens it too, and Escape closes it and leaves the focus on the word", async () => {
  await render(example)
  word.element().focus()
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByRole("dialog", { name: "benzerlerinden tahmin" })).toBeVisible()
  await expect.element(page.getByText(reason)).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByText(reason)).not.toBeInTheDocument()
  await expect.element(word).toHaveFocus()
})
test("a person can say that it is right, in the same place", async () => {
  const onRight = vi.fn()
  const { rerender } = await render(
    <main>
      <Certainty level="unsure" reason="İki proje var." action={<button onClick={onRight}>Doğru</button>}>
        emin değil
      </Certainty>
    </main>,
  )
  await page.getByRole("button", { name: "emin değil" }).click()
  await page.getByRole("button", { name: "Doğru" }).click()
  expect(onRight).toHaveBeenCalledOnce()
  await rerender(
    <main>
      <Certainty level="checked" reason="Lena baktı.">
        Lena baktı ve onayladı
      </Certainty>
    </main>,
  )
  // It stays open, and what could be done goes.
  await expect.element(page.getByText("Lena baktı.", { exact: true })).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Doğru" })).not.toBeInTheDocument()
})
test("it can be described by what it is about", async () => {
  await render(
    <main>
      <p id="account">7300 Nakliye</p>
      <Certainty level="read" reason="Sayfa 2" aria-describedby="account">
        belgede yazıyor
      </Certainty>
    </main>,
  )
  await expect
    .element(page.getByRole("button", { name: "belgede yazıyor" }))
    .toHaveAccessibleDescription("7300 Nakliye")
})
test.each(["light", "dark"])("has no axe violations in %s, closed and open", async (theme) => {
  setTheme(theme)
  await render(example)
  await expectNoAxeViolations(document.body)
  await word.click()
  await settle()
  await expectNoAxeViolations(document.body)
})
