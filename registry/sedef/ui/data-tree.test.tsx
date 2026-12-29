import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { confirmed, dataTreeLabels, ordered } from "../../../examples/data-tree"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { DataTree, type DataTreeProps } from "./data-tree"

const labels = dataTreeLabels("en")
const large = {
  accounts: Object.fromEntries(Array.from({ length: 10_000 }, (_, at) => [`a${at}`, { balance: at }])),
}
function Tree({ start, data = confirmed, ...props }: { start?: string } & Partial<DataTreeProps>) {
  const [path, setPath] = React.useState(start)
  return (
    <main data-path-now={path}>
      <DataTree label="Answer" data={data} value={path} onValueChange={setPath} labels={labels} {...props} />
    </main>
  )
}
const now = () => document.querySelector("main")!.dataset.pathNow
const row = (path: string) => document.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)
const drawn = () => document.querySelectorAll("[role=treeitem]").length
const tree = () => page.getByRole("tree").element() as HTMLElement
const isSeen = (path: string) => {
  const [pane, own] = [tree().getBoundingClientRect(), row(path)?.getBoundingClientRect()]
  return !!own && own.top >= pane.top - 1 && own.bottom <= pane.bottom + 1
}
afterEach(() => vi.restoreAllMocks())

test("a press opens a row and closes it again, and says its path", async () => {
  await render(<Tree />)
  expect(row("lines")!.textContent).toContain("3 items")
  await userEvent.click(row("lines")!)
  await expect.poll(() => row("lines[0]")).not.toBeNull()
  // What is closed says what is in it.
  expect(row("lines[0]")!.textContent).toContain("4410, Floor tiles 60 x 60, matt")
  expect(now()).toBe("lines")
  await userEvent.click(row("lines")!)
  await expect.poll(() => row("lines[0]")).toBeNull()
})
test("the keys go through the rows, open, close and go to what holds a row", async () => {
  await render(<Tree start="buyer" />)
  tree().focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}{End}")
  await expect.poll(now).toBe("notes")
  await userEvent.keyboard("{Home}{ArrowDown}{ArrowDown}{ArrowDown}")
  await expect.poll(now).toBe("buyer.city")
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(now).toBe("buyer")
  expect(document.getElementById(tree().getAttribute("aria-activedescendant")!)).toBe(row("buyer"))
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(() => row("buyer.city")).toBeNull()
})
test("10,000 fields open at once, and only those near the ones in sight are drawn", async () => {
  await render(<Tree data={large} />)
  const start = performance.now()
  row("accounts")!.click()
  await expect.poll(() => row("accounts.a0")).not.toBeNull()
  expect(performance.now() - start).toBeLessThan(1000)
  expect(drawn()).toBeLessThan(60)
  tree().focus()
  await userEvent.keyboard("{End}")
  await expect.poll(() => isSeen("accounts.a9999")).toBe(true)
  expect(drawn()).toBeLessThan(60)
})
test("a search opens what holds the words, goes from place to place, and closes it again after", async () => {
  await render(<Tree />)
  const field = page.getByRole("searchbox")
  await field.fill("joint")
  await expect.poll(now).toBe("notes[1]")
  expect(document.querySelector("mark")!.textContent).toBe("Joint")
  await field.fill("pr")
  await expect.poll(() => document.querySelector("main")!.textContent).toContain("1 of 3")
  await expect.poll(now).toBe("lines[0].price")
  await userEvent.keyboard("{Enter}")
  await expect.poll(now).toBe("lines[1].price")
  // Nothing is hidden by a search.
  expect(row("order")).not.toBeNull()
  await field.fill("")
  await expect.poll(() => row("notes[1]")).toBeNull()
  expect(row("notes")).not.toBeNull()
})
test("against another version it shows what was, counts the changes, and can leave out the rest", async () => {
  await render(<Tree before={ordered} start="delivery.day" />)
  expect(row("delivery.day")!.querySelector("del")!.textContent).toBe("2027-01-12")
  expect(row("delivery.day")!.textContent).toContain("2027-01-19")
  expect(row("lines")!.textContent).toContain("3 changes")
  expect(row("notes")!.textContent).toContain("New")
  await page.getByRole("switch", { name: labels.onlyChanges! }).click()
  await expect.poll(() => row("order")).toBeNull()
  expect(row("lines[1].price")!.textContent).toContain("4.35")
  // The place of a line that is gone is the one it had before.
  expect(row("-lines[2]")!.textContent).toContain("Gone")
})
test("the path and the value are copied, a text without its quotes", async () => {
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue()
  await render(<Tree start={'buyer["tax number"]'} />)
  expect(row('buyer["tax number"]')!.textContent).toContain('"0350419822"')
  await page.getByRole("button", { name: labels.copyPath }).click()
  expect(write).toHaveBeenLastCalledWith('buyer["tax number"]')
  await page.getByRole("button", { name: labels.copyValue }).click()
  expect(write).toHaveBeenLastCalledWith("0350419822")
})
test("on a page from right to left the left arrow opens", async () => {
  document.documentElement.dir = "rtl"
  try {
    await render(<Tree start="buyer" />)
    tree().focus()
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(() => row("buyer.city")).not.toBeNull()
  } finally {
    document.documentElement.dir = "ltr"
  }
})
for (const theme of ["light", "dark"])
  test(`everybody can use it, ${theme}`, async () => {
    setTheme(theme)
    try {
      await render(<Tree before={ordered} start="lines[1].price" defaultOpen={["delivery"]} />)
      await settle()
      await expectNoAxeViolations(document.querySelector("main")!)
    } finally {
      setTheme("light")
    }
  })
