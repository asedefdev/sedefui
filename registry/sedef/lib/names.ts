const isJoined = /\p{Script=Arabic}/u

/** The first letters of a name, for where there is no picture of the person. */
export function lettersOf(name: string) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => [...word][0]!)
  // Two Arabic letters would join and read as a word.
  return letters.join(isJoined.test(name) ? "\u200c" : "")
}
/** A text without its case and its accents, so that people find it however they type it. Turkish has two letters i, and either will do. */
export const plainOf = (text: string) =>
  text.normalize("NFD").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i")
