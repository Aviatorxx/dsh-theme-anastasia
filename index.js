/**
 * dsh-theme-anastasia v1.8.0 — Host side plugin.
 *
 * Zero external runtime dependencies: safe against host version drift.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'theme-anastasia'
export const inject = []

export const VERSION = '1.8.0'
export const ROUTE_PREFIX = '/dsh-theme-anastasia'
export const CONFIG_ROUTE = `${ROUTE_PREFIX}/config.json`
export const ASSET_ROUTE = `${ROUTE_PREFIX}/asset`
export const ASSET_PREFIX = `${ASSET_ROUTE}/`
export const CUSTOM_MEDIA_ROUTE = `${ROUTE_PREFIX}/custom-media`

const MAX_CONFIG_BODY_BYTES = 16 * 1024
const MAX_UPLOAD_BYTES = 80 * 1024 * 1024 // 80 MB

/** Built-in Anastasia scenes with per-scene adaptive Cryo palettes. */
export const SCENES = Object.freeze([
  {
    id: 'palace',
    name: '霜冕冰宫',
    enName: 'Frost Palace',
    subtitle: '至冬穹顶 · 单人清冷立绘',
    quote: '霜冕昭苏 · 裁雪辟夜，澄晓终明',
    focus: '50% 24%',
    palette: {
      darkAccent: '#78d8ff',
      darkAccentSoft: '#a8e8ff',
      lightAccent: '#0d63cc',
      auroraA: 'rgba(114, 214, 255, 0.34)',
      auroraB: 'rgba(154, 178, 255, 0.28)',
      auroraC: 'rgba(215, 244, 255, 0.22)',
      sparkRgb: '180, 236, 255',
    },
    wallpaper: `${ASSET_PREFIX}wallpapers/palace.webp?v=${VERSION}`,
    thumb: `${ASSET_PREFIX}thumbs/palace.webp?v=${VERSION}`,
  },
  {
    id: 'frostblade',
    name: '霜刃裁夜',
    enName: 'Frostblade Nocturne',
    subtitle: '7.3官方壁纸 · 星夜冰刃构图',
    quote: '寒锋划破长夜，霜星自此高悬',
    focus: '62% 28%',
    palette: {
      darkAccent: '#74d6ff',
      darkAccentSoft: '#bceeff',
      lightAccent: '#1360c4',
      auroraA: 'rgba(104, 212, 255, 0.36)',
      auroraB: 'rgba(138, 174, 255, 0.28)',
      auroraC: 'rgba(220, 246, 255, 0.24)',
      sparkRgb: '190, 240, 255',
    },
    wallpaper: `${ASSET_PREFIX}wallpapers/frostblade.webp?v=${VERSION}`,
    thumb: `${ASSET_PREFIX}thumbs/frostblade.webp?v=${VERSION}`,
  },
  {
    id: 'nocturne',
    name: '星轮执棋',
    enName: 'Astral Rose Window',
    subtitle: '3K精品二创 · 星轮花窗与冰晶棋杖',
    quote: '星轮流转之下，落子无悔，雪色长明',
    focus: '32% 30%',
    palette: {
      darkAccent: '#8ec8ff',
      darkAccentSoft: '#d2d4ff',
      lightAccent: '#2552b8',
      auroraA: 'rgba(112, 186, 255, 0.36)',
      auroraB: 'rgba(162, 146, 255, 0.32)',
      auroraC: 'rgba(216, 236, 255, 0.22)',
      sparkRgb: '202, 228, 255',
    },
    wallpaper: `${ASSET_PREFIX}wallpapers/nocturne.webp?v=${VERSION}`,
    thumb: `${ASSET_PREFIX}thumbs/nocturne.webp?v=${VERSION}`,
  },
  {
    id: 'official',
    name: '至冬星穹',
    enName: 'Snezhnaya Key Art',
    subtitle: '7.3官方主视觉 · 右侧女皇构图',
    quote: '极冬长夜终将破晓，星穹之下霜华长明',
    focus: '62% 28%',
    palette: {
      darkAccent: '#6cd4ff',
      darkAccentSoft: '#b6ebff',
      lightAccent: '#0969c7',
      auroraA: 'rgba(98, 210, 255, 0.36)',
      auroraB: 'rgba(142, 188, 255, 0.28)',
      auroraC: 'rgba(235, 248, 255, 0.24)',
      sparkRgb: '185, 240, 255',
    },
    wallpaper: `${ASSET_PREFIX}wallpapers/official.webp?v=${VERSION}`,
    thumb: `${ASSET_PREFIX}thumbs/official.webp?v=${VERSION}`,
  },
])

/** Curated one-click style presets. */
export const PRESETS = Object.freeze({
  balanced: {
    label: '通透浑然',
    glassStyle: 'liquid',
    darkSurface: 0.12,
    lightSurface: 0.24,
    darkVeil: 0.06,
    lightVeil: 0.04,
    bgBrightness: 1,
    blurPx: 0,
    panelOpacity: 0.92,
    snowDensity: 0.85,
    auroraIntensity: 0.72,
    parallaxStrength: 0.55,
  },
  readable: {
    label: '清晰阅读',
    glassStyle: 'frosted',
    darkSurface: 0.42,
    lightSurface: 0.58,
    darkVeil: 0.16,
    lightVeil: 0.12,
    bgBrightness: 0.94,
    blurPx: 2,
    panelOpacity: 0.96,
    snowDensity: 0.45,
    auroraIntensity: 0.42,
    parallaxStrength: 0.3,
  },
  immersive: {
    label: '极净赏图',
    glassStyle: 'clear',
    darkSurface: 0.02,
    lightSurface: 0.08,
    darkVeil: 0,
    lightVeil: 0,
    bgBrightness: 1.04,
    blurPx: 0,
    panelOpacity: 0.88,
    snowDensity: 1.0,
    auroraIntensity: 0.85,
    parallaxStrength: 0.8,
  },
})

export const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 5,
  enabled: true,
  scene: 'palace',
  rotateMinutes: 0, // 0 = off, or 10 / 30 / 60
  useCustomMedia: false,
  customMediaFile: '',
  customMediaType: 'image', // 'video' | 'image'
  customMediaLabel: '', // sanitized original filename for display
  wallpaperMotion: 'dynamic', // 'dynamic' | 'static'
  liveEffect: 'snow', // 'snow' | 'stardust' | 'aurora'
  focusOverride: '', // '' | 'left' | 'center' | 'right'
  glassStyle: 'liquid', // 'liquid' | 'frosted' | 'clear'
  composerStyle: 'royal', // 'royal' | 'crystal' | 'minimal'
  heroStyle: 'cryo', // 'cryo' | 'glass' | 'native'
  heroMark: 'cryo', // 'cryo' | 'fish'
  chatReadability: 'smart', // 'smart' | 'cards' | 'column' | 'clear'
  customHeroTitle: '', // '' = keep native DSH headline
  customQuote: '', // '' = default current scene quote
  darkSurface: 0.12,
  lightSurface: 0.24,
  darkVeil: 0.06,
  lightVeil: 0.04,
  bgBrightness: 1,
  blurPx: 0,
  panelOpacity: 0.92,
  snowDensity: 0.85,
  auroraIntensity: 0.72,
  parallaxStrength: 0.55,
  kenBurns: true,
  cursorFrost: true,
  typingSparks: true,
  clickRipple: true,
  heroQuote: true,
  crownOrnament: true,
  sidebarTrigger: true,
  privacyBlur: false,
  customFavicon: true,
  agentPulse: true,
  bootCurtain: true,
  floatingOrb: true,
  paused: false,
})

const ALLOWED_MEDIA_EXT = new Map([
  ['.mp4', { mime: 'video/mp4', mediaType: 'video' }],
  ['.webm', { mime: 'video/webm', mediaType: 'video' }],
  ['.mov', { mime: 'video/quicktime', mediaType: 'video' }],
  ['.gif', { mime: 'image/gif', mediaType: 'image' }],
  ['.webp', { mime: 'image/webp', mediaType: 'image' }],
  ['.avif', { mime: 'image/avif', mediaType: 'image' }],
  ['.png', { mime: 'image/png', mediaType: 'image' }],
  ['.jpg', { mime: 'image/jpeg', mediaType: 'image' }],
  ['.jpeg', { mime: 'image/jpeg', mediaType: 'image' }],
])

const MIME_TO_EXT = new Map([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
  ['video/quicktime', '.mov'],
  ['image/gif', '.gif'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
])

function resolveDshHome() {
  return process.env.DSH_HOME && process.env.DSH_HOME.trim()
    ? path.resolve(process.env.DSH_HOME.trim())
    : path.join(os.homedir(), '.dsh')
}

function clamp(val, min, max, fallback) {
  const n = Number(val)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

const LEGACY_SCENE_MAP = { chess: 'frostblade', throne: 'nocturne' }

function sanitizeText(val, maxLen) {
  if (typeof val !== 'string') return ''
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen)
}

function sanitizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const isLegacyV1 = Number(src.schemaVersion || 1) < 2
  const isPreV5 = Number(src.schemaVersion || 1) < 5
  const migratedScene = LEGACY_SCENE_MAP[src.scene] || src.scene
  const validScene = SCENES.some((s) => s.id === migratedScene) ? migratedScene : DEFAULT_CONFIG.scene
  const focusOverride = ['left', 'center', 'right', ''].includes(src.focusOverride) ? src.focusOverride : ''
  const customMediaFile = typeof src.customMediaFile === 'string' && /^[a-zA-Z0-9._-]+$/.test(src.customMediaFile)
    ? src.customMediaFile
    : ''
  const customMediaType = src.customMediaType === 'video' ? 'video' : 'image'
  const customMediaLabel = sanitizeText(src.customMediaLabel, 80)
  const wallpaperMotion = src.wallpaperMotion === 'static' ? 'static' : 'dynamic'
  const liveEffect = ['snow', 'stardust', 'aurora'].includes(src.liveEffect) ? src.liveEffect : DEFAULT_CONFIG.liveEffect
  const rotateRaw = Number(src.rotateMinutes)
  const rotateMinutes = [0, 10, 30, 60].includes(rotateRaw) ? rotateRaw : 0
  const glassStyle = ['liquid', 'frosted', 'clear'].includes(src.glassStyle) ? src.glassStyle : DEFAULT_CONFIG.glassStyle
  const fallbackComposer = src.crownOrnament === false ? 'minimal' : DEFAULT_CONFIG.composerStyle
  const composerStyle = ['royal', 'crystal', 'minimal'].includes(src.composerStyle) ? src.composerStyle : fallbackComposer
  const heroStyle = ['cryo', 'glass', 'native'].includes(src.heroStyle) ? src.heroStyle : DEFAULT_CONFIG.heroStyle
  const heroMark = ['cryo', 'fish'].includes(src.heroMark) ? src.heroMark : DEFAULT_CONFIG.heroMark
  const rawChatMode = isPreV5 && src.chatReadability === 'cards' ? 'smart' : src.chatReadability
  const chatReadability = ['smart', 'cards', 'column', 'clear'].includes(rawChatMode) ? rawChatMode : DEFAULT_CONFIG.chatReadability
  const customHeroTitle = sanitizeText(src.customHeroTitle, 48)
  const customQuote = sanitizeText(src.customQuote, 120)
  // Upgrade old v1.2 default opacities seamlessly into v1.3+ full-bleed glass
  const legacyDefaultOpacities = isLegacyV1 && Number(src.darkSurface) === 0.36 && Number(src.lightSurface) === 0.56
  return {
    schemaVersion: 5,
    enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_CONFIG.enabled,
    scene: validScene,
    rotateMinutes,
    useCustomMedia: typeof src.useCustomMedia === 'boolean' ? src.useCustomMedia : DEFAULT_CONFIG.useCustomMedia,
    customMediaFile,
    customMediaType,
    customMediaLabel,
    wallpaperMotion,
    liveEffect,
    focusOverride,
    glassStyle,
    composerStyle,
    heroStyle,
    heroMark,
    chatReadability,
    customHeroTitle,
    customQuote,
    darkSurface: legacyDefaultOpacities ? DEFAULT_CONFIG.darkSurface : clamp(src.darkSurface, 0, 0.9, DEFAULT_CONFIG.darkSurface),
    lightSurface: legacyDefaultOpacities ? DEFAULT_CONFIG.lightSurface : clamp(src.lightSurface, 0, 0.92, DEFAULT_CONFIG.lightSurface),
    darkVeil: legacyDefaultOpacities ? DEFAULT_CONFIG.darkVeil : clamp(src.darkVeil, 0, 0.75, DEFAULT_CONFIG.darkVeil),
    lightVeil: legacyDefaultOpacities ? DEFAULT_CONFIG.lightVeil : clamp(src.lightVeil, 0, 0.7, DEFAULT_CONFIG.lightVeil),
    bgBrightness: clamp(src.bgBrightness, 0.65, 1.25, DEFAULT_CONFIG.bgBrightness),
    blurPx: clamp(src.blurPx, 0, 20, DEFAULT_CONFIG.blurPx),
    panelOpacity: clamp(src.panelOpacity, 0.7, 1, DEFAULT_CONFIG.panelOpacity),
    snowDensity: clamp(src.snowDensity, 0, 1.5, DEFAULT_CONFIG.snowDensity),
    auroraIntensity: clamp(src.auroraIntensity, 0, 1.2, DEFAULT_CONFIG.auroraIntensity),
    parallaxStrength: clamp(src.parallaxStrength, 0, 1.2, DEFAULT_CONFIG.parallaxStrength),
    kenBurns: typeof src.kenBurns === 'boolean' ? src.kenBurns : DEFAULT_CONFIG.kenBurns,
    cursorFrost: typeof src.cursorFrost === 'boolean' ? src.cursorFrost : DEFAULT_CONFIG.cursorFrost,
    typingSparks: typeof src.typingSparks === 'boolean' ? src.typingSparks : DEFAULT_CONFIG.typingSparks,
    clickRipple: typeof src.clickRipple === 'boolean' ? src.clickRipple : DEFAULT_CONFIG.clickRipple,
    heroQuote: typeof src.heroQuote === 'boolean' ? src.heroQuote : DEFAULT_CONFIG.heroQuote,
    crownOrnament: typeof src.crownOrnament === 'boolean' ? src.crownOrnament : DEFAULT_CONFIG.crownOrnament,
    sidebarTrigger: typeof src.sidebarTrigger === 'boolean' ? src.sidebarTrigger : DEFAULT_CONFIG.sidebarTrigger,
    privacyBlur: typeof src.privacyBlur === 'boolean' ? src.privacyBlur : DEFAULT_CONFIG.privacyBlur,
    customFavicon: typeof src.customFavicon === 'boolean' ? src.customFavicon : DEFAULT_CONFIG.customFavicon,
    agentPulse: typeof src.agentPulse === 'boolean' ? src.agentPulse : DEFAULT_CONFIG.agentPulse,
    bootCurtain: typeof src.bootCurtain === 'boolean' ? src.bootCurtain : DEFAULT_CONFIG.bootCurtain,
    floatingOrb: typeof src.floatingOrb === 'boolean' ? src.floatingOrb : DEFAULT_CONFIG.floatingOrb,
    paused: typeof src.paused === 'boolean' ? src.paused : DEFAULT_CONFIG.paused,
  }
}

function toInlineJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

function contentTypeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  const found = ALLOWED_MEDIA_EXT.get(ext)
  if (found) return found.mime
  if (ext === '.svg') return 'image/svg+xml'
  return 'application/octet-stream'
}

function parseRange(rangeHeader, totalSize) {
  if (!rangeHeader || typeof rangeHeader !== 'string') return null
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim())
  if (!match) return null
  const startRaw = match[1]
  const endRaw = match[2]
  if (startRaw === '' && endRaw === '') return 'unsatisfiable'
  let start
  let end
  if (startRaw === '') {
    const suffix = Number(endRaw)
    if (!Number.isFinite(suffix) || suffix <= 0) return 'unsatisfiable'
    start = Math.max(0, totalSize - suffix)
    end = totalSize - 1
  } else {
    start = Number(startRaw)
    end = endRaw === '' ? totalSize - 1 : Number(endRaw)
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || end < start) {
    return 'unsatisfiable'
  }
  return { start, end: Math.min(end, totalSize - 1) }
}

function serveFile(req, res, filePath, opts) {
  let stat
  try {
    stat = fs.statSync(filePath)
    if (!stat.isFile()) throw new Error('not file')
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('asset not found')
    return
  }

  const size = stat.size
  const etag = `"${size.toString(16)}-${Math.round(stat.mtimeMs).toString(16)}"`
  const cacheControl = opts && opts.immutable ? 'private, max-age=86400' : 'no-cache'
  const range = parseRange(req.headers.range, size)
  if (range === 'unsatisfiable') {
    res.writeHead(416, { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' })
    res.end()
    return
  }

  if (range !== null) {
    const rangeHeaders = {
      'Content-Type': contentTypeFor(filePath),
      'Accept-Ranges': 'bytes',
      ETag: etag,
      'Cache-Control': 'no-store',
      'Content-Length': range.end - range.start + 1,
      'Content-Range': `bytes ${range.start}-${range.end}/${size}`,
    }
    res.writeHead(206, rangeHeaders)
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    const stream = fs.createReadStream(filePath, { start: range.start, end: range.end })
    stream.on('error', () => res.destroy())
    stream.pipe(res)
    return
  }

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, { ETag: etag, 'Cache-Control': cacheControl })
    res.end()
    return
  }

  const headers = {
    'Content-Type': contentTypeFor(filePath),
    'Accept-Ranges': 'bytes',
    ETag: etag,
    'Cache-Control': cacheControl,
    'Content-Length': size,
  }
  res.writeHead(200, headers)
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  const stream = fs.createReadStream(filePath)
  stream.on('error', () => res.destroy())
  stream.pipe(res)
}

function readBodyBuffer(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > maxBytes) {
        reject(new Error(`Payload exceeds ${Math.round(maxBytes / 1024 / 1024)}MB limit`))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function makeRuntimeReader(packageRoot) {
  const cache = new Map()
  return (file) => {
    const target = path.join(packageRoot, 'runtime', file)
    const stat = fs.statSync(target)
    const hit = cache.get(file)
    if (hit && hit.mtimeMs === stat.mtimeMs && hit.size === stat.size) return hit.text
    const text = fs.readFileSync(target, 'utf8')
    cache.set(file, { mtimeMs: stat.mtimeMs, size: stat.size, text })
    return text
  }
}

export function apply(ctx) {
  const packageRoot = fileURLToPath(new URL('.', import.meta.url))
  const assetsRoot = path.resolve(packageRoot, 'assets')
  const homeDir = resolveDshHome()
  const configFile = path.join(homeDir, 'dsh-theme-anastasia.json')
  const customMediaDir = path.join(homeDir, 'anastasia-media')
  const readRuntime = makeRuntimeReader(packageRoot)

  function loadConfig() {
    try {
      const text = fs.readFileSync(configFile, 'utf8')
      const parsed = JSON.parse(text)
      const cfg = sanitizeConfig(parsed)
      if (cfg.customMediaFile) {
        const mediaPath = path.join(customMediaDir, cfg.customMediaFile)
        if (!fs.existsSync(mediaPath)) {
          cfg.customMediaFile = ''
          cfg.customMediaLabel = ''
          cfg.useCustomMedia = false
        }
      }
      return cfg
    } catch {
      return { ...DEFAULT_CONFIG }
    }
  }

  function saveConfig(next) {
    const sanitized = sanitizeConfig(next)
    fs.mkdirSync(homeDir, { recursive: true })
    const tmp = `${configFile}.tmp-${process.pid}-${Date.now()}`
    fs.writeFileSync(tmp, JSON.stringify(sanitized, null, 2) + '\n', 'utf8')
    fs.renameSync(tmp, configFile)
    return sanitized
  }

  function buildClientPayload() {
    const config = loadConfig()
    let customMediaUrl = ''
    if (config.customMediaFile) {
      const mediaPath = path.join(customMediaDir, config.customMediaFile)
      try {
        const st = fs.statSync(mediaPath)
        customMediaUrl = `${CUSTOM_MEDIA_ROUTE}?v=${Math.round(st.mtimeMs)}`
      } catch {
        customMediaUrl = ''
      }
    }
    return {
      version: VERSION,
      routes: {
        config: CONFIG_ROUTE,
        customMedia: CUSTOM_MEDIA_ROUTE,
      },
      scenes: SCENES,
      presets: PRESETS,
      config,
      customMediaUrl,
    }
  }

  // 1) Synchronously inject stylesheet + inline runtime bootstrap
  ctx.on('webserver/index-inject', (table) => {
    if (!Array.isArray(table)) return
    try {
      const cssText = readRuntime('theme.css')
      const jsText = readRuntime('theme.js')
      const payload = buildClientPayload()
      const bootstrap = `globalThis.__DSH_ANASTASIA_THEME__=${toInlineJson(payload)};`
      table.push(
        { kind: 'style', text: cssText },
        { kind: 'script', placement: 'body', text: `${bootstrap}\n${jsText}` },
      )
    } catch (error) {
      console.warn(`[dsh-theme-anastasia] index-inject skipped: ${error instanceof Error ? error.message : String(error)}`)
    }
  })

  // 2) Register HTTP asset & config endpoints once webServer is ready
  ctx.inject(['webServer'], (child) => {
    child.effect(() => {
      const disposers = []

      disposers.push(
        child.webServer.register({
          kind: 'exact',
          path: CONFIG_ROUTE,
          handler: async (req, res) => {
            try {
              if (req.method === 'GET') {
                sendJson(res, 200, buildClientPayload())
                return
              }
              if (req.method === 'POST') {
                const buf = await readBodyBuffer(req, MAX_CONFIG_BODY_BYTES)
                const patch = JSON.parse(buf.toString('utf8') || '{}')
                const current = loadConfig()
                saveConfig({ ...current, ...patch })
                sendJson(res, 200, buildClientPayload())
                return
              }
              if (req.method === 'DELETE') {
                const current = loadConfig()
                saveConfig({
                  ...DEFAULT_CONFIG,
                  customMediaFile: current.customMediaFile,
                  customMediaType: current.customMediaType,
                  customMediaLabel: current.customMediaLabel,
                })
                sendJson(res, 200, buildClientPayload())
                return
              }
              sendJson(res, 405, { error: 'Method not allowed' })
            } catch (err) {
              sendJson(res, 400, { error: err instanceof Error ? err.message : String(err) })
            }
          },
        }),
      )

      disposers.push(
        child.webServer.register({
          kind: 'prefix',
          path: ASSET_ROUTE,
          handler: (req, res) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
              res.writeHead(405)
              res.end()
              return
            }
            const urlObj = new URL(req.url || '/', 'http://127.0.0.1')
            const rel = decodeURIComponent(urlObj.pathname.slice(ASSET_PREFIX.length))
            const resolved = path.resolve(assetsRoot, rel)
            if (!resolved.startsWith(assetsRoot + path.sep)) {
              res.writeHead(403)
              res.end('forbidden')
              return
            }
            serveFile(req, res, resolved, { immutable: true })
          },
        }),
      )

      disposers.push(
        child.webServer.register({
          kind: 'exact',
          path: CUSTOM_MEDIA_ROUTE,
          handler: async (req, res) => {
            try {
              if (req.method === 'GET' || req.method === 'HEAD') {
                const cfg = loadConfig()
                if (!cfg.customMediaFile) {
                  res.writeHead(404)
                  res.end('no custom media')
                  return
                }
                const target = path.resolve(customMediaDir, cfg.customMediaFile)
                if (!target.startsWith(customMediaDir + path.sep)) {
                  res.writeHead(403)
                  res.end('forbidden')
                  return
                }
                serveFile(req, res, target)
                return
              }
              if (req.method === 'POST') {
                const urlObj = new URL(req.url || '/', 'http://127.0.0.1')
                const rawName = urlObj.searchParams.get('filename') || ''
                const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
                let ext = path.extname(rawName).toLowerCase()
                if (!ALLOWED_MEDIA_EXT.has(ext)) {
                  ext = MIME_TO_EXT.get(ct) || ''
                }
                const meta = ALLOWED_MEDIA_EXT.get(ext)
                if (!meta) {
                  sendJson(res, 400, { error: '仅支持 MP4 / WebM / MOV / GIF / WebP / AVIF / PNG / JPG 格式' })
                  return
                }
                const buf = await readBodyBuffer(req, MAX_UPLOAD_BYTES)
                if (buf.length === 0) {
                  sendJson(res, 400, { error: '空文件' })
                  return
                }
                fs.mkdirSync(customMediaDir, { recursive: true })
                const filename = `custom-${Date.now()}${ext}`
                const dest = path.join(customMediaDir, filename)
                fs.writeFileSync(dest, buf)

                const prev = loadConfig()
                if (prev.customMediaFile && prev.customMediaFile !== filename) {
                  try {
                    fs.unlinkSync(path.join(customMediaDir, prev.customMediaFile))
                  } catch {
                    // ignore
                  }
                }
                const reqMotion = urlObj.searchParams.get('motion')
                const nextMotion = reqMotion === 'static' || reqMotion === 'dynamic'
                  ? reqMotion
                  : prev.wallpaperMotion
                const cleanLabel = sanitizeText(path.basename(rawName || filename), 80)
                saveConfig({
                  ...prev,
                  customMediaFile: filename,
                  customMediaType: meta.mediaType,
                  customMediaLabel: cleanLabel,
                  useCustomMedia: true,
                  wallpaperMotion: nextMotion,
                })
                sendJson(res, 200, buildClientPayload())
                return
              }
              if (req.method === 'DELETE') {
                const prev = loadConfig()
                if (prev.customMediaFile) {
                  try {
                    fs.unlinkSync(path.join(customMediaDir, prev.customMediaFile))
                  } catch {
                    // ignore
                  }
                }
                saveConfig({
                  ...prev,
                  customMediaFile: '',
                  customMediaLabel: '',
                  useCustomMedia: false,
                })
                sendJson(res, 200, buildClientPayload())
                return
              }
              sendJson(res, 405, { error: 'Method not allowed' })
            } catch (err) {
              sendJson(res, 400, { error: err instanceof Error ? err.message : String(err) })
            }
          },
        }),
      )

      return () => {
        for (const dispose of disposers) {
          try {
            dispose()
          } catch {
            // ignore
          }
        }
      }
    })
  })
}
