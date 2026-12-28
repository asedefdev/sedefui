import type { ComponentType } from "react"
import { AccordionStates } from "./accordion"
import { AgentRunStates } from "./agent-run"
import { AppFrameStates } from "./app-frame"
import { AvatarStates } from "./avatar"
import { BadgeStates } from "./badge"
import { BlockedStates } from "./blocked"
import { ChartStates } from "./chart"
import { DataTableStates } from "./data-table"
import { DecisionCardStates } from "./decision-card"
import { EditorStates } from "./editor"
import { FieldOriginStates } from "./field-origin"
import { FileUploadStates } from "./file-upload"
import { FilterBarStates } from "./filter-bar"
import { HandoffStates } from "./handoff"
import { IndicatorsStates } from "./indicators"
import { MonthPickerStates } from "./month-picker"
import { NumberFieldStates } from "./number-field"
import { PromptAreaStates } from "./prompt-area"
import { RatingStates } from "./rating"
import { RichTextStates } from "./rich-text"
import { RollingNumberStates } from "./rolling-number"
import { SegmentedControlStates } from "./segmented-control"
import { SidebarStates } from "./sidebar"
import { SourcedAnswerStates } from "./sourced-answer"
import { StepperStates } from "./stepper"
import { SuggestionsStates } from "./suggestions"
import { TimeFieldStates } from "./time-field"
import { TimeLeftStates } from "./time-left"
import { TimelineStates } from "./timeline"
import { TreeListStates } from "./tree-list"
import { ValuesInputStates } from "./values-input"
import { VersionsStates } from "./versions"

/** Every state of a component side by side, with short or with long Turkish text. */
export const states: Record<string, ComponentType<{ long: boolean; arabic?: boolean }>> = {
  accordion: AccordionStates,
  "agent-run": AgentRunStates,
  "app-frame": AppFrameStates,
  avatar: AvatarStates,
  badge: BadgeStates,
  blocked: BlockedStates,
  chart: ChartStates,
  "data-table": DataTableStates,
  "decision-card": DecisionCardStates,
  editor: EditorStates,
  "field-origin": FieldOriginStates,
  "file-upload": FileUploadStates,
  "filter-bar": FilterBarStates,
  handoff: HandoffStates,
  indicators: IndicatorsStates,
  "month-picker": MonthPickerStates,
  "number-field": NumberFieldStates,
  "prompt-area": PromptAreaStates,
  rating: RatingStates,
  "rich-text": RichTextStates,
  "rolling-number": RollingNumberStates,
  "segmented-control": SegmentedControlStates,
  sidebar: SidebarStates,
  "sourced-answer": SourcedAnswerStates,
  stepper: StepperStates,
  suggestions: SuggestionsStates,
  "time-field": TimeFieldStates,
  "time-left": TimeLeftStates,
  timeline: TimelineStates,
  "tree-list": TreeListStates,
  "values-input": ValuesInputStates,
  versions: VersionsStates,
}
