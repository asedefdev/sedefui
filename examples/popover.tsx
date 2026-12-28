import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/sedef/ui/popover"

export function PopoverExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Filter members</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Filter members</PopoverTitle>
          <PopoverDescription>The list updates while you type.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input />
        </Field>
        <Field>
          <FieldLabel>Email domain</FieldLabel>
          <Input placeholder="example.com" />
        </Field>
      </PopoverContent>
    </Popover>
  )
}
