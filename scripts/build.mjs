/**
 * Builds client.js — the browser half of the plugin, wrapped in the
 * window.__ModuleLoader__.load({ id, factory }) contract the DSH web shell
 * consumes.
 *
 * Everything except the baseline React externals is bundled: @m3e/web (Lit
 * custom elements), @material/material-color-utilities, lit, tslib.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'client.js')
const ENTRY = path.join(ROOT, 'src', 'client.js')

const BASELINE_EXTERNALS = [
  'react',
  'react-dom',
  'react-dom/client',
  'react/jsx-runtime',
]

export async function buildClient() {
  const result = await build({
    entryPoints: [ENTRY],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'browser',
    target: ['chrome100', 'safari16', 'firefox115'],
    jsx: 'transform',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
    external: BASELINE_EXTERNALS,
    legalComments: 'none',
    charset: 'utf8',
    minify: false,
    keepNames: false,
    logLevel: 'warning',
    define: {
      'process.env.NODE_ENV': '"production"',
    },
  })

  if (result.errors.length > 0) {
    throw new Error(`esbuild reported ${result.errors.length} error(s)`)
  }
  const output = result.outputFiles.find((f) => f.path.endsWith('.js')) ?? result.outputFiles[0]
  if (!output) throw new Error('esbuild produced no output')

  const bundled = output.text
  const wrapped = [
    '/* dsh-m3e4dsh — Material 3 Expressive theme for the DeepSeek Harness Web UI. */',
    '/* Built by scripts/build.mjs. Do not edit by hand. */',
    'window.__ModuleLoader__.load({',
    '  id: "dsh-m3e4dsh",',
    '  factory: function (require) {',
    '    var module = { exports: {} };',
    '    var exports = module.exports;',
    '    (function (module, exports, require) {',
    '      "use strict";',
    bundled,
    '    })(module, exports, require);',
    '    return module.exports;',
    '  },',
    '});',
    '',
  ].join('\n')

  fs.writeFileSync(OUT, wrapped, 'utf8')
  const stat = fs.statSync(OUT)
  console.log(`client.js ${(stat.size / 1024).toFixed(1)} KiB`)
  return { size: stat.size }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildClient()
}
