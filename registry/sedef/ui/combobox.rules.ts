import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "combobox",
  title: "Combobox",
  kind: "component",
  group: "Input",
  version: "0.3.0",
  tier: "free",
  summary: "Finds one choice in a long list by typing.",
  keywords: ["autocomplete", "searchable select", "typeahead", "filter list", "lookup", "search select"],
  useWhen: [
    "There are more than fifteen choices, such as cities or members.",
    "The user knows the name of what they look for.",
  ],
  avoidWhen: [
    { when: "There are fifteen choices or fewer.", use: "Select, or Radio Group for five or fewer." },
    { when: "The text can be anything.", use: "Input, or Values Input for several." },
    { when: "The list holds actions.", use: "Command." },
  ],
  parts: [
    {
      name: "Combobox",
      description:
        "Holds the value, which is a whole item. Control it with value and onValueChange. Pass items as { value, label } objects. Typing finds words without their accents and dots, and Enter takes the first match.",
    },
    {
      name: "ComboboxInput",
      description: "The text box with its buttons. triggerLabel is required, clearLabel adds a clear button.",
    },
    { name: "ComboboxContent", description: "The panel. Takes side, align and sideOffset." },
    { name: "ComboboxEmpty", description: "Text for when nothing matches. Put it beside ComboboxList." },
    { name: "ComboboxList", description: "Renders one ComboboxItem per match. Its child is a function." },
    {
      name: "ComboboxItem",
      description:
        "One choice. Its value is the whole item. note stands at the end of the row, such as a number that helps to choose.",
    },
    { name: "ComboboxGroup", description: "Groups choices. Pass its items." },
    { name: "ComboboxLabel", description: "Names a ComboboxGroup." },
    { name: "ComboboxCollection", description: "Renders the matches of a ComboboxGroup. Its child is a function." },
    { name: "ComboboxSeparator", description: "Parts two groups." },
  ],
  variants: [],
  accessibility: [
    "Name it with FieldLabel. The placeholder is not a name.",
    "Always add ComboboxEmpty. It is announced when nothing matches.",
    "Pass the text of a ComboboxItem as a plain string. Then the typed letters stand out in it.",
  ],
  examples: [
    {
      title: "City",
      kind: "good",
      code: `"use client"

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"

type City = { value: string; label: string }

export function CityField({ cities }: { cities: City[] }) {
  return (
    <Field name="city">
      <FieldLabel>City</FieldLabel>
      <Combobox items={cities} locale="tr">
        <ComboboxInput triggerLabel="Show cities" clearLabel="Clear city" />
        <ComboboxContent>
          <ComboboxEmpty>No city found.</ComboboxEmpty>
          <ComboboxList>{(city: City) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `"use client"

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"

type City = { value: string; label: string }

export function CityField({ cities }: { cities: City[] }) {
  return (
    <Combobox items={cities}>
      <ComboboxInput triggerLabel="Show cities" placeholder="City" />
      <ComboboxContent>
        <ComboboxList>{(city: City) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "Long lists come from the app's data, and it has no source yet." },
  changelog: [
    {
      version: "0.3.0",
      notes: "The field shows what Enter would write, and typing finds words without their accents. New: note.",
    },
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.1", notes: "The rules name Values Input." },
    { version: "0.1.0", notes: "First version." },
  ],
})
