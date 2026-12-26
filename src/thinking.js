import React, { useEffect, useLayoutEffect, useRef } from 'react'
import { animateTextIn, animateBlockIn, nextStagger } from './expressive-motion.js'

const h = React.createElement

/**
 * One character span owned by React. Animations run ONCE on mount via WAAPI with
 * pure visual effects (no DOM mutation), then finish at natural resting styles so
 * unmounting the span back into plain text later causes zero visual jump.
 */
function CharSpan({ ch }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    // Unified expressive entrance: float up + fade + blur on Material springs,
    // staggered so the stream reads as a wave rather than a rushed blur.
    // animateTextIn guards prefers-reduced-motion internally.
    animateTextIn(el, { delay: Math.min(nextStagger() * 12, 90) })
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
    const mounted = useRef(false)

    // Expressive card entrance on first mount, then a gentle settle when the
    // stream stops. Both use the shared Material springs.
    useLayoutEffect(() => {
      if (!mounted.current && active && wrapRef.current) {
        mounted.current = true
        animateBlockIn(wrapRef.current, { translate: '0.3em' })
      }
    }, [active])

    useEffect(() => {
      if (prevRunning.current && !running && wrapRef.current && active) {
        animateBlockIn(wrapRef.current, { translate: '-0.2em' })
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
