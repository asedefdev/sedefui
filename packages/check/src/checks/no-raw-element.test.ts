import { expect, test } from "vitest"
import { checkSource } from "../check-source"
import { checkJsx } from "../test-utils"

test.each([
  `<button type="button">Save</button>`,
  `<input aria-label="x" />`,
  `<input type="submit" />`,
  `<dialog open>x</dialog>`,
  `<select aria-label="x" />`,
  `<textarea aria-label="x" />`,
  `<Foreign render={<button type="button">x</button>} />`,
  `<input type="checkbox" />`,
  `<input type={"radio"} />`,
])("finds %s", (jsx) => expect(checkJsx(jsx)).toEqual(["no-raw-element:error"]))
test.each([
  `<input type="hidden" name="id" />`,
  `<input type="range" />`,
  `<a href="/">Home</a>`,
  `<DropdownMenuItem render={<button type="button" />}>Copy</DropdownMenuItem>`,
  `<DataTable recordLink={(row) => <button type="button" onClick={() => open(row)} />} />`,
])("allows %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))

test.each([`<input {...props.getInputProps()} />`, `<input type={props.type} />`])(
  "only warns when the input type is unknown: %s",
  (jsx) => expect(checkJsx(jsx)).toEqual(["no-raw-element:warning"]),
)
test("names the component to use", () => {
  expect(checkSource(`const a = <input type="checkbox" />`, "x.tsx")[0]?.fix).toBe("Use the Sedef Checkbox component.")
})
