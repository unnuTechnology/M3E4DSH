import React from 'react'
import { SPRITE_ICONS, MS_PATHS, GLYPH_PATHS } from './generated/material-icons.js'

export const SPRITE_PATHS = {}
for (const [id, svg] of Object.entries(SPRITE_ICONS)) {
  const m = svg.match(/\sd="([^"]+)"/)
  if (m) SPRITE_PATHS[id] = m[1]
}

export function msPath(name) {
  return MS_PATHS[name] || GLYPH_PATHS[name] || MS_PATHS.palette
}

/** Material Symbols icon as inline SVG (works inside React props & shadow-free containers). */
export function MSIcon({ name, size = 20, slot, className, style }) {
  return React.createElement(
    'svg',
    {
      className: className ? `m3e4dsh-ms ${className}` : 'm3e4dsh-ms',
      viewBox: '0 -960 960 960',
      width: size,
      height: size,
      fill: 'currentColor',
      'aria-hidden': 'true',
      focusable: 'false',
      ...(slot ? { slot } : {}),
      style,
    },
    React.createElement('path', { d: msPath(name), fill: 'currentColor' }),
  )
}

const SVG_NS = 'http://www.w3.org/2000/svg'

function buildPathNode(d) {
  const p = document.createElementNS(SVG_NS, 'path')
  p.setAttribute('d', d)
  p.setAttribute('fill', 'currentColor')
  p.setAttribute('stroke', 'none')
  return p
}

const BRAND_VB = /23\.16|26 0 156/

function isSpinningContext(svg, host) {
  const cls = String(svg.getAttribute('class') || '') + ' ' + String(host.className || '')
  if (/spinner|runningWhale|sendingSpinner/i.test(cls)) return true
  if (host.hasAttribute('data-sending') || svg.closest('[data-sending]')) return true
  return false
}

function matchInlineSymbol(svg, host) {
  if (isSpinningContext(svg, host)) return null
  const inMenuItem = host.getAttribute('role') === 'menuitem' || host.getAttribute('role') === 'menuitemradio'
  if (inMenuItem) {
    const txt = (host.textContent || '').trim()
    if (/意见反馈|feedback/i.test(txt)) return svg.dataset.m3e4dshMs === 'feedback' ? 'feedback' : 'feedback'
    if (/退出登录|sign out|log ?out/i.test(txt)) return 'logout'
    if (/^登录$|^sign in$/i.test(txt)) return 'login'
    if (svg.hasAttribute('data-icon')) return null // sprite already Material Symbols
  }
  if (svg.dataset.m3e4dshMs) return svg.dataset.m3e4dshMs
  const vb = svg.getAttribute('viewBox') || ''
  if (BRAND_VB.test(vb)) return null
  if (svg.querySelector('circle, line, rect:not(:only-child)')) {
    // Stop button is the one rect-only icon inside a button; progress rings & spinners are skipped.
    const rects = svg.querySelectorAll('rect')
    if (rects.length === 1 && svg.children.length === 1) {
      const r = rects[0]
      if (Number(r.getAttribute('width')) >= 8) return 'stop'
    }
    return null
  }
  const cls = String(svg.getAttribute('class') || '') + ' ' + String(host.className || '')
  if (/spinner|runningWhale/i.test(cls)) return null

  const aria = (host.getAttribute('aria-label') || host.textContent || '').trim()
  if (/停止|stop generating/i.test(aria)) return 'stop'
  if (/^(访问模式|权限)/.test(aria) || /permission/i.test(cls)) return 'shield'
  if (/退出全屏|exit full/i.test(aria)) return 'fullscreen_exit'
  if (/全屏|fullscreen/i.test(aria)) return 'fullscreen'
  if (/分栏|侧边栏|侧栏|sidebar/i.test(aria)) return 'view_sidebar'
  if (/复制|copy/i.test(aria)) return 'content_copy'
  if (/刷新|重试|refresh|retry/i.test(aria)) return 'refresh'
  if (/下载|download/i.test(aria)) return 'download'
  if (/上传|upload/i.test(aria)) return 'upload'
  if (/关闭|close/i.test(aria)) return 'close'
  if (/更多|more/i.test(aria) && !/视图/.test(aria)) return 'more_horiz'
  if (/意见反馈|feedback/i.test(aria)) return 'feedback'
  if (/退出登录|sign out|logout/i.test(aria)) return 'logout'
  if (/发送|send/i.test(aria) && !/意见反馈/.test(aria)) return 'send'
  if (/语音|麦克风|mic/i.test(aria)) return 'mic'
  if (/新建|new chat/i.test(aria) && !BRAND_VB.test(vb) && vb === '0 0 16 16') return 'add_comment'
  if (/打开|open/i.test(aria) && vb === '0 0 16 16') return 'open_in_new'
  return null
}

export function installMaterialIcons(ctx) {
  const savedSymbols = new Map()
  const savedInline = new Map()
  let disposed = false
  let scheduled = false
  let running = false

  const applySprite = () => {
    for (const sprite of document.querySelectorAll('svg[data-dsh-icon-sprite]')) {
      for (const [id, d] of Object.entries(SPRITE_PATHS)) {
        const sym = sprite.querySelector(`#${CSS.escape(id)}`)
        if (!sym) continue
        const curPath = sym.querySelector(':scope > path')
        if (sym.dataset.m3e4dshMs === '1' && curPath && curPath.getAttribute('d') === d) continue

        if (!savedSymbols.has(sym)) {
          const attrs = {}
          for (const a of ['viewBox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) {
            attrs[a] = sym.getAttribute(a)
          }
          savedSymbols.set(sym, { attrs, innerHTML: sym.innerHTML })
        }
        running = true
        for (const a of ['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) sym.removeAttribute(a)
        sym.setAttribute('viewBox', '0 -960 960 960')
        sym.setAttribute('fill', 'currentColor')
        sym.replaceChildren(buildPathNode(d))
        sym.dataset.m3e4dshMs = '1'
        running = false
      }
    }
  }

  const restoreInlineSvg = (svg) => {
    const rec = savedInline.get(svg)
    if (rec) {
      for (const { el, display } of rec.savedStyles) {
        if (el.style) el.style.display = display
      }
      for (const ourPart of svg.querySelectorAll('[data-m3e4dsh-ms-part]')) ourPart.remove()
      for (const [a, v] of Object.entries(rec.attrs)) {
        if (v === null) svg.removeAttribute(a)
        else svg.setAttribute(a, v)
      }
      savedInline.delete(svg)
    }
    delete svg.dataset.m3e4dshMs
  }

  const applyInline = () => {
    const nodes = document.querySelectorAll('button svg:not([data-icon]), a svg:not([data-icon]), [role="button"] svg:not([data-icon]), [role="menuitem"] svg, [role="menuitemradio"] svg')
    for (const svg of nodes) {
      if (svg.closest('.m3e4dsh-page') || svg.closest('m3e-icon') || svg.classList.contains('m3e4dsh-ms')) continue
      if (svg.closest('[data-slot="settings.section.icon"]')) continue
      const host = svg.closest('button, a, [role="button"]')
      if (!host) continue
      const name = matchInlineSymbol(svg, host)
      if (!name) {
        if (svg.dataset.m3e4dshMs) restoreInlineSvg(svg)
        continue
      }
      const d = msPath(name)
      const cur = svg.querySelector('path[data-m3e4dsh-ms-part]')
      if (svg.dataset.m3e4dshMs === name && cur && cur.getAttribute('d') === d) continue

      running = true
      // Never remove or replace React-owned children: hide them with inline style and
      // append our own <path> alongside them inside the same <svg>.
      if (!savedInline.has(svg)) {
        const originals = [...svg.children].filter((el) => !el.hasAttribute('data-m3e4dsh-ms-part'))
        const savedStyles = originals.map((el) => ({ el, display: el.style.display }))
        savedInline.set(svg, {
          savedStyles,
          attrs: {
            viewBox: svg.getAttribute('viewBox'),
            fill: svg.getAttribute('fill'),
            stroke: svg.getAttribute('stroke'),
            'stroke-width': svg.getAttribute('stroke-width'),
          },
        })
      }
      for (const el of svg.children) {
        if (!el.hasAttribute('data-m3e4dsh-ms-part')) el.style.setProperty('display', 'none', 'important')
      }
      svg.removeAttribute('stroke')
      svg.removeAttribute('stroke-width')
      svg.setAttribute('viewBox', '0 -960 960 960')
      svg.setAttribute('fill', 'currentColor')
      let ourPath = svg.querySelector('path[data-m3e4dsh-ms-part]')
      if (!ourPath) {
        ourPath = buildPathNode(d)
        ourPath.setAttribute('data-m3e4dsh-ms-part', '1')
        svg.appendChild(ourPath)
      } else if (ourPath.getAttribute('d') !== d) {
        ourPath.setAttribute('d', d)
      }
      svg.dataset.m3e4dshMs = name
      running = false
    }
  }

  const run = () => {
    scheduled = false
    if (disposed) return
    applySprite()
    applyInline()
  }

  const schedule = () => {
    if (scheduled || disposed || running) return
    scheduled = true
    requestAnimationFrame(run)
  }

  run()
  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      // Only schedule when host inserted something new or changed a non-ours symbol.
      if (m.type === 'childList') {
        const t = m.target
        if (t instanceof Element && (t.dataset?.m3e4dshMs || t.closest('[data-dsh-icon-sprite]'))) {
          // Symbol content changed (could be host re-applying default icon) — verify in next frame.
          if (t.dataset?.m3e4dshMs && m.target.firstChild?.getAttribute?.('d') === SPRITE_PATHS[t.id]) continue
        }
        schedule()
        return
      }
    }
  })
  obs.observe(document.body, { childList: true, subtree: true })
  const interval = setInterval(schedule, 2000)
  const offTheme = ctx.on('theme/change', schedule)

  return () => {
    disposed = true
    obs.disconnect()
    clearInterval(interval)
    offTheme?.()

    for (const [sym, rec] of savedSymbols) {
      for (const [a, v] of Object.entries(rec.attrs)) {
        if (v === null) sym.removeAttribute(a)
        else sym.setAttribute(a, v)
      }
      sym.innerHTML = rec.innerHTML
      delete sym.dataset.m3e4dshMs
    }
    savedSymbols.clear()

    for (const [svg, rec] of savedInline) {
      for (const { el, display } of rec.savedStyles) {
        if (el.style) el.style.display = display
      }
      for (const ourPart of svg.querySelectorAll('[data-m3e4dsh-ms-part]')) ourPart.remove()
      for (const [a, v] of Object.entries(rec.attrs)) {
        if (v === null) svg.removeAttribute(a)
        else svg.setAttribute(a, v)
      }
      delete svg.dataset.m3e4dshMs
    }
    savedInline.clear()
  }
}
