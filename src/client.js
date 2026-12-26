import '@m3e/web/theme'
import '@m3e/web/shape'
import '@m3e/web/button'
import '@m3e/web/switch'
import '@m3e/web/segmented-button'
import '@m3e/web/divider'
import '@m3e/web/icon'

import { FONT_FACE_CSS } from './generated/fonts-css.js'
import {
  DEFAULT_SETTINGS,
  PALETTE_VARIANTS,
  SEED_PRESETS,
  STORAGE_KEY,
  THEME_LAYER_SOURCE,
  buildOverrideTokens,
  loadSettings,
  normalizeHexColor,
  normalizeSettings,
  saveSettings,
} from './color.js'
import { buildThemeCss, SETTINGS_CSS } from './styles.js'
import { DICTS, NS } from './locales.js'
import { registerM3eIcons } from './icons.js'
import { SectionIcon, createSettingsPage } from './settings-ui.js'

export const inject = ['theme', 'slots', 'locale']

const SECTION_ID = 'm3e4dsh'

export function apply(ctx) {
  registerM3eIcons()

  ctx.effect(() => ctx.locale.register(NS, DICTS), 'm3e4dsh: locale dictionaries')

  let current = loadSettings()
  const settingsListeners = new Set()
  const schemeListeners = new Set()
  let overrideDisposer = null
  let globalStyle = null

  const isDarkNow = () => {
    try {
      const active = ctx.theme.getTheme?.()?.active
      if (active?.colorScheme) return active.colorScheme === 'dark'
    } catch {
      // Fall back to body attribute below.
    }
    return document.body.hasAttribute('data-ds-dark-theme')
  }

  const reconcile = () => {
    if (current.enabled) {
      overrideDisposer = ctx.theme.overrideTokens(THEME_LAYER_SOURCE, buildOverrideTokens(current))
      if (!globalStyle || !globalStyle.isConnected) {
        globalStyle = document.createElement('style')
        globalStyle.dataset.plugin = 'dsh-m3e4dsh'
        globalStyle.dataset.m3e4dshTheme = 'true'
        document.head.appendChild(globalStyle)
      }
      globalStyle.textContent = buildThemeCss(current)
    } else {
      overrideDisposer?.()
      overrideDisposer = null
      globalStyle?.remove()
      globalStyle = null
    }
    document.body.dataset.m3e4dsh = current.enabled ? 'on' : 'off'
  }

  const updateSettings = (patch, options = {}) => {
    const next = normalizeSettings({ ...current, ...patch })
    current = next
    if (options.persist !== false) saveSettings(current)
    reconcile()
    for (const fn of settingsListeners) fn(current)
    return current
  }

  reconcile()

  // Settings-only stylesheet + font faces stay mounted while the plugin lives,
  // so the panel remains usable to turn the theme back on after switching it off.
  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.dataset.plugin = 'dsh-m3e4dsh'
    tag.dataset.m3e4dshBase = 'true'
    tag.textContent = `${FONT_FACE_CSS}\n${SETTINGS_CSS}`
    document.head.appendChild(tag)
    return () => tag.remove()
  }, 'm3e4dsh: base styles')

  ctx.effect(() => () => {
    overrideDisposer?.()
    overrideDisposer = null
    globalStyle?.remove()
    globalStyle = null
    delete document.body.dataset.m3e4dsh
  }, 'm3e4dsh: theme teardown')

  ctx.on('theme/change', () => {
    for (const fn of schemeListeners) fn()
  })

  ctx.effect(() => {
    const onStorage = (event) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return
      current = loadSettings()
      reconcile()
      for (const fn of settingsListeners) fn(current)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, 'm3e4dsh: cross-tab sync')

  const t = ctx.locale.bind(NS)
  ctx.slots.inject('settings.section', () =>
    ctx.slots.register(
      {
        name: 'settings.section',
        id: SECTION_ID,
        order: 25,
        label: () => t('nav'),
        locale: NS,
      },
      createSettingsPage({
        getSettings: () => current,
        updateSettings,
        subscribeSettings: (listener) => {
          settingsListeners.add(listener)
          return () => settingsListeners.delete(listener)
        },
        subscribeScheme: (listener) => {
          schemeListeners.add(listener)
          return () => schemeListeners.delete(listener)
        },
        isDarkNow,
        t,
      }),
    ),
  )

  ctx.slots.inject('settings.section.icon', () =>
    ctx.slots.register(
      {
        name: 'settings.section.icon',
        id: SECTION_ID,
        order: 25,
      },
      SectionIcon,
    ),
  )

  const api = {
    getSettings: () => ({ ...current }),
    setSettings: (patch) => updateSettings(patch),
    setSeedColor: (hex) => {
      const normalized = normalizeHexColor(hex)
      if (!normalized) throw new TypeError(`Invalid seed color "${hex}"; expected #RRGGBB`)
      return updateSettings({ color: normalized })
    },
    setPaletteVariant: (variant) => {
      if (!PALETTE_VARIANTS.some((v) => v.id === variant)) {
        throw new TypeError(`Unknown palette variant "${variant}"; expected one of ${PALETTE_VARIANTS.map((v) => v.id).join(', ')}`)
      }
      return updateSettings({ variant })
    },
    setContrast: (contrast) => updateSettings({ contrast }),
    setMotion: (motion) => updateSettings({ motion }),
    setEnabled: (enabled) => updateSettings({ enabled: Boolean(enabled) }),
    reset: () => updateSettings({ ...DEFAULT_SETTINGS }),
    variants: PALETTE_VARIANTS.map((v) => v.id),
    presets: [...SEED_PRESETS],
    subscribe: (listener) => {
      settingsListeners.add(listener)
      return () => settingsListeners.delete(listener)
    },
  }

  ctx.effect(() => {
    window.__M3E4DSH__ = api
    return () => {
      if (window.__M3E4DSH__ === api) delete window.__M3E4DSH__
    }
  }, 'm3e4dsh: window API')
}
