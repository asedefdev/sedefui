/** Waits for running animations, because axe and layout checks need the final state. Those that never end, such as the light of a wait, do not count. */
export const settle = () =>
  Promise.all(
    document
      .getAnimations()
      .filter(({ effect }) => effect?.getComputedTiming().iterations !== Infinity)
      .map((animation) => animation.finished.catch(() => {})),
  )
