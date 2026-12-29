import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

test.each([
  `<Input />`,
  `<Input placeholder="Email" />`,
  `<Input aria-label="" />`,
  `<Field><Input /></Field>`,
  `<Input id="a" /><label htmlFor="b">Email</label>`,
  `<Textarea />`,
  `<div><Checkbox />Accept</div>`,
  `<Switch />`,
  `<SettingsSection title="Mail"><Switch /></SettingsSection>`,
  `<DatePicker placeholder="Day" />`,
  `<MonthPicker placeholder="Month" />`,
  `<NumberField locale="en" unit="days" />`,
  `<Rating words={["Bad", "Good"]} />`,
  `<TimeField locale="en" />`,
  `<Slider defaultValue={3} />`,
  `<ToggleGroup />`,
  `<ValuesInput placeholder="Tags" />`,
  `<ComboboxInput triggerLabel="Show" placeholder="City" />`,
  `<Select items={[]}><SelectTrigger><SelectValue placeholder="Role" /></SelectTrigger></Select>`,
  `<FieldSet render={<RadioGroup />}><FieldItem><RadioGroupItem value="a" /><FieldLabel>A</FieldLabel></FieldItem></FieldSet>`,
  `<FieldSet render={<RadioGroup />}><FieldLegend>Role</FieldLegend><FieldItem><RadioGroupItem value="a" /></FieldItem></FieldSet>`,
  `<SegmentedControl><SegmentedControlItem value="a">A</SegmentedControlItem></SegmentedControl>`,
  `<Field><FieldItem><Checkbox /></FieldItem><FieldItem><Checkbox aria-label="B" /><FieldLabel>B</FieldLabel></FieldItem></Field>`,
])("finds %s", (jsx) => expect(checkJsx(jsx)).toEqual(["field-label:error"]))

test.each([
  `<Field><FieldLabel>Email</FieldLabel><Input /></Field>`,
  `<Setting title="Send a copy"><Switch /></Setting>`,
  `<Field><div><FieldLabel>Email</FieldLabel></div><div><Input /></div></Field>`,
  `<Input aria-label="Email" />`,
  `<Input aria-labelledby="x" />`,
  `<label htmlFor="a">Email</label><Input id="a" />`,
  `<label htmlFor={props.id}>Email</label><Input id={props.id} />`,
  `<label>Email <Input /></label>`,
  `<FieldLabel><Checkbox /> Accept the terms</FieldLabel>`,
  `<Field orientation="horizontal"><Switch /><FieldLabel>Digest</FieldLabel></Field>`,
  `<FieldSet render={<RadioGroup />}><FieldLegend>Role</FieldLegend><FieldItem><RadioGroupItem value="a" /><FieldLabel>A</FieldLabel></FieldItem></FieldSet>`,
  `<FieldSet><FieldLegend>Role</FieldLegend><RadioGroup><FieldLabel><RadioGroupItem value="a" /> A</FieldLabel></RadioGroup></FieldSet>`,
  `<RadioGroup aria-label="Role" />`,
  `<Field><FieldLabel>Limit</FieldLabel><NumberField locale="en" /></Field>`,
  `<Rating aria-label="How was it?" words={["Bad", "Good"]} />`,
  `<RatingValue aria-label="3.6 of 5" value={3.6} />`,
  `<FieldSet render={<SegmentedControl />}><FieldLegend>Range</FieldLegend><SegmentedControlItem value="a">A</SegmentedControlItem></FieldSet>`,
  `<Field><FieldLabel>Role</FieldLabel><Select items={[]}><SelectTrigger /></Select></Field>`,
  `<Input {...props} />`,
  `<Input type="hidden" />`,
])("allows %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))

test.each([
  `<Field>{props.label}<Input /></Field>`,
  `<Field><Other /><Input /></Field>`,
  `<Field {...props}><Input /></Field>`,
])("only warns when the label may come from elsewhere: %s", (jsx) =>
  expect(checkJsx(jsx)).toEqual(["field-label:warning"]),
)

test.each([`<Other label="Email"><Input /></Other>`, `<Other>Email <Input /></Other>`, `<Input id={props.id} />`])(
  "only warns when something outside the file may label it: %s",
  (jsx) => expect(checkJsx(jsx)).toEqual(["field-label:warning"]),
)
test("a component around a Field cannot label the Input inside it", () => {
  expect(checkJsx(`<Other><Field><Input /></Field></Other>`)).toEqual(["field-label:error"])
})
test("reads the label from the element that renders the Input", () => {
  expect(checkJsx(`<Other aria-label="City" render={<Input />} />`)).toEqual([])
})
