import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { TwoStepButton } from "./two-step-button"

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
const button = () => page.getByRole("button")
const size = () => {
  const { width, height } = button().element().getBoundingClientRect()
  return [width, height]
}

test("asks after the first press, and does it after the second, in the same size", async () => {
  const remove = vi.fn()
  await render(
    <TwoStepButton question="Are you sure?" onConfirm={remove}>
      <svg />
      Delete
    </TwoStepButton>,
  )
  const before = size()
  await button().click()
  await expect.element(button()).toHaveAccessibleName("Are you sure?")
  await expect.element(page.getByRole("status")).toHaveTextContent("Are you sure?")
  expect(remove).not.toHaveBeenCalled()
  await settle()
  expect(size()).toEqual(before)
  await wait(400)
  await button().click()
  expect(remove).toHaveBeenCalledOnce()
  await expect.element(button()).toHaveAccessibleName("Delete")
})
test("a double click only asks", async () => {
  const remove = vi.fn()
  await render(
    <TwoStepButton question="Sure?" onConfirm={remove}>
      Delete
    </TwoStepButton>,
  )
  await button().dblClick()
  expect(remove).not.toHaveBeenCalled()
  await expect.element(button()).toHaveAccessibleName("Sure?")
})
test("goes back with Escape, and when the focus leaves", async () => {
  await render(
    <>
      <TwoStepButton question="Sure?" onConfirm={() => {}}>
        Delete
      </TwoStepButton>
      <input aria-label="Other" />
    </>,
  )
  for (const leave of [() => userEvent.keyboard("{Escape}"), () => userEvent.click(page.getByRole("textbox"))]) {
    await button().click()
    await expect.element(button()).toHaveAccessibleName("Sure?")
    await leave()
    await expect.element(button()).toHaveAccessibleName("Delete")
  }
})
test("goes back by itself when nobody answers", async () => {
  await render(
    <TwoStepButton question="Sure?" onConfirm={() => {}}>
      Delete
    </TwoStepButton>,
  )
  await button().click()
  await expect.element(button()).toHaveAccessibleName("Sure?")
  await expect.element(button(), { timeout: 5000 }).toHaveAccessibleName("Delete")
})
test("offers to take it back once it is done", async () => {
  const undo = vi.fn()
  await render(
    <TwoStepButton question="Sure?" onConfirm={() => {}} done undoLabel="Undo" onUndo={undo}>
      Delete
    </TwoStepButton>,
  )
  await expect.element(button()).toHaveAccessibleName("Undo")
  await button().click()
  expect(undo).toHaveBeenCalledOnce()
})
test.each(["light", "dark"])("has no axe violations in %s, also while it asks", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <TwoStepButton question="Sure?" onConfirm={() => {}}>
      Delete
    </TwoStepButton>,
  )
  await expectNoAxeViolations(screen.container)
  await button().click()
  await settle()
  await expectNoAxeViolations(screen.container)
})
