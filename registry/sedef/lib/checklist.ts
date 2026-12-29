/** What can be asked for besides the answer. */
export type ChecklistNeed = "photo" | "note"
/** One of the answers there are. */
export interface ChecklistAnswer {
  id: string
  /** One or two words, such as "Fits" or "Not here". */
  name: string
  /** Something is not as it should be. Its plate is dark, and what has to be done opens. */
  isBad?: boolean
  /** What has to come with this answer. */
  needs?: ChecklistNeed[]
}
/** A question that is answered on the spot. */
export interface ChecklistItem {
  id: string
  question: string
  /** Helps to answer it, such as "At least 120 lux at the gate". */
  note?: string
  /** Its own answers. Without them, it has those of the list. */
  answers?: ChecklistAnswer[]
  /** A number is written in place of an answer. One outside of min and max is not as it should be. */
  number?: { format?: Intl.NumberFormatOptions; min?: number; max?: number; needs?: ChecklistNeed[] }
  /** What has to come with every answer. */
  needs?: ChecklistNeed[]
  /** What has to be done when it is not as it should be. */
  todo?: string
  /** Questions with the same section stand under it. */
  section?: string
}
/** What was answered. The app adds who and when. */
export interface ChecklistEntry {
  /** The id of the answer. */
  answer?: string
  number?: number | null
  note?: string
  photos?: { id: string; name: string; src: string }[]
  /** Who answered, as short as it can be, such as "Selin". */
  by?: string
  /** When, in words, such as "09:42". */
  at?: string
  /** It is only on this device so far. */
  isUnsent?: boolean
}

/** What is still missing in one question, and whether something is not as it should be. */
export function lookAt(item: ChecklistItem, answers: ChecklistAnswer[], entry: ChecklistEntry | undefined = {}) {
  const chosen = item.number ? undefined : (item.answers ?? answers).find(({ id }) => id === entry.answer)
  const number = item.number && typeof entry.number === "number" ? entry.number : undefined
  const isAnswered = chosen !== undefined || number !== undefined
  const isBad =
    chosen?.isBad === true ||
    (number !== undefined && (number < (item.number?.min ?? -Infinity) || number > (item.number?.max ?? Infinity)))
  const needs = new Set([...(item.needs ?? []), ...((item.number ? isBad && item.number.needs : chosen?.needs) || [])])
  const missing = [...needs].filter((need) => (need === "photo" ? !entry.photos?.length : !entry.note?.trim()))
  return { isAnswered, isBad, missing: isAnswered ? missing : [] }
}
/** The questions without an answer, and those where something still has to come. */
export const openItems = (items: ChecklistItem[], answers: ChecklistAnswer[], value: Record<string, ChecklistEntry>) =>
  items.filter((item) => {
    const { isAnswered, missing } = lookAt(item, answers, value[item.id])
    return !isAnswered || missing.length > 0
  })
