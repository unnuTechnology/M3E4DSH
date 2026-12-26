import {
  argbFromHex,
  hexFromArgb,
  Hct,
  DynamicScheme,
  MaterialDynamicColors,
  TonalPalette,
} from '@material/material-color-utilities'
import { DesignToken, springEasing } from '@m3e/web/core'

export const PACKAGE_ID = 'dsh-m3e4dsh'
export const THEME_LAYER_SOURCE = 'dsh-m3e4dsh'
export const STORAGE_KEY = 'dsh-m3e4dsh.settings.v1'

export const PALETTE_VARIANTS = [
  { id: 'tonal-spot', variant: 2, label: 'Tonal Spot', spec2025: true },
  { id: 'vibrant', variant: 3, label: 'Vibrant', spec2025: true },
  { id: 'expressive', variant: 4, label: 'Expressive', spec2025: true },
  { id: 'fidelity', variant: 5, label: 'Fidelity', spec2025: false },
  { id: 'content', variant: 6, label: 'Content', spec2025: false },
  { id: 'rainbow', variant: 7, label: 'Rainbow', spec2025: false },
  { id: 'fruit-salad', variant: 8, label: 'Fruit Salad', spec2025: false },
  { id: 'neutral', variant: 1, label: 'Neutral', spec2025: true },
  { id: 'monochrome', variant: 0, label: 'Monochrome', spec2025: false },
]

export const CONTRAST_LEVELS = [
  { id: 'standard', value: 0 },
  { id: 'medium', value: 0.5 },
  { id: 'high', value: 1 },
]

export const SEED_PRESETS = [
  '#6750A4', // Material default purple
  '#0061A4', // M3 blue
  '#006874', // Teal
  '#006C4C', // Green
  '#6D5E0F', // Olive
  '#8B4E00', // Amber
  '#984061', // Rose
  '#A3384B', // Raspberry
  '#8C4A60', // Mauve
  '#625B71', // Lavender gray
  '#4A4458', // Slate
  '#5B5F97', // Indigo
]

export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  color: '#6750A4',
  variant: 'tonal-spot',
  contrast: 'standard',
  motion: 'expressive',
  squircle: true,
  strongFocus: false,
  thinkAnim: true,
  shapeMorph: true,
})

const VARIANT_IDS = new Set(PALETTE_VARIANTS.map(v => v.id))
const CONTRAST_IDS = new Set(CONTRAST_LEVELS.map(c => c.id))
const MOTION_IDS = new Set(['expressive', 'standard'])
const HEX6 = /^#[0-9a-fA-F]{6}$/

export function normalizeHexColor(input) {
  if (typeof input !== 'string') return null
  const trimmed = input.trim()
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
  if (HEX6.test(withHash)) return withHash.toUpperCase()
  if (/^#[0-9a-fA-F]{3}$/.test(withHash)) {
    return (`#${withHash[1]}${withHash[1]}${withHash[2]}${withHash[2]}${withHash[3]}${withHash[3]}`).toUpperCase()
  }
  return null
}

export function normalizeSettings(raw) {
  const out = { ...DEFAULT_SETTINGS }
  if (!raw || typeof raw !== 'object') return out
  if (typeof raw.enabled === 'boolean') out.enabled = raw.enabled
  const hex = normalizeHexColor(raw.color)
  if (hex) out.color = hex
  if (VARIANT_IDS.has(raw.variant)) out.variant = raw.variant
  if (CONTRAST_IDS.has(raw.contrast)) out.contrast = raw.contrast
  if (MOTION_IDS.has(raw.motion)) out.motion = raw.motion
  if (typeof raw.squircle === 'boolean') out.squircle = raw.squircle
  if (typeof raw.strongFocus === 'boolean') out.strongFocus = raw.strongFocus
  if (typeof raw.thinkAnim === 'boolean') out.thinkAnim = raw.thinkAnim
  if (typeof raw.shapeMorph === 'boolean') out.shapeMorph = raw.shapeMorph
  return out
}

export function loadSettings() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY)
    return normalizeSettings(raw ? JSON.parse(raw) : undefined)
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage may be unavailable in restricted contexts; in-memory state still works.
  }
}

const pair = (light, dark) => ({ light, dark })
const both = (value) => ({ light: value, dark: value })

function withAlpha(hex, alphaByte) {
  const a = Math.max(0, Math.min(255, Math.round(alphaByte)))
  return `${hex.toLowerCase()}${a.toString(16).padStart(2, '0')}`
}

function unwrapTokens(obj) {
  const out = {}
  for (const value of Object.values(obj)) {
    const str = String(value)
    const match = str.match(/^var\((--[^,]+),\s*([\s\S]+)\)$/)
    if (match) out[match[1]] = match[2].trim()
    else if (value && typeof value === 'object') Object.assign(out, unwrapTokens(value))
  }
  return out
}

const TYPE_SCALE_TOKENS = unwrapTokens(DesignToken.typescale.standard)
const SHAPE_CORNER_TOKENS = unwrapTokens(DesignToken.shape.corner)
const ELEVATION_TOKENS = unwrapTokens(DesignToken.elevation)

const SPRING_PARAMS = {
  expressive: {
    'fast-spatial': { damping: 0.6, stiffness: 800, duration: 350 },
    'default-spatial': { damping: 0.8, stiffness: 380, duration: 500 },
    'slow-spatial': { damping: 0.8, stiffness: 200, duration: 650 },
    'fast-effects': { damping: 1, stiffness: 3800, duration: 150 },
    'default-effects': { damping: 1, stiffness: 1600, duration: 200 },
    'slow-effects': { damping: 1, stiffness: 800, duration: 300 },
  },
  standard: {
    'fast-spatial': { damping: 0.9, stiffness: 1400, duration: 350 },
    'default-spatial': { damping: 0.9, stiffness: 700, duration: 500 },
    'slow-spatial': { damping: 0.9, stiffness: 300, duration: 750 },
    'fast-effects': { damping: 1, stiffness: 3800, duration: 150 },
    'default-effects': { damping: 1, stiffness: 1600, duration: 200 },
    'slow-effects': { damping: 1, stiffness: 800, duration: 300 },
  },
}

const SPRING_CUBIC_FALLBACK = {
  expressive: {
    'fast-spatial': 'cubic-bezier(0.42, 1.67, 0.21, 0.90)',
    'default-spatial': 'cubic-bezier(0.38, 1.21, 0.22, 1.00)',
    'slow-spatial': 'cubic-bezier(0.39, 1.29, 0.35, 0.98)',
    'fast-effects': 'cubic-bezier(0.31, 0.94, 0.34, 1.00)',
    'default-effects': 'cubic-bezier(0.34, 0.80, 0.34, 1.00)',
    'slow-effects': 'cubic-bezier(0.34, 0.88, 0.34, 1.00)',
  },
  standard: {
    'fast-spatial': 'cubic-bezier(0.27, 1.06, 0.18, 1.00)',
    'default-spatial': 'cubic-bezier(0.27, 1.06, 0.18, 1.00)',
    'slow-spatial': 'cubic-bezier(0.27, 1.06, 0.18, 1.00)',
    'fast-effects': 'cubic-bezier(0.31, 0.94, 0.34, 1.00)',
    'default-effects': 'cubic-bezier(0.34, 0.80, 0.34, 1.00)',
    'slow-effects': 'cubic-bezier(0.34, 0.88, 0.34, 1.00)',
  },
}

function supportsLinearEasing() {
  try {
    return typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      && CSS.supports('transition-timing-function', 'linear(0, 1)')
  } catch {
    return false
  }
}

/**
 * Emit the composite Material 3 Expressive spring tokens
 * (`--md-sys-motion-spring-<name>: <duration>ms <easing>`). Stylesheets consume
 * these whole so a spring's easing is never paired with an arbitrary duration.
 */
export function buildSpringTokens(motion, linearSupported = supportsLinearEasing()) {
  const params = SPRING_PARAMS[motion] ?? SPRING_PARAMS.expressive
  const fallback = SPRING_CUBIC_FALLBACK[motion] ?? SPRING_CUBIC_FALLBACK.expressive
  const tokens = {}
  for (const [name, { damping, stiffness, duration }] of Object.entries(params)) {
    const ease = linearSupported
      ? springEasing(damping, stiffness, duration)
      : fallback[name]
    tokens[`--md-sys-motion-spring-${name}`] = both(`${duration}ms ${ease}`)
  }
  return tokens
}

const schemeCache = new Map()

export function getScheme(settings, isDark) {
  const variantEntry = PALETTE_VARIANTS.find(v => v.id === settings.variant) ?? PALETTE_VARIANTS[0]
  const contrastEntry = CONTRAST_LEVELS.find(c => c.id === settings.contrast) ?? CONTRAST_LEVELS[0]
  const key = `${settings.color}|${variantEntry.id}|${contrastEntry.value}|${isDark ? 1 : 0}`
  let scheme = schemeCache.get(key)
  if (!scheme) {
    scheme = new DynamicScheme({
      sourceColorHct: Hct.fromInt(argbFromHex(settings.color)),
      variant: variantEntry.variant,
      contrastLevel: contrastEntry.value,
      isDark,
      specVersion: '2025',
    })
    if (schemeCache.size > 96) schemeCache.clear()
    schemeCache.set(key, scheme)
  }
  return scheme
}

function computeRoles(isDark, settings) {
  const scheme = getScheme(settings, isDark)
  const colors = new MaterialDynamicColors()
  const list = [
    ...colors.allColors,
    colors.surfaceVariant(),
    colors.shadow(),
    colors.scrim(),
    colors.surfaceTint(),
  ]
  for (const extra of ['primaryDim', 'secondaryDim', 'tertiaryDim', 'errorDim']) {
    if (typeof colors[extra] === 'function') {
      const item = colors[extra]()
      if (item) list.push(item)
    }
  }
  const roles = {}
  for (const color of list) {
    if (!color) continue
    const name = color.name.replace(/_/g, '-').toLowerCase()
    if (roles[name]) continue
    roles[name] = hexFromArgb(color.getArgb(scheme))
  }
  // M3 tonal palettes for host status hues that have no dedicated M3 role.
  const green = TonalPalette.fromHueAndChroma(135, 42)
  const amber = TonalPalette.fromHueAndChroma(72, 62)
  if (!isDark) {
    roles.success = hexFromArgb(green.tone(34))
    roles['on-success'] = hexFromArgb(green.tone(100))
    roles['success-container'] = hexFromArgb(green.tone(88))
    roles['on-success-container'] = hexFromArgb(green.tone(18))
    roles['warn'] = hexFromArgb(amber.tone(38))
    roles['warn-label'] = hexFromArgb(amber.tone(30))
    roles['warn-container'] = hexFromArgb(amber.tone(88))
    roles['on-warn-container'] = hexFromArgb(amber.tone(18))
    roles['code-string'] = hexFromArgb(green.tone(30))
  } else {
    roles.success = hexFromArgb(green.tone(78))
    roles['on-success'] = hexFromArgb(green.tone(20))
    roles['success-container'] = hexFromArgb(green.tone(28))
    roles['on-success-container'] = hexFromArgb(green.tone(88))
    roles['warn'] = hexFromArgb(amber.tone(78))
    roles['warn-label'] = hexFromArgb(amber.tone(88))
    roles['warn-container'] = hexFromArgb(amber.tone(30))
    roles['on-warn-container'] = hexFromArgb(amber.tone(90))
    roles['code-string'] = hexFromArgb(green.tone(78))
  }
  return roles
}

function buildRolesPairs(settings) {
  const light = computeRoles(false, settings)
  const dark = computeRoles(true, settings)
  const out = {}
  for (const name of Object.keys(light)) {
    out[`--md-sys-color-${name}`] = pair(light[name], dark[name])
  }
  // State layers: M3 defines these as opacity applied to a role color, so express
  // them as color-mix with the standard 8%/10% opacity rather than a flat color.
  out['--md-sys-color-state-hover'] = pair(
    `color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent)`,
    `color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent)`,
  )
  out['--md-sys-color-state-active'] = pair(
    `color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent)`,
    `color-mix(in srgb, var(--md-sys-color-on-surface) 14%, transparent)`,
  )
  out['--md-sys-color-state-hover-accent'] = pair(
    `color-mix(in srgb, var(--md-sys-color-primary) 8%, transparent)`,
    `color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)`,
  )
  // Invented scrim/border helpers live in the plugin namespace, not the M3 role set.
  out['--m3e4dsh-scrim-soft'] = pair(withAlpha(light.scrim, 0.2 * 255), withAlpha(dark.scrim, 0.3 * 255))
  out['--m3e4dsh-scrim-strong'] = pair(withAlpha(light.scrim, 0.5 * 255), withAlpha(dark.scrim, 0.6 * 255))
  out['--m3e4dsh-scrim-half'] = pair(withAlpha(light.scrim, 0.32 * 255), withAlpha(dark.scrim, 0.5 * 255))
  out['--m3e4dsh-border-faint'] = pair(withAlpha(light['outline-variant'], 0.45 * 255), withAlpha(dark['outline-variant'], 0.4 * 255))
  out['--m3e4dsh-border-soft'] = pair(withAlpha(light.outline, 0.24 * 255), withAlpha(dark.outline, 0.24 * 255))
  out['--m3e4dsh-primary-hover'] = pair(light.primary, dark.primary)
  return { out, light, dark }
}

const r = (name) => both(`var(--md-sys-color-${name})`)
const rm = (name) => both(`var(--m3e4dsh-${name})`)

export function buildOverrideTokens(settings) {
  const { out: tokens, light, dark } = buildRolesPairs(settings)

  // Status and diff semantic aliases map onto tonal families. These are
  // plugin-owned semantics (success/warn are not M3 roles), so they live in the
  // --m3e4dsh-* namespace rather than the --md-sys-color-* role set.
  const semantic = {
    '--m3e4dsh-success': pair(light.success, dark.success),
    '--m3e4dsh-success-soft': pair(light['success-container'], dark['success-container']),
    '--m3e4dsh-warn': pair(light['warn'], dark['warn']),
    '--m3e4dsh-warn-soft': pair(light['warn-container'], dark['warn-container']),
    '--m3e4dsh-warn-label': pair(light['warn-label'], dark['warn-label']),
    '--m3e4dsh-code-string': pair(light['code-string'], dark['code-string']),
  }
  Object.assign(tokens, semantic)

  const ALIASES = {
    '--dsw-alias-bg-base': r('surface'),
    '--dsw-alias-bg-layer-1': r('surface-container-low'),
    '--dsw-alias-bg-layer-2': r('surface-container'),
    '--dsw-alias-bg-layer-3': r('surface-container-high'),
    '--dsw-alias-bg-layer-4': r('surface-container-highest'),
    '--dsw-alias-bg-overlay': r('surface-container-high'),
    '--dsw-alias-bg-module-platform': r('surface-container-low'),
    '--dsw-alias-bg-multi-select': r('surface-container'),
    '--dsw-alias-bg-skeleton': r('surface-container-high'),
    '--dsw-alias-bg-mask-1': rm('scrim-half'),
    '--dsw-alias-bg-mask-2': rm('scrim-soft'),
    '--dsw-alias-bg-mask-3': rm('scrim-strong'),
    '--dsw-alias-bg-mask-drop': pair(withAlpha(light.surface, 0.72 * 255), withAlpha(dark.surface, 0.72 * 255)),
    '--dsw-alias-bg-mask-photo': both('color-mix(in srgb, var(--md-sys-color-scrim) 88%, transparent)'),
    '--dsw-alias-bg-document-preview': r('surface-container-low'),
    '--dsw-alias-bg-document-selection': pair(withAlpha(light.primary, 0.3 * 255), withAlpha(dark.primary, 0.3 * 255)),

    '--dsw-alias-border-l1': r('outline-variant'),
    '--dsw-alias-border-l2': r('outline-variant'),
    '--dsw-alias-border-l3': r('outline-variant'),
    '--dsw-alias-border-l4': r('outline'),
    '--dsw-alias-border-l2-darkmode-thin': rm('border-soft'),
    '--dsw-alias-border-inverted': pair('transparent', withAlpha(dark['inverse-on-surface'], 0.08 * 255)),
    '--dsw-alias-border-inverted2': pair('transparent', withAlpha(dark['inverse-on-surface'], 0.12 * 255)),

    '--dsw-alias-brand-primary': r('primary'),
    '--dsw-alias-brand-primary-invert': r('on-primary'),
    '--dsw-alias-brand-primary-new-colorprimary-new-color': r('primary'),
    '--dsw-alias-brand-text': r('primary'),

    '--dsw-alias-button-primary-fill': r('primary'),
    '--dsw-alias-button-primary-hover': both('color-mix(in srgb, var(--md-sys-color-primary) 92%, var(--md-sys-color-on-primary) 8%)'),
    '--dsw-alias-button-primary-dimmed': r('primary-container'),
    '--dsw-alias-button-info-fill': r('primary'),
    '--dsw-alias-button-info-hover': both('color-mix(in srgb, var(--md-sys-color-primary) 92%, var(--md-sys-color-on-primary) 8%)'),
    '--dsw-alias-button-contrast-fill': r('inverse-surface'),
    '--dsw-alias-button-elevated-fill': r('surface-container-low'),
    '--dsw-alias-button-floating-fill': r('surface-container-lowest'),
    '--dsw-alias-button-floating-hover': r('surface-container-low'),
    '--dsw-alias-button-ghost-active-fill': r('secondary-container'),
    '--dsw-alias-button-ghost-active-hover': r('secondary-container'),
    '--dsw-alias-button-ghost-active-border': r('outline'),
    '--dsw-alias-button-tool-bar-fill': rm('scrim-half'),
    '--dsw-alias-button-tool-bar-fill-invisible': rm('scrim-soft'),
    '--dsw-alias-button-tool-bar-hover': rm('scrim-strong'),

    '--dsw-alias-interactive-bg-hover': r('state-hover'),
    '--dsw-alias-interactive-bg-active': r('state-active'),
    '--dsw-alias-interactive-bg-hover-accent': r('state-hover-accent'),
    '--dsw-alias-interactive-bg-hover-solid': r('surface-container'),
    '--dsw-alias-interactive-bg-hover-danger': pair(withAlpha(light.error, 0.1 * 255), withAlpha(dark.error, 0.1 * 255)),

    '--dsw-alias-label-primary': r('on-surface'),
    '--dsw-alias-label-primary-foreground': r('on-primary'),
    '--dsw-alias-label-primary-inverted': r('inverse-on-surface'),
    '--dsw-alias-label-primary-dimmed': r('on-surface-variant'),
    '--dsw-alias-label-primary-bluish': r('on-surface'),
    '--dsw-alias-label-on-color': r('on-primary'),
    '--dsw-alias-label-secondary': r('on-surface-variant'),
    '--dsw-alias-label-tertiary': r('on-surface-variant'),
    '--dsw-alias-label-caption': r('outline'),
    '--dsw-alias-label-dimmed': r('outline-variant'),
    '--dsw-alias-label-error': r('error'),
    '--dsw-alias-label-document-preview': r('on-surface-variant'),
    '--dsw-alias-label-deep-diving': r('primary'),
    '--dsw-alias-label-deep-diving-shimmer': pair(withAlpha(light.primary, 0.3 * 255), withAlpha(dark.primary, 0.3 * 255)),
    '--dsw-alias-label-shimmer': pair(withAlpha(light['on-surface'], 0.3 * 255), withAlpha(dark['on-surface'], 0.3 * 255)),
    '--dsw-alias-menu-icon': r('on-surface-variant'),
    '--dsw-alias-menu-group-header-fill': r('surface-container-low'),
    '--dsw-alias-link': r('primary'),

    '--dsw-alias-scrollbar-bg-l1': r('outline-variant'),
    '--dsw-alias-scrollbar-bg-l2': r('outline-variant'),
    '--dsw-alias-scrollbar-hover-l1': r('outline'),
    '--dsw-alias-scrollbar-hover-l2': r('outline'),
    '--dsw-alias-switch-thumb': r('surface-container-lowest'),

    '--dsw-alias-toast-bg': r('inverse-surface'),
    '--dsw-alias-toast-label': r('inverse-on-surface'),
    '--dsw-alias-toast-action': r('inverse-primary'),
    '--dsw-alias-tooltip-bg': r('inverse-surface'),
    '--dsw-alias-tooltip-label': r('inverse-on-surface'),
    '--dsw-alias-tooltip-key-bg': both('color-mix(in srgb, var(--md-sys-color-inverse-surface) 82%, var(--md-sys-color-inverse-on-surface) 18%)'),

    '--dsw-alias-hovercard-bg': r('surface-container-low'),
    '--dsw-alias-hovercard-label-primary': r('on-surface'),

    '--dsw-alias-markdown-code-block': r('surface-container-low'),
    '--dsw-alias-markdown-code-block-banner': r('surface-container'),
    '--dsw-alias-markdown-code-segment-selected': r('surface-container-lowest'),
    '--dsw-alias-markdown-code-segment-unselected': r('surface-container-low'),
    '--dsw-alias-markdown-inline-code': r('surface-container-high'),
    '--dsw-alias-markdown-tag': r('secondary-container'),
    '--dsw-alias-markdown-citation': r('surface-container-high'),
    '--dsw-alias-markdown-placeholder': r('surface-container'),

    '--dsw-alias-json-tree-hover': r('state-hover'),
    '--dsw-alias-json-tree-icon': r('on-surface-variant'),
    '--dsw-alias-json-tree-keyword': r('primary'),
    '--dsw-alias-json-tree-number': r('tertiary'),
    '--dsw-alias-json-tree-property': r('on-surface'),
    '--dsw-alias-json-tree-punctuation': r('on-surface-variant'),
    '--dsw-alias-json-tree-string': both('var(--m3e4dsh-code-string)'),

    '--dsw-alias-code-diff-added': both('color-mix(in srgb, var(--md-sys-color-success) 10%, transparent)'),
    '--dsw-alias-code-diff-deleted': both('color-mix(in srgb, var(--md-sys-color-error) 10%, transparent)'),
    '--dsw-alias-file-diff-added-bg': both('color-mix(in srgb, var(--md-sys-color-success) 12%, var(--md-sys-color-surface))'),
    '--dsw-alias-file-diff-added-gutter': both('color-mix(in srgb, var(--md-sys-color-success) 6%, var(--md-sys-color-surface))'),
    '--dsw-alias-file-diff-added-marker': rm('success'),
    '--dsw-alias-file-diff-deleted-bg': both('color-mix(in srgb, var(--md-sys-color-error) 12%, var(--md-sys-color-surface))'),
    '--dsw-alias-file-diff-deleted-gutter': both('color-mix(in srgb, var(--md-sys-color-error) 6%, var(--md-sys-color-surface))'),
    '--dsw-alias-file-diff-deleted-marker': r('error'),

    '--dsw-alias-state-business-primary': r('primary'),
    '--dsw-alias-state-business-tertiary': r('primary-container'),
    '--dsw-alias-state-error-primary': r('error'),
    '--dsw-alias-state-error-secondary': r('error-container'),
    '--dsw-alias-state-success-primary': rm('success'),
    '--dsw-alias-state-success-secondary': rm('success-soft'),
    '--dsw-alias-state-success-tertiary': rm('success-soft'),
    '--dsw-alias-state-warn-primary': rm('warn'),
    '--dsw-alias-state-warn-secondary': rm('warn-soft'),
    '--dsw-alias-state-warn-tertiary': rm('warn-soft'),
    '--dsw-alias-state-warn-label': rm('warn-label'),
    '--dsw-alias-state-idle-primary': r('outline-variant'),
    '--dsw-alias-state-done-primary': r('tertiary'),

    '--dsw-alias-turn-trigger-bg': r('surface-container'),
    '--dsw-alias-turn-trigger-bg-hover': r('surface-container-high'),

    '--dsw-alias-illustration-background': r('surface-container-low'),
    '--dsw-alias-illustration-backing': r('surface-container-high'),
    '--dsw-alias-illustration-detail': r('secondary-container'),
    '--dsw-alias-illustration-inset': r('primary'),
    '--dsw-alias-illustration-shadow': r('on-surface-variant'),
    '--dsw-alias-illustration-surface': r('surface-container-lowest'),

    '--dsw-alias-onboarding-accent': r('primary'),
    '--dsw-alias-onboarding-card-fill': r('surface-container'),
    '--dsw-alias-onboarding-checkbox-border': r('outline'),
    '--dsw-alias-onboarding-secondary-fill': r('surface-container-high'),
    '--dsw-alias-settings-card-fill': r('surface-container-low'),
    '--dsw-alias-settings-card-stroke': rm('border-soft'),

    '--dsw-specific-bubble': r('primary-container'),
    '--dsw-specific-bubble-highlight': r('secondary-container'),
    '--dsw-specific-input-major': r('surface-container'),
    '--dsw-specific-login-input': r('surface-container-low'),
    '--dsw-specific-menu': r('surface-container'),
    '--dsw-specific-selector': r('surface-container-high'),
    '--dsw-specific-sidebar-fill': r('surface-container-low'),
    '--dsw-specific-sidebar-nav-item-active': r('secondary-container'),
    '--dsw-specific-sidebar-nav-item-active-accent': r('primary'),
    '--dsw-specific-tip': r('surface-container-high'),

    '--dsw-menu-surface-fill': r('surface-container'),
    '--dsw-menu-backdrop-filter': both('none'),
    '--dsw-mask-blur': both('none'),
  }

  for (const [name, value] of Object.entries(ALIASES)) tokens[name] = value

  // Expressive shape scale aligned to the Material 3 corner-radius scale:
  // extra-small 4, small 8, medium 12, large 16, extra-large 28 (large
  // increased 20 is left to the host's own semantics). Panels use extra-large.
  Object.assign(tokens, {
    '--dsw-radius-xs': both('4px'),
    '--dsw-radius-sm': both('8px'),
    '--dsw-radius-md': both('12px'),
    '--dsw-radius-lg': both('16px'),
    '--dsw-radius-xl': both('28px'),
    '--dsw-radius-panel': both('28px'),
    '--dsw-focus-ring-color': r('primary'),
    '--dsw-focus-ring-width': both(settings.strongFocus ? '3px' : '2px'),
    // M3E focus ring visibility drives every m3e-* component's focus indicator.
    '--m3e-focus-ring-visibility': both(settings.strongFocus ? 'visible' : 'hidden'),
    // Material 3 shape families are rounded or cut; M3E maps them to round/bevel.
    // The squircle is a plugin-owned superellipse opt-in, not an M3 family. The
    // host's corner-shape.css reads --dsw-corner-shape; plugin surfaces read
    // --m3e4dsh-corner-shape so the two stay independent.
    '--m3e-shape-family': both('round'),
    '--dsw-corner-shape': both(settings.squircle ? 'squircle' : 'round'),
    '--m3e4dsh-corner-shape': both(settings.squircle ? 'squircle' : 'round'),
    '--md-sys-density-scale': both('0'),
  })

  for (const [name, value] of Object.entries(TYPE_SCALE_TOKENS)) tokens[name] = both(value)
  for (const [name, value] of Object.entries(SHAPE_CORNER_TOKENS)) tokens[name] = both(value)
  for (const [name, value] of Object.entries(ELEVATION_TOKENS)) tokens[name] = both(value)
  Object.assign(tokens, buildSpringTokens(settings.motion))

  // Typography: Google Sans Flex + Noto Sans SC for UI, Google Sans Code + system monospace for code.
  // ThemePresenter writes active.tokens AFTER user fontFamilies, so these win deterministically.
  const textStack = "'Google Sans Flex', 'Noto Sans SC', system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
  const codeStack = "'Google Sans Code', ui-monospace, 'SFMono-Regular', 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace"
  Object.assign(tokens, {
    '--dsh-font-family-text': both(textStack),
    '--dsw-font-family': both(textStack),
    '--dsw-font-family-brand': both(textStack),
    '--dsh-font-family-code': both(codeStack),
    '--ds-font-family-code': both(codeStack),
    '--dsw-font-mono': both(codeStack),
  })

  if (settings.motion === 'expressive') {
    tokens['--ds-ease-in-out'] = both('cubic-bezier(0.2, 0, 0, 1)')
    tokens['--ds-transition-duration-fast'] = both('150ms')
    tokens['--ds-transition-duration'] = both('200ms')
    tokens['--ds-transition-duration-slow'] = both('300ms')
  } else {
    tokens['--ds-ease-in-out'] = both('cubic-bezier(0.2, 0, 0, 1)')
    tokens['--ds-transition-duration-fast'] = both('100ms')
    tokens['--ds-transition-duration'] = both('200ms')
    tokens['--ds-transition-duration-slow'] = both('300ms')
  }

  return tokens
}

/** Compute a preview primary hex for one palette variant (used by variant chips). */
export function previewVariantColors(seedHex, variantId, isDark = false) {
  const hex = normalizeHexColor(seedHex) || DEFAULT_SETTINGS.color
  const scheme = getScheme({ color: hex, variant: variantId, contrast: 'standard' }, isDark)
  const colors = new MaterialDynamicColors()
  const pick = (c) => hexFromArgb(c.getArgb(scheme))
  return {
    primary: pick(colors.primary()),
    onPrimary: pick(colors.onPrimary()),
    primaryContainer: pick(colors.primaryContainer()),
    onPrimaryContainer: pick(colors.onPrimaryContainer()),
    tertiary: pick(colors.tertiary()),
    onTertiary: pick(colors.onTertiary()),
  }
}

export const FONT_STACKS = {

  text: "'Google Sans Flex', 'Noto Sans SC', system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  code: "'Google Sans Code', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
}
