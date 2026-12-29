import * as React from "react"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { enUS } from "react-day-picker/locale"
import { settle } from "@/registry/test/animations"
import { expectSmooth, frame, motion, slot, slowly, step, watch } from "@/registry/test/motion"
import type { TableSelection, TableView } from "./lib/table-view"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion"
import { Blocked, BlockedReason } from "./ui/blocked"
import { Button } from "./ui/button"
import { Checkbox } from "./ui/checkbox"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "./ui/combobox"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "./ui/command"
import { DataTable, DataTableColumns, type DataTableLabels, DataTableSelectionBar } from "./ui/data-table"
import { Calendar } from "./ui/date-picker"
import { DecisionActions, DecisionCard, DecisionOutcome, DecisionTitle } from "./ui/decision-card"
import { Field, FieldError, FieldLabel } from "./ui/field"
import { FieldOrigin, FieldOriginActions, FieldOriginSource } from "./ui/field-origin"
import { FileUpload, FileUploadArea, FileUploadItem, FileUploadList } from "./ui/file-upload"
import { Input } from "./ui/input"
import { SegmentedControl, SegmentedControlItem } from "./ui/segmented-control"
import { Select, SelectTrigger, SelectValue } from "./ui/select"
import { Table, TableBody, TableCell, TableRow } from "./ui/table"
import { Stepper, StepperItem, StepperTitle } from "./ui/stepper"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Timeline, TimelineDay, TimelineDetail, TimelineEvent, TimelineTitle } from "./ui/timeline"
import { Toaster, toast } from "./ui/toast"

slowly()
const height = (name: string) => () => slot(name).offsetHeight

const fruits = ["Apple", "Banana", "Cherry", "Fig", "Mango"]
const items = fruits.map((label) => ({ value: label, label }))

/** February 2027 needs four rows, May 2027 five and August 2026 six. */
test.each([
  ["February", 2027, 1],
  ["May", 2027, 4],
  ["August", 2026, 7],
])("the calendar is as tall in %s %i as in any other month", async (_, year, month) => {
  await render(<Calendar locale={enUS} defaultMonth={new Date(year, month)} />)
  const heights = await watch(height("calendar"), () =>
    page.getByRole("button", { name: /next month/i }).click({ timeout: 2000 }),
  )
  expect(new Set(heights).size).toBe(1)
  expect(document.querySelectorAll("[role=grid] tbody tr")).toHaveLength(6)
})

test("the calendar fades between months, also when they change quickly", async () => {
  await render(<Calendar locale={enUS} defaultMonth={new Date(2026, 11)} />)
  const next = () => document.querySelector<HTMLElement>("[aria-label*='Next Month']")!.click()
  const weeks = () => Number(getComputedStyle(document.querySelector("[role=grid] tbody")!).opacity)
  await settle()
  next()
  await frame()
  await frame()
  expect(weeks()).toBeLessThan(1)
  const old = document.querySelector<HTMLElement>("[data-leaving]")!
  expect(old.textContent).toContain("December 2026")
  expect(old.inert && old.getAttribute("aria-hidden")).toBe("true")
  await expect.element(page.getByRole("grid")).toHaveAccessibleName(/January 2027/)
  next()
  await frame()
  expect(document.querySelectorAll("[data-leaving]")).toHaveLength(1)
  await settle()
  await expect.poll(() => document.querySelector("[data-leaving]")).toBeNull()
  expect(weeks()).toBe(1)
  expect(page.getByRole("status").element().textContent).toBe("February 2027")
})

test("the calendar fades for the keyboard too, and keeps the focus", async () => {
  await render(
    <Calendar
      locale={enUS}
      mode="single"
      selected={new Date(2026, 11, 25)}
      defaultMonth={new Date(2026, 11)}
      autoFocus
    />,
  )
  await expect.poll(() => document.activeElement?.closest("[data-day]")?.getAttribute("data-day")).toBe("2026-12-25")
  await userEvent.keyboard("{PageDown}")
  await expect.poll(() => document.activeElement?.closest("[data-day]")?.getAttribute("data-day")).toBe("2027-01-25")
  expect(document.activeElement?.closest("[data-leaving]")).toBeNull()
})

test("the list of a combobox shrinks smoothly while typing", async () => {
  await render(
    <Combobox items={items}>
      <ComboboxInput aria-label="Fruit" triggerLabel="Open" />
      <ComboboxContent>
        <ComboboxEmpty>None</ComboboxEmpty>
        <ComboboxList>
          {(item: (typeof items)[number]) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await expect.element(page.getByRole("option", { name: "Mango" })).toBeVisible()
  expectSmooth(await watch(height("combobox-content"), () => userEvent.type(page.getByRole("combobox"), "ch")))
  await expect.element(page.getByRole("option", { name: "Cherry" })).toBeVisible()
})

test("the list of commands shrinks and grows smoothly while typing", async () => {
  await render(
    <Command items={items}>
      <CommandInput aria-label="Search" />
      <CommandEmpty>None</CommandEmpty>
      <CommandList>
        {(item: (typeof items)[number]) => (
          <CommandItem key={item.value} value={item}>
            {item.label}
          </CommandItem>
        )}
      </CommandList>
    </Command>,
  )
  const box = page.getByRole("combobox")
  expectSmooth(await watch(height("command"), () => userEvent.type(box, "ch")))
  expectSmooth(await watch(height("command"), () => userEvent.clear(box)))
})

test("tabs with panels of different heights do not jump, and the new panel fades in", async () => {
  await render(
    <Tabs defaultValue="a">
      <TabsList aria-label="Page">
        <TabsTrigger value="a">Short</TabsTrigger>
        <TabsTrigger value="b">Long</TabsTrigger>
      </TabsList>
      <TabsContent value="a">One line</TabsContent>
      <TabsContent value="b">
        <p className="h-40">Many lines</p>
      </TabsContent>
    </Tabs>,
  )
  let dimmest = 1
  const read = () => {
    dimmest = Math.min(dimmest, Number(getComputedStyle(slot("tabs-content")).opacity))
    return slot("tabs").offsetHeight
  }
  expectSmooth(await watch(read, () => page.getByRole("tab", { name: "Long" }).click()))
  expect(dimmest).toBeLessThan(0.7)
  expectSmooth(await watch(read, () => page.getByRole("tab", { name: "Short" }).click()))
})

test("an error makes room for itself smoothly, without squeezing the input", async () => {
  const Example = ({ invalid }: { invalid: boolean }) => (
    <Field invalid={invalid}>
      <FieldLabel>Name</FieldLabel>
      <Input />
      <FieldError match={invalid}>Enter a name.</FieldError>
    </Field>
  )
  const screen = await render(<Example invalid={false} />)
  const input = slot("input").offsetHeight
  const heights = await watch(
    () => {
      expect(slot("input").offsetHeight).toBe(input)
      return slot("field").offsetHeight
    },
    () => screen.rerender(<Example invalid />),
  )
  expectSmooth(heights)
  expectSmooth(await watch(height("field"), () => screen.rerender(<Example invalid={false} />)))
})

test("toasts slide to their new place when another one comes or goes", async () => {
  await render(<Toaster closeLabel="Close" label="Notifications" limit={2} />)
  const first = toast.add({ title: "First", action: { label: "Undo", onClick: () => {} } })
  await expect.element(page.getByText("First")).toBeVisible()
  const place = () => page.getByText("First").element().getBoundingClientRect().top
  let second = ""
  expectSmooth(
    await watch(place, () => {
      second = toast.add({ title: "Second", action: { label: "Undo", onClick: () => {} } })
    }),
  )
  expectSmooth(await watch(place, () => toast.close(second)))
  toast.close(first)
  await expect.element(page.getByText("First")).not.toBeInTheDocument()
})

test("the mark of a checkbox grows in and shrinks out", async () => {
  await render(<Checkbox aria-label="Agree" />)
  const mark = () => Number(getComputedStyle(slot("checkbox-indicator") ?? document.createElement("i")).opacity || 0)
  expectSmooth(await watch(mark, () => slot("checkbox").click()))
  expectSmooth(await watch(mark, () => slot("checkbox").click()))
})

test("a new value of a select fades in", async () => {
  const Example = ({ value }: { value: string }) => (
    <Select items={items} value={value}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue />
      </SelectTrigger>
    </Select>
  )
  const screen = await render(<Example value="Apple" />)
  const values = await watch(
    () => Number(getComputedStyle(slot("select-value")).opacity),
    () => screen.rerender(<Example value="Fig" />),
  )
  expect(Math.min(...values)).toBeLessThan(0.7)
  expect(values.at(-1)).toBe(1)
})

test("rows of a table slide to their new place when it is filtered or sorted", async () => {
  const Example = ({ rows }: { rows: string[] }) => (
    <Table aria-label="Fruit">
      <TableBody>
        {rows.map((name) => (
          <TableRow key={name}>
            <TableCell>{name}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
  const screen = await render(<Example rows={fruits} />)
  const row = () => page.getByRole("row", { name: "Mango" }).element().getBoundingClientRect().top
  expectSmooth(await watch(row, () => screen.rerender(<Example rows={[...fruits].reverse()} />)))
  expectSmooth(await watch(height("table-container"), () => screen.rerender(<Example rows={["Mango"]} />)))
  expectSmooth(await watch(height("table-container"), () => screen.rerender(<Example rows={fruits} />)))
})

test("a section of an accordion opens and closes smoothly", async () => {
  await render(
    <Accordion>
      <AccordionItem value="a">
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionContent>
          <p className="h-40">Text</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>,
  )
  expectSmooth(await watch(height("accordion"), () => page.getByRole("button").click()))
  expectSmooth(await watch(height("accordion"), () => page.getByRole("button").click()))
})

test("the thumb of a segmented control slides to the new choice", async () => {
  await render(
    <SegmentedControl aria-label="Range" defaultValue="a">
      <SegmentedControlItem value="a">Day</SegmentedControlItem>
      <SegmentedControlItem value="b">Week</SegmentedControlItem>
    </SegmentedControl>,
  )
  expectSmooth(
    await watch(
      () => slot("segmented-control-thumb").getBoundingClientRect().left,
      () => page.getByRole("radio", { name: "Week" }).click(),
    ),
  )
})

test("a new event makes room for itself, and a detail opens, without a jump", async () => {
  const Example = ({ events }: { events: string[] }) => (
    <Timeline>
      <TimelineDay label="Today">
        {events.map((title) => (
          <TimelineEvent key={title} actor="person">
            <TimelineTitle>{title}</TimelineTitle>
            {title === "Old" && (
              <TimelineDetail label="Why?">
                <p className="h-20">Text</p>
              </TimelineDetail>
            )}
          </TimelineEvent>
        ))}
      </TimelineDay>
      <TimelineDay label="Yesterday">
        <TimelineEvent actor="system">
          <TimelineTitle>Backup</TimelineTitle>
        </TimelineEvent>
      </TimelineDay>
    </Timeline>
  )
  const screen = await render(<Example events={["Old"]} />)
  const top = (text: string) => () => page.getByText(text).element().getBoundingClientRect().top
  expectSmooth(await watch(top("Old"), () => screen.rerender(<Example events={["New", "Old"]} />)))
  expectSmooth(await watch(top("Backup"), () => screen.rerender(<Example events={["Newest", "New", "Old"]} />)))
  expectSmooth(await watch(top("Backup"), () => page.getByRole("button", { name: "Why?" }).click()))
})

test("the plate of the steps reaches further smoothly, and light passes over it", async () => {
  const Example = ({ done }: { done: boolean }) => (
    <Stepper aria-label="Steps" progress="1 of 2" style={{ width: 800 }}>
      {done ? (
        <StepperItem key="one" state="done" stateLabel="Done">
          <StepperTitle>One</StepperTitle>
        </StepperItem>
      ) : (
        <StepperItem state="current">
          <StepperTitle>One</StepperTitle>
        </StepperItem>
      )}
      <StepperItem state={done ? "current" : "upcoming"}>
        <StepperTitle>Two</StepperTitle>
      </StepperItem>
    </Stepper>
  )
  const screen = await render(<Example done={false} />)
  const reach = () => document.querySelector("[data-under='[data-reached]']")!.getBoundingClientRect().right
  expectSmooth(await watch(reach, () => screen.rerender(<Example done />)))
})

test("light goes on passing over a pending button, and fades once the action is done", async () => {
  const screen = await render(<Button pending={false}>Save</Button>)
  const light = () => getComputedStyle(slot("button").querySelector(".nacre-wait")!, "::after")
  expect(light().display).toBe("none")
  await screen.rerender(<Button pending>Save</Button>)
  const places = new Set<string>()
  for (let frames = 0; frames < 30; frames++) {
    await frame()
    places.add(light().translate)
  }
  expect(places.size).toBeGreaterThan(5)
  const values = [Number(light().opacity)]
  await screen.rerender(<Button pending={false}>Save</Button>)
  while (light().display !== "none" && values.length < 600) {
    await frame()
    step()
    values.push(Number(light().opacity))
  }
  expectSmooth(values)
  expect(document.getAnimations()).toEqual([])
})

test("a button opens smoothly when nothing blocks it any more", async () => {
  const example = (when: boolean) => (
    <Blocked when={when} render={<Button>Publish</Button>}>
      <BlockedReason>Needs an approval.</BlockedReason>
    </Blocked>
  )
  const screen = await render(example(true))
  expectSmooth(
    await watch(
      () => Number(getComputedStyle(slot("button")).opacity),
      () => screen.rerender(example(false)),
    ),
  )
})

test("a new file makes room for itself, and the area fades when one is over it", async () => {
  const example = (names: string[]) => (
    <FileUpload onSelect={() => {}}>
      <FileUploadArea>Drop files</FileUploadArea>
      <FileUploadList aria-label="Files">
        {names.map((name) => (
          <FileUploadItem
            key={name}
            file={{ id: name, name, size: 1, status: "done" }}
            statusLabel="Uploaded"
            locale="en"
          />
        ))}
      </FileUploadList>
    </FileUpload>
  )
  const screen = await render(example(["a.txt"]))
  expectSmooth(await watch(height("file-upload-list"), () => screen.rerender(example(["a.txt", "b.txt"]))))
  const lifted = () =>
    parseFloat(getComputedStyle(slot("file-upload-area").firstElementChild!).translate.split(" ")[1] ?? "0")
  expectSmooth(
    await watch(lifted, () => slot("file-upload-area").dispatchEvent(new DragEvent("dragenter", { bubbles: true }))),
  )
})

test("the agent mark and the buttons fade once a person has looked", async () => {
  const example = (state: "suggested" | "accepted") => (
    <FieldOrigin state={state} stateLabel={state}>
      <Input aria-label="Term" />
      <FieldOriginSource>Clause 4</FieldOriginSource>
      <FieldOriginActions acceptLabel="Accept" revertLabel="Revert" onAccept={() => {}} onRevert={() => {}} />
    </FieldOrigin>
  )
  // The fill of the field goes from the color of the brand back to its quiet gray.
  const mark = () => Number(getComputedStyle(slot("input")).backgroundColor.match(/([\d.]+)\)$/)![1])
  const buttons = () => Number(getComputedStyle(slot("field-origin-actions")).opacity)
  const screen = await render(<Field>{example("suggested")}</Field>)
  expectSmooth(await watch(mark, () => screen.rerender(<Field>{example("accepted")}</Field>)))
  await settle()
  expectSmooth(await watch(buttons, () => screen.rerender(<Field>{example("suggested")}</Field>)))
})

test("the buttons of a decision fade into its outcome", async () => {
  const example = (state: "waiting" | "approved") => (
    <DecisionCard kind="choose" state={state}>
      <DecisionTitle>Send?</DecisionTitle>
      <DecisionActions confirmLabel="Send" onConfirm={() => {}} />
      <DecisionOutcome>Sent</DecisionOutcome>
    </DecisionCard>
  )
  const opacity = (name: string) => () => Number(getComputedStyle(slot(name)).opacity)
  const screen = await render(example("waiting"))
  expectSmooth(await watch(opacity("decision-actions"), () => screen.rerender(example("approved"))))
  await settle()
  expectSmooth(await watch(opacity("decision-outcome"), () => screen.rerender(example("waiting"))))
})

function People() {
  const [view, setView] = React.useState<TableView>({
    version: 1,
    sorting: [],
    columns: [{ id: "name" }, { id: "city" }],
    pageSize: 25,
    filter: null,
  })
  const [selection, setSelection] = React.useState<TableSelection>({ kind: "records", ids: [] })
  const [columns] = React.useState(() =>
    ["name", "city"].map((id) => ({
      id,
      header: id,
      cell: (name: string) => `${id} of ${name}`,
      sortBy: (name: string) => name,
    })),
  )
  return (
    <DataTable
      columns={columns}
      records={fruits}
      recordId={(name) => name}
      view={view}
      onViewChange={setView}
      page={1}
      onPageChange={() => {}}
      selection={selection}
      onSelectionChange={setSelection}
      empty=""
      noMatch=""
      labels={{ ...words, columns: "Columns", selectPage: "All" }}
      locale="en"
      aria-label="Fruits"
    >
      <DataTableColumns />
      <DataTableSelectionBar />
    </DataTable>
  )
}
const say = () => "text"
const words: DataTableLabels = {
  columns: "",
  move: (column) => `Move ${column}`,
  moveHelp: "",
  moved: say,
  select: "Select",
  selectPage: "",
  selected: say,
  selectAll: say,
  clear: "Clear",
  pageSize: "Size",
  range: say,
  pages: "Pages",
  previous: "Previous",
  next: "Next",
  loading: "",
  error: "",
  retry: "",
}

test("a table column slides to its new place, and the selection bar fades in", async () => {
  await render(<People />)
  await page.getByRole("button", { name: "Columns", exact: true }).click()
  await settle()
  const place = (cell: string) => () =>
    document.querySelector(`${cell}[data-column=city]`)!.getBoundingClientRect().left
  const body = place("td")
  const head: number[] = []
  const read = () => {
    head.push(place("th")())
    return body()
  }
  await page.getByRole("button", { name: "Move city" }).click()
  expectSmooth(await watch(read, () => userEvent.keyboard("{ArrowUp}")))
  expectSmooth(head)
  await userEvent.keyboard("{Escape}")
  expectSmooth(
    await watch(
      () => Number(getComputedStyle(slot("data-table-selection-bar")).opacity),
      () => page.getByRole("checkbox", { name: "All" }).click(),
    ),
  )
})

test("nothing moves for people who ask for less motion", async () => {
  await motion("reduce")
  const screen = await render(
    <>
      <Calendar locale={enUS} defaultMonth={new Date(2026, 11)} />
      <Command items={items}>
        <CommandInput aria-label="Search" />
        <CommandList>
          {(item: (typeof items)[number]) => (
            <CommandItem key={item.value} value={item}>
              {item.label}
            </CommandItem>
          )}
        </CommandList>
      </Command>
    </>,
  )
  await page.getByRole("button", { name: /next month/i }).click({ timeout: 2000 })
  expect(document.querySelector("[data-leaving]")).toBeNull()
  await userEvent.type(page.getByRole("combobox"), "ch")
  expect(screen.container.getAnimations({ subtree: true })).toEqual([])
})
