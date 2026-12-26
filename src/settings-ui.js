import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  CONTRAST_LEVELS,
  DEFAULT_SETTINGS,
  PALETTE_VARIANTS,
  SEED_PRESETS,
  normalizeHexColor,
  previewVariantColors,
} from './color.js'
import { StreamingCharText } from './thinking.js'

const h = React.createElement
const THEME_TAG = ['m3e', 'theme'].join('-')

/**
 * Material Symbols icon rendered through the official <m3e-icon> element so the
 * full FILL/wght/GRAD/opsz axes apply. `filled` is used for selected states.
 */
function M3Icon({ name, size = 24, slot, filled, className, style }) {
  return h('m3e-icon', {
    name,
    ...(filled ? { filled: '' } : {}),
    ...(slot ? { slot } : {}),
    ...(className ? { className } : {}),
    style: { '--m3e-icon-size': `${size}px`, ...style },
  })
}

const MORPH_SETS = [
  ['sunny', '4-sided-cookie', 'soft-burst', 'flower', 'puffy-diamond', 'gem', 'very-sunny', 'burst'],
  ['heart', 'bun', 'puffy', '4-leaf-clover', '8-leaf-clover', 'ghost-ish', 'boom', 'diamond'],
  ['pentagon', 'arch', 'fan', 'slanted', 'semicircle', 'pixel-circle', 'pill', 'circle'],
]

/** Key Material 3 Expressive refinements surfaced in the playground card. */
const HIGHLIGHTS = [
  { icon: 'auto_awesome', key: 'hlMotion' },
  { icon: 'style', key: 'hlShape' },
  { icon: 'tune', key: 'hlFocus' },
  { icon: 'widgets', key: 'hlIcon' },
  { icon: 'chat', key: 'hlBubble' },
]

/** React 18 sets attributes on custom elements, which breaks Lit boolean
 * properties (`checked="false"` is still true). Sync `.checked` as a property. */
function M3eSwitch({ checked, onChange, label, describedBy, slot, className }) {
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
    ...(slot ? { slot } : {}),
    ...(className ? { className } : {}),
    'aria-label': label,
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
  })
}

function contrastInk(hex) {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return L > 0.42 ? '#1F1B24' : '#FFFFFF'
}

function SwitchListItem({ title, desc, icon, checked, onChange }) {
  const descId = useId()
  return h(
    'm3e-list-item',
    { class: 'm3e4dsh-switch-li' },
    [
      h('span', { slot: 'leading', key: 'lead', className: 'm3e4dsh-lead-icon' }, h(M3Icon, { name: icon, size: 22 })),
      h('span', { key: 'title', className: 'm3e4dsh-li-headline' }, title),
      desc ? h('span', { slot: 'supporting-text', key: 'desc', className: 'm3e4dsh-li-desc', id: descId }, desc) : null,
      h(M3eSwitch, { slot: 'trailing', key: 'sw', checked, onChange, label: title, describedBy: desc ? descId : undefined }),
    ],
  )
}

/** M3E segmented list group (grouped List + ListItem). */
function SwitchGroup({ label, items }) {
  return h('div', { className: 'm3e4dsh-list-section' }, [
    label ? h('h3', { className: 'm3e4dsh-group-label', key: 'label' }, label) : null,
    h(
      'm3e-list',
      { key: 'list', variant: 'segmented', class: 'm3e4dsh-seg-list', role: 'group', 'aria-label': label || undefined },
      items.map((it) =>
        h(SwitchListItem, {
          key: it.key,
          title: it.title,
          desc: it.desc,
          icon: it.icon,
          checked: it.checked,
          onChange: it.onChange,
        }),
      ),
    ),
  ])
}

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

/** Material 3 Expressive text field wrapping m3e-text-field (value + change/input events). */
function M3eTextField({ label, value, onInput, onChange, className, leadingIcon }) {
  const ref = useRef(null)
  const cbRef = useRef({ onInput, onChange })
  cbRef.current = { onInput, onChange }

  useEffect(() => {
    const el = ref.current
    if (el && el.value !== value) el.value = value
  }, [value])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const onIn = () => cbRef.current.onInput?.(el.value ?? '')
    const onCh = () => cbRef.current.onChange?.(el.value ?? '')
    el.addEventListener('input', onIn)
    el.addEventListener('change', onCh)
    return () => {
      el.removeEventListener('input', onIn)
      el.removeEventListener('change', onCh)
    }
  }, [])

  return h('m3e-text-field', {
    ref,
    variant: 'outlined',
    label,
    class: className,
    spellcheck: 'false',
    autocomplete: 'off',
  })
}

/** Material 3 Expressive dropdown wrapping m3e-dropdown + m3e-option. */
function M3eDropdown({ label, value, options, onChange, renderLeading }) {
  const ref = useRef(null)
  const cbRef = useRef(onChange)
  cbRef.current = onChange

  useEffect(() => {
    const el = ref.current
    if (el && el.value !== value) el.value = value
  }, [value])

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const onCh = () => {
      const v = typeof el.value === 'string' ? el.value : value
      cbRef.current?.(v)
    }
    el.addEventListener('change', onCh)
    return () => el.removeEventListener('change', onCh)
  }, [value])

  return h(
    'm3e-dropdown',
    { ref, variant: 'outlined', label, class: 'm3e4dsh-palette-dropdown' },
    options.map((opt) =>
      h(
        'm3e-option',
        { key: opt.value, value: opt.value },
        renderLeading ? renderLeading(opt) : null,
        opt.label,
      ),
    ),
  )
}

function SeedCard({ settings, t, onUpdate }) {
  const [hexDraft, setHexDraft] = useState(settings.color)
  useEffect(() => setHexDraft(settings.color), [settings.color])

  const commitHex = (raw) => {
    const candidate = raw ?? hexDraft
    const normalized = normalizeHexColor(candidate)
    if (normalized) onUpdate({ color: normalized })
    else setHexDraft(settings.color)
  }

  const activeVariant = PALETTE_VARIANTS.find((v) => v.id === settings.variant) || PALETTE_VARIANTS[0]
  const preview = useMemo(
    () => previewVariantColors(settings.color, activeVariant.id, document.body.hasAttribute('data-ds-dark-theme')),
    [settings.color, activeVariant.id],
  )

  const paletteOptions = useMemo(
    () => PALETTE_VARIANTS.map((v) => ({ value: v.id, label: v.label })),
    [],
  )

  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { className: 'm3e4dsh-card-head', key: 'head' }, [
      h('span', { className: 'm3e4dsh-card-icon', key: 'ico' }, h(M3Icon, { name: 'palette', size: 22 })),
      h('div', { key: 'txt' }, [
        h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('seedLabel')),
        h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('seedDesc')),
      ]),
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
            ? h(M3Icon, { name: 'check', size: 20, filled: true, key: 'c', style: { color: contrastInk(hex) } })
            : null,
        )
      }),
    ),
    h('div', { className: 'm3e4dsh-seed-field-row', key: 'fields' }, [
      h('label', { className: 'm3e4dsh-color-well', key: 'well', title: t('customSeed') }, [
        h('input', {
          type: 'color',
          value: settings.color,
          'aria-label': t('customSeed'),
          onChange: (e) => onUpdate({ color: e.target.value.toUpperCase() }),
        }),
      ]),
      h('div', { className: 'm3e4dsh-hex-wrap', key: 'hexwrap' }, [
        h(M3eTextField, {
          label: t('seedHexLabel'),
          value: hexDraft,
          leadingIcon: 'tune',
          onInput: (v) => {
            setHexDraft(v)
            const norm = normalizeHexColor(v)
            if (norm && norm !== settings.color) onUpdate({ color: norm })
          },
          onChange: commitHex,
        }),
      ]),
      h(
        'm3e-button',
        {
          key: 'random',
          variant: 'tonal',
          class: 'm3e4dsh-random-btn',
          onClick: () => {
            const next = SEED_PRESETS[Math.floor(Math.random() * SEED_PRESETS.length)]
            onUpdate({ color: next })
          },
        },
        [
          h(M3Icon, { slot: 'icon', name: 'casino', size: 20, key: 'i' }),
          h('span', { key: 'txt' }, t('randomSeed')),
        ],
      ),
    ]),
  ])
}

function PaletteCard({ settings, isDark, t, onUpdate }) {
  const preview = useMemo(
    () => PALETTE_VARIANTS.map((v) => ({ v, c: previewVariantColors(settings.color, v.id, isDark) })),
    [settings.color, isDark],
  )
  const cur = preview.find((p) => p.v.id === settings.variant) || preview[0]
  const options = useMemo(() => PALETTE_VARIANTS.map((v) => ({ value: v.id, label: v.label })), [])

  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { className: 'm3e4dsh-card-head', key: 'head' }, [
      h('span', { className: 'm3e4dsh-card-icon', key: 'ico' }, h(M3Icon, { name: 'style', size: 22 })),
      h('div', { key: 'txt' }, [
        h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('paletteLabel')),
        h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('paletteDesc')),
      ]),
    ]),
    h('div', { className: 'm3e4dsh-palette-select-row', key: 'sel' }, [
      h(M3eDropdown, {
        label: t('paletteLabel'),
        value: settings.variant,
        options,
        onChange: (variant) => onUpdate({ variant }),
        renderLeading: (opt) => {
          const item = preview.find((p) => p.v.id === opt.value) || preview[0]
          return h('span', { slot: 'icon', className: 'm3e4dsh-opt-dots', key: 'd', 'aria-hidden': 'true' }, [
            h('i', { key: 'a', style: { background: item.c.primary } }),
            h('i', { key: 'b', style: { background: item.c.tertiary } }),
          ])
        },
      }),
      h('div', { className: 'm3e4dsh-role-preview', key: 'roles', title: cur.v.label }, [
        h('span', { className: 'm3e4dsh-role-swatch', key: 'p', style: { background: cur.c.primary } }),
        h('span', { className: 'm3e4dsh-role-swatch', key: 'pc', style: { background: cur.c.primaryContainer } }),
        h('span', { className: 'm3e4dsh-role-swatch', key: 't', style: { background: cur.c.tertiary } }),
      ]),
    ]),
    // Interactive Material Symbols preview rendered in the palette's tonal roles.
    h('div', { className: 'm3e4dsh-ms-strip', key: 'ms-strip', 'aria-hidden': 'true' }, [
      h('span', { className: 'm3e4dsh-ms-chip', key: '1', style: { background: cur.c.primary, color: cur.c.onPrimary } }, h(M3Icon, { name: 'auto_awesome', size: 20 })),
      h('span', { className: 'm3e4dsh-ms-chip', key: '2', style: { background: cur.c.primaryContainer } }, h(M3Icon, { name: 'psychology', size: 20 })),
      h('span', { className: 'm3e4dsh-ms-chip', key: '3' }, h(M3Icon, { name: 'widgets', size: 20 })),
      h('span', { className: 'm3e4dsh-ms-chip', key: '4' }, h(M3Icon, { name: 'animation', size: 20 })),
      h('span', { className: 'm3e4dsh-ms-chip', key: '5', style: { color: cur.c.tertiary } }, h(M3Icon, { name: 'stars', size: 20 })),
    ]),
  ])
}

function PlaygroundCard({ settings, t }) {
  const [setIdx, setSetIdx] = useState(0)
  const [shapeIndex, setShapeIndex] = useState(0)
  const [autoMorph, setAutoMorph] = useState(false)
  const [pulse, setPulse] = useState(0)

  const shapes = MORPH_SETS[setIdx % MORPH_SETS.length]
  const currentName = (idx) => shapes[((idx % shapes.length) + shapes.length) % shapes.length]

  useEffect(() => {
    if (!autoMorph) return undefined
    const timer = setInterval(() => {
      setShapeIndex((i) => i + 1)
    }, 1050)
    return () => clearInterval(timer)
  }, [autoMorph])

  const nextShape = () => setShapeIndex((i) => i + 1)
  const nextSet = () => {
    setSetIdx((s) => s + 1)
    setShapeIndex(0)
  }

  return h('div', { className: 'm3e4dsh-card' }, [
    h('div', { className: 'm3e4dsh-card-head', key: 'head' }, [
      h('span', { className: 'm3e4dsh-card-icon', key: 'ico' }, h(M3Icon, { name: 'widgets', size: 22 })),
      h('div', { key: 'txt' }, [
        h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('playgroundLabel')),
        h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('playgroundDesc')),
      ]),
    ]),
    h('div', { className: 'm3e4dsh-playground', key: 'pg' }, [
      h('div', { className: 'm3e4dsh-shapes', key: 'shapes' }, [
        [
          ['s1', 0, 68, 'var(--md-sys-color-primary)'],
          ['s2', 2, 52, 'var(--md-sys-color-tertiary)'],
          ['s3', 4, 38, 'var(--md-sys-color-secondary)'],
        ].map(([key, offset, size, color]) =>
          h(
            'button',
            {
              type: 'button',
              className: 'm3e4dsh-shape-btn',
              key,
              title: currentName(shapeIndex + offset),
              'aria-label': `${t('morphShape')}: ${currentName(shapeIndex + offset)}`,
              onClick: nextShape,
            },
            h('m3e-shape', {
              name: currentName(shapeIndex + offset),
              style: {
                width: `${size}px`,
                '--m3e-shape-size': `${size}px`,
                '--m3e-shape-container-color': color,
              },
            }),
          ),
        ),
      ]),
      h('div', { className: 'm3e4dsh-shape-caption', key: 'caption' }, currentName(shapeIndex)),
      h('div', { className: 'm3e4dsh-actions', key: 'actions' }, [
        h('m3e-button', { key: 'filled', variant: 'filled', onClick: nextShape }, [
          h(M3Icon, { slot: 'icon', name: 'auto_awesome', size: 18, key: 'i' }),
          t('morphShape'),
        ]),
        h('m3e-button', { key: 'tonal', variant: 'tonal', onClick: () => setAutoMorph((a) => !a) }, [
          h(M3Icon, { slot: 'icon', name: autoMorph ? 'pause' : 'play_arrow', size: 18, key: 'i' }),
          autoMorph ? t('autoMorphOn') : t('autoMorphOff'),
        ]),
        h('m3e-button', { key: 'elev', variant: 'elevated', onClick: nextSet }, [
          h(M3Icon, { slot: 'icon', name: 'category', size: 18, key: 'i' }),
          t('sampleTonal'),
        ]),
        h(
          'm3e-icon-button',
          { key: 'pulse', variant: 'tonal', title: t('springFeedback'), 'aria-label': t('springFeedback'), onClick: () => { nextShape(); setPulse((p) => p + 1) } },
          h(M3Icon, { name: 'refresh', size: 20 }),
        ),
        h('span', { key: 'cnt', className: 'm3e4dsh-pulse-count', 'aria-live': 'off' }, pulse > 0 ? `${pulse}` : ''),
      ]),
    ]),
    h('div', { className: 'm3e4dsh-highlights', key: 'highlights' }, [
      h('div', { className: 'm3e4dsh-highlights-head', key: 'head' }, [
        h(M3Icon, { name: 'check_circle', size: 18, key: 'i' }),
        h('h4', { className: 'm3e4dsh-group-label', key: 't' }, t('highlightsLabel')),
      ]),
      h('ul', { className: 'm3e4dsh-highlights-list', key: 'list' },
        HIGHLIGHTS.map((item) =>
          h('li', { key: item.key, className: 'm3e4dsh-highlight-item' }, [
            h(M3Icon, { name: item.icon, size: 18, key: 'i', className: 'm3e4dsh-highlight-icon' }),
            h('span', { key: 't' }, t(item.key)),
          ]),
        ),
      ),
      h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('highlightsDesc')),
    ]),
  ])
}

function ThinkingPreviewCard({ settings, t }) {
  const sample = 'Using Material 3 Expressive spring physics, each new character rises gently while its blur dissolves and opacity blooms into focus.'
  const [len, setLen] = useState(sample.length)
  const [running, setRunning] = useState(false)

  const replay = () => {
    setLen(0)
    setRunning(true)
  }

  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => {
      setLen((l) => {
        if (l >= sample.length) {
          setRunning(false)
          return l
        }
        return Math.min(sample.length, l + 2)
      })
    }, 55)
    return () => clearInterval(timer)
  }, [running])

  const isStreaming = running && settings.enabled && settings.thinkAnim
  return h('div', { className: 'm3e4dsh-card', key: 'think-preview' }, [
    h('div', { className: 'm3e4dsh-card-head', key: 'head' }, [
      h('span', { className: 'm3e4dsh-card-icon', key: 'ico' }, h(M3Icon, { name: 'psychology', size: 22 })),
      h('div', { key: 'txt', style: { flex: 1 } }, [
        h('h3', { className: 'm3e4dsh-label', key: 'l' }, t('streamPreviewLabel')),
        h('div', { className: 'm3e4dsh-desc', key: 'd' }, t('streamPreviewDesc')),
      ]),
    ]),
    h('div', { className: `m3e4dsh-think ${isStreaming ? '' : ''}`, 'data-running': isStreaming ? 'true' : 'false', key: 'card' }, [
      isStreaming && settings.shapeMorph
        ? h('div', { className: 'm3e4dsh-think-status', key: 'status' }, [
            h('span', { className: 'm3e4dsh-think-ind-box', key: 'b' }, h('m3e-loading-indicator', { key: 'i' })),
            h('span', { key: 't' }, t('thinkingLive')),
          ])
        : null,
      h('div', { className: 'm3e4dsh-think-md', key: 'md', style: { whiteSpace: 'pre-wrap', overflowWrap: 'break-word' } },
        isStreaming ? h(StreamingCharText, { text: sample.slice(0, len), tailSize: 60 }) : sample,
      ),
    ]),
    h('div', { className: 'm3e4dsh-actions', key: 'btn' }, [
      h('m3e-button', { variant: 'tonal', size: 'small', onClick: replay, key: 'replay' }, [
        h(M3Icon, { slot: 'icon', name: 'play_arrow', size: 18, key: 'i' }),
        t('replayStream'),
      ]),
    ]),
  ])
}

export function SectionIcon({ size = 18 }) {
  return h(M3Icon, { name: 'palette', size })
}

export function createSettingsPage({ subscribeSettings, getSettings, updateSettings, subscribeScheme, isDarkNow, t }) {
  return function M3eSettingsPage() {
    const [settings, setSettings] = useState(() => getSettings())
    const [isDark, setIsDark] = useState(() => isDarkNow())
    const [heroTick, setHeroTick] = useState(0)

    useEffect(() => subscribeSettings(setSettings), [])
    useEffect(() => subscribeScheme(() => setIsDark(isDarkNow())), [])
    // Re-morph hero shapes whenever seed or palette changes.
    useEffect(() => {
      setHeroTick((n) => n + 1)
    }, [settings.color, settings.variant, settings.contrast])

    const update = (patch) => updateSettings(patch)

    const heroShapes = MORPH_SETS[0]
    const shapeA = heroShapes[heroTick % heroShapes.length]
    const shapeB = heroShapes[(heroTick + 3) % heroShapes.length]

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
            h('div', { className: 'm3e4dsh-hero-eyebrow', key: 'eyebrow' }, [
              h(M3Icon, { name: 'auto_awesome', size: 16, key: 'i' }),
              h('span', { key: 't' }, 'DSH × M3E'),
            ]),
            h('h2', { className: 'm3e4dsh-hero-title', key: 'title' }, t('title')),
            h('p', { className: 'm3e4dsh-hero-sub', key: 'sub' }, t('subtitle')),
            h('p', { className: 'm3e4dsh-hero-sub', key: 'hint', style: { opacity: 0.78, fontSize: '12px' } }, t('lightDarkHint')),
          ]),
          h('div', { className: 'm3e4dsh-hero-art', key: 'art', 'aria-hidden': 'true' }, [
            h('m3e-shape', {
              key: 'a',
              name: shapeA,
              style: { width: '56px', '--m3e-shape-size': '56px', '--m3e-shape-container-color': 'var(--md-sys-color-primary)' },
            }),
            h('m3e-shape', {
              key: 'b',
              name: shapeB,
              style: { width: '42px', '--m3e-shape-size': '42px', '--m3e-shape-container-color': 'var(--md-sys-color-tertiary)' },
            }),
          ]),
        ]),

        h(SwitchGroup, {
          key: 'general-group',
          items: [
            {
              key: 'enabled',
              title: t('enabledLabel'),
              desc: t('enabledDesc'),
              icon: 'palette',
              checked: settings.enabled,
              onChange: (enabled) => update({ enabled }),
            },
            {
              key: 'squircle',
              title: t('shapeLabel'),
              desc: t('shapeDesc'),
              icon: 'style',
              checked: settings.squircle,
              onChange: (squircle) => update({ squircle }),
            },
            {
              key: 'focus',
              title: t('strongFocusLabel'),
              desc: t('strongFocusDesc'),
              icon: 'tune',
              checked: settings.strongFocus,
              onChange: (strongFocus) => update({ strongFocus }),
            },
          ],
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

        h(SwitchGroup, {
          key: 'think-group',
          label: t('thinkGroupLabel'),
          items: [
            {
              key: 'thinkAnim',
              title: t('thinkAnimLabel'),
              desc: t('thinkAnimDesc'),
              icon: 'psychology',
              checked: settings.thinkAnim,
              onChange: (thinkAnim) => update({ thinkAnim }),
            },
            {
              key: 'shapeMorph',
              title: t('shapeMorphLabel'),
              desc: t('shapeMorphDesc'),
              icon: 'widgets',
              checked: settings.shapeMorph,
              onChange: (shapeMorph) => update({ shapeMorph }),
            },
          ],
        }),

        h(PlaygroundCard, { key: 'playground', settings, t }),
        h(ThinkingPreviewCard, { key: 'think-preview-card', settings, t }),

        h('div', { className: 'm3e4dsh-actions', key: 'footer-actions' }, [
          h(
            'm3e-button',
            { key: 'reset', variant: 'outlined', onClick: () => update({ ...DEFAULT_SETTINGS }) },
            [
              h(M3Icon, { slot: 'icon', name: 'refresh', size: 18, key: 'i' }),
              t('resetLabel'),
            ],
          ),
        ]),
        h('div', { className: 'm3e4dsh-note', key: 'note' }, t('footerNote')),
      ),
    )
  }
}
