import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

test.each([
  `<Button disabled>Publish</Button>`,
  `<Button disabled={!props.canPublish}>Publish</Button>`,
  `<Button disabled={pending || !props.valid}>Publish</Button>`,
  `<Button disabled={count === 0}>Publish</Button>`,
  `<Field><FieldLabel>Name</FieldLabel><Input /><FieldDescription>Needs a name.</FieldDescription><Button disabled={!name}>Save</Button></Field>`,
])("asks why: %s", (jsx) => expect(checkJsx(jsx)).toEqual(["disabled-reason:warning"]))

test.each([
  `<Button>Publish</Button>`,
  `<Button disabled={false}>Publish</Button>`,
  `<Button disabled={undefined}>Publish</Button>`,
  `<Button disabled={pending}>Publish</Button>`,
  `<Button disabled={query.isLoading}>Publish</Button>`,
  `<Button disabled={form.submitting || saving}>Publish</Button>`,
  `<Button disabled={busy}>Publish</Button>`,
  `<Button disabled={sending && online}>Publish</Button>`,
  `<Button disabled={state === "sending"}>Publish</Button>`,
  `<Button pending={pending}>Publish</Button>`,
  `<Blocked when={x} render={<Button disabled>Publish</Button>}><BlockedReason>Why</BlockedReason></Blocked>`,
])("allows %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))
