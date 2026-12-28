import { Button } from "@/registry/sedef/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/sedef/ui/dialog"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"

export function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Invite a member</DialogTrigger>
      <DialogContent closeLabel="Close">
        <DialogHeader>
          <DialogTitle>Invite a member</DialogTitle>
          <DialogDescription>We send a link to join your workspace.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Send invite</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
