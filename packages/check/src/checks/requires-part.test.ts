import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

test.each([
  `<FieldOrigin state="suggested" stateLabel="Suggested"><Input aria-label="Term" /></FieldOrigin>`,
  `<FieldOrigin state="suggested" stateLabel="Suggested" />`,
])("finds an origin without a source: %s", (jsx) => expect(checkJsx(jsx)).toEqual(["origin-source:error"]))

test.each([
  `<FieldOrigin state="suggested" stateLabel="Suggested"><Input aria-label="Term" /><FieldOriginSource>Clause 4</FieldOriginSource></FieldOrigin>`,
  `<FieldOrigin state="suggested" stateLabel="Suggested"><Input aria-label="Term" /><div><p><FieldOriginSource>Clause 4</FieldOriginSource></p></div></FieldOrigin>`,
])("allows a source at any depth: %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))

test.each([
  `<FieldOrigin state="suggested" stateLabel="Suggested"><Input aria-label="Term" /><Other /></FieldOrigin>`,
  `<FieldOrigin state="suggested" stateLabel="Suggested">{props.children}</FieldOrigin>`,
  `<FieldOrigin {...props} />`,
])("only warns when the source may come from elsewhere: %s", (jsx) =>
  expect(checkJsx(jsx)).toEqual(["origin-source:warning"]),
)

test("an approval must say what changes", () => {
  expect(
    checkJsx(`<DecisionCard kind="approve" state="waiting"><DecisionTitle>Send</DecisionTitle></DecisionCard>`),
  ).toEqual(["decision-changes:error"])
  expect(
    checkJsx(
      `<DecisionCard kind="approve" state="waiting"><DecisionTitle>Send</DecisionTitle><DecisionChanges>One email</DecisionChanges></DecisionCard>`,
    ),
  ).toEqual([])
  expect(
    checkJsx(
      `<DecisionCard kind="approve" state="waiting"><DecisionTitle>Send</DecisionTitle><DecisionContent label="The email" moreLabel="More">{email}</DecisionContent></DecisionCard>`,
    ),
  ).toEqual([])
})
test("a question has nothing to change", () => {
  expect(
    checkJsx(`<DecisionCard kind="choose" state="waiting"><DecisionTitle>Which?</DecisionTitle></DecisionCard>`),
  ).toEqual([])
})
test.each([
  `<DecisionCard kind={kind} state="waiting"><DecisionTitle>Send</DecisionTitle></DecisionCard>`,
  `<DecisionCard {...props}><DecisionTitle>Send</DecisionTitle></DecisionCard>`,
])("only warns when the kind is not known: %s", (jsx) => expect(checkJsx(jsx)).toEqual(["decision-changes:warning"]))

test("an impact preview must say whether it can be undone", () => {
  expect(checkJsx(`<ImpactPreview state="ready" stateLabel="Ready"><ImpactActions /></ImpactPreview>`)).toEqual([
    "impact-reversible:error",
  ])
  expect(
    checkJsx(
      `<ImpactPreview state="ready" stateLabel="Ready"><ImpactReversible kind="no">For good.</ImpactReversible></ImpactPreview>`,
    ),
  ).toEqual([])
})

test("a prompt with several ways must say where the words go", () => {
  const ways = `<PromptWays label="Where" ways={ways} value="now" onValueChange={set} />`
  expect(checkJsx(`<PromptArea onSend={send}><PromptInput label="Message" />${ways}</PromptArea>`)).toEqual([
    "prompt-goal:error",
  ])
  expect(
    checkJsx(
      `<PromptArea onSend={send}><PromptInput label="Message" />${ways}<PromptGoal>Next step</PromptGoal></PromptArea>`,
    ),
  ).toEqual([])
  expect(checkJsx(`<PromptArea onSend={send}><PromptInput label="Message" /></PromptArea>`)).toEqual([])
})
test("an answer must show its sources", () => {
  expect(checkJsx(`<SourcedAnswer sources={sources}><AnswerText>42 are late.</AnswerText></SourcedAnswer>`)).toEqual([
    "answer-sources:error",
  ])
  expect(
    checkJsx(
      `<SourcedAnswer sources={sources}><AnswerText>42 are late.</AnswerText><AnswerSources label="Sources" /></SourcedAnswer>`,
    ),
  ).toEqual([])
})
test("a permission must show how it was used, with a limit or in words", () => {
  const permission = (inside: string) =>
    `<Permission value="mail" title="Send mail" summary="Alone" level="alone" onLevelChange={set}>${inside}</Permission>`
  expect(checkJsx(permission(`<p>Careful</p>`))).toEqual(["permission-use:error"])
  expect(checkJsx(permission(`<PermissionUse>Never used.</PermissionUse>`))).toEqual([])
  expect(checkJsx(permission(`<PermissionLimit {...limit} />`))).toEqual([])
})
test("a handoff must say what follows from it", () => {
  const handoff = (inside: string) =>
    `<Handoff label="Hand over" onHandoff={give} onCancel={close}><HandoffSentence>Stock does this.</HandoffSentence>${inside}<HandoffActions confirmLabel="Hand over" cancelLabel="Cancel" onCancel={close} /></Handoff>`
  expect(checkJsx(handoff(""))).toEqual(["handoff-note:error"])
  expect(checkJsx(handoff(`<HandoffNote>You can take it back.</HandoffNote>`))).toEqual([])
})
