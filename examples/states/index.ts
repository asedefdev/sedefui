import type { ComponentType } from "react"
import { AccordionStates } from "./accordion"
import { AgentRunStates } from "./agent-run"
import { AppFrameStates } from "./app-frame"
import { AvatarStates } from "./avatar"
import { BadgeStates } from "./badge"
import { BlockedStates } from "./blocked"
import { ChartStates } from "./chart"
import { CodeViewStates } from "./code-view"
import { ContextMenuStates } from "./context-menu"
import { CopyValueStates } from "./copy-value"
import { DataTableStates } from "./data-table"
import { DateRangeStates } from "./date-range"
import { DecisionCardStates } from "./decision-card"
import { DifferenceStates } from "./difference"
import { EditorStates } from "./editor"
import { ExportStates } from "./export"
import { FieldOriginStates } from "./field-origin"
import { FileListStates } from "./file-list"
import { FileUploadStates } from "./file-upload"
import { FilterBarStates } from "./filter-bar"
import { FormSectionStates } from "./form-section"
import { HandoffStates } from "./handoff"
import { HoverDetailsStates } from "./hover-details"
import { IndicatorsStates } from "./indicators"
import { ItemListStates } from "./item-list"
import { MaskedInputStates } from "./masked-input"
import { MediaViewStates } from "./media-view"
import { MentionStates } from "./mention"
import { MoneyFieldStates } from "./money-field"
import { MonthPickerStates } from "./month-picker"
import { NoticeStates } from "./notice"
import { NumberFieldStates } from "./number-field"
import { PageHeaderStates } from "./page-header"
import { PeoplePickerStates } from "./people-picker"
import { PictureCardsStates } from "./picture-cards"
import { ProgressStates } from "./progress"
import { OneTimeCodeStates } from "./one-time-code"
import { PasswordStates } from "./password"
import { PromptAreaStates } from "./prompt-area"
import { RankingStates } from "./ranking"
import { RatingStates } from "./rating"
import { RecordStates } from "./record"
import { RichTextStates } from "./rich-text"
import { RollingNumberStates } from "./rolling-number"
import { ScrollAreaStates } from "./scroll-area"
import { SavedViewsStates } from "./saved-views"
import { SegmentedControlStates } from "./segmented-control"
import { SeparatorStates } from "./separator"
import { SessionEndStates } from "./session-end"
import { ShortcutListStates } from "./shortcut-list"
import { SidebarStates } from "./sidebar"
import { SliderStates } from "./slider"
import { SourcedAnswerStates } from "./sourced-answer"
import { SplitButtonStates } from "./split-button"
import { StepperStates } from "./stepper"
import { StepsLeftStates } from "./steps-left"
import { SuggestionsStates } from "./suggestions"
import { TargetStates } from "./target"
import { TagListStates } from "./tag-list"
import { TimeFieldStates } from "./time-field"
import { TimeLeftStates } from "./time-left"
import { TimelineStates } from "./timeline"
import { ToggleGroupStates } from "./toggle-group"
import { TreeListStates } from "./tree-list"
import { TrendStates } from "./trend"
import { TrendCellStates } from "./trend-cell"
import { UnfoldStates } from "./unfold"
import { ValuesInputStates } from "./values-input"
import { VersionsStates } from "./versions"
import { WhoIsHereStates } from "./who-is-here"
import { WorkPlanStates } from "./work-plan"
import { SettingsListStates } from "./settings-list"
import { SortListStates } from "./sort-list"
import { SplitViewStates } from "./split-view"
import { TabBarStates } from "./tab-bar"
import { PartsStates } from "./parts"
import { CompareLinesStates } from "./compare-lines"
import { YearDaysStates } from "./year-days"
import { LineItemsStates } from "./line-items"
import { CertaintyStates } from "./certainty"
import { AskTemplateStates } from "./ask-template"
import { PhoneFieldStates } from "./phone-field"
import { UnitFieldStates } from "./unit-field"
import { LevelSelectStates } from "./level-select"
import { ColorFieldStates } from "./color-field"
import { PanesStates } from "./panes"
import { StripStates } from "./strip"
import { QrCodeStates } from "./qr-code"
import { TimeZonesStates } from "./time-zones"
import { ServiceHealthStates } from "./service-health"
import { DataTreeStates } from "./data-tree"
import { ChecklistStates } from "./checklist"
import { PlanChoiceStates } from "./plan-choice"
import { ReadByStates } from "./read-by"

/** Every state of a component side by side, with short or with long Turkish text. */
export const states: Record<string, ComponentType<{ long: boolean; arabic?: boolean }>> = {
  accordion: AccordionStates,
  "agent-run": AgentRunStates,
  "app-frame": AppFrameStates,
  avatar: AvatarStates,
  badge: BadgeStates,
  blocked: BlockedStates,
  chart: ChartStates,
  "code-view": CodeViewStates,
  "context-menu": ContextMenuStates,
  "copy-value": CopyValueStates,
  "data-table": DataTableStates,
  "date-range": DateRangeStates,
  "decision-card": DecisionCardStates,
  difference: DifferenceStates,
  editor: EditorStates,
  export: ExportStates,
  "field-origin": FieldOriginStates,
  "file-list": FileListStates,
  "file-upload": FileUploadStates,
  "filter-bar": FilterBarStates,
  "form-section": FormSectionStates,
  handoff: HandoffStates,
  "hover-details": HoverDetailsStates,
  indicators: IndicatorsStates,
  "item-list": ItemListStates,
  "masked-input": MaskedInputStates,
  "media-view": MediaViewStates,
  mention: MentionStates,
  "money-field": MoneyFieldStates,
  "month-picker": MonthPickerStates,
  notice: NoticeStates,
  "number-field": NumberFieldStates,
  "page-header": PageHeaderStates,
  "people-picker": PeoplePickerStates,
  "picture-cards": PictureCardsStates,
  progress: ProgressStates,
  "one-time-code": OneTimeCodeStates,
  password: PasswordStates,
  "prompt-area": PromptAreaStates,
  ranking: RankingStates,
  rating: RatingStates,
  record: RecordStates,
  "rich-text": RichTextStates,
  "rolling-number": RollingNumberStates,
  "scroll-area": ScrollAreaStates,
  "saved-views": SavedViewsStates,
  "segmented-control": SegmentedControlStates,
  separator: SeparatorStates,
  "session-end": SessionEndStates,
  "shortcut-list": ShortcutListStates,
  sidebar: SidebarStates,
  slider: SliderStates,
  "sourced-answer": SourcedAnswerStates,
  "split-button": SplitButtonStates,
  stepper: StepperStates,
  "steps-left": StepsLeftStates,
  suggestions: SuggestionsStates,
  target: TargetStates,
  "tag-list": TagListStates,
  "time-field": TimeFieldStates,
  "time-left": TimeLeftStates,
  timeline: TimelineStates,
  "toggle-group": ToggleGroupStates,
  "tree-list": TreeListStates,
  trend: TrendStates,
  "trend-cell": TrendCellStates,
  unfold: UnfoldStates,
  "values-input": ValuesInputStates,
  versions: VersionsStates,
  "who-is-here": WhoIsHereStates,
  "work-plan": WorkPlanStates,
  "settings-list": SettingsListStates,
  "sort-list": SortListStates,
  "split-view": SplitViewStates,
  "tab-bar": TabBarStates,
  parts: PartsStates,
  "compare-lines": CompareLinesStates,
  "year-days": YearDaysStates,
  "line-items": LineItemsStates,
  certainty: CertaintyStates,
  "ask-template": AskTemplateStates,
  "phone-field": PhoneFieldStates,
  "unit-field": UnitFieldStates,
  "level-select": LevelSelectStates,
  "color-field": ColorFieldStates,
  panes: PanesStates,
  strip: StripStates,
  "qr-code": QrCodeStates,
  "time-zones": TimeZonesStates,
  "service-health": ServiceHealthStates,
  "data-tree": DataTreeStates,
  checklist: ChecklistStates,
  "plan-choice": PlanChoiceStates,
  "read-by": ReadByStates,
}
