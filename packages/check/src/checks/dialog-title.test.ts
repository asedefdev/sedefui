import { expect, test } from "vitest"
import { checkSource } from "../check-source"
import { checkJsx } from "../test-utils"

test("finds a dialog without a title", () => {
  expect(checkJsx(`<DialogContent><p>Text</p></DialogContent>`)).toEqual(["dialog-title:error"])
})
test("allows a title at any depth", () => {
  expect(checkJsx(`<DialogContent><div><DialogTitle>Invite</DialogTitle></div></DialogContent>`)).toEqual([])
})
test.each([
  `<DialogContent><Other /></DialogContent>`,
  `<DialogContent>{props.children}</DialogContent>`,
  `<DialogContent {...props} />`,
])("only warns when the title may come from elsewhere: %s", (jsx) =>
  expect(checkJsx(jsx)).toEqual(["dialog-title:warning"]),
)
test.each(["AlertDialog", "Sheet"])("%s needs its own title", (name) => {
  expect(checkJsx(`<${name}Content><DialogTitle>Invite</DialogTitle></${name}Content>`)).toEqual(["dialog-title:error"])
  expect(checkJsx(`<${name}Content><${name}Title>Invite</${name}Title></${name}Content>`)).toEqual([])
})
test("names the missing part", () => {
  expect(
    checkSource(`import { SheetContent } from "@/ui/sheet"\nconst a = <SheetContent />`, "x.tsx")[0]?.fix,
  ).toContain("Render a SheetTitle inside SheetContent.")
})
