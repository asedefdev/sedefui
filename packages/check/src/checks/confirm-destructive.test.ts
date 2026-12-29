import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

const warning = ["confirm-destructive:warning"]

test.each([
  `<Button variant="destructive" onClick={props.remove}>Delete</Button>`,
  `<DropdownMenuItem variant="destructive" onClick={props.remove}>Delete</DropdownMenuItem>`,
  `<ContextMenuItem variant="destructive" onClick={props.remove}>Delete</ContextMenuItem>`,
  `<form><Button variant="destructive" type="submit">Delete</Button></form>`,
])("warns when nothing asks for confirmation: %s", (jsx) => expect(checkJsx(jsx)).toEqual(warning))

test.each([
  `<Button variant="outline" onClick={props.cancel}>Cancel</Button>`,
  `<Button variant="destructive">Delete</Button>`,
  `<AlertDialog><AlertDialogTrigger render={<Button variant="destructive" onClick={props.log} />}>Delete</AlertDialogTrigger></AlertDialog>`,
  `<><DropdownMenuItem variant="destructive" onClick={props.open}>Delete</DropdownMenuItem><AlertDialog open /></>`,
  `<Button variant={props.variant} onClick={props.run}>Run</Button>`,
  `<><Button variant="destructive" onClick={props.open}>Delete</Button><AlertDialog open /></>`,
  `<><Button variant="destructive" onClick={props.open}>Delete</Button><ConfirmDelete open /></>`,
])("allows %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))

const preview = (inside: string) =>
  `<ImpactPreview state="ready" stateLabel="Ready">${inside}<ImpactReversible kind="no">For good.</ImpactReversible></ImpactPreview>`
test("an impact preview is a confirmation for what is inside it", () => {
  expect(checkJsx(preview(`<Button variant="destructive" onClick={props.remove}>Delete</Button>`))).toEqual([])
  expect(
    checkJsx(preview(`<ImpactConfirm variant="destructive" onClick={props.remove}>Delete</ImpactConfirm>`)),
  ).toEqual([])
})
test("but not for what is outside", () => {
  expect(checkJsx(`<>${preview("")}<Button variant="destructive" onClick={props.remove}>Delete</Button></>`)).toEqual(
    warning,
  )
})
