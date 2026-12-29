import { expect, test } from "vitest"
import { joinCells, splitCells } from "./lib/cells"

test.each([
  [
    "cells and rows",
    "a\tb\nc\td",
    [
      ["a", "b"],
      ["c", "d"],
    ],
  ],
  ["the line that Excel adds at the end", "a\tb\r\n", [["a", "b"]]],
  ["an empty cell and an empty row", "a\t\tb\n\nc", [["a", "", "b"], [""], ["c"]]],
  ["a line break inside a cell", '"two\nlines"\tb', [["two lines", "b"]]],
  ["a tab inside a cell", '"a\tb"\tc', [["a b", "c"]]],
  ["quotes inside quotes", '"the ""big"" box"\t1', [['the "big" box', "1"]]],
  ["an inch sign", '19" rack\t"\t2', [['19" rack', '"', "2"]]],
  ["a quote that never ends", '"abc\td', [['"abc', "d"]]],
])("reads %s", (_, text, cells) => expect(splitCells(text)).toEqual(cells))

test("what is copied comes back the same", () => {
  const cells = [
    ['19" rack', "1.5"],
    ['the "big" box', ""],
  ]
  expect(splitCells(joinCells(cells))).toEqual(cells)
})
