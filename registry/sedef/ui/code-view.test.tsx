import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { codeLabels } from "../../../examples/code-view"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { type CodeFile, type CodeLines, CodeView, type CodeViewProps, filesOfPatch } from "./code-view"

const labels = codeLabels("en")
const files: CodeFile[] = [
  { id: "query", name: "open.sql", text: "-- what is open\nselect name\nfrom invoice\nwhere open = 'yes'\nlimit 50" },
  {
    id: "log",
    name: "import.log",
    plain: true,
    text: Array.from({ length: 100_000 }, (_, at) => `row ${at + 1}`).join("\n"),
  },
]
function Code({ start, file = "query", ...props }: { start?: CodeLines; file?: string } & Partial<CodeViewProps>) {
  const [open, setOpen] = React.useState(file)
  const [marked, setMarked] = React.useState(start)
  return (
    <main data-marked={marked?.join() ?? ""}>
      <CodeView
        label="Code"
        files={files}
        value={open}
        onValueChange={setOpen}
        marked={marked}
        onMarkedChange={setMarked}
        labels={labels}
        {...props}
      />
      <button type="button" onClick={() => setMarked([64_210, 64_212])}>
        Follow a link
      </button>
    </main>
  )
}
const marked = () => document.querySelector("main")!.dataset.marked
const line = (number: number) => document.querySelector<HTMLElement>(`[data-line="${number}"]`)
const number = (at: number) => line(at)!.querySelector("button")!
const drawn = () => document.querySelectorAll("[data-line]").length
const copied = () => vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue()
afterEach(() => vi.restoreAllMocks())

test("a press marks a line, Shift marks up to it, and a second press takes the mark away", async () => {
  await render(<Code />)
  await userEvent.click(number(2))
  await expect.poll(marked).toBe("2,2")
  await userEvent.keyboard("{Shift>}")
  await userEvent.click(number(4))
  await userEvent.keyboard("{/Shift}")
  await expect.poll(marked).toBe("2,4")
  await userEvent.click(number(3))
  await userEvent.click(number(3))
  await expect.poll(marked).toBe("")
})
test("the numbers are one stop, and the keys go from line to line and mark", async () => {
  await render(<Code />)
  expect(document.querySelectorAll("[data-line] button[tabindex='0']").length).toBe(1)
  number(1).focus()
  await userEvent.keyboard("{ArrowDown}{ArrowDown}")
  await expect.poll(() => document.activeElement).toBe(number(3))
  await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}")
  await expect.poll(marked).toBe("2,3")
  await userEvent.keyboard("{End}{Enter}")
  await expect.poll(marked).toBe("5,5")
})
test("what is marked is copied, or else everything, and its address too", async () => {
  const write = copied()
  await render(<Code start={[2, 3]} linkTo={({ id }, [from, to]) => `https://example.com/${id}#${from}-${to}`} />)
  await page.getByRole("button", { name: "Copy lines" }).click()
  expect(write).toHaveBeenLastCalledWith("select name\nfrom invoice")
  await page.getByRole("button", { name: labels.link! }).click()
  expect(write).toHaveBeenLastCalledWith("https://example.com/query#2-3")
  await userEvent.click(number(2))
  await userEvent.click(number(2))
  await page.getByRole("button", { name: "Copy all" }).click()
  expect(write).toHaveBeenLastCalledWith(files[0]!.text)
})
test("of 100,000 lines only those near the ones in sight are drawn, and the keys still reach the last", async () => {
  await render(<Code file="log" />)
  await expect.poll(() => line(1)).not.toBeNull()
  expect(drawn()).toBeLessThan(600)
  number(1).focus()
  await userEvent.keyboard("{End}")
  await expect.poll(() => document.activeElement?.getAttribute("aria-label")).toBe(labels.line(100_000))
  expect(drawn()).toBeLessThan(600)
  await userEvent.keyboard("{Home}")
  await expect.poll(() => document.activeElement?.getAttribute("aria-label")).toBe(labels.line(1))
})
test("a mark that comes from a link is brought into sight, also when long lines are broken", async () => {
  await render(<Code file="log" />)
  const isSeen = (at: number) => {
    const [pane, row] = [
      line(at)?.closest(".overflow-y-auto")?.getBoundingClientRect(),
      line(at)?.getBoundingClientRect(),
    ]
    return !!pane && !!row && row.top >= pane.top && row.bottom <= pane.bottom
  }
  await page.getByRole("button", { name: "Follow a link" }).click()
  await expect.poll(() => isSeen(64_211)).toBe(true)
  await page.getByRole("switch").click()
  await expect.poll(() => drawn()).toBeLessThan(600)
  await expect.poll(() => isSeen(64_211)).toBe(true)
})
const search = () => page.getByRole("searchbox", { name: "Search in this text" })
const hits = () => [...document.querySelectorAll("mark")].map((one) => one.textContent)
const current = () => document.querySelector<HTMLElement>("mark[data-now]")
const isIn = (one: Element | null) => {
  const [pane, box] = [one?.closest(".overflow-y-auto")?.getBoundingClientRect(), one?.getBoundingClientRect()]
  return (
    !!pane &&
    !!box &&
    box.top >= pane.top &&
    box.bottom <= pane.bottom &&
    box.left >= pane.left &&
    box.right <= pane.right
  )
}
test("a search marks every place, says which one it is at, and goes on with Enter", async () => {
  await render(<Code />)
  await userEvent.fill(search(), "O")
  await expect.poll(hits).toEqual(["o", "o", "o", "o"])
  await expect.element(page.getByText("1 of 4")).toBeVisible()
  expect(current()!.closest("[data-line]")!.getAttribute("data-line")).toBe("1")
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByText("2 of 4")).toBeVisible()
  await page.getByRole("button", { name: "Next place" }).click()
  await page.getByRole("button", { name: "Next place" }).click()
  await page.getByRole("button", { name: "Next place" }).click()
  await expect.element(page.getByText("1 of 4")).toBeVisible()
  await page.getByRole("button", { name: "Previous place" }).click()
  await expect.element(page.getByText("4 of 4")).toBeVisible()
  // A mark goes over the borders between words that are written in another ink.
  await userEvent.fill(search(), "select name")
  await expect.poll(() => hits().join("")).toBe("select name")
  await expect.element(page.getByText("1 of 1")).toBeVisible()
  await userEvent.fill(search(), "nowhere")
  await expect.element(page.getByText("Not found")).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(search()).toHaveValue("")
})
test("a search reaches a line that is not drawn, down and to the side", async () => {
  const far = files[1]!.text.replace("row 70001\n", `row 70001 ${"far ".repeat(200)}needle\n`)
  await render(<Code files={[{ ...files[1]!, text: far }]} file="log" />)
  await userEvent.fill(search(), "NEEDLE")
  await expect.element(page.getByText("1 of 1")).toBeVisible()
  await expect.poll(() => isIn(current())).toBe(true)
  await page.getByRole("switch").click()
  await userEvent.fill(search(), "row 99999")
  await expect.poll(() => isIn(current())).toBe(true)
  await userEvent.fill(search(), "row 1")
  await expect.element(page.getByText("1 of 11,112")).toBeVisible()
  await expect.poll(() => isIn(current())).toBe(true)
  expect(drawn()).toBeLessThan(600)
})
test("a search in Turkish finds both letters i, and its key takes the browser's place only once", async () => {
  await render(<Code files={[{ id: "a", name: "a.txt", plain: true, text: "İzmir\nIğdır\nistanbul" }]} file="a" />)
  await userEvent.fill(search(), "i")
  await expect.poll(hits).toEqual(["İ", "i", "I", "ı", "i"])
  number(1).focus()
  const press = () => {
    const event = new KeyboardEvent("keydown", { key: "f", ctrlKey: true, bubbles: true, cancelable: true })
    document.activeElement!.dispatchEvent(event)
    return event.defaultPrevented
  }
  expect(press()).toBe(true)
  await expect.element(search()).toHaveFocus()
  expect(press()).toBe(false)
})
test("without words for it there is no search", async () => {
  await render(<Code labels={{ ...labels, search: undefined }} />)
  expect(search().query()).toBeNull()
})
test("the string of an address is no remark", async () => {
  await render(<Code files={[{ id: "a", name: "a.ts", text: "open(https://example.com/a) // look" }]} file="a" />)
  await expect.poll(() => document.querySelector(".italic")?.textContent).toBe("// look")
})
for (const theme of ["light", "dark"])
  test(`everybody can use it, ${theme}`, async () => {
    setTheme(theme)
    try {
      await render(<Code start={[2, 3]} linkTo={() => ""} />)
      await settle()
      await expectNoAxeViolations(document.querySelector("main")!)
    } finally {
      setTheme("light")
    }
  })

const patch = [
  "diff --git a/src/a.ts b/src/a.ts",
  "index 1..2 100644",
  "--- a/src/a.ts",
  "+++ b/src/a.ts",
  "@@ -1,2 +1,2 @@",
  " const a = 1",
  "-const b = 2",
  "+const b = 3",
  "diff --git a/logo.png b/logo.png",
  "Binary files a/logo.png and b/logo.png differ",
  "",
].join("\n")
test("takes a patch apart, file by file, and keeps the words of git where there are no lines", () => {
  expect(filesOfPatch(patch)).toEqual([
    {
      id: "0 src/a.ts",
      name: "src/a.ts",
      short: "a.ts",
      text: "@@ -1,2 +1,2 @@\n const a = 1\n-const b = 2\n+const b = 3",
      plain: false,
      patch: true,
    },
    {
      id: "1 logo.png",
      name: "logo.png",
      short: "logo.png",
      text: "Binary files a/logo.png and b/logo.png differ",
      plain: true,
      patch: false,
    },
  ])
  expect(filesOfPatch("")).toEqual([])
})
test("says which lines of a patch are new and which are old", async () => {
  const all = filesOfPatch(patch)
  await render(<CodeView label="Changes" files={all} value={all[0]!.id} labels={labels} />)
  const lines = [...document.querySelectorAll<HTMLElement>("[data-line]")].map((line) => [
    line.dataset.change,
    line.querySelector("code")!.textContent,
  ])
  expect(lines).toEqual([
    [undefined, "@@ -1,2 +1,2 @@"],
    [undefined, " const a = 1"],
    ["removed", "Old -const b = 2"],
    ["added", "New +const b = 3"],
  ])
  await expectNoAxeViolations(document.body)
})
test("a text whose lines cannot be marked is one stop for Tab, and the arrows move it", async () => {
  const text = Array.from({ length: 60 }, (_, at) => `line ${at} ${"wide ".repeat(60)}`).join("\n")
  await render(<CodeView label="Code" files={[{ id: "a", name: "a.txt", text }]} value="a" labels={labels} rows={6} />)
  const inside = page.getByRole("group", { name: "a.txt" })
  inside.element().focus()
  await userEvent.keyboard("{ArrowDown}{ArrowRight}")
  await expect.poll(() => inside.element().parentElement!.parentElement!.scrollTop).toBeGreaterThan(0)
  await expect.poll(() => inside.element().scrollLeft).toBeGreaterThan(0)
  await expectNoAxeViolations(document.body)
})

test("a line that is too long fades where it goes on, until lines are broken", async () => {
  const long = [{ id: "long", name: "long.log", plain: true, text: `first\n${"taken over ".repeat(60)}` }]
  const { container } = await render(
    <div className="grid w-96">
      <Code file="long" files={long} />
    </div>,
  )
  expect(container.querySelector("main")!.offsetWidth).toBe(384)
  const side = line(1)!.closest<HTMLElement>(".overflow-x-auto")!
  const fades = () => ["--before", "--after"].map((one) => side.style.getPropertyValue(one))
  await expect.poll(fades).toEqual(["0px", "32px"])
  side.scrollLeft = 10
  await expect.poll(fades).toEqual(["10px", "32px"])
  side.scrollLeft = side.scrollWidth
  await expect.poll(fades).toEqual(["32px", "0px"])
  await userEvent.click(page.getByRole("switch", { name: labels.wrap }))
  await expect.poll(fades).toEqual(["0px", "0px"])
})
