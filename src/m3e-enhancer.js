/**
 * Non-destructive M3E enhancements for DSH's built-in React components.
 * Every change is tracked and restored on disable/dispose; React-owned nodes are
 * never removed, moved, or replaced — only hidden via inline display and paired
 * with a sibling M3E component that delegates to the official host control.
 */
export function installNativeEnhancer({ getSettings }) {
  // Busy spinners -> M3E loading indicator overlays
  const spinners = new Map() // target -> { slot, origDisplay }

  // Native switches -> real <m3e-switch> siblings (event delegation to host button)
  const switches = new Map() // nativeBtn -> { slot, sw, origDisplay, label }

  // Segmented list tagging
  const segTagged = new Set()

  // Native text inputs -> inline !important M3 outlined field geometry
  const inputInline = new Map() // input -> { props: Map, orig: Map, wrap: { el, origBorder, origShadow } }

  // Select pill buttons
  const selectTagged = new Set()

  let disposed = false
  let scheduled = false
  let focusedInput = null

  const INPUT_PROPS = ['background-color', 'border', 'border-color', 'border-width', 'border-style', 'border-radius', 'box-shadow', 'outline', 'min-height']

  const applyInputStyle = (input, rec) => {
    const isSearch = /search/i.test(String(input.className)) || input.getAttribute('type') === 'search'
    const focused = focusedInput === input
    const radius = isSearch ? '999px' : 'var(--md-sys-shape-corner-extra-small)'
    const borderColor = focused ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-outline)'
    const borderWidth = focused ? '3px' : '1px'
    const values = {
      'background-color': 'var(--md-sys-color-surface-container-highest)',
      border: `${borderWidth} solid ${borderColor}`,
      'border-radius': radius,
      'box-shadow': 'none',
      outline: 'none',
      'min-height': '42px',
    }
    for (const [k, v] of Object.entries(values)) {
      input.style.setProperty(k, v, 'important')
      // Record the injected priority so restore can replay it exactly.
      rec.prios.set(k, 'important')
    }
    input.setAttribute('data-m3e4dsh-input', 'true')
    if (rec && rec.wrap && rec.wrap.el) {
      rec.wrap.el.style.setProperty('border', 'none', 'important')
      rec.wrap.el.style.setProperty('box-shadow', 'none', 'important')
      rec.wrap.el.style.setProperty('background-color', 'transparent', 'important')
      rec.wrap.prios.border = 'important'
      rec.wrap.prios['box-shadow'] = 'important'
      rec.wrap.prios['background-color'] = 'important'
    }
  }

  const restoreInputStyles = (input, rec) => {
    for (const [k, v] of rec.orig) {
      if (v === null) input.style.removeProperty(k)
      else input.style.setProperty(k, v, rec.prios.get(k) || '')
    }
    // Drop the injected important layer so the original priority wins again.
    for (const k of INPUT_PROPS) {
      if (!rec.orig.has(k)) input.style.removeProperty(k)
    }
    input.removeAttribute('data-m3e4dsh-input')
    if (rec.wrap && rec.wrap.el) {
      for (const [k, v] of Object.entries(rec.wrap.orig)) {
        if (v === null || v === '') rec.wrap.el.style.removeProperty(k)
        else rec.wrap.el.style.setProperty(k, v, rec.wrap.prios[k] || '')
      }
      for (const k of ['border', 'box-shadow', 'background-color']) {
        if (!rec.wrap.orig[k]) rec.wrap.el.style.removeProperty(k)
      }
    }
  }

  const clearInputInline = () => {
    for (const [input, rec] of inputInline) restoreInputStyles(input, rec)
    inputInline.clear()
    focusedInput = null
  }

  const restoreSwitches = () => {
    for (const [btn, rec] of switches) {
      btn.style.display = rec.origDisplay
      rec.slot.remove()
    }
    switches.clear()
  }

  const syncOneSwitch = (btn, rec) => {
    const hostChecked = btn.getAttribute('aria-checked') === 'true'
    const disabled = Boolean(btn.disabled) || btn.getAttribute('aria-disabled') === 'true'
    let targetChecked = hostChecked
    // Hold optimistic state while the host's async settings write is in flight,
    // and roll back to host truth if it settles differently or times out (1.6s).
    if (rec.pending !== null && rec.pending !== undefined) {
      if (hostChecked === rec.pending || Date.now() - rec.pendingAt > 1600) {
        rec.pending = null
      } else {
        targetChecked = rec.pending
      }
    }
    if (rec.sw.checked !== targetChecked) rec.sw.checked = targetChecked
    if (rec.sw.disabled !== disabled) rec.sw.disabled = disabled
    const label = btn.getAttribute('aria-label') || rec.label || ''
    if (label && rec.sw.getAttribute('aria-label') !== label) rec.sw.setAttribute('aria-label', label)
  }

  const syncSwitches = (want) => {
    if (!want) { restoreSwitches(); return }
    for (const btn of document.querySelectorAll('button[role="switch"]')) {
      if (btn.closest('.m3e4dsh-page') || switches.has(btn) || !btn.isConnected) continue
      if (btn.closest('[data-composer-card]')) continue
      const rect = btn.getBoundingClientRect()
      // A just-inserted node may not be laid out yet; only skip nodes that are
      // genuinely hidden, and retry unlaid-out nodes on the next sweep.
      if (rect.width === 0 && rect.height === 0 && btn.offsetParent === null) {
        // Skip permanently hidden switches; sweep will catch them when visible.
        continue
      }
      const slot = document.createElement('span')
      slot.className = 'm3e4dsh-switch-slot'
      const sw = document.createElement('m3e-switch')
      slot.appendChild(sw)

      const origDisplay = btn.style.display || ''
      btn.style.display = 'none'
      if (btn.parentNode) btn.after(slot)

      let rowLabel = ''
      const row = btn.closest('div[class*="_row"]')
      if (row) {
        const titleEl = row.querySelector('[class*="_title"]')
        rowLabel = titleEl ? titleEl.textContent.trim() : ''
      }

      const rec = { slot, sw, origDisplay, label: rowLabel, pending: null, pendingAt: 0 }
      sw.addEventListener('change', () => {
        // Delegate to the official host button so React settings state drives truth.
        if (!btn.isConnected || btn.disabled) return
        rec.pending = sw.checked
        rec.pendingAt = Date.now()
        btn.click()
        // Re-sync optimistic position at short intervals while host write settles.
        const tick = (n) => {
          if (rec.pending === null || n <= 0) { syncOneSwitch(btn, rec); return }
          syncOneSwitch(btn, rec)
          setTimeout(() => tick(n - 1), 150)
        }
        tick(12)
      })
      switches.set(btn, rec)
      syncOneSwitch(btn, rec)
    }

    for (const [btn, rec] of switches) {
      if (!btn.isConnected || btn.closest('.m3e4dsh-page')) {
        btn.style.display = rec.origDisplay
        rec.slot.remove()
        switches.delete(btn)
        continue
      }
      // Re-anchor slot right after native button if React moved the native button.
      if (rec.slot.previousElementSibling !== btn && btn.parentNode) {
        btn.after(rec.slot)
      }
      syncOneSwitch(btn, rec)
    }
  }

  const restoreSpinners = () => {
    for (const [target, rec] of spinners) {
      target.style.display = rec.origDisplay
      rec.slot.remove()
    }
    spinners.clear()
  }

  const syncSpinners = (want) => {
    if (!want) { restoreSpinners(); return }
    for (const t of document.querySelectorAll('svg[class*="_spinner"], .EvIC1a_runningIcon')) {
      if (spinners.has(t) || !t.isConnected || t.closest('.m3e4dsh-page')) continue
      if (t.closest('[data-composer-card]')) continue
      const rect = t.getBoundingClientRect()
      const size = Math.max(16, Math.min(28, Math.round(rect.width || 18)))
      const origDisplay = t.style.display || ''
      t.style.display = 'none'

      const slot = document.createElement('span')
      slot.className = 'm3e4dsh-busy-slot'
      // Preserve the original spinner's accessible name on the replacement.
      const ariaLabel = t.getAttribute('aria-label') || t.getAttribute('title') || ''
      if (ariaLabel) slot.setAttribute('aria-label', ariaLabel)
      else slot.setAttribute('aria-hidden', 'true')
      slot.style.width = `${size}px`
      slot.style.height = `${size}px`
      const ind = document.createElement('m3e-loading-indicator')
      ind.style.setProperty('--m3e-loading-indicator-active-indicator-size', `${size}px`)
      ind.style.width = `${size}px`
      slot.appendChild(ind)
      if (t.parentNode) t.after(slot)
      spinners.set(t, { slot, origDisplay })
    }
    for (const [target, rec] of spinners) {
      if (!target.isConnected || !target.parentNode) {
        target.style.display = rec.origDisplay
        rec.slot.remove()
        spinners.delete(target)
      }
    }
  }

  const clearSegTags = () => {
    for (const el of segTagged) {
      el.removeAttribute('data-m3e4dsh-seg')
      el.removeAttribute('data-m3e4dsh-seg-pos')
    }
    segTagged.clear()
    for (const p of document.querySelectorAll('[data-m3e4dsh-seg-group]')) {
      p.removeAttribute('data-m3e4dsh-seg-group')
    }
  }

  const syncSegmentedLists = () => {
    clearSegTags()
    for (const holder of document.querySelectorAll('div[data-slot="settings.general.item"]')) {
      const visible = [...holder.children].filter(
        (el) => el.nodeType === 1 && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 16,
      )
      if (visible.length < 2) continue
      if (holder.parentElement) holder.parentElement.setAttribute('data-m3e4dsh-seg-group', 'true')
      visible.forEach((el, idx) => {
        const pos = visible.length === 1 ? 'only' : idx === 0 ? 'first' : idx === visible.length - 1 ? 'last' : 'middle'
        el.setAttribute('data-m3e4dsh-seg', 'true')
        el.setAttribute('data-m3e4dsh-seg-pos', pos)
        segTagged.add(el)
      })
    }
  }

  const clearInputSelectTags = () => {
    clearInputInline()
    for (const el of selectTagged) el.removeAttribute('data-m3e4dsh-select-btn')
    selectTagged.clear()
  }

  const syncInputsAndSelects = (want) => {
    if (!want) { clearInputSelectTags(); return }
    const seenInputs = new Set()
    for (const input of document.querySelectorAll('input, textarea')) {
      if (input.closest('[data-composer-card]') || input.closest('.m3e4dsh-page')) continue
      const type = (input.getAttribute('type') || 'text').toLowerCase()
      if (['hidden', 'file', 'checkbox', 'radio', 'color', 'range', 'submit', 'button'].includes(type)) continue
      if (input.getBoundingClientRect().width <= 0) continue
      seenInputs.add(input)
      if (!inputInline.has(input)) {
        const orig = new Map()
        const prios = new Map()
        for (const p of INPUT_PROPS) {
          orig.set(p, input.style.getPropertyValue(p) || null)
          prios.set(p, input.style.getPropertyPriority(p) || '')
        }
        // Clear visible border on immediate wrapper only when wrapper draws a box around input.
        const wrapEl = input.parentElement
        let wrap = null
        if (wrapEl && wrapEl !== document.body) {
          const wcs = getComputedStyle(wrapEl)
          if (parseFloat(wcs.borderTopWidth) > 0 || (wcs.boxShadow && wcs.boxShadow !== 'none')) {
            wrap = {
              el: wrapEl,
              orig: {
                border: wrapEl.style.getPropertyValue('border') || '',
                'box-shadow': wrapEl.style.getPropertyValue('box-shadow') || '',
                'background-color': wrapEl.style.getPropertyValue('background-color') || '',
              },
              prios: {
                border: wrapEl.style.getPropertyPriority('border') || '',
                'box-shadow': wrapEl.style.getPropertyPriority('box-shadow') || '',
                'background-color': wrapEl.style.getPropertyPriority('background-color') || '',
              },
            }
          }
        }
        const rec = { orig, prios, wrap }
        inputInline.set(input, rec)
        applyInputStyle(input, rec)
      } else {
        applyInputStyle(input, inputInline.get(input))
      }
    }
    for (const [input, rec] of inputInline) {
      if (!input.isConnected || !seenInputs.has(input)) {
        restoreInputStyles(input, rec)
        inputInline.delete(input)
      }
    }

    for (const el of selectTagged) el.removeAttribute('data-m3e4dsh-select-btn')
    selectTagged.clear()
    for (const btn of document.querySelectorAll('button[aria-haspopup="menu"]')) {
      if (btn.closest('[data-composer-card]') || btn.closest('.m3e4dsh-page')) continue
      const label = (btn.getAttribute('aria-label') || '').trim()
      const inSettingsRow = Boolean(btn.closest('div[data-slot="settings.general.item"]'))
      const isSelector = /selector|select/i.test(String(btn.className)) && (btn.textContent || '').trim().length > 0
      if (inSettingsRow || (isSelector && label)) {
        btn.setAttribute('data-m3e4dsh-select-btn', 'true')
        selectTagged.add(btn)
      }
    }
  }

  const sweep = () => {
    scheduled = false
    if (disposed) return
    const s = getSettings()
    syncSwitches(s.enabled)
    syncSpinners(s.enabled && s.shapeMorph)
    if (s.enabled) {
      syncSegmentedLists()
      syncInputsAndSelects(true)
    } else {
      clearSegTags()
      clearInputSelectTags()
    }
  }

  const schedule = () => {
    if (scheduled || disposed) return
    scheduled = true
    requestAnimationFrame(sweep)
  }

  const onFocusIn = (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      focusedInput = e.target
      const rec = inputInline.get(e.target)
      if (rec) applyInputStyle(e.target, rec)
    }
  }
  const onFocusOut = (e) => {
    if (focusedInput === e.target) {
      const prev = e.target
      focusedInput = null
      const rec = inputInline.get(prev)
      if (rec) applyInputStyle(prev, rec)
    }
  }
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)

  sweep()
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes') {
        if (m.target && m.target.getAttribute && m.target.getAttribute('role') === 'switch') { schedule(); return }
        continue
      }
      if (m.type !== 'childList') continue
      if (m.target && m.target.closest && (m.target.closest('.m3e4dsh-switch-slot') || m.target.closest('.m3e4dsh-busy-slot'))) continue
      schedule()
      return
    }
  })
  obs.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-checked', 'disabled'],
  })
  const interval = setInterval(schedule, 1200)

  return () => {
    disposed = true
    obs.disconnect()
    clearInterval(interval)
    document.removeEventListener('focusin', onFocusIn)
    document.removeEventListener('focusout', onFocusOut)
    restoreSwitches()
    restoreSpinners()
    clearSegTags()
    clearInputSelectTags()
  }
}
