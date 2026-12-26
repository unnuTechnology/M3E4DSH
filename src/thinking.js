import React, { useEffect, useLayoutEffect, useRef } from 'react'

const h = React.createElement

/**
 * Analytic damped-harmonic oscillator step response, sampled into CSS `linear(...)`
 * easing so Web Animations run exact Material 3 Expressive spring physics.
 */
function buildSpring(dampingRatio = 0.56, stiffness = 760, mass = 1) {
  const omega0 = Math.sqrt(stiffness / mass)
  const zeta = dampingRatio
  const omegaD = zeta < 1 ? omega0 * Math.sqrt(1 - zeta * zeta) : 0
  const pos = (t) => {
    if (t <= 0) return 0
    if (zeta < 1) {
      const env = Math.exp(-zeta * omega0 * t)
      return 1 - env * (Math.cos(omegaD * t) + (zeta * omega0 / omegaD) * Math.sin(omegaD * t))
    }
    return 1 - Math.exp(-omega0 * t) * (1 + omega0 * t)
  }
  let settle = 1.2
  for (let t = 0.08; t <= 2.5; t += 0.004) {
    if (t > 0.16 && Math.abs(1 - pos(t)) < 0.002 && Math.abs(1 - pos(t + 0.03)) < 0.002) {
      settle = t
      break
    }
  }
  const n = 36
  const samples = []
  for (let i = 0; i <= n; i++) {
    samples.push(Math.round(pos((i / n) * settle) * 1000) / 1000)
  }
  return {
    easing: `linear(${samples.join(', ')})`,
    duration: Math.round(settle * 1000),
  }
}

const SPRING_FLOAT = buildSpring(0.56, 760) // spatial float-up with expressive overshoot
const SPRING_SOFT = buildSpring(0.84, 640) // softer spring for block entrances

function prefersReducedMotion() {
  try { return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true } catch { return false }
}

/**
 * One character span owned by React. Animations run ONCE on mount via WAAPI with
 * pure visual effects (no DOM mutation), then finish at natural resting styles so
 * unmounting the span back into plain text later causes zero visual jump.
 */
function CharSpan({ ch }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) return
    // Spatial spring: float up + settle from slight overshoot.
    el.animate(
      [
        { transform: 'translateY(0.45em) scale(0.94)' },
        { transform: 'translateY(0em) scale(1)' },
      ],
      { duration: SPRING_FLOAT.duration, easing: SPRING_FLOAT.easing },
    )
    // Opacity + blur use non-overshooting effects curves and return to natural style.
    el.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 230, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
    )
    el.animate(
      [{ filter: 'blur(5px)' }, { filter: 'blur(0px)' }],
      { duration: 310, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
    )
  }, [])
  return h('span', { ref, className: 'm3e4dsh-ch' }, ch)
}

/**
 * Renders `text` as React elements. Only the trailing `tailSize` characters are
 * split into per-character spans (keyed by their absolute index in `text`); all
 * earlier characters stay plain text, so steady-state DOM is tiny and React owns
 * every node it updates or unmounts.
 */
export function StreamingCharText({ text, tailSize = 120 }) {
  const nodes = []
  const len = text.length
  const tailStart = Math.max(0, len - tailSize)
  if (tailStart > 0) nodes.push(text.slice(0, tailStart))

  let i = tailStart
  while (i < len) {
    const ch = text[i]
    if (/\s/.test(ch)) {
      nodes.push(h(React.Fragment, { key: `s${i}` }, ch))
      i += 1
      continue
    }
    // Group a non-whitespace word so line breaks happen between words, not mid-word.
    let wEnd = i + 1
    while (wEnd < len && !/\s/.test(text[wEnd])) wEnd++
    // For very long tokens (URLs/hashes) allow breaks by capping word span length.
    if (wEnd - i > 36) wEnd = i + 24
    const inner = []
    for (let j = i; j < wEnd; j++) {
      inner.push(j >= tailStart ? h(CharSpan, { key: `c${j}`, ch: text[j] }) : text[j])
    }
    nodes.push(h('span', { key: `w${i}`, className: 'm3e4dsh-w' }, inner))
    i = wEnd
  }
  return h('span', { className: 'm3e4dsh-stream-text' }, nodes)
}

/**
 * Replacement for `conversation.chat.reasoning.body` (official entry has priority 100).
 * When enabled + thinkAnim, renders our own React-owned character-animated view of
 * `text` (preserving untranslated display text per the slot contract); otherwise
 * delegates to the official reasoning Content Factory.
 */
export function createReasoningBody({ getSettings, t }) {
  return function ExpressiveReasoningBody({ text, running, renderFactorySlot }) {
    const settings = getSettings()
    const active = settings.enabled && settings.thinkAnim
    const wrapRef = useRef(null)
    const prevRunning = useRef(running)

    useEffect(() => {
      if (prevRunning.current && !running && wrapRef.current && active && !prefersReducedMotion()) {
        wrapRef.current.animate(
          [
            { filter: 'blur(2px)', transform: 'translateY(-3px)' },
            { filter: 'blur(0px)', transform: 'translateY(0)' },
          ],
          { duration: SPRING_SOFT.duration, easing: SPRING_SOFT.easing },
        )
      }
      prevRunning.current = running
    }, [running, active])

    if (!settings.enabled) {
      // Master switch off: identical to the official DefaultReasoningBody.
      return renderFactorySlot('conversation.chat.reasoning.content', { text, running })
    }

    return h('div', { className: 'm3e4dsh-think', 'data-running': running ? 'true' : 'false', ref: wrapRef }, [
      running && settings.shapeMorph
        ? h('div', { className: 'm3e4dsh-think-status', key: 'status' }, [
            h('span', { className: 'm3e4dsh-think-ind-box', key: 'indbox' }, h('m3e-loading-indicator', { key: 'ind' })),
            h('span', { key: 'label' }, t('thinkingLive')),
          ])
        : null,
      active
        ? h('div', { className: 'm3e4dsh-think-md', key: 'md' },
            h(StreamingCharText, { key: 'stream', text, tailSize: running ? 140 : 0 }))
        : h('div', { className: 'm3e4dsh-think-md', key: 'md-plain' },
            renderFactorySlot('conversation.chat.reasoning.content', { text, running })),
    ])
  }
}
