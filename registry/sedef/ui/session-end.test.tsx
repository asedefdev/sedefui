import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { sessionLabels } from "../../../examples/session-end"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { SessionEnd } from "./session-end"
import { Textarea } from "./textarea"

const labels = sessionLabels("en", 3)
const later = () => Date.now() + 3_600_000
function Work({
  start,
  soon = 60,
  onEnd,
  keep,
}: {
  start?: number
  soon?: number
  onEnd?: () => void
  keep?: () => Promise<void>
}) {
  const [end, setEnd] = React.useState(start)
  return (
    <main>
      <SessionEnd
        name="Lena Vogt"
        end={end}
        soon={soon}
        onEnd={onEnd}
        onKeep={async () => {
          await keep?.()
          setEnd(later())
        }}
        footer={<button type="button">Save</button>}
        locale="en-GB"
        labels={labels}
      >
        <Textarea aria-label="Note" defaultValue="one two three" />
      </SessionEnd>
    </main>
  )
}
const state = () => document.querySelector<HTMLElement>("[data-slot=session-end]")!.dataset.state
const note = () => document.querySelector("textarea")!

test("far from the end nothing is said", async () => {
  await render(<Work start={later()} />)
  await expect.poll(state).toBe("far")
  await expect.element(page.getByRole("button", { name: "Save" })).toBeVisible()
  expect(document.body.textContent).not.toContain("until you are signed out")
})
test("close to it the time is told, and a press keeps the session", async () => {
  await render(<Work start={Date.now() + 30_000} />)
  await expect.poll(state).toBe("soon")
  await expect.poll(() => document.body.textContent).toContain("until you are signed out")
  await page.getByRole("button", { name: labels.stay }).click()
  await expect.poll(state).toBe("far")
})
test("at the end the work cannot be reached, and it goes on at the same letter", async () => {
  const end = vi.fn()
  await render(<Work start={Date.now() + 2_000} onEnd={end} />)
  note().focus()
  await userEvent.keyboard("!")
  note().setSelectionRange(4, 7)
  await expect.poll(state, { timeout: 5000 }).toBe("over")
  expect(end).toHaveBeenCalledTimes(1)
  expect(note().closest("[inert]")).not.toBeNull()
  const back = page.getByRole("button", { name: labels.back })
  await expect.poll(() => document.activeElement).toBe(back.element())
  await userEvent.keyboard("{Enter}")
  await expect.poll(state).toBe("far")
  await expect.poll(() => document.activeElement).toBe(note())
  expect([note().value.includes("!"), note().selectionStart, note().selectionEnd]).toEqual([true, 4, 7])
})
test("signing in again is asked for once, and it stays closed until then", async () => {
  let done = () => {}
  const keep = vi.fn(() => new Promise<void>((resolve) => (done = resolve)))
  await render(<Work start={Date.now() - 1000} keep={keep} />)
  const back = page.getByRole("button", { name: labels.back })
  await back.click()
  await back.click({ force: true })
  expect(keep).toHaveBeenCalledTimes(1)
  expect(state()).toBe("over")
  done()
  await expect.poll(state).toBe("far")
})
for (const theme of ["light", "dark"])
  test(`everybody can use it, ${theme}`, async () => {
    setTheme(theme)
    try {
      await render(<Work start={Date.now() - 1000} />)
      await expect.poll(state).toBe("over")
      await settle()
      await expectNoAxeViolations(document.querySelector("main")!)
    } finally {
      setTheme("light")
    }
  })
