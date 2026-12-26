/**
 * Expressive global stylesheet. Everything reversible: mounted with ctx.effect
 * only while settings.enabled is true, and removed on toggle-off or unload.
 *
 * Motion uses the composite Material 3 Expressive spring tokens
 * (`--md-sys-motion-spring-*`): spatial springs for movement, effects springs for
 * color/opacity. Geometry uses the Material 3 corner-radius scale.
 */
export function buildThemeCss(settings) {
  return `
/* M3E4DSH — Material 3 Expressive global surface, shape and spring styling */

/* Fonts: --dsh-font-family-* and --dsw-font-family / --ds-font-family-code are also
   published via ctx.theme.overrideTokens; these selectors catch rules that hardcode
   Inter or reference --dsw-font-mono. */
body {
  font-family: var(--dsw-font-family);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
pre, code, kbd, samp,
[class*="_infostring"], [class*="_language"], [class*="_count"] {
  font-family: var(--ds-font-family-code) !important;
  font-feature-settings: "liga" 1, "calt" 1;
}
[class*="_count"] {
  font-family: var(--dsw-font-family) !important;
}
.m3e4dsh-editor-font-fix,
[class*="_editor"][contenteditable="true"] {
  font-family: var(--dsw-font-family) !important;
}

/* Squircle corner family where enabled. The host corner-shape.css reads
   --dsw-corner-shape; plugin surfaces read --m3e4dsh-corner-shape. */
${settings.squircle ? `
@supports (corner-shape: squircle) {
  [data-composer-card],
  [data-menu-material],
  [role="menu"],
  [role="listbox"],
  [role="dialog"],
  .md-code-block,
  [class*="_settingsCard"],
  [class*="_bubble"],
  [data-message-bubble] {
    corner-shape: var(--m3e4dsh-corner-shape);
  }
}
` : ''}

/* Elevations: remap host elevation variables on the surfaces that use them so
   the sheet's body * declarations don't shadow inherited values. */
[data-composer-card], [role="dialog"], [data-menu-material], [class*="_popover"], [class*="_menu"] {
  --dsw-elevation-stroke: 0 0 0 1px var(--md-sys-color-outline-variant);
  --dsw-elevation-panel: var(--md-sys-elevation-level2);
  --dsw-elevation-prominent: var(--md-sys-elevation-level3);
  --dsw-elevation-soft: var(--md-sys-elevation-level1);
}

/* ── Menus & popups: opaque tonal containers, M3 item geometry ───────────── */
[role="menu"] {
  background-color: var(--md-sys-color-surface-container);
  --dsw-menu-surface-fill: var(--md-sys-color-surface-container);
  --dsw-menu-backdrop-filter: none;
  --dsw-mask-blur: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border-radius: var(--md-sys-shape-corner-small);
  box-shadow: var(--md-sys-elevation-level3);
  border-color: transparent;
  padding: 4px;
}
[role="listbox"] {
  background-color: var(--md-sys-color-surface-container);
  border-radius: var(--md-sys-shape-corner-small);
  box-shadow: var(--md-sys-elevation-level3);
  padding: 4px;
}
[role="menu"] [role="menuitem"],
[role="menu"] [role="menuitemradio"],
[role="menu"] [role="menuitemcheckbox"],
[role="listbox"] [role="option"],
[data-context-menu] [role="menuitem"] {
  min-height: 48px;
  border-radius: var(--md-sys-shape-corner-extra-small);
  margin-inline: 0;
  width: 100%;
  box-sizing: border-box;
  color: var(--md-sys-color-on-surface);
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              color var(--md-sys-motion-spring-fast-effects);
}
[role="menu"] [role="menuitem"][aria-checked="true"],
[role="menu"] [role="menuitemradio"][aria-checked="true"],
[role="menu"] [role="menuitemcheckbox"][aria-checked="true"],
[role="listbox"] [role="option"][aria-selected="true"] {
  background-color: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
}
[role="menu"] hr, [role="menu"] [role="separator"], [data-context-menu] [role="separator"] {
  background-color: var(--md-sys-color-outline-variant);
  opacity: 0.7;
}

/* ── Tooltips & toasts: M3 inverse surface ───────────────────────────────── */
[role="tooltip"] {
  background-color: var(--md-sys-color-inverse-surface) !important;
  color: var(--md-sys-color-inverse-on-surface) !important;
  border-radius: var(--md-sys-shape-corner-extra-small);
  font-family: var(--dsw-font-family);
  font-weight: 500;
  box-shadow: var(--md-sys-elevation-level1);
}
[role="tooltip"] * { color: inherit !important; }

/* ── Sidebar: tonal surface + M3 pill navigation ─────────────────────────── */
[class*="_sidebar"][data-sidebar-drawer] {
  border-start-end-radius: var(--md-sys-shape-corner-extra-large);
  border-end-end-radius: var(--md-sys-shape-corner-extra-large);
  background-color: var(--md-sys-color-surface-container-low);
}
.navCell, [class*="_navCell"] {
  border-radius: 999px;
  height: 44px;
  font-weight: 500;
  letter-spacing: 0.01em;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              color var(--md-sys-motion-spring-fast-effects),
              transform var(--md-sys-motion-spring-fast-spatial);
}
[class*="_navCell"].active, [class*="_navCell"][aria-current="true"] {
  background-color: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-weight: 600;
}
[class*="_navCell"].active svg, [class*="_navCell"][aria-current="true"] svg {
  color: var(--md-sys-color-on-secondary-container);
}
[class*="_sessionRow"], [class*="_projectRow"] {
  border-radius: var(--md-sys-shape-corner-medium);
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              border-radius var(--md-sys-motion-spring-fast-spatial);
}
[class*="_sessionRow"][class*="_selected"], [class*="_searchResultRow"][class*="_selected"] {
  background-color: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
}

/* ── User message bubble: primary container, expressive asymmetric corners ─
   Only the bottom-right (tail) corner is sharp; the other three stay rounded. */
body [data-message-bubble] {
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
  border-radius: var(--md-sys-shape-corner-extra-large) var(--md-sys-shape-corner-extra-large)
    var(--md-sys-shape-corner-extra-small) var(--md-sys-shape-corner-extra-large);
  border-end-end-radius: var(--md-sys-shape-corner-extra-small);
  padding: 12px 18px;
  box-shadow: none;
}
body [data-message-bubble] a { color: var(--md-sys-color-primary); }

/* ── Composer: tonal filled container, floating elevation on focus ───────── */
/* Composer: keep host native geometry & row alignment; apply M3E color, pill radius and surface elevation only. */
body [data-composer-card] {
  background-color: var(--md-sys-color-surface-container);
  border-radius: var(--md-sys-shape-corner-extra-large);
  box-shadow: var(--md-sys-elevation-level1);
  transition: background-color var(--md-sys-motion-spring-default-effects),
              box-shadow var(--md-sys-motion-spring-default-effects);
}
body [data-composer-card]:focus-within {
  background-color: var(--md-sys-color-surface-container-high);
  box-shadow: var(--md-sys-elevation-level3);
}
body [data-composer-card] button[class*="_trigger"],
body [data-composer-card] button[class*="_select"] {
  border-radius: 999px;
  transition: background-color var(--md-sys-motion-spring-fast-effects);
}
body [data-composer-card] button[class*="_trigger"]:hover:not(:disabled),
body [data-composer-card] button[class*="_select"]:hover:not(:disabled) {
  background-color: color-mix(in srgb, var(--md-sys-color-secondary-container) 70%, transparent);
}
body [data-composer-card] button[class*="_add"] {
  border-radius: 999px;
  transition: background-color var(--md-sys-motion-spring-fast-effects);
}
body [data-composer-card] button[class*="_add"]:hover:not(:disabled) {
  background-color: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
}
body [data-composer-card] button[class*="_primary"] {
  background-color: var(--md-sys-color-primary) !important;
  color: var(--md-sys-color-on-primary) !important;
  border-radius: 999px !important;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              border-radius var(--md-sys-motion-spring-default-spatial) !important;
}
body [data-composer-card] button[class*="_primary"]:hover:not(:disabled) {
  background-color: color-mix(in srgb, var(--md-sys-color-primary) 92%, var(--md-sys-color-on-primary) 8%) !important;
}
/* Press feedback is a shape morph, not a transform, so it never fights layout. */
body [data-composer-card] button[class*="_primary"]:active:not(:disabled) {
  border-radius: var(--md-sys-shape-corner-large) !important;
  transition: border-radius var(--md-sys-motion-spring-fast-spatial) !important;
}

/* ── Code blocks & cards: M3 surface container + squircle ────────────────── */
body .md-code-block {
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-large-increased);
  box-shadow: none;
  overflow: hidden;
}
body [data-code-block-banner] {
  background: var(--md-sys-color-surface-container);
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
}

/* ── Host switch buttons in the composer only (enhanced switches are real
      <m3e-switch> and own their geometry) ──────────────────────────────────── */
[data-composer-card] button[role="switch"][aria-checked] {
  transition: background-color var(--md-sys-motion-spring-fast-spatial),
              box-shadow var(--md-sys-motion-spring-fast-effects);
}
[data-composer-card] button[role="switch"][aria-checked="true"] {
  background-color: var(--md-sys-color-primary) !important;
}
[data-composer-card] button[role="switch"][aria-checked="false"] {
  background-color: var(--md-sys-color-surface-container-highest) !important;
  box-shadow: inset 0 0 0 2px var(--md-sys-color-outline);
}
[data-composer-card] button[role="switch"][aria-checked="true"] [class*="_thumb"] {
  background-color: var(--md-sys-color-on-primary) !important;
}
[data-composer-card] button[role="switch"][aria-checked="false"] [class*="_thumb"] {
  background-color: var(--md-sys-color-outline) !important;
}

/* ── Focus indicators ────────────────────────────────────────────────────── */
:focus-visible {
  outline-color: var(--md-sys-color-primary) !important;
}
${settings.strongFocus ? `
:focus-visible {
  outline-width: 3px !important;
  outline-offset: 2px;
}
` : ''}

/* ── Dialogs: spring spatial entrance (movement only) ─────────────────────── */
@media (prefers-reduced-motion: no-preference) {
  @keyframes m3e4dsh-dialog-in {
    from { transform: scale(0.86); }
    to { transform: scale(1); }
  }
  [role="dialog"][aria-modal="true"] {
    animation: m3e4dsh-dialog-in var(--md-sys-motion-spring-default-spatial) backwards;
  }

  /* Expressive press physics on ordinary buttons, scoped so real M3E buttons
     (which own their pressed shape morph) are untouched. */
  button:not([role="menuitem"]):not([role="menuitemradio"]):not([role="menuitemcheckbox"]):not([role="option"]):not([role="tab"]):not([role="switch"]):not(:is(m3e-button, m3e-button-segment, m3e-icon-button, m3e-switch)),
  [role="button"]:not([role="menuitem"]):not([role="option"]) {
    transition-property: background-color, color, border-color, box-shadow, border-radius;
    transition-duration: var(--md-sys-motion-spring-fast-effects), var(--md-sys-motion-spring-fast-effects),
      var(--md-sys-motion-spring-fast-effects), var(--md-sys-motion-spring-fast-effects),
      var(--md-sys-motion-spring-default-spatial);
  }
  button:not([role="menuitem"]):not([role="menuitemradio"]):not([role="menuitemcheckbox"]):not([role="option"]):not([role="tab"]):not([role="switch"]):not(:is(m3e-button, m3e-button-segment, m3e-icon-button, m3e-switch)):active:not(:disabled):not([aria-disabled="true"]) {
    border-radius: var(--md-sys-shape-corner-medium);
  }
}

/* Reduced motion: neutralize plugin-owned animations only; M3E components and
   the host own their own reduced-motion handling. */
@media (prefers-reduced-motion: reduce) {
  .m3e4dsh-*, [data-m3e4dsh-*], [data-message-bubble], [data-composer-card],
  [role="menu"], [role="dialog"], [class*="_navCell"], [class*="_sessionRow"] {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`
}

/** Settings page styles — mounted unconditionally so the panel works even with M3E toggled off. */
export const SETTINGS_CSS = `
.m3e4dsh-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-family: 'Google Sans Flex', 'Noto Sans SC', var(--dsw-font-family);
}
.m3e4dsh-page *, .m3e4dsh-page *::before, .m3e4dsh-page *::after { box-sizing: border-box; }
.m3e4dsh-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  min-width: 0;
  border-radius: var(--md-sys-shape-corner-extra-large);
  background: var(--md-sys-color-primary-container, var(--dsw-alias-bg-layer-2));
  color: var(--md-sys-color-on-primary-container, var(--dsw-alias-label-primary));
}
.m3e4dsh-hero-copy { min-width: 0; flex: 1; }
.m3e4dsh-hero-title {
  margin: 0;
  font: var(--md-sys-typescale-title-large-font-weight, 600)
    var(--md-sys-typescale-title-large-font-size, 22px)
    / var(--md-sys-typescale-title-large-line-height, 28px)
    var(--dsw-font-family);
  letter-spacing: 0.01em;
}
.m3e4dsh-hero-sub {
  margin: 6px 0 0;
  font: var(--md-sys-typescale-body-medium-font-weight, 400)
    var(--md-sys-typescale-body-medium-font-size, 14px)
    / var(--md-sys-typescale-body-medium-line-height, 20px)
    var(--dsw-font-family);
  opacity: 0.88;
}
.m3e4dsh-hero-art {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.m3e4dsh-card {
  padding: 20px;
  border-radius: var(--md-sys-shape-corner-extra-large);
  background: var(--dsw-alias-bg-layer-1, var(--md-sys-color-surface-container-low));
  border: 1px solid var(--md-sys-color-outline-variant, var(--dsw-alias-border-l1, transparent));
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.m3e4dsh-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.m3e4dsh-label {
  margin: 0;
  font: var(--md-sys-typescale-title-medium-font-weight, 500)
    var(--md-sys-typescale-title-medium-font-size, 16px)
    / var(--md-sys-typescale-title-medium-line-height, 24px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-primary);
}
.m3e4dsh-desc {
  font: var(--md-sys-typescale-body-small-font-weight, 400)
    var(--md-sys-typescale-body-small-font-size, 12px)
    / var(--md-sys-typescale-body-small-line-height, 16px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-secondary);
  margin-top: 3px;
}
.m3e4dsh-switch-line { display: inline-flex; align-items: center; gap: 12px; flex: none; }
.m3e4dsh-swatches { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.m3e4dsh-swatch {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 999px;
  border: 2px solid transparent;
  cursor: pointer;
  display: inline-grid;
  place-items: center;
  transition: transform var(--md-sys-motion-spring-default-spatial),
              border-color var(--md-sys-motion-spring-fast-effects),
              border-radius var(--md-sys-motion-spring-default-spatial);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent);
}
.m3e4dsh-swatch:hover { transform: scale(1.1); border-radius: var(--md-sys-shape-corner-medium); }
.m3e4dsh-swatch[aria-pressed="true"] {
  border-color: var(--dsw-alias-label-primary);
  border-radius: var(--md-sys-shape-corner-medium);
  transform: scale(1.06);
}
.m3e4dsh-swatch m3e-icon { color: var(--md-sys-color-on-primary); filter: drop-shadow(0 1px 1px color-mix(in srgb, var(--md-sys-color-on-surface) 40%, transparent)); }
.m3e4dsh-color-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.m3e4dsh-native-color {
  width: 40px;
  height: 40px;
  border: none;
  padding: 0;
  background: transparent;
  cursor: pointer;
  border-radius: var(--md-sys-shape-corner-medium);
  overflow: hidden;
}
.m3e4dsh-hex-input {
  height: 40px;
  width: 112px;
  border-radius: var(--md-sys-shape-corner-medium);
  border: 1.5px solid var(--md-sys-color-outline-variant, var(--dsw-alias-border-l3));
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  padding: 0 12px;
  font-family: 'Google Sans Code', ui-monospace, monospace;
  font-size: 13.5px;
  letter-spacing: 0.04em;
  outline: none;
  text-transform: uppercase;
}
.m3e4dsh-hex-input:focus { border-color: var(--md-sys-color-primary, var(--dsw-alias-brand-primary)); }
.m3e4dsh-variant-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(148px, 1fr));
  gap: 10px;
}
.m3e4dsh-variant {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--md-sys-shape-corner-large);
  border: 1.5px solid var(--md-sys-color-outline-variant, var(--dsw-alias-border-l2));
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              border-color var(--md-sys-motion-spring-fast-effects),
              border-radius var(--md-sys-motion-spring-default-spatial),
              transform var(--md-sys-motion-spring-default-spatial);
}
.m3e4dsh-variant:hover { background: var(--dsw-alias-interactive-bg-hover); transform: translateY(-1px); }
.m3e4dsh-variant:active { transform: scale(0.97); border-radius: var(--md-sys-shape-corner-medium); }
.m3e4dsh-variant[aria-pressed="true"] {
  background: var(--md-sys-color-secondary-container, var(--dsw-alias-interactive-bg-hover));
  color: var(--md-sys-color-on-secondary-container, var(--dsw-alias-label-primary));
  border-color: transparent;
}
.m3e4dsh-dots { display: inline-flex; align-items: center; flex: none; }
.m3e4dsh-dot { width: 18px; height: 18px; border-radius: 999px; border: 2px solid var(--dsw-alias-bg-base); }
.m3e4dsh-dot + .m3e4dsh-dot { margin-left: -7px; }
.m3e4dsh-seg-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.m3e4dsh-seg-row m3e-segmented-button { min-width: 230px; max-width: 100%; font-family: 'Google Sans Flex', 'Noto Sans SC', sans-serif; }
.m3e4dsh-page m3e-button, .m3e4dsh-page m3e-icon-button, .m3e4dsh-page m3e-button-segment {
  font-family: 'Google Sans Flex', 'Noto Sans SC', system-ui, sans-serif;
}
.m3e4dsh-page m3e-icon { --m3e-icon-size: 20px; display: inline-block; }
.m3e4dsh-playground {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 20px;
  border-radius: var(--md-sys-shape-corner-extra-large);
  background: var(--md-sys-color-surface-container, var(--dsw-alias-bg-layer-2));
}
.m3e4dsh-shapes { display: flex; align-items: center; gap: 14px; }
.m3e4dsh-shape-btn { cursor: pointer; padding: 0; border: none; background: transparent; display: inline-flex; }
.m3e4dsh-shape-btn:focus-visible { outline: 2px solid var(--md-sys-color-primary, var(--dsw-alias-brand-primary)); outline-offset: 4px; border-radius: var(--md-sys-shape-corner-large); }
.m3e4dsh-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.m3e4dsh-note {
  font: var(--md-sys-typescale-body-small-font-weight, 400)
    var(--md-sys-typescale-body-small-font-size, 12px)
    / var(--md-sys-typescale-body-small-line-height, 16px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}
.m3e4dsh-note code {
  font-family: 'Google Sans Code', ui-monospace, monospace;
  font-size: 11.5px;
  background: var(--dsw-alias-markdown-inline-code, var(--dsw-alias-bg-layer-2));
  border-radius: var(--md-sys-shape-corner-extra-small);
  padding: 1px 5px;
}
@media (max-width: 700px) {
  .m3e4dsh-page { padding: 0 !important; max-width: 100% !important; }
  .m3e4dsh-card { padding: 16px; border-radius: var(--md-sys-shape-corner-large); }
  .m3e4dsh-palette-dropdown, .m3e4dsh-page m3e-dropdown, .m3e4dsh-page m3e-text-field { min-width: 0 !important; width: 100% !important; max-width: 100% !important; }
  .m3e4dsh-hex-wrap { min-width: 0 !important; flex: 1 1 120px; }
  .m3e4dsh-hero { flex-direction: column; align-items: flex-start; }
  .m3e4dsh-seg-row { flex-direction: column; align-items: flex-start; }
  .m3e4dsh-seg-row m3e-segmented-button { width: 100%; min-width: 0; }
}
`
