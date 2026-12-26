/**
 * Shared Material 3 Expressive motion helpers.
 *
 * Every spatial movement uses an Expressive spatial spring (it may overshoot);
 * every color/opacity/blur change uses an effects spring (it never overshoots).
 * The springs are sampled with the same damping/stiffness/duration values the
 * official `@m3e/web` theme publishes, so the physics matches Material 3 rather
 * than an ad-hoc curve.
 */
import { springEasing } from '@m3e/web/core'

/** Expressive default-spatial spring: gentle float-up with a small overshoot. */
export const SPRING_FLOAT = springEasing(0.8, 380, 500)
/** Expressive default-effects spring: fade and blur never overshoot. */
export const SPRING_EFFECTS = springEasing(1, 1600, 200)
/** Expressive slow-spatial spring for larger block entrances. */
export const SPRING_BLOCK = springEasing(0.8, 200, 650)

export const FLOAT_DURATION = 500
export const EFFECTS_DURATION = 200
export const BLUR_DURATION = 300
export const BLOCK_DURATION = 650

/** Maximum per-character stagger so a stream reads as a wave, not a blur. */
export const MAX_STAGGER = 90

export function prefersReducedMotion() {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  } catch {
    return false
  }
}

/**
 * Unified expressive text entrance used by both the reasoning character stream
 * and tool-call row text: float up on the spatial spring while opacity fades and
 * blur dissolves on the effects spring. `delay` staggers characters so the
 * animation reads as a wave instead of a rushed blur.
 *
 * @param {Element} el - Element carrying the text.
 * @param {{ delay?: number }} [options] - Optional stagger delay in milliseconds.
 */
export function animateTextIn(el, { delay = 0 } = {}) {
  if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return
  el.animate(
    [
      { transform: 'translateY(0.34em)', opacity: 0, filter: 'blur(4px)' },
      { transform: 'translateY(0em)', opacity: 1, filter: 'blur(0px)' },
    ],
    { duration: FLOAT_DURATION, easing: SPRING_FLOAT, delay, fill: 'backwards' },
  )
  el.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: EFFECTS_DURATION, easing: SPRING_EFFECTS, delay, fill: 'backwards' },
  )
  el.animate(
    [{ filter: 'blur(4px)' }, { filter: 'blur(0px)' }],
    { duration: BLUR_DURATION, easing: SPRING_EFFECTS, delay, fill: 'backwards' },
  )
}

/**
 * Larger block entrance (dialogs, cards, user bubbles): spatial float-up on the
 * slow-spatial spring with an effects fade and blur dissolve.
 *
 * @param {Element} el - Element to animate in.
 * @param {{ delay?: number, translate?: string }} [options] - Stagger and start offset.
 */
export function animateBlockIn(el, { delay = 0, translate = '0.4em' } = {}) {
  if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return
  el.animate(
    [
      { transform: `translateY(${translate}) scale(0.97)`, opacity: 0, filter: 'blur(3px)' },
      { transform: 'translateY(0em) scale(1)', opacity: 1, filter: 'blur(0px)' },
    ],
    { duration: BLOCK_DURATION, easing: SPRING_BLOCK, delay, fill: 'backwards' },
  )
  el.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: EFFECTS_DURATION, easing: SPRING_EFFECTS, delay, fill: 'backwards' },
  )
  el.animate(
    [{ filter: 'blur(3px)' }, { filter: 'blur(0px)' }],
    { duration: BLUR_DURATION, easing: SPRING_EFFECTS, delay, fill: 'backwards' },
  )
}

/** Monotonic stream counter for per-character stagger waves. */
let streamSequence = 0
export function nextStagger() {
  const value = streamSequence
  streamSequence = (streamSequence + 1) % 2000
  return value
}
