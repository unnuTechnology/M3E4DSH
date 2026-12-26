/**
 * Generates src/generated/material-icons.js: vector Material Symbols artwork for
 * every DSH icon sprite symbol id (`dsw-icon-*`), extracted offline with fontkit
 * from the Material Symbols Rounded font.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { GLYPH_TO_MATERIAL_SYMBOL } from './material-symbols-map.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const FONT_PATH = path.resolve(ROOT, 'vendor/material-symbols/material-symbols-rounded.woff2')
const CACHE_CAS = '/home/macrosmeng/.local/share/pnpm/store/v10/files/dc/42cbee1829b916501070dae2260f77120069ec10788d1b8dbae5dd4d8bafd399be85b52c75b1f13c01fda33cc5d33d8448b545077f0f3750ff4fd8cfa063ea'

function loadFontkit() {
  try { return require('fontkit') } catch { /* fall through to DSH install */ }
  const candidates = [
    process.env.DSH_INSTALL_DIR ? path.join(process.env.DSH_INSTALL_DIR, 'node_modules/fontkit') : '',
    '/home/macrosmeng/.nvm/versions/node/v24.19.0/lib/node_modules/@deepseek-ai/dsh/node_modules/fontkit',
  ].filter(Boolean)
  for (const dir of candidates) {
    try { return require(dir) } catch { /* next */ }
  }
  throw new Error('fontkit not found (install it as a devDependency or run inside DSH environment)')
}

function ensureFont() {
  if (!fs.existsSync(FONT_PATH)) {
    fs.mkdirSync(path.dirname(FONT_PATH), { recursive: true })
    if (fs.existsSync(CACHE_CAS)) fs.copyFileSync(CACHE_CAS, FONT_PATH)
    else throw new Error(`Material Symbols font missing at ${FONT_PATH}`)
  }
  return FONT_PATH
}

function toPathD(glyphPath) {
  const r = (n) => Math.round(n)
  const out = []
  for (const cmd of glyphPath.commands) {
    const a = (cmd.args || []).map(r)
    switch (cmd.command) {
      case 'moveTo': out.push(`M${a[0]} ${-a[1]}`); break
      case 'lineTo': out.push(`L${a[0]} ${-a[1]}`); break
      case 'quadraticCurveTo': out.push(`Q${a[0]} ${a[1] * -1} ${a[2]} ${a[3] * -1}`); break
      case 'bezierCurveTo': out.push(`C${a[0]} ${-a[1]} ${a[2]} ${-a[3]} ${a[4]} ${-a[5]}`); break
      case 'closePath': out.push('Z'); break
      default: break
    }
  }
  return out.join('')
}

export const EXTRA_MATERIAL_NAMES = [
  'palette', 'casino', 'refresh', 'shield', 'view_sidebar', 'open_in_new', 'content_copy',
  'mic', 'send', 'stop', 'auto_awesome', 'psychology', 'stars', 'tune', 'blur_on', 'expand_more',
  'check', 'keyboard_arrow_down', 'arrow_drop_down', 'contrast', 'style', 'widgets', 'animation',
  'push_pin', 'colorize', 'format_paint', 'favorite', 'add_comment', 'schedule', 'search',
  'notifications_active', 'bolt', 'tips_and_updates', 'extension', 'layers', 'category', 'fullscreen', 'fullscreen_exit', 'close', 'download', 'upload', 'more_horiz', 'stop_circle', 'check_circle', 'arrow_forward', 'arrow_back', 'feedback', 'login', 'logout', 'star', 'help', 'chat',
]

export function buildMaterialIcons() {
  const fontkit = loadFontkit()
  const font = fontkit.openSync(ensureFont())
  const glyphNames = Object.keys(GLYPH_TO_MATERIAL_SYMBOL)
  const paths = {}
  const rawBoxes = {}
  for (const glyph of glyphNames) {
    const name = GLYPH_TO_MATERIAL_SYMBOL[glyph]
    const run = font.layout(name)
    if (run.glyphs.length !== 1) throw new Error(`Ligature failed for "${name}" (got ${run.glyphs.length} glyphs)`)
    const d = toPathD(run.glyphs[0].path)
    if (!d) throw new Error(`Empty glyph path for "${name}"`)
    paths[glyph] = d
    rawBoxes[glyph] = run.glyphs[0].path
  }

  // Orientation sanity checks in SVG space (viewBox 0 -960 960 960; larger y is lower on screen):
  // keyboard_arrow_down tip must be at maximum SVG y; keyboard_arrow_up wings at max SVG y.
  const extremeY = (glyphPath) => {
    let minY = Infinity, maxY = -Infinity, xAtMaxY = 0, xAtMinY = 0
    for (const c of glyphPath.commands) {
      const a = c.args || []
      if (c.command === 'closePath' || a.length < 2) continue
      const y = -a[a.length - 1], x = a[a.length - 2]
      if (y > maxY) { maxY = y; xAtMaxY = x }
      if (y < minY) { minY = y; xAtMinY = x }
    }
    return { minY, maxY, xAtMaxY, xAtMinY }
  }
  const downExt = extremeY(rawBoxes['chevron-down-outline'])
  const upExt = extremeY(rawBoxes['chevron-up-outline'])
  if (!(Math.abs(downExt.xAtMaxY - 480) < 120 && Math.abs(upExt.xAtMinY - 480) < 120)) {
    throw new Error(`Icon orientation check failed: down=${JSON.stringify(downExt)}, up=${JSON.stringify(upExt)}`)
  }
  console.log('Orientation check passed: down tip at y=', downExt.maxY, 'up tip at y=', upExt.minY)

  const spriteSymbols = {}
  for (const glyph of glyphNames) {
    const d = paths[glyph]
    const svg = `<svg viewBox="0 -960 960 960" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`
    spriteSymbols[`dsw-icon-${glyph}-regular`] = svg
    spriteSymbols[`dsw-icon-${glyph}-medium`] = svg
  }
  // Non-standard ids observed in the sprite without regular suffix variants.
  spriteSymbols['dsw-icon-sparkle-regular'] = spriteSymbols['dsw-icon-sparkle-regular']
  spriteSymbols['dsw-icon-sparkle-medium'] = spriteSymbols['dsw-icon-sparkle-medium']
  spriteSymbols['dsw-icon-deliver-doc-regular'] = spriteSymbols['dsw-icon-deliver-doc-regular']
  spriteSymbols['dsw-icon-deliver-doc-medium'] = spriteSymbols['dsw-icon-deliver-doc-medium']

  const body = `// Generated by scripts/build-icons.mjs from Material Symbols Rounded — do not edit by hand.
// Material Symbols are licensed under the Apache License 2.0.
export const GLYPH_PATHS = Object.freeze(${JSON.stringify(paths, null, 2)})

export const SPRITE_ICONS = Object.freeze(${JSON.stringify(spriteSymbols, null, 2)})
`
  const named = {}
  for (const name of EXTRA_MATERIAL_NAMES) {
    const run = font.layout(name)
    if (run.glyphs.length !== 1) throw new Error(`Extra Material Symbol "${name}" not found`)
    named[name] = toPathD(run.glyphs[0].path)
  }
  const fullBody = body + `\nexport const MS_PATHS = Object.freeze(${JSON.stringify(named, null, 2)})\n`
  fs.writeFileSync(path.join(ROOT, 'src', 'generated', 'material-icons.js'), fullBody)
  console.log(`Generated Material Symbols icons: ${glyphNames.length} glyph paths, ${Object.keys(spriteSymbols).length} sprite symbols.`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildMaterialIcons()
}
