/**
 * Static checks for the bundle: manifest shape, locale dictionaries, icon and
 * preview constraints from the DSH plugin docs, and the built client bundle's
 * loader registration.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const problems = []
const warnings = []
const fail = (msg) => problems.push(msg)
const warn = (msg) => warnings.push(msg)

function readJson(rel) {
  const p = path.join(ROOT, rel)
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch (error) {
    fail(`${rel}: cannot parse JSON (${error.message})`)
    return null
  }
}

const pkg = readJson('package.json')
if (pkg) {
  if (pkg.name !== 'dsh-m3e4dsh') fail(`package.json: unexpected name ${pkg.name}`)
  if (!pkg.exports?.['.']) fail('package.json: missing exports["."]')
  if (pkg.exports?.['./client'] !== './client.js') fail('package.json: exports["./client"] must be ./client.js')
  if (pkg.exports?.['./icon'] !== './icon.svg') fail('package.json: exports["./icon"] must be ./icon.svg')
  if (!pkg.exports?.['./locale/*.json']) fail('package.json: missing exports["./locale/*.json"]')
  if (!pkg.dsh?.bundle?.patch) fail('package.json: missing dsh.bundle.patch')
  if (pkg.dsh?.client?.platform !== 'web') fail('package.json: dsh.client.platform must be "web"')
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg']) {
    if (!fs.existsSync(path.join(ROOT, file))) fail(`package.json: declared file ${file} does not exist`)
  }
  if (!(pkg.files ?? []).includes('font-manifest.js')) warn('package.json: files should include font-manifest.js')
  if (!(pkg.files ?? []).includes('docs')) warn('package.json: files should include docs')
}

for (const locale of ['en', 'zh']) {
  const json = readJson(`locale/${locale}.json`)
  if (!json) continue
  const meta = json.meta
  if (!meta?.title) fail(`locale/${locale}.json: meta.title missing`)
  if (!meta?.description) fail(`locale/${locale}.json: meta.description missing`)
  if (!meta?.detail) fail(`locale/${locale}.json: meta.detail missing`)
  if (meta?.detail && !fs.existsSync(path.join(ROOT, meta.detail))) fail(`locale/${locale}.json: meta.detail target missing`)
  if (meta?.detail) {
    const lines = fs.readFileSync(path.join(ROOT, meta.detail), 'utf8').trim().split('\n')
    if (lines.length !== 1 || !/^!\[[^\]]+\]\(preview\.svg\)$/.test(lines[0])) {
      fail(`${meta.detail}: must be exactly one line: ![alt](preview.svg)`)
    }
  }
}

const previewPath = path.join(ROOT, 'docs/preview.svg')
if (fs.existsSync(previewPath)) {
  const svg = fs.readFileSync(previewPath, 'utf8')
  if (!/width="640"[^>]*height="300"|height="300"[^>]*width="640"/.test(svg)) fail('docs/preview.svg: must be 640x300')
  if (/<text|<style|<script|href=|url\(|@import|@font-face|<image/i.test(svg)) {
    fail('docs/preview.svg: must be text-free, self-contained, and free of scripts/styles/fonts/images')
  }
}
const iconPath = path.join(ROOT, 'icon.svg')
if (fs.existsSync(iconPath)) {
  const svg = fs.readFileSync(iconPath, 'utf8')
  if (!/viewBox="0 0 36 36"/.test(svg)) fail('icon.svg: viewBox must be 0 0 36 36')
  if (/<style|<text|<image|<script|href=|url\(|@import/i.test(svg)) fail('icon.svg: must be flat fills only')
}

// cordis.patch.yml must insert one row whose name is the package name.
const patch = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8')
if (!patch.includes('- insert:') || !patch.includes("name: 'dsh-m3e4dsh'")) fail('cordis.patch.yml: must insert the dsh-m3e4dsh row')

// client.js must register through __ModuleLoader__.load with the package id.
const clientPath = path.join(ROOT, 'client.js')
if (!fs.existsSync(clientPath)) {
  fail('client.js: missing — run pnpm run build')
} else {
  const client = fs.readFileSync(clientPath, 'utf8')
  if (!client.includes('window.__ModuleLoader__.load(')) fail('client.js: missing __ModuleLoader__.load call')
  if (!client.includes('id: "dsh-m3e4dsh"')) fail('client.js: loader id must be dsh-m3e4dsh')
  if (!client.includes('require("react")')) fail('client.js: must use the baseline react external via require("react")')
  if (client.includes('require("@m3e/web') || client.includes('require("lit') || client.includes('require("@material')) {
    fail('client.js: vendor libraries must be bundled, not required at runtime')
  }
  const sizeMb = fs.statSync(clientPath).size / 1024 / 1024
  console.log(`client.js: ${sizeMb.toFixed(2)} MiB`)
}

const fontFiles = fs.readdirSync(path.join(ROOT, 'assets/fonts')).filter((f) => f.endsWith('.woff2'))
const manifest = fs.readFileSync(path.join(ROOT, 'font-manifest.js'), 'utf8')
const listed = [...manifest.matchAll(/["']([^"']+\.woff2)["']/g)].map((m) => m[1])
if (fontFiles.length === 0) fail('assets/fonts: no woff2 files')
if (listed.length !== fontFiles.length) fail(`font-manifest.js lists ${listed.length}, disk has ${fontFiles.length}`)
for (const file of listed) {
  if (!fontFiles.includes(file)) fail(`font-manifest.js lists missing file ${file}`)
}
console.log(`fonts: ${fontFiles.length} woff2 files`)

for (const msg of warnings) console.warn(`warn: ${msg}`)
if (problems.length > 0) {
  for (const msg of problems) console.error(`error: ${msg}`)
  process.exitCode = 1
} else {
  console.log('check: OK')
}
