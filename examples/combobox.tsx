"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/registry/sedef/ui/combobox"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"

const customers = {
  Ankara: 41,
  Antalya: 18,
  Bursa: 27,
  Diyarbakır: 9,
  Eskişehir: 12,
  Isparta: 4,
  İstanbul: 214,
  İzmir: 73,
  Muğla: 22,
  Şanlıurfa: 6,
  Trabzon: 15,
}
const cities = Object.entries(customers).map(([label, count]) => ({ value: label, label, note: `${count} customers` }))

export function ComboboxExample() {
  return (
    <Field className="max-w-60">
      <FieldLabel>City</FieldLabel>
      <Combobox items={cities} defaultValue={cities[6]}>
        <ComboboxInput triggerLabel="Show cities" clearLabel="Clear city" />
        <ComboboxContent>
          <ComboboxEmpty>No city found.</ComboboxEmpty>
          <ComboboxList>
            {(city: (typeof cities)[number]) => (
              <ComboboxItem key={city.value} value={city} note={city.note}>
                {city.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
