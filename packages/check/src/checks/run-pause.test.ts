import { expect, test } from "vitest"
import { checkJsx } from "../test-utils"

test("a run that people cannot pause is found", () => {
  expect(
    checkJsx(`<AgentRun label="Reminders" steps={steps} state="working" stateLabel="Working" labels={labels} />`),
  ).toEqual(["run-pause:error"])
})
test.each([
  `<AgentRun label="Reminders" steps={steps} state="working" stateLabel="Working" labels={labels} onPause={pause} onResume={resume} />`,
  `<AgentRun label="Reminders" steps={steps} state="working" stateLabel="Working" labels={labels} onStop={stop} />`,
  `<AgentRun {...run} />`,
])("a run that can be paused, or may be, is fine: %s", (jsx) => expect(checkJsx(jsx)).toEqual([]))
