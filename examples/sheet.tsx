import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/sedef/ui/sheet"
import { Textarea } from "@/registry/sedef/ui/textarea"

export function SheetExample() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Edit page details</SheetTrigger>
      <SheetContent closeLabel="Close">
        <SheetHeader>
          <SheetTitle>Page details</SheetTitle>
          <SheetDescription>Search engines show the title and summary.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <div className="flex flex-col gap-5">
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input defaultValue="Pricing" />
            </Field>
            <Field>
              <FieldLabel>Summary</FieldLabel>
              <Textarea defaultValue="Plans for small teams and large companies." />
            </Field>
          </div>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          <SheetClose render={<Button />}>Save details</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
