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
import { CodeViewExample } from "./code-view"
import { ComboboxExample } from "./combobox"
import { CommandExample } from "./command"
import { ContextMenuExample } from "./context-menu"
import { CopyValueExample } from "./copy-value"
import { DataTableExample } from "./data-table"
import { DatePickerExample } from "./date-picker"
import { DateRangeExample } from "./date-range"
import { DecisionCardExample } from "./decision-card"
import { DialogExample } from "./dialog"
import { DifferenceExample } from "./difference"
import { DropdownMenuExample } from "./dropdown-menu"
import { EditorExample } from "./editor"
import { EmptyExample } from "./empty"
import { ExportExample } from "./export"
import { FieldExample } from "./field"
import { FieldOriginExample } from "./field-origin"
import { FileListExample } from "./file-list"
import { FileUploadExample } from "./file-upload"
import { FilterBarExample } from "./filter-bar"
import { FormSectionExample } from "./form-section"
import { HandoffExample } from "./handoff"
import { HoverDetailsExample } from "./hover-details"
import { IndicatorsExample } from "./indicators"
import { InputExample } from "./input"
import { ItemListExample } from "./item-list"
import { MaskedInputExample } from "./masked-input"
import { MediaViewExample } from "./media-view"
import { MentionExample } from "./mention"
import { MoneyFieldExample } from "./money-field"
import { MonthPickerExample } from "./month-picker"
import { NoticeExample } from "./notice"
import { NumberFieldExample } from "./number-field"
import { PageHeaderExample } from "./page-header"
import { PaginationExample } from "./pagination"
import { PeoplePickerExample } from "./people-picker"
import { OneTimeCodeExample } from "./one-time-code"
import { PasswordExample } from "./password"
import { PictureCardsExample } from "./picture-cards"
import { PopoverExample } from "./popover"
import { ProgressExample } from "./progress"
import { PromptAreaExample } from "./prompt-area"
import { RadioGroupExample } from "./radio-group"
import { RankingExample } from "./ranking"
import { RatingExample } from "./rating"
import { RecordExample } from "./record"
import { RichTextExample } from "./rich-text"
import { RollingNumberExample } from "./rolling-number"
import { ScrollAreaExample } from "./scroll-area"
import { SavedViewsExample } from "./saved-views"
import { SegmentedControlExample } from "./segmented-control"
import { SelectExample } from "./select"
import { SeparatorExample } from "./separator"
import { SessionEndExample } from "./session-end"
import { SheetExample } from "./sheet"
import { ShortcutListExample } from "./shortcut-list"
import { SidebarExample } from "./sidebar"
import { SkeletonExample } from "./skeleton"
import { SliderExample } from "./slider"
import { SourcedAnswerExample } from "./sourced-answer"
import { SplitButtonExample } from "./split-button"
import { StepperExample } from "./stepper"
import { StepsLeftExample } from "./steps-left"
import { SuggestionsExample } from "./suggestions"
import { SwitchExample } from "./switch"
import { TabBarExample } from "./tab-bar"
import { TableExample } from "./table"
import { TabsExample } from "./tabs"
import { TargetExample } from "./target"
import { TagListExample } from "./tag-list"
import { TextareaExample } from "./textarea"
import { TimeFieldExample } from "./time-field"
import { TimeLeftExample } from "./time-left"
import { TimelineExample } from "./timeline"
import { ToastExample } from "./toast"
import { ToggleGroupExample } from "./toggle-group"
import { TooltipExample } from "./tooltip"
import { TreeListExample } from "./tree-list"
import { TrendExample } from "./trend"
import { TrendCellExample } from "./trend-cell"
import { TwoStepButtonExample } from "./two-step-button"
import { UnfoldExample } from "./unfold"
import { UnsavedChangesExample } from "./unsaved-changes"
import { UsageExample } from "./usage"
import { ValuesInputExample } from "./values-input"
import { VersionsExample } from "./versions"
import { WhoIsHereExample } from "./who-is-here"
import { WorkPlanExample } from "./work-plan"
import { SettingsListExample } from "./settings-list"
import { SortListExample } from "./sort-list"
import { SplitViewExample } from "./split-view"
import { PartsExample } from "./parts"
import { CompareLinesExample } from "./compare-lines"
import { YearDaysExample } from "./year-days"
import { LineItemsExample } from "./line-items"
import { CertaintyExample } from "./certainty"
import { AskTemplateExample } from "./ask-template"
import { PhoneFieldExample } from "./phone-field"
import { UnitFieldExample } from "./unit-field"
import { LevelSelectExample } from "./level-select"
import { ColorFieldExample } from "./color-field"
import { PanesExample } from "./panes"
import { StripExample } from "./strip"
import { QrCodeExample } from "./qr-code"
import { TimeZonesExample } from "./time-zones"
import { ServiceHealthExample } from "./service-health"
import { DataTreeExample } from "./data-tree"
import { ChecklistExample } from "./checklist"
import { PlanChoiceExample } from "./plan-choice"
import { ReadByExample } from "./read-by"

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
  "code-view": CodeViewExample,
  combobox: ComboboxExample,
  command: CommandExample,
  "context-menu": ContextMenuExample,
  "copy-value": CopyValueExample,
  "data-table": DataTableExample,
  "date-picker": DatePickerExample,
  "date-range": DateRangeExample,
  "decision-card": DecisionCardExample,
  dialog: DialogExample,
  difference: DifferenceExample,
  "dropdown-menu": DropdownMenuExample,
  editor: EditorExample,
  empty: EmptyExample,
  export: ExportExample,
  field: FieldExample,
  "field-origin": FieldOriginExample,
  "file-list": FileListExample,
  "file-upload": FileUploadExample,
  "filter-bar": FilterBarExample,
  "form-section": FormSectionExample,
  handoff: HandoffExample,
  "hover-details": HoverDetailsExample,
  indicators: IndicatorsExample,
  input: InputExample,
  "item-list": ItemListExample,
  "masked-input": MaskedInputExample,
  "media-view": MediaViewExample,
  mention: MentionExample,
  "money-field": MoneyFieldExample,
  "month-picker": MonthPickerExample,
  notice: NoticeExample,
  "number-field": NumberFieldExample,
  "page-header": PageHeaderExample,
  pagination: PaginationExample,
  "people-picker": PeoplePickerExample,
  "one-time-code": OneTimeCodeExample,
  password: PasswordExample,
  "picture-cards": PictureCardsExample,
  popover: PopoverExample,
  progress: ProgressExample,
  "prompt-area": PromptAreaExample,
  "radio-group": RadioGroupExample,
  ranking: RankingExample,
  rating: RatingExample,
  record: RecordExample,
  "rich-text": RichTextExample,
  "rolling-number": RollingNumberExample,
  "scroll-area": ScrollAreaExample,
  "saved-views": SavedViewsExample,
  "segmented-control": SegmentedControlExample,
  select: SelectExample,
  separator: SeparatorExample,
  "session-end": SessionEndExample,
  sheet: SheetExample,
  "shortcut-list": ShortcutListExample,
  sidebar: SidebarExample,
  skeleton: SkeletonExample,
  slider: SliderExample,
  "sourced-answer": SourcedAnswerExample,
  "split-button": SplitButtonExample,
  stepper: StepperExample,
  "steps-left": StepsLeftExample,
  suggestions: SuggestionsExample,
  switch: SwitchExample,
  "tab-bar": TabBarExample,
  table: TableExample,
  tabs: TabsExample,
  target: TargetExample,
  "tag-list": TagListExample,
  textarea: TextareaExample,
  "time-field": TimeFieldExample,
  "time-left": TimeLeftExample,
  timeline: TimelineExample,
  toast: ToastExample,
  "toggle-group": ToggleGroupExample,
  tooltip: TooltipExample,
  "tree-list": TreeListExample,
  trend: TrendExample,
  "trend-cell": TrendCellExample,
  "two-step-button": TwoStepButtonExample,
  unfold: UnfoldExample,
  "unsaved-changes": UnsavedChangesExample,
  usage: UsageExample,
  "values-input": ValuesInputExample,
  versions: VersionsExample,
  "who-is-here": WhoIsHereExample,
  "work-plan": WorkPlanExample,
  "settings-list": SettingsListExample,
  "sort-list": SortListExample,
  "split-view": SplitViewExample,
  parts: PartsExample,
  "compare-lines": CompareLinesExample,
  "year-days": YearDaysExample,
  "line-items": LineItemsExample,
  certainty: CertaintyExample,
  "ask-template": AskTemplateExample,
  "phone-field": PhoneFieldExample,
  "unit-field": UnitFieldExample,
  "level-select": LevelSelectExample,
  "color-field": ColorFieldExample,
  panes: PanesExample,
  strip: StripExample,
  "qr-code": QrCodeExample,
  "time-zones": TimeZonesExample,
  "service-health": ServiceHealthExample,
  "data-tree": DataTreeExample,
  checklist: ChecklistExample,
  "plan-choice": PlanChoiceExample,
  "read-by": ReadByExample,
}
