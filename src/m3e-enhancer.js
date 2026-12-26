/**
 * Non-destructive enhancements for DSH's built-in React components:
 * - Busy spinners & running indicators get M3E <m3e-loading-indicator> overlays
 *   (real shape-morphing spring indicator, original node only hidden with display:none).
 * - General settings rows are tagged as M3 segmented List items (first/middle/last).
 * - Native inputs & dropdown selector buttons receive M3 text-field / select classes.
 * Every change is recorded and restored on disable/dispose.
 */
export function installNativeEnhancer({ getSettings }) {
  const spinners = new Map() // hidden target -> { slot, ind, origDisplay }
  const segTagged = new Set()
  const inputTagged = new Set()
  const selectTagged = new Set()
  let disposed = false
  let scheduled = false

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
      if (t.closest('[data-composer-card]')) continue // keep composer primary stop button clear
      const rect = t.getBoundingClientRect()
      const size = Math.max(16, Math.min(28, Math.round(rect.width || 18)))
      const origDisplay = t.style.display || ''
      t.style.display = 'none'

      const slot = document.createElement('span')
      slot.className = 'm3e4dsh-busy-slot'
      slot.setAttribute('aria-hidden', 'true')
      slot.style.width = `${size}px`
      slot.style.height = `${size}px`
      const ind = document.createElement('m3e-loading-indicator')
      ind.style.setProperty('--m3e-loading-indicator-active-indicator-size', `${size}px`)
      ind.style.width = `${size}px`
      slot.appendChild(ind)
      if (t.parentNode) t.after(slot)
      spinners.set(t, { slot, ind, origDisplay })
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
      // DSH wraps all general item contributions inside ONE display:contents slot container;
      // each contribution is a direct element child of that holder.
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
    for (const el of inputTagged) el.removeAttribute('data-m3e4dsh-input')
    inputTagged.clear()
    for (const el of selectTagged) el.removeAttribute('data-m3e4dsh-select-btn')
    selectTagged.clear()
  }

  const syncInputsAndSelects = () => {
    clearInputSelectTags()
    for (const input of document.querySelectorAll('input, textarea')) {
      if (input.closest('[data-composer-card]') || input.closest('.m3e4dsh-page')) continue
      const type = (input.getAttribute('type') || 'text').toLowerCase()
      if (['hidden', 'file', 'checkbox', 'radio', 'color', 'range', 'submit', 'button'].includes(type)) continue
      if (input.offsetParent === null) continue
      input.setAttribute('data-m3e4dsh-input', 'true')
      inputTagged.add(input)
    }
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
    syncSpinners(s.enabled && s.shapeMorph)
    if (s.enabled) {
      syncSegmentedLists()
      syncInputsAndSelects()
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

  sweep()
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type !== 'childList') continue
      if (m.target && m.target.closest && (m.target.closest('.m3e4dsh-busy-slot') || m.target.closest('.m3e4dsh-think-badge'))) continue
      schedule()
      return
    }
  })
  obs.observe(document.body, { childList: true, subtree: true })
  const interval = setInterval(schedule, 1200)

  return () => {
    disposed = true
    obs.disconnect()
    clearInterval(interval)
    restoreSpinners()
    clearSegTags()
    clearInputSelectTags()
  }
}
