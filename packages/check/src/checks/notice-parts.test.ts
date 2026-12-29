import { expect, test } from "vitest"
import { checkSource } from "../check-source"
import { checkJsx } from "../test-utils"

const all = { what: "The bank is slow", whom: "48 payments", todo: "Nothing to do" }
const notice = (parts: Partial<typeof all>, more = "") =>
  `<Notice tone="care" ${Object.entries(parts)
    .map(([name, text]) => `${name}="${text}"`)
    .join(" ")} ${more} />`

test("a notice that says all three is complete", () => expect(checkJsx(notice(all))).toEqual([]))
test.each(Object.keys(all))("warns when it does not say %s", (name) => {
  expect(checkJsx(notice({ ...all, [name]: undefined }).replace(`${name}="undefined"`, ""))).toEqual([
    "notice-parts:warning",
  ])
  expect(checkJsx(notice({ ...all, [name]: " " }))).toEqual(["notice-parts:warning"])
})
test("one warning names everything that is missing", () => {
  const found = checkSource(
    `import { Notice } from "@/components/ui/notice"\nexport const X = () => <Notice tone="stop" what="Payments stopped" />`,
    "x.tsx",
  )
  expect(found).toHaveLength(1)
  expect(found[0]).toMatchObject({
    message: "The notice leaves a question open. Found: no whom, no todo.",
    fix: "Say whom it touches, with whom, or everybody will ask. Say what to do, with todo, even if that is nothing.",
  })
})
test("words that only the running app knows are trusted", () => {
  expect(checkJsx(`<Notice tone="care" what={news.what} whom={news.whom} todo={news.todo} />`)).toEqual([])
  expect(checkJsx(`<Notice {...news} />`)).toEqual([])
})
