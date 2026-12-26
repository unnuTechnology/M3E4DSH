import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  CONTRAST_LEVELS,
  DEFAULT_SETTINGS,
  PALETTE_VARIANTS,
  SEED_PRESETS,
  normalizeHexColor,
  previewVariantColors,
} from './color.js'
import { iconName, NAV_ICON_PATH } from './icons.js'

const h = React.createElement
const THEME_TAG = 'm3e-theme'

const MORPH_SHAPES = [
  'sunny',
  '4-leaf-clover',
  '4-sided-cookie',
  'soft-burst',
  'flower',
  'puffy-diamond',
  'heart',
  'gem',
  'bun',
  'burst',
  'very-sunny',
  '8-leaf-clover',
]

/** React 18 sets attributes on custom elements, which breaks Lit boolean
 * properties (`checked="false"` is still true). Sync `.checked` as a property. */
function M3eSwitch({ checked, onChange, label, describedBy }) {
  const ref = useRef(null)
  const changeRef = useRef(onChange)
  changeRef.current = onChange

  useEffect(() => {
    const el = ref.current
    if (el) el.checked = !!checked
  }, [checked])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const handler = () => changeRef.current?.(!!el.checked)
    el.addEventListener('change', handler)
    return () => el.removeEventListener('change', handler)
  }, [])

  return h('m3e-switch', {
    ref,
    'aria-label': label,
    'aria-describedby': describedBy,
  })
}

function SwitchRow({ title, desc, checked, onChange }) {
  const descId = useId()
  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { className: 'm3e4dsh-row-head', key: 'head' }, [
      h('div', { key: 'text' }, [
        h('h3', { className: 'm3e4dsh-label', key: 'l' }, title),
        desc ? h('div', { className: 'm3e4dsh-desc', key: 'd', id: descId }, desc) : null,
      ]),
      h('div', { className: 'm3e4dsh-switch-line', key: 'sw' }, [
        h(M3eSwitch, { checked, onChange, label: title, describedBy: desc ? descId : undefined }),
      ]),
    ]),
  ])
}

/** Single-select M3E segmented button group. */
function SegmentedGroup({ value, options, onChange, ariaLabel }) {
  const groupRef = useRef(null)
  const changeRef = useRef(onChange)
  changeRef.current = onChange

  useEffect(() => {
    const group = groupRef.current
    if (!group) return undefined
    const sync = () => {
      for (const seg of group.querySelectorAll('m3e-button-segment')) {
        seg.checked = seg.getAttribute('value') === String(value)
      }
    }
    sync()
    const timer = setTimeout(sync, 0)
    const onGroupChange = () => {
      const next = group.value
      if (typeof next === 'string' && next.length > 0) changeRef.current?.(next)
    }
    group.addEventListener('change', onGroupChange)
    return () => {
      clearTimeout(timer)
      group.removeEventListener('change', onGroupChange)
    }
  }, [value])

  return h(
    'm3e-segmented-button',
    { ref: groupRef, 'aria-label': ariaLabel },
    options.map((opt) =>
      h('m3e-button-segment', { key: opt.value, value: opt.value, checked: opt.value === value ? '' : undefined }, opt.label),
    ),
  )
}

function SeedCard({ settings, t, onUpdate }) {
  const [hexDraft, setHexDraft] = useState(settings.color)
  useEffect(() => setHexDraft(settings.color), [settings.color])

  const commitHex = () => {
    const normalized = normalizeHexColor(hexDraft)
    if (normalized) onUpdate({ color: normalized })
    else setHexDraft(settings.color)
  }

  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { key: 'head' }, [
      h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('seedLabel')),
      h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('seedDesc')),
    ]),
    h(
      'div',
      { className: 'm3e4dsh-swatches', key: 'swatches', role: 'group', 'aria-label': t('seedLabel') },
      SEED_PRESETS.map((hex) => {
        const active = settings.color.toUpperCase() === hex.toUpperCase()
        return h(
          'button',
          {
            key: hex,
            type: 'button',
            className: 'm3e4dsh-swatch',
            style: { backgroundColor: hex },
            'aria-pressed': active ? 'true' : 'false',
            'aria-label': hex,
            title: hex,
            onClick: () => onUpdate({ color: hex }),
          },
          active
            ? h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', key: 'c' }, h('path', { d: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z' }))
            : null,
        )
      }),
    ),
    h('div', { className: 'm3e4dsh-color-tools', key: 'custom' }, [
      h('input', {
        key: 'picker',
        type: 'color',
        className: 'm3e4dsh-native-color',
        value: settings.color,
        'aria-label': t('customSeed'),
        title: t('customSeed'),
        onChange: (e) => onUpdate({ color: e.target.value.toUpperCase() }),
      }),
      h('input', {
        key: 'hex',
        type: 'text',
        className: 'm3e4dsh-hex-input',
        value: hexDraft,
        maxLength: 7,
        spellCheck: false,
        'aria-label': t('seedHexLabel'),
        onChange: (e) => setHexDraft(e.target.value),
        onBlur: commitHex,
        onKeyDown: (e) => {
          if (e.key === 'Enter') commitHex()
        },
      }),
      h(
        'm3e-button',
        {
          key: 'random',
          variant: 'text',
          onClick: () => {
            const next = SEED_PRESETS[Math.floor(Math.random() * SEED_PRESETS.length)]
            onUpdate({ color: next })
          },
        },
        h('m3e-icon', { slot: 'icon', name: iconName('shuffle'), key: 'i' }),
        t('randomSeed'),
      ),
    ]),
  ])
}

function PaletteCard({ settings, isDark, t, onUpdate }) {
  const previews = useMemo(() => {
    const out = {}
    for (const v of PALETTE_VARIANTS) out[v.id] = previewVariantColors(settings.color, v.id, isDark)
    return out
  }, [settings.color, isDark])

  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { key: 'head' }, [
      h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('paletteLabel')),
      h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('paletteDesc')),
    ]),
    h(
      'div',
      { className: 'm3e4dsh-variant-grid', key: 'grid', role: 'group', 'aria-label': t('paletteLabel') },
      PALETTE_VARIANTS.map((v) => {
        const c = previews[v.id]
        const active = settings.variant === v.id
        return h(
          'button',
          {
            key: v.id,
            type: 'button',
            className: 'm3e4dsh-variant',
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => onUpdate({ variant: v.id }),
          },
          h('span', { className: 'm3e4dsh-dots', key: 'd', 'aria-hidden': 'true' }, [
            h('span', { key: 'p', className: 'm3e4dsh-dot', style: { backgroundColor: c.primary } }),
            h('span', { key: 'c', className: 'm3e4dsh-dot', style: { backgroundColor: c.primaryContainer } }),
            h('span', { key: 't', className: 'm3e4dsh-dot', style: { backgroundColor: c.tertiary } }),
          ]),
          h('span', { key: 'label' }, v.label),
        )
      }),
    ),
  ])
}

function PlaygroundCard({ settings, t, onUpdate }) {
  const [shapeIndex, setShapeIndex] = useState(0)
  const [pulse, setPulse] = useState(0)
  const nextShape = () => {
    setShapeIndex((i) => (i + 1) % MORPH_SHAPES.length)
    setPulse((p) => p + 1)
  }

  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { key: 'head' }, [
      h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('playgroundLabel')),
      h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('playgroundDesc')),
    ]),
    h('div', { className: 'm3e4dsh-playground', key: 'pg', style: { background: 'var(--dsw-alias-bg-base)' } }, [
      h('div', { className: 'm3e4dsh-shapes', key: 'shapes' }, [
        [
          ['s1', 0, 64, 'var(--md-sys-color-primary)'],
          ['s2', 3, 46, 'var(--md-sys-color-tertiary)'],
          ['s3', 6, 34, 'var(--md-sys-color-secondary)'],
        ].map(([key, offset, size, color]) =>
          h(
            'button',
            {
              type: 'button',
              className: 'm3e4dsh-shape-btn',
              key,
              title: t('morphShape'),
              'aria-label': t('morphShape'),
              onClick: nextShape,
            },
            h('m3e-shape', {
              name: MORPH_SHAPES[(shapeIndex + offset) % MORPH_SHAPES.length],
              style: { width: `${size}px`, '--m3e-shape-size': `${size}px`, '--m3e-shape-container-color': color },
            }),
          ),
        ),
      ]),
      h('div', { className: 'm3e4dsh-actions', key: 'actions' }, [
        h('m3e-button', { key: 'filled', variant: 'filled', onClick: nextShape }, t('morphShape')),
        h('m3e-button', { key: 'tonal', variant: 'tonal', onClick: nextShape }, t('sampleTonal')),
        h(
          'm3e-button',
          { key: 'elev', variant: 'elevated', 'aria-label': t('springFeedback'), title: t('springFeedback'), onClick: () => setPulse((p) => p + 1) },
          `✦ ${pulse > 0 ? pulse : ''}`,
        ),
      ]),
    ]),
  ])
}

export function SectionIcon({ size = 18 }) {
  return h(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true', style: { display: 'block' } },
    h('path', { d: NAV_ICON_PATH }),
  )
}

export function createSettingsPage({ subscribeSettings, getSettings, updateSettings, subscribeScheme, isDarkNow, t }) {
  return function M3eSettingsPage() {
    const [settings, setSettings] = useState(() => getSettings())
    const [isDark, setIsDark] = useState(() => isDarkNow())

    useEffect(() => subscribeSettings(setSettings), [])
    useEffect(() => subscribeScheme(() => setIsDark(isDarkNow())), [])

    const update = (patch) => updateSettings(patch)

    return h(
      THEME_TAG,
      {
        color: settings.color,
        variant: settings.variant,
        scheme: isDark ? 'dark' : 'light',
        contrast: settings.contrast,
        motion: settings.motion,
        ...(settings.strongFocus ? { 'strong-focus': '' } : {}),
        style: { display: 'block' },
      },
      h(
        'div',
        { className: 'm3e4dsh-page' },
        h('div', { className: 'm3e4dsh-hero', key: 'hero' }, [
          h('div', { className: 'm3e4dsh-hero-copy', key: 'copy' }, [
            h('h2', { className: 'm3e4dsh-hero-title', key: 'title' }, t('title')),
            h('p', { className: 'm3e4dsh-hero-sub', key: 'sub' }, t('subtitle')),
            h('p', { className: 'm3e4dsh-hero-sub', key: 'hint', style: { opacity: 0.72, fontSize: '12px' } }, t('lightDarkHint')),
          ]),
          h('div', { className: 'm3e4dsh-hero-art', key: 'art', 'aria-hidden': 'true' }, [
            h('m3e-shape', {
              key: 'a',
              name: 'sunny',
              style: { width: '52px', '--m3e-shape-size': '52px', '--m3e-shape-container-color': 'var(--md-sys-color-primary)' },
            }),
            h('m3e-shape', {
              key: 'b',
              name: '4-leaf-clover',
              style: { width: '40px', '--m3e-shape-size': '40px', '--m3e-shape-container-color': 'var(--md-sys-color-tertiary)' },
            }),
          ]),
        ]),

        h(SwitchRow, {
          key: 'enabled',
          title: t('enabledLabel'),
          desc: t('enabledDesc'),
          checked: settings.enabled,
          onChange: (enabled) => update({ enabled }),
        }),

        h(SeedCard, { key: 'seed', settings, t, onUpdate: update }),
        h(PaletteCard, { key: 'palette', settings, isDark, t, onUpdate: update }),

        h('div', { className: 'm3e4dsh-card', key: 'contrast-motion' }, [
          h('div', { className: 'm3e4dsh-seg-row', key: 'contrast' }, [
            h('div', { key: 'l' }, h('h3', { className: 'm3e4dsh-label' }, t('contrastLabel'))),
            h(
              SegmentedGroup,
              {
                key: 's',
                value: settings.contrast,
                ariaLabel: t('contrastLabel'),
                options: CONTRAST_LEVELS.map((c) => ({
                  value: c.id,
                  label: c.id === 'standard' ? t('contrastStandard') : c.id === 'medium' ? t('contrastMedium') : t('contrastHigh'),
                })),
                onChange: (contrast) => update({ contrast }),
              },
            ),
          ]),
          h('m3e-divider', { key: 'div' }),
          h('div', { className: 'm3e4dsh-seg-row', key: 'motion' }, [
            h('div', { key: 'l' }, [
              h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('motionLabel')),
              h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('motionDesc')),
            ]),
            h(
              SegmentedGroup,
              {
                key: 's',
                value: settings.motion,
                ariaLabel: t('motionLabel'),
                options: [
                  { value: 'expressive', label: t('motionExpressive') },
                  { value: 'standard', label: t('motionStandard') },
                ],
                onChange: (motion) => update({ motion }),
              },
            ),
          ]),
        ]),

        h(SwitchRow, {
          key: 'squircle',
          title: t('shapeLabel'),
          desc: t('shapeDesc'),
          checked: settings.squircle,
          onChange: (squircle) => update({ squircle }),
        }),
        h(SwitchRow, {
          key: 'focus',
          title: t('strongFocusLabel'),
          desc: t('strongFocusDesc'),
          checked: settings.strongFocus,
          onChange: (strongFocus) => update({ strongFocus }),
        }),

        h(PlaygroundCard, { key: 'playground', settings, t, onUpdate: update }),

        h('div', { className: 'm3e4dsh-actions', key: 'footer-actions' }, [
          h(
            'm3e-button',
            {
              key: 'reset',
              variant: 'outlined',
              onClick: () => update({ ...DEFAULT_SETTINGS }),
            },
            h('m3e-icon', { slot: 'icon', name: iconName('refresh'), key: 'i' }),
            t('resetLabel'),
          ),
        ]),
        h('div', { className: 'm3e4dsh-note', key: 'note' }, t('footerNote')),
      ),
    )
  }
}
