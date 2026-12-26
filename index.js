import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FONT_FILES } from './font-manifest.js'

const FONT_ROUTE = '/m3e4dsh/fonts'
const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'fonts')
const ALLOWED_FONTS = new Set(FONT_FILES)
const FONT_CACHE = new Map()
const MAX_CACHED_BYTES = 32 * 1024 * 1024
let cachedBytes = 0

function loadFont(fileName) {
  const hit = FONT_CACHE.get(fileName)
  if (hit) return Promise.resolve(hit)
  return readFile(path.join(FONT_DIR, fileName)).then((bytes) => {
    if (bytes.byteLength <= 4 * 1024 * 1024 && cachedBytes + bytes.byteLength <= MAX_CACHED_BYTES) {
      FONT_CACHE.set(fileName, bytes)
      cachedBytes += bytes.byteLength
    }
    return bytes
  })
}

async function serveFont(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } })
  }
  const url = new URL(request.url)
  const prefix = `${FONT_ROUTE}/`
  if (!url.pathname.startsWith(prefix)) return new Response(null, { status: 404 })

  let fileName
  try {
    fileName = decodeURIComponent(url.pathname.slice(prefix.length))
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!ALLOWED_FONTS.has(fileName)) return new Response(null, { status: 404 })

  try {
    const bytes = await loadFont(fileName)
    const headers = {
      'content-type': 'font/woff2',
      'content-length': String(bytes.byteLength),
      'cache-control': 'public, max-age=31536000, immutable',
      'access-control-allow-origin': '*',
      'x-content-type-options': 'nosniff',
    }
    return new Response(request.method === 'HEAD' ? null : new Uint8Array(bytes), { status: 200, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}

/**
 * Host half: serves the bundled Google Sans Flex, Google Sans Code and Noto Sans SC
 * woff2 subsets from the same origin so font loading works offline, under CSP, and
 * without third-party requests. Headless profiles have no `webServer`, so the route
 * mounts only where a web server exists.
 */
export function apply(ctx) {
  ctx.inject(['webServer'], (wctx) => {
    wctx.effect(
      () => wctx.webServer.register({ kind: 'prefix', path: FONT_ROUTE, resource: serveFont }),
      'm3e4dsh: font route',
    )
  })
}
