/** What a plan has of something: a limit, a word, or whether it is there at all. Infinity has no limit. */
export type PlanValue = number | string | boolean
interface Offered {
  id: string
  values: Record<string, PlanValue | undefined>
}

/** What is the same in every plan. It does not help anybody to choose. A plan alone has nothing to be told apart from. */
export const isSameInAll = (plans: Offered[], feature: string) =>
  plans.length > 1 && plans.every((plan) => plan.values[feature] === plans[0]!.values[feature])

/** What somebody uses more of than a plan has. */
export const shortOf = (plan: Offered, usage: Record<string, number>) =>
  Object.keys(usage).filter((feature) => {
    const limit = plan.values[feature]
    return limit === false || limit === undefined || (typeof limit === "number" && limit < usage[feature]!)
  })

/** The first plan that has enough of everything. Plans go from the smallest to the largest. */
export const fitOf = <Plan extends Offered>(plans: Plan[], usage: Record<string, number>): Plan | undefined =>
  plans.find((plan) => shortOf(plan, usage).length === 0)
