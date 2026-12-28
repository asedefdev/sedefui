import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

test.each([
  `<Button size="icon"><Trash /></Button>`,
  `<Button size="icon-sm"><Trash /></Button>`,
  `<Button size={"icon"} />`,
  `<Button size="icon" aria-label=""><Trash /></Button>`,
  `<Button size="icon">{/* icon */}<Trash /></Button>`,
  `<DialogTrigger render={<Button size="icon" />}><Trash /></DialogTrigger>`,
  `<Button size="icon"><Trash />{" "}</Button>`,
  `<Button size="icon">{null}<Trash /></Button>`,
  `<Button size="icon" aria-label={undefined}><Trash /></Button>`,
  `<Button size="icon" aria-label={null}><Trash /></Button>`,
])("finds %s", (jsx) => expect(checkJsx(jsx)).toEqual(["icon-button-name:error"]))

test.each([
  `<Button size="icon" aria-label="Delete"><Trash /></Button>`,
  `<Button size="icon" aria-label={props.label}><Trash /></Button>`,
  `<Button size="icon" aria-labelledby="x"><Trash /></Button>`,
  `<Button size="icon"><Trash /><span className="sr-only">Delete</span></Button>`,
  `<Button size="icon">{props.children}</Button>`,
  `<Button size="icon" {...props} />`,
  `<Button size={props.size}><Trash /></Button>`,
  `<Button><Trash /></Button>`,
  `<DialogTrigger aria-label="Delete" render={<Button size="icon" />}><Trash /></DialogTrigger>`,
])("allows %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))

test.each([
  `<Button size="icon"><img src="a.png" alt="Ayse" /></Button>`,
  `<Button size="icon"><Trash aria-label="Delete" /></Button>`,
])("accepts a name on the content: %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))
test("only warns when a component may render text", () => {
  expect(checkJsx(`<Button size="icon"><Other id="delete" /></Button>`)).toEqual(["icon-button-name:warning"])
})
test.each([
  `<img src="a.png" alt="" />`,
  `<Trash className="size-4" aria-hidden />`,
  `<Other name="trash" size={16} />`,
])("still finds an icon without a name: %s", (child) =>
  expect(checkJsx(`<Button size="icon">${child}</Button>`)).toEqual(["icon-button-name:error"]),
)
