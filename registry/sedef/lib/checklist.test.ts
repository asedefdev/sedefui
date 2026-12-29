import { expect, test } from "vitest"
import { type ChecklistAnswer, type ChecklistItem, lookAt, openItems } from "./checklist"

const answers: ChecklistAnswer[] = [
  { id: "yes", name: "Fits" },
  { id: "no", name: "Does not fit", isBad: true, needs: ["photo", "note"] },
]
const door: ChecklistItem = { id: "door", question: "Does the door close?" }
const cold: ChecklistItem = { id: "cold", question: "How cold is it?", number: { min: 2, max: 8, needs: ["note"] } }

test("an answer that is not as it should be asks for more, and a space is no note", () => {
  expect(lookAt(door, answers)).toEqual({ isAnswered: false, isBad: false, missing: [] })
  expect(lookAt(door, answers, { answer: "yes" })).toEqual({ isAnswered: true, isBad: false, missing: [] })
  expect(lookAt(door, answers, { answer: "no", note: " " }).missing).toEqual(["photo", "note"])
  expect(lookAt(door, answers, { answer: "gone" }).isAnswered).toBe(false)
})
test("a number outside its limits is not as it should be, and 0 is a number", () => {
  expect(lookAt(cold, answers, { number: 8 })).toEqual({ isAnswered: true, isBad: false, missing: [] })
  expect(lookAt(cold, answers, { number: 0 })).toEqual({ isAnswered: true, isBad: true, missing: ["note"] })
  expect(lookAt(cold, answers, { number: null }).isAnswered).toBe(false)
})
test("what is open has no answer, or lacks something", () => {
  const items = [door, cold, { ...door, id: "seal", needs: ["photo" as const] }]
  expect(openItems(items, answers, { door: { answer: "yes" }, seal: { answer: "yes" } }).map(({ id }) => id)).toEqual([
    "cold",
    "seal",
  ])
})
