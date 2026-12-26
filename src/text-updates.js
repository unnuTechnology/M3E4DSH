/**
 * Expressive text-update animations for host-owned text (tool call rows, model
 * assistant Markdown output, collapsed thinking summaries, turn status text) and
 * for user message bubbles.
 *
 * STRICTLY NON-DESTRUCTIVE: this module only calls element.animate() and reads
 * textContent. It never adds, removes, moves, or replaces React DOM nodes or Text
 * nodes, so React reconciliation (`removeChild`, `insertBefore`, `.data`) is never
 * disturbed.
 *
 * Every animation uses the shared Material 3 Expressive springs from
 * `expressive-motion.js`, so tool-call rows and reasoning characters share one
 * physics instead of ad-hoc curves.
 */
import { animateTextIn, animateBlockIn, prefersReducedMotion } from './expressive-motion.js'

const SKIP_ANCESTOR = 'pre, .md-code-block, .m3e4dsh-page, [contenteditable="true"], code, .m3e4dsh-think'

function isInViewport(el) {
  try {
    if (!el.isConnected || el.getClientRects().length === 0) return false
    const r = el.getBoundingClientRect()
    if (r.width <= 0 || r.height <= 0) return false
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return false
    return true
  } catch {
    return false
  }
}

/** Find the nearest meaningful text carrier element for a mutation. */
function findCarrier(node) {
  let el = node.nodeType === 3 ? node.parentElement : node
  if (!el || el.nodeType !== 1) return null
  if (el.closest(SKIP_ANCESTOR)) return null

  // Inside tool rows: title or summary text carriers.
  const toolRow = el.closest('[data-tool], [data-variant="think"]')
  if (toolRow) {
    if (el.closest('.lcKema_summaryText')) return { el: el.closest('.lcKema_summaryText'), kind: 'summary' }
    const title = el.closest('span[class*="_title"]')
    if (title && toolRow.contains(title)) return { el: title, kind: 'title' }
    const sumText = el.closest('[class*="_summaryText"]')
    if (sumText && toolRow.contains(sumText)) return { el: sumText, kind: 'tool-summary' }
    // Fallback: nearest inline span directly holding the changed text.
    if (el.tagName === 'SPAN' && el.children.length <= 2) return { el, kind: 'tool-summary' }
    return null
  }

  // Inside Markdown blocks (model text output).
  const md = el.closest('div[class*="_markdown_"]')
  if (md) {
    if (md.getAttribute('data-markdown-variant') === 'compact') return null // reasoning handled by React CharSpan
    const block = el.closest('p, li, h1, h2, h3, h4, blockquote')
    if (block && md.contains(block) && !block.querySelector('img, pre, table')) {
      return { el: block, kind: 'body' }
    }
    return null
  }
  return null
}

/** A tool-call / disclosure row that should animate in as a whole block. */
function isRowAppearance(el) {
  return Boolean(el?.matches?.('[data-tool], [data-variant="think"] [data-disclosure-row], [data-disclosure-row]'))
}

export function installTextUpdateAnimations({ getSettings }) {
  const lastText = new WeakMap()
  const lastAnimAt = new WeakMap()
  const dirty = new Map() // el -> kind
  const animatedRows = new WeakSet()
  const animatedBubbles = new WeakSet()
  const lastBatchCountAt = { t: 0, count: 0 }
  let stagger = 0
  let scheduled = false
  let disposed = false

  const nextStagger = () => {
    const value = stagger
    stagger = (stagger + 1) % 200
    return value
  }

  const animateEl = (el, kind) => {
    if (!isInViewport(el) || prefersReducedMotion()) return
    const now = performance.now()
    const prevAt = lastAnimAt.get(el) || 0
    // Keep the wave gentle: never re-trigger faster than the spring settles.
    if (now - prevAt < 220) return
    lastAnimAt.set(el, now)

    // Unified expressive entrance for every carrier kind: float up + fade + blur
    // on Material springs. `summary` rows keep the same physics; the smaller
    // stagger keeps streamed tool text from reading as a rushed blur.
    animateTextIn(el, { delay: Math.min(nextStagger() * 14, 80) })
  }

  const animateRowIn = (el) => {
    if (!el || animatedRows.has(el) || !isInViewport(el) || prefersReducedMotion()) return
    animatedRows.add(el)
    animateBlockIn(el, { delay: Math.min(nextStagger() * 16, 80) })
  }

  const animateBubbleIn = (el) => {
    if (!el || animatedBubbles.has(el) || !isInViewport(el) || prefersReducedMotion()) return
    animatedBubbles.add(el)
    animateBlockIn(el, { translate: '0.45em' })
  }

  const flush = () => {
    scheduled = false
    if (disposed) return
    const s = getSettings()
    if (!s.enabled || !s.thinkAnim) { dirty.clear(); return }
    if (document.visibilityState !== 'visible') { dirty.clear(); return }

    const entries = [...dirty.entries()]
    dirty.clear()
    const now = performance.now()
    if (now - lastBatchCountAt.t > 120) {
      lastBatchCountAt.t = now
      lastBatchCountAt.count = 0
    }
    lastBatchCountAt.count += entries.length
    // Bulk mount / history load guard: never animate mass DOM insertion.
    if (lastBatchCountAt.count > 28) return

    for (const [el, kind] of entries) {
      if (!el.isConnected) continue
      const cur = el.textContent || ''
      const prev = lastText.get(el)
      lastText.set(el, cur)
      if (prev === undefined) {
        // Only animate brand-new text blocks during active streaming bursts (few per window).
        if (lastBatchCountAt.count <= 10 && isInViewport(el) && cur.trim().length > 0) {
          animateEl(el, kind)
        }
        continue
      }
      if (prev !== cur) animateEl(el, kind)
    }
  }

  const scheduleFlush = () => {
    if (scheduled || disposed) return
    scheduled = true
    requestAnimationFrame(flush)
  }

  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.target && m.target.closest && m.target.closest('.m3e4dsh-page, .m3e4dsh-think')) continue
      const s = getSettings()
      const motionOn = s.enabled && s.thinkAnim
      // User message bubbles and tool rows animate in on mount.
      if (motionOn && m.type === 'childList') {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue
          if (n.matches?.('[data-message-bubble]')) animateBubbleIn(n)
          if (n.querySelectorAll) {
            for (const bubble of n.querySelectorAll('[data-message-bubble]')) animateBubbleIn(bubble)
          }
          if (isRowAppearance(n)) animateRowIn(n)
          if (n.querySelectorAll) {
            for (const row of n.querySelectorAll('[data-disclosure-row], [data-tool]')) animateRowIn(row)
          }
        }
      }
      // Gather carriers from characterData target and addedNodes.
      const roots = []
      if (m.type === 'characterData') roots.push(m.target)
      else if (m.addedNodes) for (const n of m.addedNodes) roots.push(n)
      else continue

      for (const r of roots) {
        if (r.nodeType === 3) {
          const c = findCarrier(r)
          if (c && !dirty.has(c.el)) dirty.set(c.el, c.kind)
        } else if (r.nodeType === 1) {
          const el = r
          // If element itself is a text carrier, record it; also collect nested carriers.
          const selfC = findCarrier(el)
          if (selfC && !dirty.has(selfC.el)) dirty.set(selfC.el, selfC.kind)
          if (el.querySelectorAll) {
            for (const sub of el.querySelectorAll('p, li, span[class*="_title"], span[class*="_summaryText"]')) {
              if (sub.closest(SKIP_ANCESTOR)) continue
              const c = findCarrier(sub)
              if (c && !dirty.has(c.el)) dirty.set(c.el, c.kind)
            }
          }
        }
      }
    }
    if (dirty.size > 0) scheduleFlush()
  })

  obs.observe(document.body, { childList: true, subtree: true, characterData: true })
  // Guard against animating on history scroll: refresh baselines without animating.
  let lastScrollAt = 0
  const onScroll = () => { lastScrollAt = performance.now() }
  window.addEventListener('scroll', onScroll, { passive: true, capture: true })
  const interval = setInterval(() => {
    if (performance.now() - lastScrollAt < 250) {
      dirty.clear()
      lastBatchCountAt.count = 999
    }
  }, 200)

  return () => {
    disposed = true
    obs.disconnect()
    clearInterval(interval)
    window.removeEventListener('scroll', onScroll, true)
  }
}
