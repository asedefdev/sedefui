/** Made up invoices, as a company of some size has them: many small ones, few large ones. */
export interface Invoice {
  id: string
  supplier: string
  country: string
  area: string
  state: string
  owner: string
  amount: number
  /** Days from today, 28 December 2026. Before it is negative. */
  due: number
  month: string
}
export const suppliers = [
  ["Marmara Seramik", "Türkiye"],
  ["Anadolu Lojistik", "Türkiye"],
  ["Ege Ambalaj", "Türkiye"],
  ["Nordwerk Metall", "Germany"],
  ["Hansa Spedition", "Germany"],
  ["Rhein Chemie Handel", "Germany"],
  ["Atelier Lumen", "France"],
  ["Loire Emballages", "France"],
  ["Tamega Têxtil", "Portugal"],
  ["Douro Vidros", "Portugal"],
  ["Gulf Bearings", "UAE"],
  ["Al Noor Trading", "UAE"],
] as const
export const areas = ["Production", "Logistics", "Facilities", "IT", "Marketing"]
export const states = ["Open", "Approved", "Paid", "Disputed"]
export const owners = ["Deniz Kaya", "Lena Vogt", "Omar Haddad", "Inês Duarte", "Ada Yılmaz"]
export const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** The same numbers every time, so that a page looks the same on the server and in the browser. */
function dice(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 2 ** 32
  }
}
export function makeInvoices(many: number, seed = 7): Invoice[] {
  const roll = dice(seed)
  const pick = <T>(from: readonly T[]) => from[Math.floor(roll() ** 1.4 * from.length)]!
  return Array.from({ length: many }, (_, index) => {
    const [supplier, country] = pick(suppliers)
    return {
      id: `INV-${20480 + index}`,
      supplier,
      country,
      area: pick(areas),
      state: roll() < 0.55 ? "Paid" : pick(states),
      owner: pick(owners),
      amount: Math.round(90 + 1400 * Math.exp(roll() * 4.6)),
      due: Math.floor(roll() * 120) - 40,
      month: months[Math.floor(roll() * 6)]!,
    }
  })
}
export const count = (number: number) => number.toLocaleString("en-GB")
export const euro: Intl.NumberFormatOptions = { style: "currency", currency: "EUR", maximumFractionDigits: 0 }
