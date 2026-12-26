/** Extra global styles: Material Symbols alignment, Expressive thinking stream card,
 * shape-morphing badges, native input/select/list M3 component styling, menu motion. */
export const THINKING_AND_CONTROLS_CSS = `
/* Material Symbols inline icons */
.m3e4dsh-ms { display: inline-block; vertical-align: middle; flex: none; user-select: none; }
svg[data-dsh-icon-sprite] symbol { fill: currentColor; }

/* Busy indicators -> M3E shape-morphing loading indicator overlays */
.m3e4dsh-busy-slot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  vertical-align: middle;
}

/* ── Thinking: Expressive stream card & character spring motion ─────────── */
.m3e4dsh-w { display: inline-block; }
.m3e4dsh-ch { display: inline-block; }

.m3e4dsh-think {
  position: relative;
  /* Vertical rhythm is owned by the host: the reasoning thinkBody pads 4px and
     tool-call rows use the same 4px container gap, so thinking and command rows
     share one spacing scale instead of ad-hoc margins. */
  margin: 0 0 0 -6px;
  padding: 12px 18px 14px;
  border-radius: var(--md-sys-shape-corner-medium) var(--md-sys-shape-corner-extra-large)
    var(--md-sys-shape-corner-extra-large) var(--md-sys-shape-corner-medium);
  background: var(--md-sys-color-surface-container-low);
  border: 1px solid var(--md-sys-color-outline-variant);
  border-inline-start: 4px solid var(--md-sys-color-outline-variant);
  box-shadow: none;
  transition: border-radius var(--md-sys-motion-spring-default-spatial),
              background-color var(--md-sys-motion-spring-default-effects),
              border-color var(--md-sys-motion-spring-fast-effects),
              box-shadow var(--md-sys-motion-spring-default-effects);
}
.m3e4dsh-think[data-running="true"] {
  border-radius: var(--md-sys-shape-corner-medium) var(--md-sys-shape-corner-extra-large-increased)
    var(--md-sys-shape-corner-extra-large-increased) var(--md-sys-shape-corner-medium);
  background: linear-gradient(135deg,
    color-mix(in srgb, var(--md-sys-color-primary-container) 42%, var(--md-sys-color-surface-container-low)) 0%,
    var(--md-sys-color-surface-container-low) 58%,
    color-mix(in srgb, var(--md-sys-color-tertiary-container) 26%, var(--md-sys-color-surface-container-low)) 100%);
  background-size: 200% 200%;
  border-color: color-mix(in srgb, var(--md-sys-color-primary) 28%, transparent);
  border-inline-start-color: var(--md-sys-color-primary);
  box-shadow: 0 6px 24px -12px color-mix(in srgb, var(--md-sys-color-primary) 35%, transparent);
}
@media (prefers-reduced-motion: no-preference) {
  .m3e4dsh-think[data-running="true"] {
    animation: m3e4dsh-think-aurora 6s ease-in-out infinite alternate;
  }
}
@keyframes m3e4dsh-think-aurora {
  from { background-position: 0% 40%; }
  to { background-position: 100% 60%; }
}
.m3e4dsh-think-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 4px 12px 4px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--md-sys-color-primary-container) 72%, transparent);
  color: var(--md-sys-color-on-primary-container);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.m3e4dsh-think-status m3e-loading-indicator {
  width: 18px !important;
  --m3e-loading-indicator-active-indicator-size: 18px !important;
}
.m3e4dsh-think-md {
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: calc(23px + var(--dsh-content-font-delta-secondary, 0px));
  color: var(--md-sys-color-on-surface-variant);
}
.m3e4dsh-think-md p { margin: 0 0 10px; }
.m3e4dsh-think-md p:last-child { margin-bottom: 0; }
.m3e4dsh-think-md strong { color: var(--md-sys-color-on-surface); font-weight: 600; }
.m3e4dsh-think-md code { color: var(--md-sys-color-primary); }

/* Thinking disclosure rows: same 4px vertical rhythm as the think card. */
.lcKema_root[data-variant="think"] {
  gap: 4px;
}
.lcKema_root[data-variant="think"] [data-disclosure-row] {
  border-radius: var(--md-sys-shape-corner-medium);
  min-height: 36px;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              transform var(--md-sys-motion-spring-fast-spatial);
}
.lcKema_root[data-variant="think"] [data-disclosure-row]:hover {
  background-color: color-mix(in srgb, var(--md-sys-color-primary) 6%, transparent);
}
.lcKema_root[data-variant="think"][data-state="running"] .lcKema_title {
  color: var(--md-sys-color-primary);
  font-weight: 600;
}
.lcKema_summaryText .m3e4dsh-w, .lcKema_summaryText .m3e4dsh-ch { display: inline-block; }
.m3e4dsh-think-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-left: 6px;
  flex: none;
  transition: opacity var(--md-sys-motion-spring-default-effects),
              transform var(--md-sys-motion-spring-default-spatial);
}
.m3e4dsh-think-badge m3e-shape {
  width: 20px;
  --m3e-shape-size: 20px;
  --m3e-shape-container-color: var(--md-sys-color-primary);
}
.m3e4dsh-think-badge.m3e4dsh-badge-fade {
  opacity: 0;
  transform: scale(1.55) rotate(45deg);
}

/* ── Sidebar: M3E pill navigation & tonal hierarchy ─────────────────────── */
[class*="_sidebar"] [class*="_panelRow"],
[class*="_sidebar"] [class*="_navRow"] {
  border-radius: 999px !important;
  min-height: 40px;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              color var(--md-sys-motion-spring-fast-effects),
              transform var(--md-sys-motion-spring-fast-spatial);
}
[class*="_sidebar"] [class*="_sessionRow"],
[class*="_sidebar"] [class*="_projectRow"] {
  border-radius: var(--md-sys-shape-corner-medium);
}
[class*="_sidebar"] [class*="_sessionRow"][class*="_selected"] {
  background-color: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-weight: 500;
}
[class*="_sidebar"] button[class*="newChat"],
[class*="_sidebar"] button[class*="new-chat"] {
  border-radius: 999px !important;
}

/* ── Menus & dropdowns: m3e-menu surface geometry + spring open ─────────── */
[role="menu"] {
  padding: 4px;
  border-radius: var(--md-sys-shape-corner-small) !important;
  box-shadow: var(--md-sys-elevation-level3) !important;
  max-width: min(360px, calc(100vw - 24px));
}
[data-menu-material] [role="menuitem"],
[role="menu"] [role="menuitem"],
[role="menu"] [role="menuitemradio"],
[role="menu"] [role="menuitemcheckbox"],
[data-context-menu] [role="menuitem"] {
  border-radius: var(--md-sys-shape-corner-extra-small) !important;
  min-height: 48px !important;
  margin-inline: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              transform var(--md-sys-motion-spring-fast-spatial),
              border-radius var(--md-sys-motion-spring-default-spatial);
}
[data-menu-material] [role="menuitem"]:active,
[role="menu"] [role="menuitem"]:active {
  transform: scale(0.97);
  border-radius: var(--md-sys-shape-corner-extra-small);
}

/* ── Native settings lists -> M3 segmented ListItem geometry ─────────────── */
[data-m3e4dsh-seg-group] {
  gap: 2px !important;
  row-gap: 2px !important;
  column-gap: 0 !important;
}
div[data-m3e4dsh-seg][data-m3e4dsh-seg] {
  background: var(--md-sys-color-surface-container) !important;
  background-color: var(--md-sys-color-surface-container) !important;
  border: none !important;
  border-top: none !important;
  border-bottom: none !important;
  border-left: none !important;
  border-right: none !important;
  box-shadow: none !important;
  padding: 14px 18px;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              border-radius var(--md-sys-motion-spring-default-spatial),
              transform var(--md-sys-motion-spring-fast-spatial);
}
div[data-m3e4dsh-seg][data-m3e4dsh-seg]:hover {
  background: var(--md-sys-color-surface-container-high) !important;
}
div[data-m3e4dsh-seg][data-m3e4dsh-seg-pos="first"] { border-radius: var(--md-sys-shape-corner-extra-large) var(--md-sys-shape-corner-extra-large) var(--md-sys-shape-corner-medium) var(--md-sys-shape-corner-medium) !important; }
div[data-m3e4dsh-seg][data-m3e4dsh-seg-pos="middle"] { border-radius: var(--md-sys-shape-corner-medium) !important; }
div[data-m3e4dsh-seg][data-m3e4dsh-seg-pos="last"] { border-radius: var(--md-sys-shape-corner-medium) var(--md-sys-shape-corner-medium) var(--md-sys-shape-corner-extra-large) var(--md-sys-shape-corner-extra-large) !important; }
div[data-m3e4dsh-seg][data-m3e4dsh-seg-pos="only"] { border-radius: var(--md-sys-shape-corner-extra-large) !important; }
[data-m3e4dsh-seg-group] div[data-m3e4dsh-seg][data-m3e4dsh-seg] > div:last-child, div[data-m3e4dsh-seg][data-m3e4dsh-seg][class*="_row"] { border-bottom-color: transparent !important; }

/* ── Native dropdown selector buttons -> M3 tonal select pill ───────────── */
[data-m3e4dsh-select-btn] {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  border: none !important;
  border-radius: 999px !important;
  min-height: 40px;
  padding-inline: 16px !important;
  font-weight: 500 !important;
  font-family: var(--dsw-font-family) !important;
  box-shadow: none !important;
  transition: transform var(--md-sys-motion-spring-default-spatial),
              border-radius var(--md-sys-motion-spring-default-spatial),
              background-color var(--md-sys-motion-spring-fast-effects) !important;
}
[data-m3e4dsh-select-btn]:hover {
  background: color-mix(in srgb, var(--md-sys-color-secondary-container) 88%, var(--md-sys-color-on-secondary-container) 12%) !important;
}
[data-m3e4dsh-select-btn]:active {
  transform: scale(0.95) !important;
  border-radius: var(--md-sys-shape-corner-medium) !important;
}
[data-m3e4dsh-select-btn] svg { color: currentColor !important; }

/* ── Native text inputs -> M3 outlined text-field geometry ────────────────── */
[data-m3e4dsh-input] {
  background: var(--md-sys-color-surface-container-highest) !important;
  background-color: var(--md-sys-color-surface-container-highest) !important;
  color: var(--md-sys-color-on-surface) !important;
  border: none !important;
  border-bottom: 1px solid var(--md-sys-color-outline) !important;
  border-radius: var(--md-sys-shape-corner-extra-small) !important;
  min-height: 42px;
  padding-inline: 14px !important;
  font-family: var(--dsw-font-family) !important;
  box-shadow: none !important;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              border-color var(--md-sys-motion-spring-fast-effects),
              border-radius var(--md-sys-motion-spring-default-spatial);
}
[data-m3e4dsh-input]:focus {
  border-bottom-color: var(--md-sys-color-primary) !important;
  border-bottom-width: 3px !important;
  outline: none !important;
  box-shadow: 0 3px 0 -1px var(--md-sys-color-primary) !important;
}
[data-m3e4dsh-input][class*="searchInput"] {
  border-radius: 999px !important;
  border-bottom: 2px solid transparent !important;
  min-height: 40px;
  padding-left: 32px !important;
}
[data-m3e4dsh-input][class*="searchInput"]:focus {
  border-radius: 999px !important;
  border-bottom-color: var(--md-sys-color-primary) !important;
  box-shadow: none !important;
}

/* Settings dialog nav rail as an M3 navigation rail with pill items */
div[role="dialog"] nav {
  font-family: var(--dsw-font-family);
}
div[role="dialog"] button[class*="navCell"] {
  border-radius: 999px !important;
  height: 44px;
  margin-block: 2px;
  transition: background-color var(--md-sys-motion-spring-fast-effects),
              color var(--md-sys-motion-spring-fast-effects),
              transform var(--md-sys-motion-spring-fast-spatial) !important;
}
div[role="dialog"] button[class*="navCell"][class*="active"],
div[role="dialog"] button[class*="navCell"][aria-current="true"] {
  background: var(--md-sys-color-secondary-container) !important;
  color: var(--md-sys-color-on-secondary-container) !important;
  font-weight: 600 !important;
}
div[role="dialog"] button[class*="navCell"][class*="active"] svg,
div[role="dialog"] button[class*="navCell"][aria-current="true"] svg { color: var(--md-sys-color-primary); }
div[role="dialog"][class*="panel"] {
  border-radius: var(--md-sys-shape-corner-extra-large) !important;
  background: var(--md-sys-color-surface) !important;
  box-shadow: var(--md-sys-elevation-level3) !important;
}
`

export const COMPONENT_PAGE_CSS = `
/* M3E card header with icon badge */
.m3e4dsh-card-head { display: flex; align-items: center; gap: 14px; }
.m3e4dsh-card-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--md-sys-shape-corner-large);
  background: var(--md-sys-color-primary-container, var(--dsw-alias-bg-layer-3));
  color: var(--md-sys-color-on-primary-container, var(--dsw-alias-label-primary));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.m3e4dsh-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: var(--md-sys-typescale-label-large-font-weight, 600)
    var(--md-sys-typescale-label-large-font-size, 14px)
    / var(--md-sys-typescale-label-large-line-height, 20px)
    var(--dsw-font-family);
  letter-spacing: 0.08em;
  margin-bottom: 8px;
  opacity: 0.88;
}

/* Grouped m3e-list variant="segmented" */
.m3e4dsh-list-section { display: flex; flex-direction: column; gap: 10px; }
.m3e4dsh-group-label {
  margin: 0;
  font: var(--md-sys-typescale-label-large-font-weight, 600)
    var(--md-sys-typescale-label-large-font-size, 14px)
    / var(--md-sys-typescale-label-large-line-height, 20px)
    var(--dsw-font-family);
  letter-spacing: 0.03em;
  color: var(--md-sys-color-primary, var(--dsw-alias-brand-primary));
}
.m3e4dsh-seg-list {
  width: 100%;
  --m3e-segmented-list-item-container-color: var(--dsw-alias-bg-layer-1, var(--md-sys-color-surface-container));
  --m3e-segmented-list-segment-gap: 2px;
  --m3e-list-item-container-color: var(--dsw-alias-bg-layer-1, var(--md-sys-color-surface-container));
}
.m3e4dsh-switch-li { cursor: default; }
.m3e4dsh-li-headline {
  font: var(--md-sys-typescale-title-medium-font-weight, 500)
    var(--md-sys-typescale-title-medium-font-size, 16px)
    / var(--md-sys-typescale-title-medium-line-height, 24px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-primary);
}
.m3e4dsh-li-desc {
  font: var(--md-sys-typescale-body-small-font-weight, 400)
    var(--md-sys-typescale-body-small-font-size, 12px)
    / var(--md-sys-typescale-body-small-line-height, 16px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-secondary);
}
.m3e4dsh-lead-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  background: var(--md-sys-color-secondary-container, var(--dsw-alias-bg-layer-2));
  color: var(--md-sys-color-on-secondary-container, var(--dsw-alias-label-primary));
  margin-right: 4px;
}

/* Seed field row: color well + m3e-text-field + tonal random button */
.m3e4dsh-seed-field-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.m3e4dsh-color-well {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: var(--md-sys-shape-corner-large);
  border: 1.5px solid var(--md-sys-color-outline-variant, var(--dsw-alias-border-l3));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
  flex: none;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  transition: border-radius var(--md-sys-motion-spring-default-spatial),
              transform var(--md-sys-motion-spring-fast-spatial);
}
.m3e4dsh-color-well:hover { border-radius: var(--md-sys-shape-corner-large-increased); transform: scale(1.05); }
.m3e4dsh-color-well input[type="color"] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 1;
  margin: 0;
  padding: 0;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
  cursor: pointer;
}
.m3e4dsh-color-well input[type="color"]::-webkit-color-swatch-wrapper { padding: 0 !important; }
.m3e4dsh-color-well input[type="color"]::-webkit-color-swatch { border: none !important; border-radius: 0 !important; box-shadow: none !important; }
.m3e4dsh-hex-wrap { flex: 1 1 200px; min-width: 180px; }
.m3e4dsh-hex-wrap m3e-text-field { width: 100%; font-family: 'Google Sans Code', 'Noto Sans SC', monospace; }
.m3e4dsh-random-btn { flex: none; }

/* Palette dropdown */
.m3e4dsh-palette-select-row { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; }
.m3e4dsh-palette-dropdown { flex: 1 1 280px; min-width: 240px; max-width: 100%; font-family: 'Google Sans Flex', 'Noto Sans SC', sans-serif; }
.m3e4dsh-page m3e-text-field, .m3e4dsh-page m3e-dropdown {
  --m3e-form-field-outline-color: var(--md-sys-color-outline);
  --m3e-form-field-focused-outline-color: var(--md-sys-color-primary);
  --m3e-outlined-form-field-container-shape: var(--md-sys-shape-corner-extra-small);
  --m3e-form-field-container-shape: var(--md-sys-shape-corner-extra-small-top);
  max-width: 100%;
}
.m3e4dsh-opt-dots { display: inline-flex; align-items: center; width: 28px; height: 22px; }
.m3e4dsh-opt-dots i { width: 14px; height: 14px; border-radius: 999px; display: inline-block; border: 2px solid var(--md-sys-color-surface, var(--dsw-alias-bg-base)); }
.m3e4dsh-opt-dots i + i { margin-left: -6px; }
.m3e4dsh-role-preview { display: inline-flex; gap: 10px; align-items: center; padding: 6px 10px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); }
.m3e4dsh-role-swatch { width: 26px; height: 26px; border-radius: 999px; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent); }
.m3e4dsh-ms-strip { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.m3e4dsh-ms-chip {
  width: 40px;
  height: 40px;
  border-radius: var(--md-sys-shape-corner-large);
  background: var(--md-sys-color-surface-container-high, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Shape playground */
.m3e4dsh-playground {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 20px 16px 16px;
  border-radius: var(--md-sys-shape-corner-extra-large);
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--md-sys-color-outline-variant, var(--dsw-alias-border-l2));
}
.m3e4dsh-shapes { gap: 20px; min-height: 76px; }
.m3e4dsh-shape-btn {
  transition: transform var(--md-sys-motion-spring-default-spatial);
}
.m3e4dsh-shape-btn:hover { transform: scale(1.1) rotate(-6deg); }
.m3e4dsh-shape-btn:active { transform: scale(0.9); }
.m3e4dsh-playground .m3e4dsh-actions { justify-content: center; gap: 8px; }
.m3e4dsh-shape-caption {
  font-family: 'Google Sans Code', ui-monospace, monospace;
  font-size: 12px;
  padding: 3px 12px;
  border-radius: 999px;
  background: var(--md-sys-color-secondary-container, var(--dsw-alias-bg-layer-2));
  color: var(--md-sys-color-on-secondary-container, var(--dsw-alias-label-primary));
}
.m3e4dsh-pulse-count {
  font: var(--md-sys-typescale-label-large-font-weight, 600)
    var(--md-sys-typescale-label-large-font-size, 14px)
    / var(--md-sys-typescale-label-large-line-height, 20px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-secondary);
  min-width: 14px;
}

/* Release highlights shown in the playground card */
.m3e4dsh-highlights {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: var(--md-sys-shape-corner-large);
  background: color-mix(in srgb, var(--md-sys-color-secondary-container) 18%, var(--dsw-alias-bg-base));
  border: 1px solid var(--md-sys-color-outline-variant, var(--dsw-alias-border-l2));
}
.m3e4dsh-highlights-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--md-sys-color-primary, var(--dsw-alias-brand-primary));
}
.m3e4dsh-highlights-head m3e-icon { color: var(--md-sys-color-primary, var(--dsw-alias-brand-primary)); }
.m3e4dsh-highlights-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.m3e4dsh-highlight-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font: var(--md-sys-typescale-body-small-font-weight, 400)
    var(--md-sys-typescale-body-small-font-size, 12px)
    / var(--md-sys-typescale-body-small-line-height, 16px)
    var(--dsw-font-family);
  color: var(--dsw-alias-label-secondary);
}
.m3e4dsh-highlight-icon {
  flex: none;
  margin-top: 1px;
  color: var(--md-sys-color-primary, var(--dsw-alias-brand-primary));
}

/* Quick palette menu in composer */
.m3e4dsh-quick-menu { display: inline-flex; align-items: center; font-family: 'Google Sans Flex', 'Noto Sans SC', sans-serif; }
.m3e4dsh-quick-btn { font-family: 'Google Sans Flex', 'Noto Sans SC', sans-serif; }
.m3e4dsh-m3-menu { font-family: 'Google Sans Flex', 'Noto Sans SC', sans-serif; }
.m3e4dsh-m3-menu m3e-menu-item { font-family: 'Google Sans Flex', 'Noto Sans SC', sans-serif; }
.m3e4dsh-menu-dot { width: 16px; height: 16px; border-radius: 999px; display: inline-block; margin: 4px; }


.m3e4dsh-think-ind-box {
  width: 20px;
  height: 20px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.m3e4dsh-think-ind-box m3e-loading-indicator {
  width: 18px !important;
  height: 18px !important;
  --m3e-loading-indicator-active-indicator-size: 18px !important;
}



div[data-m3e4dsh-seg][data-m3e4dsh-seg] {
  margin-block: 0 !important;
  padding: 14px 16px !important;
}



/* Host native switches replaced by real <m3e-switch> (M3 52x32 track spec) */
.m3e4dsh-switch-slot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: 52px;
  height: 32px;
  vertical-align: middle;
}

/* Mobile M3 spec: no horizontal overflow, 48dp touch targets */
@media (max-width: 767px) {
  [role="menu"], [data-menu-material] { max-width: calc(100vw - 24px) !important; }
  [role="menu"] [role="menuitem"], [role="menu"] [role="menuitemradio"], [role="menu"] [role="menuitemcheckbox"] { min-height: 48px !important; }
  div[data-m3e4dsh-seg][data-m3e4dsh-seg] { min-height: 52px; }
  .m3e4dsh-playground { padding: 16px 10px 12px; }
  .m3e4dsh-shapes { gap: 14px; }
}


div[data-m3e4dsh-seg][data-m3e4dsh-seg]::before,
div[data-m3e4dsh-seg][data-m3e4dsh-seg]::after {
  content: none !important;
  display: none !important;
}
div[data-m3e4dsh-seg][data-m3e4dsh-seg] [class*="_divider"] { display: none !important; }
[class*="_themeCube"] {
  border-color: var(--md-sys-color-outline-variant) !important;
  border-radius: var(--md-sys-shape-corner-large) !important;
}
body [data-composer-card] button [class*="_triggerIcon"],
body [data-composer-card] button [class*="_chevron"] {
  min-height: 0 !important;
}
@media (max-width: 767px) {
  body [data-composer-card] button[class*="_trigger"],
  body [data-composer-card] button[class*="_select"] {
    min-height: 32px !important;
    align-items: center !important;
  }
}

`
