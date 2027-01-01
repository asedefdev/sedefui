import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "formula",
  title: "Formula",
  kind: "component",
  group: "Build",
  version: "0.1.2",
  tier: "pro",
  summary:
    "A field that is worked out. Real records show the result, and a mistake is said in a sentence, with the way out.",
  keywords: [
    "formula editor",
    "calculated field",
    "computed field",
    "expression",
    "formula builder",
    "spreadsheet formula",
    "formula bar",
    "custom field",
    "if then",
  ],
  useWhen: [
    "People who are no programmers write how a field is worked out, such as interest or a share.",
    "A mistake would cost money, so everybody has to see at once what comes out for real records.",
  ],
  avoidWhen: [
    { when: "Records are only filtered.", use: "Conditions." },
    { when: "Something happens when a condition is met.", use: "Rules." },
    { when: "Cells of a table are worked out one by one.", use: "Grid." },
  ],
  parts: [
    {
      name: "Formula",
      description:
        "A field that is worked out. While the formula is written, what comes out for real records stands below it.",
    },
  ],
  variants: [
    {
      prop: "fields[].kind",
      value: '"money"',
      meaning:
        "Also number, days, date, percent, text and yes. Money and days cannot be added, and the formula says so. Two dates give days, and a date and some days give another date.",
    },
    {
      prop: "records",
      value: "two or three",
      meaning: "Take different ones: one that is usual, one with a 0, one that is large.",
    },
    {
      prop: "today",
      value: '"2027-01-12"',
      meaning:
        "Which day it is. A formula can then say today, such as today - Due. Your app decides, so a server gets the same result.",
    },
    { prop: "aside", value: "<SegmentedControl />", meaning: "At the end of the first line, such as ready formulas." },
  ],
  accessibility: [
    "The formula is a text field. What it gives, or what is wrong, is its description and is read out.",
    "A mistake is underlined in its place and said in words. Nothing is called wrong while somebody is still writing.",
    "A press on a field or on the fix writes into the formula, keeps the focus there, and can be undone.",
    "On the server, read the formula with readFormula from lib/formula as well. It never runs a formula as code.",
    "It knows + - * / %, comparisons, and, or, if, min, max, round and addmonths. Numbers have a point, and a comma stands between the parts of a function.",
  ],
  examples: [
    {
      title: "Interest for paying late",
      kind: "good",
      code: `import * as React from "react"
import { Formula, type FormulaLabels, type FormulaRecord } from "@/components/ui/formula"
import type { FormulaField } from "@/lib/formula"

const fields: FormulaField[] = [{ name: "Amount", kind: "money" }, { name: "Paid", kind: "money" }, { name: "Days late", kind: "days" }]

export function InterestFormula({ invoices, labels }: { invoices: FormulaRecord[]; labels: FormulaLabels }) {
  const [value, setValue] = React.useState("(Amount - Paid) * 9% * Days late / 365")
  return (
    <Formula
      label="Interest for paying late"
      value={value}
      onValueChange={setValue}
      fields={fields}
      records={invoices}
      format={(one, kind) => (typeof one === "number" ? one.toLocaleString("en-GB", kind === "money" ? { style: "currency", currency: "EUR" } : {}) : String(one))}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Ready formulas as raw buttons",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Formula, type FormulaProps } from "@/components/ui/formula"

export function InterestFormula(props: FormulaProps) {
  return <Formula {...props} aside={<button onClick={() => props.onValueChange("Paid / Amount")}>Share paid</button>} />
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["formula", "time"],
  screen: { unavailable: "A formula changes every record. An agent may write one, and a person puts it in." },
  changelog: [
    { version: "0.1.2", notes: "A button with long words goes on in a second line the way every button does now." },
    {
      version: "0.1.1",
      notes:
        "Fields can be dates. Two dates give the days between them, days can be added to a date, addmonths adds months, and with today from the app a formula can say today. round(1.005, 2) is 1.01, and halves below zero are rounded away from zero.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
