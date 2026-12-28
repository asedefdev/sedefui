import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

const warning = "single-primary:warning"

test.each([
  `<DialogFooter><Button>A</Button><Button>B</Button></DialogFooter>`,
  `<DialogFooter><DialogClose render={<Button />}>A</DialogClose><Button>B</Button></DialogFooter>`,
  `<form><div><Button>A</Button></div><div><Button variant="default">B</Button></div></form>`,
  `<section><Button>A</Button>{props.on && <Button>B</Button>}</section>`,
  `<div><Button>A</Button><Button>B</Button></div>`,
])("finds %s", (jsx) => expect(checkJsx(jsx)).toEqual([warning]))

test("reports every extra primary button", () => {
  expect(checkJsx(`<footer><Button>A</Button><Button>B</Button><Button>C</Button></footer>`)).toEqual([
    warning,
    warning,
  ])
})
test.each([
  `<DialogFooter><Button variant="outline">A</Button><Button>B</Button></DialogFooter>`,
  `<footer>{props.on ? <Button>A</Button> : <Button>B</Button>}</footer>`,
  `<footer>{!props.on && <Button>A</Button>}{props.on && <Button>B</Button>}</footer>`,
  `<footer>{props.on ? <Button>A</Button> : null}{!props.on && <Button>B</Button>}</footer>`,
  `<footer><Button variant={props.v}>A</Button><Button>B</Button></footer>`,
  `<footer><Button {...props}>A</Button><Button>B</Button></footer>`,
  `<main><section><Button>A</Button></section><section><Button>B</Button></section></main>`,
  `<div><div><Button>A</Button></div><div><Button>B</Button></div></div>`,
])("allows %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))
