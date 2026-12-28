import type { ComponentType } from "react"
import { AccordionExample } from "./accordion"
import { AccountMenuExample } from "./account-menu"
import { AgentRunExample } from "./agent-run"
import { AlertDialogExample } from "./alert-dialog"
import { AppFrameExample } from "./app-frame"
import { AppSearchExample } from "./app-search"
import { AvatarExample } from "./avatar"
import { BadgeExample } from "./badge"
import { BlockedExample } from "./blocked"
import { BreadcrumbExample } from "./breadcrumb"
import { ButtonExample } from "./button"
import { ChartExample } from "./chart"
import { CheckboxExample } from "./checkbox"
import { ComboboxExample } from "./combobox"
import { CommandExample } from "./command"
import { DataTableExample } from "./data-table"
import { DatePickerExample } from "./date-picker"
import { DecisionCardExample } from "./decision-card"
import { DialogExample } from "./dialog"
import { DropdownMenuExample } from "./dropdown-menu"
import { EditorExample } from "./editor"
import { EmptyExample } from "./empty"
import { FieldExample } from "./field"
import { FieldOriginExample } from "./field-origin"
import { FileUploadExample } from "./file-upload"
import { FilterBarExample } from "./filter-bar"
import { HandoffExample } from "./handoff"
import { IndicatorsExample } from "./indicators"
import { InputExample } from "./input"
import { MonthPickerExample } from "./month-picker"
import { NumberFieldExample } from "./number-field"
import { PaginationExample } from "./pagination"
import { PopoverExample } from "./popover"
import { PromptAreaExample } from "./prompt-area"
import { RadioGroupExample } from "./radio-group"
import { RatingExample } from "./rating"
import { RichTextExample } from "./rich-text"
import { RollingNumberExample } from "./rolling-number"
import { SegmentedControlExample } from "./segmented-control"
import { SelectExample } from "./select"
import { SheetExample } from "./sheet"
import { SidebarExample } from "./sidebar"
import { SkeletonExample } from "./skeleton"
import { SourcedAnswerExample } from "./sourced-answer"
import { StepperExample } from "./stepper"
import { SuggestionsExample } from "./suggestions"
import { SwitchExample } from "./switch"
import { TableExample } from "./table"
import { TabsExample } from "./tabs"
import { TextareaExample } from "./textarea"
import { TimeFieldExample } from "./time-field"
import { TimeLeftExample } from "./time-left"
import { TimelineExample } from "./timeline"
import { ToastExample } from "./toast"
import { TooltipExample } from "./tooltip"
import { TreeListExample } from "./tree-list"
import { TwoStepButtonExample } from "./two-step-button"
import { UnsavedChangesExample } from "./unsaved-changes"
import { UsageExample } from "./usage"
import { ValuesInputExample } from "./values-input"
import { VersionsExample } from "./versions"

/** The live example of every free component, by catalog name. */
export const examples: Record<string, ComponentType> = {
  accordion: AccordionExample,
  "account-menu": AccountMenuExample,
  "agent-run": AgentRunExample,
  "alert-dialog": AlertDialogExample,
  "app-frame": AppFrameExample,
  "app-search": AppSearchExample,
  avatar: AvatarExample,
  badge: BadgeExample,
  blocked: BlockedExample,
  breadcrumb: BreadcrumbExample,
  button: ButtonExample,
  chart: ChartExample,
  checkbox: CheckboxExample,
  combobox: ComboboxExample,
  command: CommandExample,
  "data-table": DataTableExample,
  "date-picker": DatePickerExample,
  "decision-card": DecisionCardExample,
  dialog: DialogExample,
  "dropdown-menu": DropdownMenuExample,
  editor: EditorExample,
  empty: EmptyExample,
  field: FieldExample,
  "field-origin": FieldOriginExample,
  "file-upload": FileUploadExample,
  "filter-bar": FilterBarExample,
  handoff: HandoffExample,
  indicators: IndicatorsExample,
  input: InputExample,
  "month-picker": MonthPickerExample,
  "number-field": NumberFieldExample,
  pagination: PaginationExample,
  popover: PopoverExample,
  "prompt-area": PromptAreaExample,
  "radio-group": RadioGroupExample,
  rating: RatingExample,
  "rich-text": RichTextExample,
  "rolling-number": RollingNumberExample,
  "segmented-control": SegmentedControlExample,
  select: SelectExample,
  sheet: SheetExample,
  sidebar: SidebarExample,
  skeleton: SkeletonExample,
  "sourced-answer": SourcedAnswerExample,
  stepper: StepperExample,
  suggestions: SuggestionsExample,
  switch: SwitchExample,
  table: TableExample,
  tabs: TabsExample,
  textarea: TextareaExample,
  "time-field": TimeFieldExample,
  "time-left": TimeLeftExample,
  timeline: TimelineExample,
  toast: ToastExample,
  tooltip: TooltipExample,
  "tree-list": TreeListExample,
  "two-step-button": TwoStepButtonExample,
  "unsaved-changes": UnsavedChangesExample,
  usage: UsageExample,
  "values-input": ValuesInputExample,
  versions: VersionsExample,
}
