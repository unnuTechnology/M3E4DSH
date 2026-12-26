/**
 * Expressive text-update animations for host-owned text (tool call rows, model
 * assistant Markdown output, collapsed thinking summaries, turn status text).
 *
 * STRICTLY NON-DESTRUCTIVE: this module only calls element.animate() and reads
 * textContent. It never adds, removes, moves, or replaces React DOM nodes or Text
 * nodes, so React reconciliation (`removeChild`, `insertBefore`, `.data`) is never
 * disturbed.
 */
import { springEasing } from '@m3e/web/core'

let CACHED_FLOAT_EASE = null
function spatialSpringEasing() {
  if (CACHED_FLOAT_EASE) return CACHED_FLOAT_EASE
  try {
    CACHED_FLOAT_EASE = springEasing(0.58, 760, 480)
  } catch {
    CACHED_FLOAT_EASE = 'cubic-bezier(0.34, 1.45, 0.64, 1)'
  }
  return CACHED_FLOAT_EASE
}

function prefersReducedMotion() {
  try { return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true } catch { return false }
}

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

export function installTextUpdateAnimations({ getSettings }) {
  const lastText = new WeakMap()
  const lastAnimAt = new WeakMap()
  const dirty = new Map() // el -> kind
  const lastBatchCountAt = { t: 0, count: 0 }
  let scheduled = false
  let disposed = false

  const animateEl = (el, kind) => {
    if (!isInViewport(el) || prefersReducedMotion()) return
    const now = performance.now()
    const prevAt = lastAnimAt.get(el) || 0
    if (now - prevAt < 140) return
    lastAnimAt.set(el, now)

    const quietGap = now - prevAt > 380
    if (typeof el.animate !== 'function') return

    if (kind === 'summary') {
      // Collapsed single-line summaries: blur + opacity only (no vertical shift,
      // so neighboring rows can never overlap).
      el.animate(
        [
          { opacity: quietGap ? 0.25 : 0.55, filter: quietGap ? 'blur(4px)' : 'blur(2px)' },
          { opacity: 1, filter: 'blur(0px)' },
        ],
        { duration: quietGap ? 360 : 260, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
      )
      return
    }

    // Tool titles/summaries & model paragraphs: spatial float-up with spring + effects fade/blur.
    const y0 = kind === 'tool-summary' ? (quietGap ? '0.24em' : '0.14em') : (quietGap ? '0.34em' : '0.16em')
    const blur0 = quietGap ? 'blur(5px)' : 'blur(2.5px)'
    const op0 = quietGap ? 0.2 : 0.55
    el.animate(
      [
        { transform: `translateY(${y0})` },
        { transform: 'translateY(0em)' },
      ],
      { duration: quietGap ? 520 : 420, easing: spatialSpringEasing() },
    )
    el.animate(
      [{ opacity: op0 }, { opacity: 1 }],
      { duration: 210, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
    )
    el.animate(
      [{ filter: blur0 }, { filter: 'blur(0px)' }],
      { duration: 290, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
    )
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
  // Seed baseline text for existing tool/markdown blocks lazily on first sight during scroll? No:
  // unseen existing elements have prev === undefined, which only animates in small bursts (<=10),
  // and only if they are in viewport and text-carrying. To avoid animating on history scroll,
  // also guard on rapid scroll activity:
  let lastScrollAt = 0
  const onScroll = () => { lastScrollAt = performance.now() }
  window.addEventListener('scroll', onScroll, { passive: true, capture: true })
  const interval = setInterval(() => {
    // After scrolling, refresh baselines of visible candidates without animating.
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
