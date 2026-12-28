import { beforeEach, expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { motion, slot, watch } from "@/registry/test/motion"
import { type Lying, testParallel, under } from "@/registry/test/parallel"
import { AgentRun, type AgentRunLabels } from "./ui/agent-run"
import { DecisionCard, DecisionOptions, DecisionTitle } from "./ui/decision-card"
import { Chart } from "./ui/chart"
import { Filter, FilterBar } from "./ui/filter-bar"
import { Indicators } from "./ui/indicators"
import { TreeList } from "./ui/tree-list"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu"
import { SegmentedControl, SegmentedControlItem } from "./ui/segmented-control"
import { AnswerSources, SourcedAnswer } from "./ui/sourced-answer"
import { Sidebar, SidebarGroup, SidebarItem } from "./ui/sidebar"
import { Switch } from "./ui/switch"
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs"
import { Versions } from "./ui/versions"

/** The three rules of every component: a bed, a plate that lies in it, and the light that passes when something changes. */
beforeEach(() => motion("no-preference"))

const range = (dir?: "rtl") => (
  <div dir={dir}>
    <SegmentedControl aria-label="Range" defaultValue="a">
      {["a", "b", "c"].map((value) => (
        <SegmentedControlItem key={value} value={value}>{`Range ${value}`}</SegmentedControlItem>
      ))}
    </SegmentedControl>
  </div>
)
const tabs = (
  <Tabs defaultValue="a">
    <TabsList aria-label="Views">
      {["a", "b", "c"].map((value) => (
        <TabsTrigger key={value} value={value}>{`View ${value}`}</TabsTrigger>
      ))}
    </TabsList>
  </Tabs>
)
const options = (
  <DecisionCard kind="choose" state="waiting">
    <DecisionTitle>Language</DecisionTitle>
    <DecisionOptions
      options={[
        { value: "a", label: "Turkish" },
        { value: "b", label: "English" },
      ]}
      value={["a"]}
      onValueChange={() => {}}
    />
  </DecisionCard>
)
const none = () => {}
const labels: AgentRunLabels = {
  pause: "Pause",
  resume: "Resume",
  person: "You",
  move: String,
  moveHelp: "",
  moved: String,
  remove: String,
  progress: String,
  states: { planned: "a", working: "b", waiting: "c", done: "d", skipped: "e", failed: "f" },
}
const run = (
  <AgentRun
    label="Run"
    steps={[
      { id: "a", title: "Send", state: "waiting" },
      { id: "b", title: "Sum up", state: "planned" },
    ]}
    state="waiting"
    stateLabel="Waiting"
    labels={labels}
    onPause={none}
    onResume={none}
  />
)
const answer = (
  <SourcedAnswer
    sources={[
      { id: "a", name: "List", passage: "42" },
      { id: "b", name: "Email", passage: "43" },
    ]}
  >
    <AnswerSources label="Sources" />
  </SourcedAnswer>
)
const chart = (
  <Chart
    label="Sales"
    bars={["a", "b"].map((id) => ({ id, label: id, value: 5 }))}
    format={String}
    labels={{ now: "Now", bar: "Week", table: "Table" }}
    range={[0, 2]}
    onRangeChange={none}
  />
)
const indicators = (
  <Indicators
    label="Shown"
    items={["a", "b"].map((id) => ({ id, label: id, value: 5, format: String }))}
    value="a"
    onValueChange={none}
  />
)
const filters = (
  <FilterBar label="Filters" active onClear={none} clearLabel="Clear all">
    <Filter label="Time" value="Today" active onClear={none} clearLabel="Clear time">
      a
    </Filter>
  </FilterBar>
)
const tree = (
  <TreeList label="Places" items={["a", "b"].map((id) => ({ id, name: id }))} value="a" onValueChange={none} />
)
const versions = (
  <Versions
    label="Versions"
    value="a"
    onValueChange={none}
    versions={["a", "b"].map((id) => ({ id, name: id, face: null, when: "Now", note: "wrote" }))}
  />
)
const places = (
  <Sidebar label="Main">
    <SidebarGroup>
      <SidebarItem icon={<i />} href="#a" current>
        One
      </SidebarItem>
      <SidebarItem icon={<i />} href="#b">
        Two
      </SidebarItem>
    </SidebarGroup>
  </Sidebar>
)
const cases: Lying[] = [
  ["segmented control", range(), () => [slot("segmented-control"), slot("segmented-control-thumb")]],
  ["tabs", tabs, () => [slot("tabs-list"), slot("tabs-indicator")]],
  [
    "options of a decision",
    options,
    () => [slot("decision-options"), slot("decision-options").querySelector<HTMLElement>("[data-under]")!],
  ],
  ["step at work", run, () => [under("agent-run").parentElement, under("agent-run")]],
  ["chosen source", answer, () => [slot("answer-sources"), under("answer-sources")]],
  ["time in a chart", chart, () => [slot("chart-plot"), slot("chart-plate")]],
  ["chosen indicator", indicators, () => [slot("indicators-plate").parentElement, slot("indicators-plate")]],
  ["filter in force", filters, () => [slot("filter-bar").firstElementChild, slot("filter-plate")]],
  ["chosen row of a tree", tree, () => [slot("tree-list"), slot("tree-list-plate")]],
  ["open place", places, () => [slot("sidebar"), slot("sidebar-plate")]],
  ["shown version", versions, () => [slot("versions-bed"), slot("versions-plate")]],
]

testParallel(cases)

test.each([undefined, "rtl"] as const)("the front edge leaves first and the back edge follows, dir=%s", async (dir) => {
  await render(range(dir))
  await settle()
  const plate = slot("segmented-control-thumb")
  const width = plate.offsetWidth
  for (const name of ["Range c", "Range a"]) {
    const from = plate.getBoundingClientRect()
    const widths = await watch(
      () => plate.getBoundingClientRect().width,
      () => page.getByRole("radio", { name }).click(),
    )
    expect(Math.max(...widths), name).toBeGreaterThan(width * 1.2)
    expect(plate.offsetWidth).toBe(width)
    expect(plate.getBoundingClientRect().left).not.toBe(from.left)
  }
})

const lit = () =>
  document.getAnimations().filter(({ effect }) => (effect as KeyframeEffect).pseudoElement === "::after")
test("light passes once when the choice changes, and is never seen at rest", async () => {
  await render(
    <>
      {range()}
      <Switch aria-label="On" />
    </>,
  )
  await settle()
  for (const name of ["segmented-control-thumb", "switch-thumb"])
    expect(Math.abs(parseFloat(getComputedStyle(slot(name), "::after").translate))).toBeGreaterThan(100)
  for (const control of [page.getByRole("radio", { name: "Range b" }), page.getByRole("switch")]) {
    await control.click()
    await expect.poll(() => lit().length).toBe(1)
    await settle()
    expect(lit()).toEqual([])
  }
  for (const name of ["segmented-control-thumb", "switch-thumb"])
    expect(Math.abs(parseFloat(getComputedStyle(slot(name), "::after").translate))).toBeGreaterThan(100)
})
test("no light and no movement for people who ask for less motion", async () => {
  await motion("reduce")
  await render(
    <>
      {range()}
      <Switch aria-label="On" />
    </>,
  )
  await page.getByRole("radio", { name: "Range c" }).click()
  await page.getByRole("switch").click()
  expect(lit()).toEqual([])
  expect(slot("segmented-control-thumb").getAnimations()).toEqual([])
})
test("the bed under a menu follows the highlighted row", async () => {
  await render(
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Rename</DropdownMenuItem>
        <DropdownMenuItem>Copy</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  )
  await page.getByRole("button").click()
  for (const name of ["Copy", "Rename"]) {
    const row = page.getByRole("menuitem", { name })
    await row.hover()
    await settle()
    const [under, over] = [
      document.querySelector("[data-under]")!.getBoundingClientRect(),
      row.element().getBoundingClientRect(),
    ]
    for (const side of ["left", "top", "width", "height"] as const) expect(under[side], name).toBeCloseTo(over[side], 0)
  }
})
