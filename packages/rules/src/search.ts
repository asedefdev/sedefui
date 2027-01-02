import { loadCatalog } from "./load-catalog"
import { screens } from "./screens"
import type { Tier } from "./types"

/** One answer of the search. A screen is called screen-<name>, as the install command knows it. */
export interface Found {
  name: string
  tier: Tier
  /** One sentence that says what it is, or when it is the right one. */
  why: string
}
const most = 5
const mostScreens = 3
/** What is far behind the best one only costs the reader time. */
const farBehind = 0.33
/** Up to three, somewhat weaker ones are still worth their line: whoever asks may have meant one of them. */
const stillClose = { rank: 3, share: 0.2 }
/** A screen saves the most work, so it may come first with a little less. Much less is enough if somebody asks for a page. */
const screenLead = { part: 1.1, page: 1.8 }

const wordy = new Set(
  "a an the and or of in on at to for from with without by as is are be it its this that these those one some any all my our your their his her you we i me they them who what which how when where there can could should will would do does did has have had need needs want wants use uses using used make makes build create add show shows showing see let lets get gets so if then than not no up out into over about before after while component components ui react".split(
    " ",
  ),
)
/** Somebody who says one of these wants a whole page. They say nothing about which. */
const pageWords = new Set(["page", "screen", "dashboard", "view", "app", "admin", "portal"])

/** A word without its ending, so that "approvals", "approve" and "approving" meet. */
function stem(word: string): string {
  let it = word
  if (it.length > 4) it = it.replace(/ies$/, "y")
  if (it.length > 3) it = it.replace(/([^siu])s$/, "$1")
  if (it.length > 7) it = it.replace(/al$/, "")
  if (it.length > 5) it = it.replace(/ment$/, "")
  if (it.length > 5) it = it.replace(/([a-z]{3,})(ing|ed)$/, "$1").replace(/([b-df-hj-km-np-rtv-z])\1$/, "$1")
  return it.length > 3 ? it.replace(/e$/, "") : it
}
const split = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? []
/** The words that carry the meaning of a text. */
const words = (text: string) => split(text).filter((word) => !wordy.has(word))
const stems = (text: string) => words(text).map(stem)

interface Entry {
  found: Omit<Found, "why">
  isScreen: boolean
  /** What can be said about it, the plainest first. */
  sentences: { text: string; stems: Set<string> }[]
  /** What it is called, each name as its words. Its own names weigh the most, then the others in their order. */
  names: { words: string[]; weight: number }[]
  fields: { weight: number; stems: Set<string> }[]
}

/** The sentences of a text. A very short one, such as "A password.", says too little alone and stays with its neighbor. */
function sentencesOf(text: string): string[] {
  const list: string[] = []
  for (const one of text.split(/(?<=[.!?])\s+/)) {
    const last = list.at(-1)
    if (last !== undefined && (last.length < 50 || one.length < 35)) list[list.length - 1] = `${last} ${one}`
    else list.push(one)
  }
  return list
}
const entry = (
  found: Entry["found"],
  isScreen: boolean,
  { own, called, says, when, rest }: { own: string[]; called: string[]; says: string; when: string[]; rest: string },
): Entry => ({
  found,
  isScreen,
  // What a screen says about itself is meant for its page on the site. When to use it is plainer.
  sentences: (isScreen ? [...when, ...sentencesOf(says)] : [...sentencesOf(says), ...when]).map((text) => ({
    text,
    stems: new Set(stems(text)),
  })),
  names: [
    ...own.map((name) => ({ words: stems(name), weight: 5 })),
    ...called.map((name, rank) => ({ words: stems(name), weight: 4.5 - rank / 100 })),
  ].filter(({ words }) => words.length > 0),
  fields: [
    { weight: 2, stems: new Set(stems(says)) },
    { weight: 1.5, stems: new Set(stems(when.join(" "))) },
    { weight: 0.5, stems: new Set(stems(rest)) },
  ],
})

/** Every item and screen, ready to be searched, and in how many of them a word stands. */
function read() {
  const entries = [
    ...loadCatalog().map(({ name, title, tier, keywords, summary, useWhen, parts }) =>
      entry({ name, tier }, false, {
        own: [name, title],
        called: keywords,
        says: summary,
        when: useWhen,
        rest: parts.map(({ description }) => description).join(" "),
      }),
    ),
    ...screens.map(({ name, short, title, tier, keywords, summary, useWhen, ask }) =>
      entry({ name: `screen-${name}`, tier }, true, {
        own: [name, short],
        called: keywords,
        says: summary,
        when: useWhen,
        rest: `${title} ${ask}`,
      }),
    ),
  ]
  const spread = new Map<string, number>()
  for (const { names, fields } of entries)
    for (const word of new Set([...names.flatMap(({ words }) => words), ...fields.flatMap(({ stems }) => [...stems])]))
      spread.set(word, (spread.get(word) ?? 0) + 1)
  /** A word that stands almost everywhere says little. */
  const rarity = (word: string) => Math.log(1 + entries.length / (spread.get(word) ?? entries.length))
  return { entries, rarity }
}
let index: ReturnType<typeof read> | undefined

/** What fits a need in the words of whoever asks, such as "approve payments" or "date range". At most five, the best first. */
export function search(query: string): Found[] {
  const { entries, rarity } = (index ??= read())
  const said = words(query)
  const isPage = said.some((word) => pageWords.has(word))
  const telling = said.filter((word) => !pageWords.has(word))
  const asked = [...new Set((telling.length > 0 ? telling : said).map(stem))]
  const whole = new Set(said.map(stem))
  const weigh = (list: Iterable<string>) => [...list].reduce((sum, word) => sum + rarity(word), 0)
  const full = weigh(asked)

  const score = ({ isScreen, names, fields }: Entry) => {
    /** How much of a name the question holds. Half of "expense report" is less than all of "expense". */
    const share = (name: string[]) => name.filter((word) => whole.has(word)).length / name.length
    let sum = 0
    const met: string[] = []
    for (const word of asked) {
      const values = [
        ...names
          .filter(({ words }) => words.includes(word))
          .map(({ words, weight }) => weight * (0.5 + share(words) / 2)),
        ...fields.filter(({ stems }) => stems.has(word)).map(({ weight }) => weight),
      ]
      if (values.length === 0) continue
      met.push(word)
      // The best place counts in full and the others a little, so of two with the same name the one that says it more often wins.
      const best = Math.max(...values)
      sum += rarity(word) * (best + 0.1 * (values.reduce((all, one) => all + one, 0) - best))
    }
    if (sum === 0) return 0
    // A name that stands in the question as a whole says more than its words one by one.
    const held = names.filter(({ words }) => share(words) === 1)
    const longest = Math.max(0, ...held.map(({ words, weight }) => (weight / 2) * weigh(new Set(words))))
    const isExact = held.some(({ words }) => asked.every((word) => words.includes(word)))
    const lead = isScreen ? (isPage ? screenLead.page : screenLead.part) : 1
    return lead * (sum + longest + (isExact ? 2 * full : 0)) * (0.4 + (0.6 * weigh(met)) / full)
  }
  const ranked = entries
    .map((one) => ({ one, score: score(one) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
  const extra = new Set(ranked.filter(({ one }) => one.isScreen).slice(mostScreens))

  /** The sentence that answers the question best, and the first one if none does. */
  const why = ({ sentences }: Entry) =>
    sentences.reduce(
      (best, { text, stems }) => {
        const value = weigh(asked.filter((word) => stems.has(word)))
        return value > best.value ? { text, value } : best
      },
      { text: sentences[0]!.text, value: 0 },
    ).text
  return ranked
    .filter((entry) => !extra.has(entry))
    .filter(({ score }, rank) => score >= ranked[0]!.score * (rank < stillClose.rank ? stillClose.share : farBehind))
    .slice(0, most)
    .map(({ one }) => ({ ...one.found, why: why(one) }))
}
