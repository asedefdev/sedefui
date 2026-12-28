import { expect, test } from "vitest"
import { checkSource } from "./check-source"

const ids = (code: string) => checkSource(code, "x.tsx").map((f) => f.check)

test("skips the next line when a reason is given", () => {
  expect(ids(`// sedef-ignore no-raw-element: third-party widget needs it\nconst a = <button>x</button>`)).toEqual([])
  expect(
    ids(`const a = <div>\n{/* sedef-ignore no-raw-element: third-party widget */}\n<button>x</button></div>`),
  ).toEqual([])
})
test("requires a reason and still reports the finding", () => {
  expect(ids(`// sedef-ignore no-raw-element\nconst a = <button>x</button>`)).toEqual([
    "ignore-without-reason",
    "no-raw-element",
  ])
  expect(ids(`// sedef-ignore no-raw-element:  \nconst a = <button>x</button>`)).toEqual([
    "ignore-without-reason",
    "no-raw-element",
  ])
})
test("only covers the named check and the next line", () => {
  expect(ids(`// sedef-ignore no-raw-values: reason\nconst a = <button>x</button>`)).toEqual(["no-raw-element"])
  expect(ids(`// sedef-ignore no-raw-element: reason\n\nconst a = <button>x</button>`)).toEqual(["no-raw-element"])
})
test("stacked comments all cover the line below them", () => {
  const raw = `const a = <button className="bg-red-500">x</button>`
  expect(ids(`// sedef-ignore no-raw-element: widget\n// sedef-ignore no-raw-values: widget\n${raw}`)).toEqual([])
})
test("covers a whole opening tag, but not the content", () => {
  const tag = `// sedef-ignore no-raw-values: brand\nconst a = <div\n  id="a"\n  className="bg-red-500"\n>`
  expect(ids(`${tag}</div>`)).toEqual([])
  expect(ids(`${tag}<p className="bg-red-500">x</p></div>`)).toEqual(["no-raw-values"])
  expect(ids(`${tag}\n<p className="bg-red-500">x</p></div>`)).toEqual(["no-raw-values"])
})
