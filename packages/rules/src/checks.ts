import type { CheckDefinition, CheckId } from "./types"

/** What each check says, and how to put right what it finds. */
export const checks: Record<CheckId, CheckDefinition> = {
  "no-raw-values": {
    id: "no-raw-values",
    severity: "error",
    message: "Raw color, size, spacing, radius, shadow or font value used instead of a theme token.",
    fix: "Use a token class such as bg-primary, text-muted-foreground or h-(--control-height).",
  },
  "no-raw-element": {
    id: "no-raw-element",
    severity: "error",
    message: "Raw HTML element used where a Sedef component exists.",
    fix: "Import the matching Sedef component.",
  },
  "icon-button-name": {
    id: "icon-button-name",
    severity: "error",
    message: "Icon-only button has no accessible name.",
    fix: 'Add an aria-label that names the action, for example aria-label={t("delete")}.',
  },
  "field-label": {
    id: "field-label",
    severity: "error",
    message: "Form control has no label.",
    fix: "Wrap the control in a Field with a FieldLabel, or add an aria-label when no visible label fits.",
  },
  "dialog-title": {
    id: "dialog-title",
    severity: "error",
    message: "Dialog or sheet has no title.",
    fix: 'Render the matching title, such as DialogTitle, inside the content. Add className="sr-only" if it must not be visible.',
  },
  "single-primary": {
    id: "single-primary",
    severity: "warning",
    message: "More than one primary button in the same section.",
    fix: 'Keep one default Button and give the others variant="outline", "secondary" or "ghost".',
  },
  "confirm-destructive": {
    id: "confirm-destructive",
    severity: "warning",
    message: "Destructive action runs without a confirmation.",
    fix: "Open an AlertDialog that names what will be lost, and run the action from its AlertDialogAction. For many records at once, use ImpactPreview with ImpactConfirm. If another file already does that, ignore this with a reason.",
  },
  "disabled-reason": {
    id: "disabled-reason",
    severity: "warning",
    message: "Disabled button does not say why.",
    fix: "Wrap it in Blocked, with a BlockedReason that says what is missing and who can change it. While an action runs, pass pending instead.",
  },
  "decision-changes": {
    id: "decision-changes",
    severity: "error",
    message: "The approval does not say what will change.",
    fix: 'Put a DecisionChanges inside it that lists what will be different afterwards, or a DecisionContent with exactly what will be sent. When the agent only asks something, use kind="choose".',
  },
  "impact-reversible": {
    id: "impact-reversible",
    severity: "error",
    message: "The preview does not say whether the change can be undone.",
    fix: "Put an ImpactReversible inside it, with kind yes, until or no, and a sentence that says how or until when.",
  },
  "origin-source": {
    id: "origin-source",
    severity: "error",
    message: "FieldOrigin does not say where the value comes from.",
    fix: "Put a FieldOriginSource inside it that names the source, such as the document and the clause.",
  },
  "run-pause": {
    id: "run-pause",
    severity: "error",
    message: "People can neither pause nor stop this agent.",
    fix: "Pass onPause and onResume to AgentRun, or onStop when the work cannot be held in the middle, and stop the agent on the server when they are called.",
  },
  "prompt-goal": {
    id: "prompt-goal",
    severity: "error",
    message: "The prompt can go to several places and does not say to which.",
    fix: "Put a PromptGoal next to PromptWays that says in words where the message will go, and change it with the choice.",
  },
  "answer-sources": {
    id: "answer-sources",
    severity: "error",
    message: "The answer does not show what it rests on.",
    fix: "Put an AnswerSources inside SourcedAnswer. What rests on no source belongs in AnswerOpinion.",
  },
  "permission-use": {
    id: "permission-use",
    severity: "error",
    message: "The permission does not show how the agent has used it.",
    fix: "Put a PermissionLimit with what the agent did before inside it, or a PermissionUse that says it in words, also when it was never used.",
  },
  "handoff-note": {
    id: "handoff-note",
    severity: "error",
    message: "The handoff does not say what follows from it.",
    fix: "Put a HandoffNote inside it that says what the agent will do, and that the person can take it back. Change it with the terms.",
  },
  "notice-parts": {
    id: "notice-parts",
    severity: "warning",
    message: "The notice leaves a question open.",
    fix: "Say all three: what happened, whom it touches, and what to do, even if that is nothing.",
  },
}
