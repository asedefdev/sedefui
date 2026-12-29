/** Cells as a spreadsheet puts them on the clipboard: tabs between columns, lines between rows, and quotes around a cell that holds either. */
export function splitCells(text: string): string[][] {
  const rows: string[][] = [[""]]
  const source = text.replaceAll("\r\n", "\n").replaceAll("\r", "\n").replace(/\n$/, "")
  let isQuoted = false
  for (let at = 0; at < source.length; at++) {
    const [sign, row] = [source[at]!, rows.at(-1)!]
    if (isQuoted) {
      if (sign !== '"') row[row.length - 1] += sign
      else if (source[at + 1] === '"') {
        row[row.length - 1] += '"'
        at++
      } else isQuoted = false
    }
    // A quote inside a cell, such as an inch sign, is only a quote.
    else if (sign === '"' && row.at(-1) === "" && /"(?:[\t\n]|$)/.test(source.slice(at + 1))) isQuoted = true
    else if (sign === "\t") row.push("")
    else if (sign === "\n") rows.push([""])
    else row[row.length - 1] += sign
  }
  return rows.map((row) => row.map((one) => one.replace(/\s+/g, " ").trim()))
}

/** The way back: the same text a spreadsheet would give. */
export const joinCells = (rows: string[][]) =>
  rows
    .map((row) => row.map((one) => (/["\t\n]/.test(one) ? `"${one.replaceAll('"', '""')}"` : one)).join("\t"))
    .join("\n")
