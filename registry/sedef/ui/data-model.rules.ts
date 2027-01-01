import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "data-model",
  title: "Data Model",
  kind: "component",
  group: "Build",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What there is and how it hangs together. A link is made by pulling, and before it is cut it says what stands on it.",
  keywords: [
    "entity relationship",
    "schema",
    "database diagram",
    "relations",
    "tables",
    "foreign key",
    "node editor",
    "canvas",
    "lookup field",
    "data structure",
    "erd",
    "entity relationship diagram",
  ],
  useWhen: [
    "People who are no developers build an app of their own, and records of one kind belong to records of another.",
    "Somebody wants to change a link, and has to know which rules, pages and formulas would stop.",
  ],
  avoidWhen: [
    { when: "It is about steps that come one after the other.", use: "Process Map." },
    { when: "Two lists are matched record by record.", use: "Bridge or Merge Records." },
    { when: "Only one new field is needed.", use: "Field Designer." },
    {
      when: "There are more than about twenty kinds.",
      use: "Show those around one of them, and let people go on from there.",
    },
  ],
  parts: [
    {
      name: "DataModel",
      description:
        "What there is, and how it hangs together. Pull what belongs to something onto it. Before a link is cut, it says what stands on it.",
    },
  ],
  variants: [
    {
      prop: "links[].field",
      value: '"supplier"',
      meaning: "The line begins at this row. Without a field, a row is added to the box.",
    },
    {
      prop: "links[].breaks",
      value: "[{ name, what }]",
      meaning: "What would stop, by name. Without any, the link can be cut without losing anything.",
    },
    {
      prop: "selfLinks",
      value: "true",
      meaning:
        "One can belong to another of the same kind, such as a department to a department. Pull Link onto the name of the same box, or press it and then the name.",
    },
    {
      prop: "height",
      value: "432",
      meaning:
        "How tall the canvas is, in pixels. A box never leaves it. On a phone it scrolls inside this height, so that what stands on a link can be seen with it.",
    },
  ],
  accessibility: [
    "The arrow keys move a box while its name has the focus.",
    "Press Link and then the box it belongs to, and nothing has to be pulled. Escape gives it up.",
    "The lines are only for the eye. Each link is also a row that can be pressed.",
    "What a link means is a sentence, such as every invoice belongs to one supplier. No signs have to be learned.",
    "In a narrow place, such as on a phone, the boxes stand one below the other in the order they have from the top, and the lines go along their side. The arrow keys up and down change the order then.",
  ],
  examples: [
    {
      title: "Invoices, suppliers and orders",
      kind: "good",
      code: `import * as React from "react"
import { DataModel, type DataModelLabels, type ModelEntity, type ModelLink } from "@/components/ui/data-model"

export function Model({ start, startLinks, newId, labels }: { start: ModelEntity[]; startLinks: ModelLink[]; newId: () => string; labels: DataModelLabels }) {
  const [entities, setEntities] = React.useState(start)
  const [links, setLinks] = React.useState(startLinks)
  const [value, setValue] = React.useState<string>()
  return (
    <DataModel
      entities={entities}
      links={links}
      value={value}
      onValueChange={setValue}
      onPlaceChange={(id, place) => setEntities((all) => all.map((one) => (one.id === id ? { ...one, ...place } : one)))}
      onLink={(from, to) => {
        const id = newId()
        setLinks([...links, { id, from, to, breaks: [] }])
        setValue(id)
      }}
      onCut={(link) => setLinks(links.filter((one) => one.id !== link.id))}
      onPutBack={(link) => setLinks([...links, link])}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that cuts every link",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { DataModel, type DataModelProps } from "@/components/ui/data-model"

export function Model({ cutAll, ...props }: DataModelProps & { cutAll: () => void }) {
  return (
    <div>
      <button onClick={cutAll}>Cut every link</button>
      <DataModel {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["draw", "pull", "time"],
  screen: {
    unavailable: "It changes what every page is built on. An agent may propose a link, and a person makes it.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "In a narrow place, such as on a phone, the boxes stand one below the other and the lines go along their side, instead of a canvas that has to be scrolled sideways. With selfLinks, one can belong to another of the same kind, such as a department to a department.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
