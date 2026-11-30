/**
 * v-motion presets replacing the source's CSS `animate-fade-up` entrance.
 *
 *   <div v-motion v-bind="fadeUp(index * 40)">
 *
 * Infinite loops (spin, pulse, shimmer, blink) stay CSS animations; v-motion is for entrances.
 */
export const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 500, delay, ease: 'easeOut' } },
})

export const fadeIn = (delay = 0) => ({
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 400, delay, ease: 'easeOut' } },
})
