import { expect, test } from "vitest"
import { checkSource } from "../check-source"
import { checkJsx } from "../test-utils"

const error = "no-raw-values:error"

test.each([
  ["palette color", `<div className="bg-red-500" />`],
  ["white text", `<div className="text-white" />`],
  ["palette color with opacity", `<div className="border-slate-200/50" />`],
  ["palette color behind variants", `<div className="dark:hover:bg-zinc-900" />`],
  ["important palette color", `<div className="bg-red-500!" />`],
  ["arbitrary size", `<div className="w-[37px]" />`],
  ["arbitrary color", `<div className="bg-[#ff0000]" />`],
  ["arbitrary property", `<div className="[color:red]" />`],
  ["raw color mixed with a token", `<div className="bg-[color-mix(in_srgb,var(--primary),#fff)]" />`],
  ["conditional class", `<div className={props.on ? "bg-red-500" : "bg-muted"} />`],
  ["template literal", "<div className={`p-2 bg-red-500 ${props.x}`} />"],
  ["hex in style", `<div style={{ color: "#667085" }} />`],
  ["rgb in style", `<div style={{ background: "rgb(1 2 3)" }} />`],
  ["arbitrary spacing", `<div className="p-[3px]" />`],
  ["arbitrary radius", `<div className="rounded-[5px]" />`],
  ["arbitrary font size", `<div className="text-[13px]" />`],
  ["raw color in a shadow", `<div className="shadow-[0_0_4px_#000]" />`],
  ["raw color in a layout class", `<div className="bg-[linear-gradient(red,#fff)]" />`],
  ["arbitrary size property", `<div className="[width:37px]" />`],
  ["raw color in a condition", `<div style={{ color: props.on ? "#f00" : "var(--primary)" }} />`],
  ["raw color inside a border", `<div style={{ border: "1px solid red" }} />`],
  ["raw color in a template", "<div style={{ border: `1px solid #f00` }} />"],
  ["named color in style", `<div style={{ borderColor: "red" }} />`],
])("finds %s", (_, jsx) => expect(checkJsx(jsx)).toEqual([error]))

test.each([
  ["token classes", `<div className="bg-primary text-muted-foreground border-transparent" />`],
  ["grid tracks", `<div className="grid-cols-[1fr_auto]" />`],
  ["aspect ratio", `<div className="aspect-[16/9]" />`],
  ["transition property", `<div className="transition-[width]" />`],
  ["generated content", `<div className="before:content-['']" />`],
  ["stacking order", `<div className="z-[1]" />`],
  ["position", `<div className="top-[3px] translate-x-[calc(50%-1px)]" />`],
  ["scrollbar property", `<div className="[scrollbar-width:none]" />`],
  ["size from the screen", `<div className="min-h-[calc(100dvh-4rem)] max-h-[85vh]" />`],
  ["size from the container", `<div className="w-[calc(100%-2rem)]" />`],
  [
    "a color name that is only compared",
    `<div style={{ color: props.tone === "red" ? "var(--destructive)" : "inherit" }} />`,
  ],
  ["token variable in brackets", `<div className="w-[var(--sidebar)]" />`],
  ["token variable in parentheses", `<div className="h-(--control-height)" />`],
  ["calculation on a token", `<div className="h-[calc(var(--control-height)-0.25rem)]" />`],
  ["variant selectors", `<div className="data-[state=open]:flex [&_svg]:size-4 group-data-[on]/x:block" />`],
  ["layout values in style", `<div style={{ width: props.width, color: "var(--primary)" }} />`],
  ["reference to an SVG gradient", `<path style={{ fill: "url(#fade)" }} />`],
  ["the word red outside a color", `<div style={{ gridArea: "red" }} />`],
  ["text that looks like a class", `<p>bg-red-500</p>`],
])("allows %s", (_, jsx) => expect(checkJsx(jsx)).toEqual([]))

test("reads cn() and cva() outside JSX, once per class", () => {
  const code = `const a = cva("p-2 bg-red-500", { variants: { v: { x: "text-blue-600" } } })\nconst b = cn("bg-green-500", { "bg-lime-500": on })`
  expect(checkSource(code, "x.tsx").map((f) => f.line)).toEqual([1, 1, 2, 2])
  expect(checkJsx(`<div className={cn("bg-red-500")} />`)).toEqual([error])
})
test("names the class and points at it", () => {
  const [finding] = checkSource(`const a = cn(\n  "p-2 bg-red-500",\n)`, "x.tsx")
  expect(finding).toMatchObject({ line: 2, column: 8 })
  expect(finding?.message).toContain("bg-red-500")
})
