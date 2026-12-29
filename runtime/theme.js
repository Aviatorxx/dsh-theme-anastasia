/**
 * dsh-theme-anastasia v1.8.0 — Browser live visual engine.
 *
 * Highlights:
 *  - Per-scene adaptive Cryo palette & aurora hue sync
 *  - Dual-buffer crossfade wallpapers + custom looping video/GIF + optional scene rotation
 *  - HiDPI 60fps dual-canvas 3-layer depth snowfall + vector 6-petal cryo crystals
 *  - Customizable Royal Cryo Composer (Tiara crest + 4-corner frost filigree + cryo send gem)
 *  - Customizable Hero Header (Cryo plaque, Sigil/Fish mark, Workspace glass pills, Custom title)
 *  - Customizable Hero Quote inscription (defaults to active scene quote, editable live)
 *  - Subtle typing cryo sparks + 1px silk border speed boost (data-ana-typing="1")
 *  - Pure Showcase mode (Alt+V) & Privacy Blur mode (Alt+P)
 */
;(function () {
  if (window.__DSH_ANASTASIA_BOOTED__) return
  window.__DSH_ANASTASIA_BOOTED__ = true

  var BOOT = window.__DSH_ANASTASIA_THEME__ || {}
  var state = {
    version: BOOT.version || '1.8.0',
    routes: BOOT.routes || {
      config: '/dsh-theme-anastasia/config.json',
      customMedia: '/dsh-theme-anastasia/custom-media',
    },
    scenes: Array.isArray(BOOT.scenes) ? BOOT.scenes : [],
    presets: BOOT.presets || {},
    config: BOOT.config || { enabled: true, scene: 'palace' },
    customMediaUrl: BOOT.customMediaUrl || '',
    activeImgSlot: 0,
    currentMediaKey: '',
    drawerOpen: false,
    drawerAnchor: 'orb', // 'orb' | 'sidebar'
    drawerTab: 'scene', // 'scene' | 'custom'
    showcase: false,
    thinking: false,
    visible: !document.hidden,
    sparkRgb: '180, 236, 255',
    customPalette: null,
    customPaletteSrc: '',
    rotateTimer: 0,
    rafId: 0,
  }

  var root = document.documentElement

  var SIGIL_SVG =
    '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<line x1="32" y1="6" x2="32" y2="58"/>' +
    '<line x1="9.5" y1="19" x2="54.5" y2="45"/>' +
    '<line x1="54.5" y1="19" x2="9.5" y2="45"/>' +
    '<polyline points="26,13 32,19 38,13"/>' +
    '<polyline points="26,51 32,45 38,51"/>' +
    '<polyline points="13,27 20,25 18,18"/>' +
    '<polyline points="51,37 44,39 46,46"/>' +
    '<polyline points="51,27 44,25 46,18"/>' +
    '<polyline points="13,37 20,39 18,46"/>' +
    '</g>' +
    '<polygon points="32,22 40,32 32,42 24,32" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.8"/>' +
    '<circle cx="32" cy="32" r="2.8" fill="currentColor"/>' +
    '</svg>'

  var ROYAL_CREST_SVG =
    '<svg viewBox="0 0 280 34" width="276" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<defs>' +
    '<linearGradient id="ana-wing-l" x1="12" y1="18" x2="118" y2="18" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0%" stop-color="currentColor" stop-opacity="0"/>' +
    '<stop offset="45%" stop-color="currentColor" stop-opacity="0.52"/>' +
    '<stop offset="100%" stop-color="currentColor" stop-opacity="0.95"/>' +
    '</linearGradient>' +
    '<linearGradient id="ana-wing-r" x1="268" y1="18" x2="162" y2="18" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0%" stop-color="currentColor" stop-opacity="0"/>' +
    '<stop offset="45%" stop-color="currentColor" stop-opacity="0.52"/>' +
    '<stop offset="100%" stop-color="currentColor" stop-opacity="0.95"/>' +
    '</linearGradient>' +
    '</defs>' +
    '<path d="M10 21 C44 21, 78 19.5, 114 16.5" stroke="url(#ana-wing-l)" stroke-width="1.35" stroke-linecap="round"/>' +
    '<path d="M270 21 C236 21, 202 19.5, 166 16.5" stroke="url(#ana-wing-r)" stroke-width="1.35" stroke-linecap="round"/>' +
    '<path d="M52 20.5 C70 15.5, 84 14.5, 98 18.2" stroke="currentColor" stroke-width="1" stroke-opacity="0.62" stroke-linecap="round"/>' +
    '<path d="M228 20.5 C210 15.5, 196 14.5, 182 18.2" stroke="currentColor" stroke-width="1" stroke-opacity="0.62" stroke-linecap="round"/>' +
    '<path d="M96 19.5 C106 11.5, 116 9, 126 15.5" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.82" stroke-linecap="round"/>' +
    '<path d="M184 19.5 C174 11.5, 164 9, 154 15.5" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.82" stroke-linecap="round"/>' +
    '<polygon points="122,7 127,15.5 122,22 117,15.5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.1"/>' +
    '<polygon points="158,7 163,15.5 158,22 153,15.5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.1"/>' +
    '<polygon points="140,2 148,16 140,30 132,16" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>' +
    '<polygon points="140,7 144.5,16 140,25 135.5,16" fill="#ffffff" fill-opacity="0.58"/>' +
    '<line x1="140" y1="2" x2="140" y2="30" stroke="currentColor" stroke-width="0.85" stroke-opacity="0.72"/>' +
    '<line x1="129" y1="16" x2="151" y2="16" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.78"/>' +
    '<circle cx="140" cy="16" r="2.2" fill="#ffffff"/>' +
    '<polygon points="78,15.5 80.5,18.2 78,21 75.5,18.2" fill="currentColor" fill-opacity="0.75"/>' +
    '<polygon points="202,15.5 204.5,18.2 202,21 199.5,18.2" fill="currentColor" fill-opacity="0.75"/>' +
    '<circle cx="44" cy="20.5" r="1.4" fill="currentColor" fill-opacity="0.58"/>' +
    '<circle cx="236" cy="20.5" r="1.4" fill="currentColor" fill-opacity="0.58"/>' +
    '</svg>'

  var CRYSTAL_CREST_SVG =
    '<svg viewBox="0 0 180 24" width="176" height="22" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M12 13 C42 13, 62 12, 78 11" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.65"/>' +
    '<path d="M168 13 C138 13, 118 12, 102 11" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-opacity="0.65"/>' +
    '<polygon points="90,2 96,11.5 90,21 84,11.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.35"/>' +
    '<polygon points="78,11.5 84,8.8 84,14.2" fill="currentColor" fill-opacity="0.68"/>' +
    '<polygon points="102,11.5 96,8.8 96,14.2" fill="currentColor" fill-opacity="0.68"/>' +
    '<circle cx="90" cy="11.5" r="2" fill="#ffffff"/>' +
    '<circle cx="42" cy="12.6" r="1.3" fill="currentColor" fill-opacity="0.65"/>' +
    '<circle cx="138" cy="12.6" r="1.3" fill="currentColor" fill-opacity="0.65"/>' +
    '</svg>'

  var CORNER_SVG =
    '<svg viewBox="0 0 26 26" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M2 18 L2 10 Q2 2 10 2 L18 2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-opacity="0.72"/>' +
    '<path d="M5.5 13.5 L5.5 10 Q5.5 5.5 10 5.5 L13.5 5.5" stroke="currentColor" stroke-width="0.85" stroke-linecap="round" stroke-opacity="0.48"/>' +
    '<polygon points="7.5,7.5 10.5,6.2 9.2,9.2 6.2,10.5" fill="currentColor" fill-opacity="0.62"/>' +
    '</svg>'

  var HERO_SIGIL_SVG = (function () {
    var petals = ''
    var spurs = ''
    var ringNodes = ''
    for (var i = 0; i < 6; i++) {
      var deg = i * 60
      var sDeg = deg + 30
      // Faceted Genshin Cryo-inspired broad diamond spear petal with light/shadow halves
      petals +=
        '<g transform="rotate(' + deg + ' 32 32)">' +
        '<path d="M32 6.5 L37.2 15.8 L34.4 20.6 L32 24.4 L32 6.5 Z" fill="url(#ana-cryo-hi)"/>' +
        '<path d="M32 6.5 L26.8 15.8 L29.6 20.6 L32 24.4 L32 6.5 Z" fill="url(#ana-cryo-lo)"/>' +
        '<path d="M32 6.5 L37.2 15.8 L34.4 20.6 L32 24.4 L29.6 20.6 L26.8 15.8 Z" fill="none" stroke="url(#ana-cryo-edge)" stroke-width="0.95" stroke-linejoin="round"/>' +
        '<line x1="32" y1="8.5" x2="32" y2="21.5" stroke="#ffffff" stroke-opacity="0.72" stroke-width="0.75"/>' +
        '</g>'
      // Secondary sharp cryo spurs between main petals
      spurs +=
        '<g transform="rotate(' + sDeg + ' 32 32)">' +
        '<path d="M32 13.5 L34.5 19.6 L32 24.2 L29.5 19.6 Z" fill="url(#ana-cryo-mid)" stroke="url(#ana-cryo-edge)" stroke-width="0.7" stroke-linejoin="round"/>' +
        '</g>'
      // Outer Snezhnaya Vision micro-crystal nodes
      ringNodes +=
        '<g transform="rotate(' + deg + ' 32 32)">' +
        '<polygon points="32,1.6 33.7,4.2 32,6.2 30.3,4.2" fill="url(#ana-cryo-hi)"/>' +
        '</g>'
    }
    return (
      '<svg class="ana-hero-sigil" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="ana-cryo-hi" x1="16" y1="6" x2="48" y2="58" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#f2fbff"/>' +
      '<stop offset="48%" stop-color="#7ce0ff"/>' +
      '<stop offset="100%" stop-color="#2288f0"/>' +
      '</linearGradient>' +
      '<linearGradient id="ana-cryo-lo" x1="18" y1="10" x2="46" y2="54" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#9ee8ff"/>' +
      '<stop offset="52%" stop-color="#2e96f5"/>' +
      '<stop offset="100%" stop-color="#0b46a6"/>' +
      '</linearGradient>' +
      '<linearGradient id="ana-cryo-mid" x1="32" y1="12" x2="32" y2="28" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#dff7ff"/>' +
      '<stop offset="100%" stop-color="#1b74dc"/>' +
      '</linearGradient>' +
      '<linearGradient id="ana-cryo-edge" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
      '<stop offset="50%" stop-color="#7cdbff" stop-opacity="0.9"/>' +
      '<stop offset="100%" stop-color="#0c4cb0" stop-opacity="0.95"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<g class="ana-sigil-ring">' +
      '<circle cx="32" cy="32" r="28" stroke="url(#ana-cryo-edge)" stroke-width="0.95" stroke-opacity="0.58" stroke-dasharray="10 4 2 4"/>' +
      '<circle cx="32" cy="32" r="24.5" stroke="url(#ana-cryo-edge)" stroke-width="0.6" stroke-opacity="0.35"/>' +
      ringNodes +
      '</g>' +
      '<g class="ana-sigil-core">' +
      spurs +
      petals +
      '<polygon points="32,24.8 38.2,28.4 38.2,35.6 32,39.2 25.8,35.6 25.8,28.4" fill="#0b3678" fill-opacity="0.28" stroke="url(#ana-cryo-edge)" stroke-width="1.2"/>' +
      '<polygon points="32,27.2 35.8,32 32,36.8 28.2,32" fill="#ffffff" fill-opacity="0.94"/>' +
      '<circle cx="32" cy="32" r="1.7" fill="#38bdf8"/>' +
      '</g>' +
      '</svg>'
    )
  })()

  function makeHeroWingSvg(side) {
    var gid = 'ana-hw-fade-' + side
    return (
      '<svg viewBox="0 0 68 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="14" x2="68" y2="14" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="currentColor" stop-opacity="0"/>' +
      '<stop offset="48%" stop-color="currentColor" stop-opacity="0.72"/>' +
      '<stop offset="100%" stop-color="currentColor" stop-opacity="1"/>' +
      '</linearGradient></defs>' +
      '<path d="M2 14 L54 14" stroke="url(#' + gid + ')" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M26 14 L42 6.5 L58 12" stroke="currentColor" stroke-width="1" stroke-opacity="0.68" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M26 14 L42 21.5 L58 16" stroke="currentColor" stroke-width="1" stroke-opacity="0.68" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polygon points="64,14 54,9.5 48,14 54,18.5" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.2"/>' +
      '<polygon points="61,14 54,11.6 51.5,14 54,16.4" fill="#ffffff" fill-opacity="0.72"/>' +
      '<polygon points="32,14 35.5,11.2 39,14 35.5,16.8" fill="currentColor" fill-opacity="0.82"/>' +
      '<circle cx="17" cy="14" r="1.4" fill="currentColor" fill-opacity="0.65"/>' +
      '</svg>'
    )
  }

  var HERO_TOP_CROWN_SVG =
    '<svg viewBox="0 0 72 16" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M8 14 C20 14, 26 11, 31 8.5 M64 14 C52 14, 46 11, 41 8.5" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-opacity="0.82"/>' +
    '<polygon points="36,1.5 40.5,8.5 36,14.5 31.5,8.5" fill="currentColor" fill-opacity="0.36" stroke="currentColor" stroke-width="1.2"/>' +
    '<polygon points="36,4.2 38.4,8.5 36,12.2 33.6,8.5" fill="#ffffff" fill-opacity="0.76"/>' +
    '<polygon points="24,10 26.8,12.8 24,14.8 21.2,12.8" fill="currentColor" fill-opacity="0.74"/>' +
    '<polygon points="48,10 50.8,12.8 48,14.8 45.2,12.8" fill="currentColor" fill-opacity="0.74"/>' +
    '</svg>'

  var HERO_BOTTOM_DROP_SVG =
    '<svg viewBox="0 0 56 12" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M4 3 L23 3 M33 3 L52 3" stroke="currentColor" stroke-width="1" stroke-opacity="0.65" stroke-linecap="round"/>' +
    '<polygon points="28,1 32.5,5.5 28,10.5 23.5,5.5" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.1"/>' +
    '<circle cx="28" cy="5.5" r="1.4" fill="#ffffff" fill-opacity="0.85"/>' +
    '</svg>'

  var HERO_STARLINE_SVG =
    '<svg class="ana-ho-starline" viewBox="0 0 420 16" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="ana-sl-g" x1="0" y1="8" x2="420" y2="8" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0%" stop-color="currentColor" stop-opacity="0"/>' +
    '<stop offset="18%" stop-color="currentColor" stop-opacity="0.75"/>' +
    '<stop offset="50%" stop-color="currentColor" stop-opacity="1"/>' +
    '<stop offset="82%" stop-color="currentColor" stop-opacity="0.75"/>' +
    '<stop offset="100%" stop-color="currentColor" stop-opacity="0"/>' +
    '</linearGradient></defs>' +
    '<line x1="6" y1="8" x2="414" y2="8" stroke="url(#ana-sl-g)" stroke-width="1.35" vector-effect="non-scaling-stroke"/>' +
    '<line x1="56" y1="11.5" x2="364" y2="11.5" stroke="url(#ana-sl-g)" stroke-width="0.75" stroke-opacity="0.6" vector-effect="non-scaling-stroke"/>' +
    '<polygon points="210,1.5 217,8 210,14.5 203,8" fill="currentColor" fill-opacity="0.36" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke"/>' +
    '<polygon points="210,4.2 213.4,8 210,11.8 206.6,8" fill="#ffffff" fill-opacity="0.88"/>' +
    '<polygon points="86,8 90,5.5 94,8 90,10.5" fill="currentColor" fill-opacity="0.78"/>' +
    '<polygon points="334,8 330,5.5 326,8 330,10.5" fill="currentColor" fill-opacity="0.78"/>' +
    '</svg>'

  function buildBevelFrameSvg(w, h) {
    var rw = Math.max(120, Math.round(w))
    var rh = Math.max(36, Math.round(h))
    var c = 14
    var midY = (rh / 2).toFixed(1)
    var outer =
      c + ',1 ' + (rw - c) + ',1 ' + (rw - 1) + ',' + midY + ' ' +
      (rw - c) + ',' + (rh - 1) + ' ' + c + ',' + (rh - 1) + ' 1,' + midY
    var inner =
      (c + 2) + ',4 ' + (rw - c - 2) + ',4 ' + (rw - 4.5) + ',' + midY + ' ' +
      (rw - c - 2) + ',' + (rh - 4) + ' ' + (c + 2) + ',' + (rh - 4) + ' 4.5,' + midY
    return (
      '<svg class="ana-ho-frame" viewBox="0 0 ' + rw + ' ' + rh + '" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<polygon points="' + outer + '" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.88"/>' +
      '<polygon points="' + inner + '" stroke="currentColor" stroke-width="0.75" stroke-opacity="0.38"/>' +
      '</svg>'
    )
  }

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  var FAVICON_DATA_URI =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
      '<defs><radialGradient id="g" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#b8eeff"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0a254d"/></radialGradient></defs>' +
      '<rect width="64" height="64" rx="16" fill="url(#g)"/>' +
      '<g stroke="#ffffff" stroke-width="3" stroke-linecap="round">' +
      '<line x1="32" y1="10" x2="32" y2="54"/><line x1="13" y1="21" x2="51" y2="43"/><line x1="51" y1="21" x2="13" y2="43"/>' +
      '</g><polygon points="32,22 40,32 32,42 24,32" fill="#e6f7ff" fill-opacity="0.85"/></svg>'
    )
  var originalFaviconHref = null

  function syncFavicon(enabled) {
    try {
      var link = document.querySelector('link[rel*="icon"]')
      if (enabled) {
        if (!link) {
          link = document.createElement('link')
          link.rel = 'icon'
          document.head.appendChild(link)
        }
        if (originalFaviconHref === null) originalFaviconHref = link.getAttribute('href') || ''
        if (link.getAttribute('href') !== FAVICON_DATA_URI) link.setAttribute('href', FAVICON_DATA_URI)
      } else if (originalFaviconHref !== null && link) {
        if (originalFaviconHref) link.setAttribute('href', originalFaviconHref)
        else link.removeAttribute('href')
      }
    } catch (_) {}
  }

  function getScene(id) {
    for (var i = 0; i < state.scenes.length; i++) {
      if (state.scenes[i].id === id) return state.scenes[i]
    }
    return state.scenes[0] || { id: 'palace', name: '霜冕冰宫', focus: '50% 24%', wallpaper: '', quote: '霜冕昭苏 · 裁雪辟夜，澄晓终明' }
  }

  function resolveFocus(cfg, scene) {
    if (cfg.focusOverride === 'left') return '22% 28%'
    if (cfg.focusOverride === 'center') return '50% 30%'
    if (cfg.focusOverride === 'right') return '76% 28%'
    return scene.focus || '50% 24%'
  }

  // ── DOM References ──
  var backdropEl = null
  var stageEl = null
  var imgSlots = [null, null]
  var stillCanvasEl = null
  var videoEl = null
  var canvasEl = null
  var ctx2d = null
  var fgCanvasEl = null
  var fgCtx2d = null
  var orbEl = null
  var drawerEl = null
  var quoteEl = null
  var quoteTextEl = null
  var showcaseTipEl = null
  var sidebarBtnEl = null
  var crestEl = null
  var crestStyleMounted = ''
  var cornersEl = null
  var heroSigilEl = null
  var customHeroEl = null
  var heroOrnEl = null
  var heroOrnKey = ''

  function formatQuoteText(raw) {
    var txt = String(raw || '').trim()
    if (!txt) txt = '霜冕昭苏 · 裁雪辟夜，澄晓终明'
    if (txt.indexOf('❄') !== -1) return txt
    return '❄  ' + txt + '  ❄'
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255
    var max = Math.max(r, g, b), min = Math.min(r, g, b)
    var h = 0, s = 0, l = (max + min) / 2
    if (max !== min) {
      var d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
      else if (max === g) h = (b - r) / d + 2
      else h = (r - g) / d + 4
      h /= 6
    }
    return [h, s, l]
  }

  function hslToRgb(h, s, l) {
    h = ((h % 1) + 1) % 1
    var r, g, b
    if (s === 0) {
      r = g = b = l
    } else {
      var hue2rgb = function (p, q, t) {
        if (t < 0) t += 1
        if (t > 1) t -= 1
        if (t < 1 / 6) return p + (q - p) * 6 * t
        if (t < 1 / 2) return q
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
        return p
      }
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s
      var p = 2 * l - q
      r = hue2rgb(p, q, h + 1 / 3)
      g = hue2rgb(p, q, h)
      b = hue2rgb(p, q, h - 1 / 3)
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]
  }

  function rgbToHex(rgb) {
    return '#' + rgb.map(function (c) { return Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0') }).join('')
  }

  // Extract a harmonious adaptive palette from any user-uploaded static image in <1ms
  function extractImagePalette(imgEl, srcKey) {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return null
    if (state.customPalette && state.customPaletteSrc === srcKey) return state.customPalette
    try {
      var c = document.createElement('canvas')
      c.width = 40
      c.height = 24
      var g = c.getContext('2d', { willReadFrequently: true })
      if (!g) return null
      g.drawImage(imgEl, 0, 0, 40, 24)
      var data = g.getImageData(0, 0, 40, 24).data
      var bins = new Array(12)
      for (var bi = 0; bi < 12; bi++) bins[bi] = { w: 0, hSin: 0, hCos: 0, s: 0, l: 0 }
      for (var i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue
        var hsl = rgbToHsl(data[i], data[i + 1], data[i + 2])
        if (hsl[2] < 0.1 || hsl[2] > 0.93) continue
        var weight = 0.25 + hsl[1] * hsl[1] * 2.4
        var idx = Math.floor(hsl[0] * 12) % 12
        var ang = hsl[0] * Math.PI * 2
        bins[idx].w += weight
        bins[idx].hSin += Math.sin(ang) * weight
        bins[idx].hCos += Math.cos(ang) * weight
        bins[idx].s += hsl[1] * weight
        bins[idx].l += hsl[2] * weight
      }
      bins.sort(function (a, b) { return b.w - a.w })
      var top = bins[0]
      if (!top || top.w <= 0) return null
      var h1 = (Math.atan2(top.hSin, top.hCos) / (Math.PI * 2) + 1) % 1
      var s1 = Math.max(0.42, Math.min(0.86, top.s / top.w))
      var second = bins[1] && bins[1].w > top.w * 0.2 ? bins[1] : null
      var h2 = second ? (Math.atan2(second.hSin, second.hCos) / (Math.PI * 2) + 1) % 1 : (h1 + 0.09) % 1
      var darkRgb = hslToRgb(h1, Math.max(0.62, s1), 0.72)
      var softRgb = hslToRgb(h1, Math.max(0.55, s1 * 0.92), 0.84)
      var lightRgb = hslToRgb(h1, Math.max(0.56, Math.min(0.84, s1)), 0.42)
      var aurA = hslToRgb(h1, Math.max(0.58, s1), 0.68)
      var aurB = hslToRgb(h2, Math.max(0.52, s1 * 0.9), 0.66)
      var aurC = hslToRgb((h1 + 0.04) % 1, Math.max(0.45, s1 * 0.75), 0.86)
      var spark = hslToRgb(h1, Math.max(0.55, s1 * 0.9), 0.82)
      var pal = {
        darkAccent: rgbToHex(darkRgb),
        darkAccentSoft: rgbToHex(softRgb),
        lightAccent: rgbToHex(lightRgb),
        auroraA: 'rgba(' + aurA.join(', ') + ', 0.36)',
        auroraB: 'rgba(' + aurB.join(', ') + ', 0.30)',
        auroraC: 'rgba(' + aurC.join(', ') + ', 0.24)',
        sparkRgb: spark.join(', '),
      }
      state.customPalette = pal
      state.customPaletteSrc = srcKey
      return pal
    } catch (_) {
      return null
    }
  }

  function applyPalette(pal) {
    if (!pal) return
    state.sparkRgb = pal.sparkRgb || '180, 236, 255'
    if (pal.darkAccent) root.style.setProperty('--ana-scene-dark-accent', pal.darkAccent)
    if (pal.darkAccentSoft) root.style.setProperty('--ana-scene-dark-accent-soft', pal.darkAccentSoft)
    if (pal.lightAccent) root.style.setProperty('--ana-scene-light-accent', pal.lightAccent)
    if (pal.auroraA) root.style.setProperty('--ana-aurora-a', pal.auroraA)
    if (pal.auroraB) root.style.setProperty('--ana-aurora-b', pal.auroraB)
    if (pal.auroraC) root.style.setProperty('--ana-aurora-c', pal.auroraC)
  }

  function applyTokens(cfg) {
    if (!cfg.enabled) {
      root.removeAttribute('data-ana')
      root.removeAttribute('data-ana-kb')
      root.removeAttribute('data-ana-paused')
      root.removeAttribute('data-ana-motion')
      root.removeAttribute('data-ana-live-photo')
      root.removeAttribute('data-ana-thinking')
      root.removeAttribute('data-ana-typing')
      root.removeAttribute('data-ana-showcase')
      root.removeAttribute('data-ana-glass')
      root.removeAttribute('data-ana-ornament')
      root.removeAttribute('data-ana-composer')
      root.removeAttribute('data-ana-hero')
      root.removeAttribute('data-ana-hero-mark')
      root.removeAttribute('data-ana-chat')
      root.removeAttribute('data-ana-depth')
      root.removeAttribute('data-ana-custom-hero')
      root.removeAttribute('data-ana-privacy')
      if (backdropEl) backdropEl.style.display = 'none'
      if (fgCanvasEl) fgCanvasEl.style.display = 'none'
      if (orbEl) orbEl.setAttribute('data-hidden', '1')
      if (sidebarBtnEl) sidebarBtnEl.setAttribute('data-hidden', '1')
      if (quoteEl) quoteEl.setAttribute('data-visible', '0')
      syncFavicon(false)
      syncAnimLoop()
      return
    }

    var scene = getScene(cfg.scene)
    var useCustomImgPal = Boolean(cfg.useCustomMedia && cfg.customMediaType !== 'video' && state.customPalette && state.customPaletteSrc === state.customMediaUrl)
    var pal = useCustomImgPal ? state.customPalette : (scene.palette || {})
    applyPalette(pal)

    var composerStyle = cfg.composerStyle || (cfg.crownOrnament === false ? 'minimal' : 'royal')
    var heroStyle = cfg.heroStyle || 'cryo'
    var heroMark = cfg.heroMark || 'cryo'
    var chatReadability = cfg.chatReadability || 'smart'
    var customHeroTitle = typeof cfg.customHeroTitle === 'string' ? cfg.customHeroTitle.trim() : ''

    var motion = cfg.wallpaperMotion === 'static' ? 'static' : 'dynamic'
    var isLivePhoto = Boolean(
      motion === 'dynamic' &&
      cfg.useCustomMedia &&
      cfg.customMediaType !== 'video' &&
      !/\.gif(\?|$)/i.test(cfg.customMediaFile || state.customMediaUrl || ''),
    )
    root.setAttribute('data-ana', 'on')
    root.setAttribute('data-ana-kb', cfg.kenBurns ? '1' : '0')
    root.setAttribute('data-ana-paused', cfg.paused ? '1' : '0')
    root.setAttribute('data-ana-motion', motion)
    if (isLivePhoto) root.setAttribute('data-ana-live-photo', '1')
    else root.removeAttribute('data-ana-live-photo')
    root.setAttribute('data-ana-glass', cfg.glassStyle || 'liquid')
    root.setAttribute('data-ana-ornament', cfg.crownOrnament === false ? '0' : '1')
    root.setAttribute('data-ana-composer', composerStyle)
    root.setAttribute('data-ana-hero', heroStyle)
    root.setAttribute('data-ana-hero-mark', heroMark)
    root.setAttribute('data-ana-chat', chatReadability)
    if (customHeroTitle) root.setAttribute('data-ana-custom-hero', '1')
    else root.removeAttribute('data-ana-custom-hero')
    root.setAttribute('data-ana-privacy', cfg.privacyBlur ? '1' : '0')
    syncFavicon(cfg.customFavicon !== false)

    var dSurface = Number(cfg.darkSurface)
    var lSurface = Number(cfg.lightSurface)
    var dSidebar = Math.min(0.72, Math.max(0.14, dSurface * 0.72 + 0.14))
    var lSidebar = Math.min(0.78, Math.max(0.22, lSurface * 0.68 + 0.18))
    var p = Number(cfg.panelOpacity)
    var p1 = Math.max(0.7, Math.min(1, p - 0.01))
    var p2 = Math.max(0.72, Math.min(1, p + 0.01))
    var p3 = Math.max(0.74, Math.min(1, p + 0.03))
    var bri = Number(cfg.bgBrightness)
    if (!Number.isFinite(bri)) bri = 1

    root.style.setProperty('--ana-d-surface', dSurface.toFixed(3))
    root.style.setProperty('--ana-d-sidebar', dSidebar.toFixed(3))
    root.style.setProperty('--ana-l-surface', lSurface.toFixed(3))
    root.style.setProperty('--ana-l-sidebar', lSidebar.toFixed(3))
    root.style.setProperty('--ana-d-veil', Number(cfg.darkVeil).toFixed(3))
    root.style.setProperty('--ana-l-veil', Number(cfg.lightVeil).toFixed(3))
    root.style.setProperty('--ana-brightness', bri.toFixed(3))
    root.style.setProperty('--ana-blur', Math.round(Number(cfg.blurPx) || 0) + 'px')
    root.style.setProperty('--ana-panel-1', p1.toFixed(3))
    root.style.setProperty('--ana-panel-2', p2.toFixed(3))
    root.style.setProperty('--ana-panel-3', p3.toFixed(3))
    root.style.setProperty('--ana-aurora', Number(cfg.auroraIntensity).toFixed(3))
    root.style.setProperty('--ana-focus', resolveFocus(cfg, scene))

    // Adaptive palette already applied via applyPalette(pal) above

    if (backdropEl) backdropEl.style.display = ''
    if (fgCanvasEl) fgCanvasEl.style.display = ''
    if (orbEl) {
      if (cfg.floatingOrb === false) orbEl.setAttribute('data-hidden', '1')
      else orbEl.removeAttribute('data-hidden')
    }
    if (sidebarBtnEl) {
      if (cfg.sidebarTrigger === false) sidebarBtnEl.setAttribute('data-hidden', '1')
      else sidebarBtnEl.removeAttribute('data-hidden')
      var sbScene = sidebarBtnEl.querySelector('.ana-sb-scene')
      if (sbScene) {
        var baseName = cfg.useCustomMedia ? '自定义' : scene.name
        sbScene.textContent = motion === 'static' ? baseName + ' · 静态' : baseName
      }
    }
    if (quoteTextEl) {
      var customQ = typeof cfg.customQuote === 'string' ? cfg.customQuote.trim() : ''
      var fallbackQ = scene.quote || '霜冕昭苏 · 裁雪辟夜，澄晓终明'
      quoteTextEl.textContent = formatQuoteText(customQ || fallbackQ)
    }
    if (customHeroEl && customHeroTitle) {
      customHeroEl.textContent = customHeroTitle
    }
    if (quoteEl && !cfg.heroQuote) {
      quoteEl.setAttribute('data-visible', '0')
    }
    syncRotationTimer()
    syncAnimLoop()
  }

  // ── Optional auto scene rotation ──
  function syncRotationTimer() {
    clearInterval(state.rotateTimer)
    state.rotateTimer = 0
    var mins = Number(state.config.rotateMinutes || 0)
    if (!state.config.enabled || mins <= 0 || state.config.useCustomMedia || state.scenes.length < 2) return
    state.rotateTimer = setInterval(function () {
      if (!state.visible || state.config.paused || state.config.useCustomMedia) return
      var idx = 0
      for (var i = 0; i < state.scenes.length; i++) {
        if (state.scenes[i].id === state.config.scene) { idx = i; break }
      }
      var nextScene = state.scenes[(idx + 1) % state.scenes.length]
      if (nextScene) patchConfig({ scene: nextScene.id })
    }, mins * 60 * 1000)
  }

  // ── Pure Showcase Mode (Alt+V) ──
  function setShowcase(on) {
    state.showcase = Boolean(on)
    if (state.showcase) {
      toggleDrawer(false)
      root.setAttribute('data-ana-showcase', '1')
    } else {
      root.removeAttribute('data-ana-showcase')
    }
  }

  // ── Media switching with smooth crossfade + true static freeze for video/GIF/WebP ──
  function isStaticMotion(cfg) {
    return (cfg && cfg.wallpaperMotion) === 'static'
  }

  function renderStillFrameFromImg(imgEl) {
    if (!stillCanvasEl || !imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return false
    try {
      stillCanvasEl.width = imgEl.naturalWidth
      stillCanvasEl.height = imgEl.naturalHeight
      var sctx = stillCanvasEl.getContext('2d')
      if (!sctx) return false
      sctx.clearRect(0, 0, stillCanvasEl.width, stillCanvasEl.height)
      sctx.drawImage(imgEl, 0, 0)
      return true
    } catch (_) {
      return false
    }
  }

  function syncMedia() {
    if (!backdropEl) return
    var cfg = state.config
    if (!cfg.enabled) return

    var staticMode = isStaticMotion(cfg)
    var isCustomVideo = Boolean(cfg.useCustomMedia && state.customMediaUrl && cfg.customMediaType === 'video')
    var isCustomImage = Boolean(cfg.useCustomMedia && state.customMediaUrl && cfg.customMediaType !== 'video')
    var isAnimatedCustomImg = Boolean(
      isCustomImage &&
      /\.(gif|webp)(\?|$)/i.test(cfg.customMediaFile || state.customMediaUrl || ''),
    )
    var scene = getScene(cfg.scene)
    var src = isCustomVideo || isCustomImage ? state.customMediaUrl : scene.wallpaper
    var mediaKey = (isCustomVideo ? 'v:' : 'i:') + src + (staticMode && isAnimatedCustomImg ? ':still' : '')

    if (mediaKey === state.currentMediaKey) {
      if (isCustomVideo && videoEl) {
        if (cfg.paused || staticMode) {
          try { videoEl.pause() } catch (_) {}
        } else {
          videoEl.play().catch(function () {})
        }
      }
      return
    }
    state.currentMediaKey = mediaKey

    if (isCustomVideo) {
      imgSlots[0].setAttribute('data-active', '0')
      imgSlots[1].setAttribute('data-active', '0')
      if (stillCanvasEl) stillCanvasEl.setAttribute('data-active', '0')
      if (videoEl.getAttribute('src') !== src) {
        videoEl.src = src
        videoEl.load()
      }
      videoEl.setAttribute('data-active', '1')
      if (cfg.paused || staticMode) {
        if (videoEl.readyState >= 2) {
          try { videoEl.pause() } catch (_) {}
        } else {
          videoEl.addEventListener('loadeddata', function onFirstFrame() {
            videoEl.removeEventListener('loadeddata', onFirstFrame)
            if (state.config.paused || isStaticMotion(state.config)) {
              try { videoEl.pause() } catch (_) {}
            }
          })
        }
      } else {
        videoEl.play().catch(function () {})
      }
      return
    }

    if (videoEl) {
      videoEl.setAttribute('data-active', '0')
      try { videoEl.pause() } catch (_) {}
    }

    var nextSlot = state.activeImgSlot === 0 ? 1 : 0
    var curEl = imgSlots[state.activeImgSlot]
    var nextEl = imgSlots[nextSlot]
    var retryCount = 0

    function activateImage() {
      if (isCustomImage) {
        var extracted = extractImagePalette(nextEl, src)
        if (extracted) applyPalette(extracted)
      }
      if (staticMode && isAnimatedCustomImg && renderStillFrameFromImg(nextEl)) {
        stillCanvasEl.setAttribute('data-active', '1')
        nextEl.setAttribute('data-active', '0')
        curEl.setAttribute('data-active', '0')
        state.activeImgSlot = nextSlot
        return
      }
      if (stillCanvasEl) stillCanvasEl.setAttribute('data-active', '0')
      nextEl.setAttribute('data-active', '1')
      curEl.setAttribute('data-active', '0')
      state.activeImgSlot = nextSlot
    }

    function loadBackdrop(targetSrc) {
      nextEl.onload = function () {
        if (state.currentMediaKey !== mediaKey) return
        activateImage()
      }
      nextEl.onerror = function () {
        if (state.currentMediaKey !== mediaKey) return
        if (retryCount < 2) {
          retryCount += 1
          var delay = retryCount === 1 ? 350 : 1000
          var sep = src.indexOf('?') >= 0 ? '&' : '?'
          setTimeout(function () {
            if (state.currentMediaKey === mediaKey) loadBackdrop(src + sep + 'retry=' + retryCount + '&t=' + Date.now())
          }, delay)
        } else {
          // Unlock so a later click or sync can retry cleanly
          state.currentMediaKey = ''
        }
      }
      nextEl.src = targetSrc
      if (nextEl.complete && nextEl.naturalWidth > 0) {
        activateImage()
      }
    }
    loadBackdrop(src)
  }

  // ── HiDPI 60fps Dual-Canvas Snow + Cryo Crystals + Sparks + Ripples ──
  var width = 0
  var height = 0
  var dpr = 1
  var flakes = []
  var sparks = [] // cursor frost dust + typing cryo sparks
  var ripples = [] // subtle click cryo rings
  var mouseNormX = 0
  var mouseNormY = 0
  var curPx = 0
  var curPy = 0
  var mouseClientX = -9999
  var mouseClientY = -9999
  var lastSparkAt = 0
  var lastFrameTime = 0

  function isDarkMode() {
    return Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
  }

  function resizeCanvas() {
    if (!canvasEl) return
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvasEl.width = Math.round(width * dpr)
    canvasEl.height = Math.round(height * dpr)
    if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (fgCanvasEl) {
      fgCanvasEl.width = Math.round(width * dpr)
      fgCanvasEl.height = Math.round(height * dpr)
      if (fgCtx2d) fgCtx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
  }

  function createFlake(randomY) {
    var roll = Math.random()
    var layer = roll < 0.48 ? 0 : roll < 0.84 ? 1 : 2
    var size = layer === 0 ? 1.0 + Math.random() * 1.4
      : layer === 1 ? 2.2 + Math.random() * 2.4
      : 5.5 + Math.random() * 6.5
    var speedY = layer === 0 ? 12 + Math.random() * 14
      : layer === 1 ? 24 + Math.random() * 22
      : 34 + Math.random() * 26
    var alpha = layer === 0 ? 0.18 + Math.random() * 0.22
      : layer === 1 ? 0.34 + Math.random() * 0.3
      : 0.42 + Math.random() * 0.36
    return {
      layer: layer,
      x: Math.random() * (width || 1440),
      y: randomY ? Math.random() * (height || 900) : -size - Math.random() * 40,
      size: size,
      speedY: speedY,
      drift: (Math.random() - 0.38) * (layer === 2 ? 18 : 11),
      swayAmp: 10 + Math.random() * (layer === 2 ? 24 : 14),
      swayFreq: 0.45 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.55,
      alpha: alpha,
      twinkle: Math.random() * Math.PI * 2,
    }
  }

  function syncFlakeCount() {
    var density = Number(state.config.snowDensity)
    if (!Number.isFinite(density)) density = 0.85
    var areaFactor = Math.max(0.65, Math.min(1.5, ((width || 1440) * (height || 900)) / (1440 * 900)))
    var target = Math.round(96 * density * areaFactor)
    if (flakes.length < target) {
      while (flakes.length < target) flakes.push(createFlake(true))
    } else if (flakes.length > target) {
      flakes.length = target
    }
  }

  function drawCryoCrystal(ctx, r, alpha, dark) {
    ctx.save()
    ctx.strokeStyle = dark
      ? 'rgba(' + state.sparkRgb + ', ' + alpha.toFixed(3) + ')'
      : 'rgba(42, 138, 226, ' + (alpha * 0.82).toFixed(3) + ')'
    ctx.lineWidth = Math.max(0.75, r * 0.12)
    ctx.lineCap = 'round'
    if (dark) {
      ctx.shadowColor = 'rgba(103, 212, 255, 0.55)'
      ctx.shadowBlur = r * 1.1
    }
    for (var i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -r)
      var b1 = -r * 0.52
      var bl1 = r * 0.3
      ctx.moveTo(0, b1)
      ctx.lineTo(-bl1 * 0.72, b1 - bl1 * 0.65)
      ctx.moveTo(0, b1)
      ctx.lineTo(bl1 * 0.72, b1 - bl1 * 0.65)
      var b2 = -r * 0.78
      var bl2 = r * 0.18
      ctx.moveTo(0, b2)
      ctx.lineTo(-bl2 * 0.7, b2 - bl2 * 0.65)
      ctx.moveTo(0, b2)
      ctx.lineTo(bl2 * 0.7, b2 - bl2 * 0.65)
      ctx.stroke()
    }
    ctx.fillStyle = dark
      ? 'rgba(235, 249, 255, ' + Math.min(1, alpha * 1.25).toFixed(3) + ')'
      : 'rgba(125, 196, 255, ' + alpha.toFixed(3) + ')'
    ctx.beginPath()
    ctx.arc(0, 0, Math.max(0.9, r * 0.16), 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function emitTypingSparks(target) {
    if (!state.config.enabled || !state.config.typingSparks || state.config.paused || isStaticMotion(state.config)) return
    if (sparks.length > 56) return
    var card = target.closest('[class*="_card"]') || target
    var rect = card.getBoundingClientRect()
    if (rect.width < 60) return
    var ratio = 0.25 + Math.random() * 0.5
    if (typeof target.selectionStart === 'number' && target.value) {
      ratio = Math.max(0.08, Math.min(0.92, target.selectionStart / Math.max(target.value.length, 24)))
    }
    var originX = rect.left + rect.width * ratio
    var originY = rect.top + 4
    var count = 3 + Math.floor(Math.random() * 3)
    for (var i = 0; i < count; i++) {
      sparks.push({
        x: originX + (Math.random() - 0.5) * 28,
        y: originY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 34,
        vy: -(18 + Math.random() * 26),
        size: 1.7 + Math.random() * 2.1,
        rot: Math.random() * Math.PI,
        life: 0.78 + Math.random() * 0.24,
        maxLife: 1.0,
      })
    }
  }

  function shouldRunAnimLoop() {
    return Boolean(state.config.enabled && state.visible && !state.config.paused && !isStaticMotion(state.config))
  }

  function syncAnimLoop() {
    if (shouldRunAnimLoop()) {
      if (!state.rafId && canvasEl) {
        lastFrameTime = 0
        state.rafId = requestAnimationFrame(stepAnimation)
      }
    } else {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId)
        state.rafId = 0
      }
      if (ctx2d) ctx2d.clearRect(0, 0, width, height)
      if (fgCtx2d) fgCtx2d.clearRect(0, 0, width, height)
      if (isStaticMotion(state.config)) {
        curPx = 0
        curPy = 0
        sparks.length = 0
        ripples.length = 0
        if (stageEl) {
          stageEl.style.setProperty('--ana-px', '0px')
          stageEl.style.setProperty('--ana-py', '0px')
          stageEl.style.setProperty('--ana-rx', '0deg')
          stageEl.style.setProperty('--ana-ry', '0deg')
        }
        root.style.setProperty('--ana-px', '0px')
        root.style.setProperty('--ana-py', '0px')
        root.style.setProperty('--ana-scale', '1')
      }
    }
  }

  function stepAnimation(ts) {
    if (!shouldRunAnimLoop()) {
      state.rafId = 0
      return
    }
    state.rafId = requestAnimationFrame(stepAnimation)

    var dt = lastFrameTime ? Math.min(0.05, (ts - lastFrameTime) / 1000) : 0.016
    lastFrameTime = ts
    var tSec = ts * 0.001

    // 1. Damped 3D mouse parallax + autonomous 2.5D breathing tilt for live static photos
    var isLivePhoto = Boolean(state.config.useCustomMedia && state.config.customMediaType !== 'video')
    var pStrength = state.config.paused ? 0 : Math.max(isLivePhoto ? 0.45 : 0, Number(state.config.parallaxStrength || 0))
    var autoX = isLivePhoto ? Math.sin(tSec * 0.24) * 7 : 0
    var autoY = isLivePhoto ? Math.cos(tSec * 0.19) * 5 : 0
    var targetPx = -mouseNormX * (isLivePhoto ? 22 : 16) * pStrength + autoX
    var targetPy = -mouseNormY * (isLivePhoto ? 14 : 10) * pStrength + autoY
    curPx += (targetPx - curPx) * Math.min(1, dt * 4.5)
    curPy += (targetPy - curPy) * Math.min(1, dt * 4.5)
    if (stageEl) {
      stageEl.style.setProperty('--ana-px', curPx.toFixed(2) + 'px')
      stageEl.style.setProperty('--ana-py', curPy.toFixed(2) + 'px')
      if (isLivePhoto) {
        var rx = (curPy / 22) * 1.15
        var ry = (-curPx / 26) * 1.15
        stageEl.style.setProperty('--ana-rx', rx.toFixed(3) + 'deg')
        stageEl.style.setProperty('--ana-ry', ry.toFixed(3) + 'deg')
      } else {
        stageEl.style.setProperty('--ana-rx', '0deg')
        stageEl.style.setProperty('--ana-ry', '0deg')
      }
    }

    if (!ctx2d) return
    ctx2d.clearRect(0, 0, width, height)
    if (fgCtx2d) fgCtx2d.clearRect(0, 0, width, height)

    if (state.config.paused) return
    syncFlakeCount()

    var dark = isDarkMode()
    var speedMul = state.thinking && state.config.agentPulse ? 1.42 : 1.0
    var cursorInteract = Boolean(state.config.cursorFrost)
    var effectMode = state.config.liveEffect || 'snow'

    // 2. Adaptive ambient particle engine: 'snow' | 'stardust' (floating bokeh & starlight) | 'aurora' (subtle dust)
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]
      if (effectMode === 'aurora' && i % 3 !== 0) continue

      if (effectMode === 'stardust' || effectMode === 'aurora') {
        var floatMul = effectMode === 'aurora' ? 0.38 : 0.56
        f.y -= f.speedY * floatMul * speedMul * dt
        f.x += (f.drift * 0.7 + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp * 0.65) * dt
        f.angle += f.spin * 0.6 * speedMul * dt
      } else {
        f.y += f.speedY * speedMul * dt
        f.x += (f.drift + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp * 0.45) * dt
        f.angle += f.spin * speedMul * dt
      }

      if (cursorInteract && mouseClientX > -1000) {
        var dx = f.x - mouseClientX
        var dy = f.y - mouseClientY
        var distSq = dx * dx + dy * dy
        if (distSq < 11000 && distSq > 4) {
          var dist = Math.sqrt(distSq)
          var push = ((105 - dist) / 105) * 42 * dt
          f.x += (dx / dist) * push
          f.y += (dy / dist) * push * 0.55
        }
      }

      if (effectMode === 'stardust' || effectMode === 'aurora') {
        if (f.y < -30) {
          f.y = height + 24 + Math.random() * 24
          f.x = Math.random() * width
        }
      } else if (f.y > height + 24) {
        flakes[i] = createFlake(false)
        continue
      }
      if (f.x < -30) f.x = width + 24
      if (f.x > width + 30) f.x = -24

      var tw = 0.72 + 0.28 * Math.sin(tSec * (effectMode === 'stardust' ? 2.6 : 2.1) + f.twinkle)
      var a = f.alpha * tw

      if (effectMode === 'stardust' || effectMode === 'aurora') {
        var targetC = f.layer === 2 ? (fgCtx2d || ctx2d) : ctx2d
        if (f.layer === 2 && effectMode === 'stardust') {
          var orbR = f.size * 1.35
          var grad = targetC.createRadialGradient(f.x, f.y, 0, f.x, f.y, orbR)
          grad.addColorStop(0, 'rgba(255, 255, 255, ' + (a * 0.92).toFixed(3) + ')')
          grad.addColorStop(0.35, 'rgba(' + state.sparkRgb + ', ' + (a * 0.52).toFixed(3) + ')')
          grad.addColorStop(1, 'rgba(' + state.sparkRgb + ', 0)')
          targetC.fillStyle = grad
          targetC.beginPath()
          targetC.arc(f.x, f.y, orbR, 0, Math.PI * 2)
          targetC.fill()
          var sr = f.size * 0.65
          targetC.save()
          targetC.translate(f.x, f.y)
          targetC.rotate(f.angle * 0.5)
          targetC.fillStyle = 'rgba(255, 255, 255, ' + (a * 0.88).toFixed(3) + ')'
          targetC.beginPath()
          targetC.moveTo(0, -sr); targetC.lineTo(sr * 0.24, -sr * 0.24)
          targetC.lineTo(sr, 0); targetC.lineTo(sr * 0.24, sr * 0.24)
          targetC.lineTo(0, sr); targetC.lineTo(-sr * 0.24, sr * 0.24)
          targetC.lineTo(-sr, 0); targetC.lineTo(-sr * 0.24, -sr * 0.24)
          targetC.closePath()
          targetC.fill()
          targetC.restore()
        } else {
          var moteR = f.size * (effectMode === 'aurora' ? 1.45 : 1.85)
          var mg = targetC.createRadialGradient(f.x, f.y, 0, f.x, f.y, moteR)
          mg.addColorStop(0, dark
            ? 'rgba(255, 255, 255, ' + (a * 0.82).toFixed(3) + ')'
            : 'rgba(' + state.sparkRgb + ', ' + (a * 0.85).toFixed(3) + ')')
          mg.addColorStop(0.5, 'rgba(' + state.sparkRgb + ', ' + (a * 0.36).toFixed(3) + ')')
          mg.addColorStop(1, 'rgba(' + state.sparkRgb + ', 0)')
          targetC.fillStyle = mg
          targetC.beginPath()
          targetC.arc(f.x, f.y, moteR, 0, Math.PI * 2)
          targetC.fill()
        }
      } else if (f.layer === 2) {
        var targetCtx = fgCtx2d || ctx2d
        targetCtx.save()
        targetCtx.translate(f.x, f.y)
        targetCtx.rotate(f.angle)
        drawCryoCrystal(targetCtx, f.size, a * 0.76, dark)
        targetCtx.restore()
      } else {
        ctx2d.beginPath()
        ctx2d.arc(f.x, f.y, f.size, 0, Math.PI * 2)
        if (dark) {
          ctx2d.fillStyle = f.layer === 1
            ? 'rgba(216, 242, 255, ' + a.toFixed(3) + ')'
            : 'rgba(165, 218, 255, ' + a.toFixed(3) + ')'
        } else {
          ctx2d.fillStyle = f.layer === 1
            ? 'rgba(255, 255, 255, ' + Math.min(0.95, a * 1.15).toFixed(3) + ')'
            : 'rgba(130, 192, 248, ' + (a * 0.78).toFixed(3) + ')'
        }
        ctx2d.fill()
      }
    }

    var fg = fgCtx2d || ctx2d

    // 3. Frost dust & typing sparks
    if (sparks.length > 0) {
      for (var s = sparks.length - 1; s >= 0; s--) {
        var sp = sparks[s]
        sp.life -= dt
        if (sp.life <= 0) {
          sparks.splice(s, 1)
          continue
        }
        sp.x += sp.vx * dt
        sp.y += sp.vy * dt
        sp.vy += 12 * dt // gentle gravity drift
        var p = sp.life / sp.maxLife
        var sa = Math.min(0.62, p * 0.62)
        fg.save()
        fg.translate(sp.x, sp.y)
        fg.rotate(sp.rot + (1 - p) * 1.6)
        fg.fillStyle = dark
          ? 'rgba(' + state.sparkRgb + ', ' + sa.toFixed(3) + ')'
          : 'rgba(38, 138, 228, ' + (sa * 0.75).toFixed(3) + ')'
        var r = sp.size * (0.45 + 0.55 * p)
        fg.beginPath()
        fg.moveTo(0, -r * 1.75)
        fg.lineTo(r * 0.42, -r * 0.42)
        fg.lineTo(r * 1.75, 0)
        fg.lineTo(r * 0.42, r * 0.42)
        fg.lineTo(0, r * 1.75)
        fg.lineTo(-r * 0.42, r * 0.42)
        fg.lineTo(-r * 1.75, 0)
        fg.lineTo(-r * 0.42, -r * 0.42)
        fg.closePath()
        fg.fill()
        fg.restore()
      }
    }

    // 4. Subtle Cryo Click Ripples
    if (ripples.length > 0) {
      for (var ri = ripples.length - 1; ri >= 0; ri--) {
        var rp = ripples[ri]
        rp.life -= dt
        if (rp.life <= 0) {
          ripples.splice(ri, 1)
          continue
        }
        var prog = 1 - rp.life / rp.maxLife
        var eased = 1 - Math.pow(1 - prog, 3)
        var radius = 5 + eased * 24
        var ra = (1 - prog) * (dark ? 0.36 : 0.28)
        fg.save()
        fg.beginPath()
        fg.arc(rp.x, rp.y, radius, 0, Math.PI * 2)
        fg.strokeStyle = dark
          ? 'rgba(' + state.sparkRgb + ', ' + ra.toFixed(3) + ')'
          : 'rgba(26, 128, 224, ' + ra.toFixed(3) + ')'
        fg.lineWidth = 1.25 * (1 - prog * 0.5)
        fg.stroke()
        fg.restore()
      }
    }
  }

  // ── Poll agent thinking state & Hero Quote visibility ──
  function pollUiState() {
    if (!state.config.enabled) return
    if (state.config.agentPulse) {
      var busy = false
      try {
        if (document.querySelector('[aria-label*="Stop"], [aria-label*="停止"], [data-streaming="true"], [data-status="running"]')) {
          busy = true
        }
      } catch (_) {}
      if (busy !== state.thinking) {
        state.thinking = busy
        if (busy) root.setAttribute('data-ana-thinking', '1')
        else root.removeAttribute('data-ana-thinking')
      }
    } else if (state.thinking) {
      state.thinking = false
      root.removeAttribute('data-ana-thinking')
    }

    // Show subtle Cryo inscription quote ONLY on visible centered Hero screen (never bleeds onto Automation/Plugins/Active pages)
    if (quoteEl) {
      var showQuote = false
      if (state.config.heroQuote && !state.showcase) {
        try {
          var hasModal = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'))
          var subPageEl = document.querySelector('[class*="_listPane"], section[class*="_page"]')
          var subPageVisible = Boolean(
            subPageEl &&
            subPageEl.offsetParent !== null &&
            (typeof subPageEl.checkVisibility !== 'function' || subPageEl.checkVisibility()),
          )
          var card = document.querySelector('[data-phase="hero"] div[class*="_composer"] div[class*="_card"]')
          if (!hasModal && !subPageVisible && card && card.offsetParent !== null) {
            var cardVisible = typeof card.checkVisibility !== 'function' || card.checkVisibility()
            if (cardVisible) {
              var r = card.getBoundingClientRect()
              var isCenteredHero = r.width > 200 && r.height > 40 && r.top > 120 && (window.innerHeight - r.bottom) > 140
              showQuote = isCenteredHero
            }
          }
        } catch (_) {}
      }
      quoteEl.setAttribute('data-visible', showQuote ? '1' : '0')
    }

    // Mount Cryo Crown crest & 4-corner frost filigree on composer card (survives React remounts)
    try {
      var composerCard = document.querySelector('div[class*="_composer"] div[class*="_card"]')
      var cStyle = state.config.composerStyle || (state.config.crownOrnament === false ? 'minimal' : 'royal')
      if (composerCard && cStyle !== 'minimal') {
        if (!crestEl) {
          crestEl = document.createElement('div')
          crestEl.id = 'anastasia-composer-crest'
          crestEl.setAttribute('aria-hidden', 'true')
        }
        if (crestStyleMounted !== cStyle) {
          crestEl.innerHTML = cStyle === 'crystal' ? CRYSTAL_CREST_SVG : ROYAL_CREST_SVG
          crestStyleMounted = cStyle
        }
        if (crestEl.parentElement !== composerCard) {
          composerCard.appendChild(crestEl)
        }
        if (!cornersEl) {
          cornersEl = document.createElement('div')
          cornersEl.id = 'anastasia-composer-corners'
          cornersEl.setAttribute('aria-hidden', 'true')
          cornersEl.innerHTML =
            '<span class="ana-cc ana-cc-tl">' + CORNER_SVG + '</span>' +
            '<span class="ana-cc ana-cc-tr">' + CORNER_SVG + '</span>' +
            '<span class="ana-cc ana-cc-bl">' + CORNER_SVG + '</span>' +
            '<span class="ana-cc ana-cc-br">' + CORNER_SVG + '</span>'
        }
        if (cornersEl.parentElement !== composerCard) {
          composerCard.appendChild(cornersEl)
        }
      } else {
        if (crestEl && crestEl.parentNode) crestEl.parentNode.removeChild(crestEl)
        if (cornersEl && cornersEl.parentNode) cornersEl.parentNode.removeChild(cornersEl)
      }
    } catch (_) {}

    // Mount Cryo Sigil mark in Hero headline & optional custom Hero title (zero mutation of React text nodes)
    try {
      var fishHitbox = document.querySelector('span[class*="_fishHitbox"]')
      if (fishHitbox) {
        if (!heroSigilEl) {
          var tmp = document.createElement('div')
          tmp.innerHTML = HERO_SIGIL_SVG
          heroSigilEl = tmp.firstElementChild
        }
        if (heroSigilEl && heroSigilEl.parentElement !== fishHitbox) {
          fishHitbox.appendChild(heroSigilEl)
        }
      }

      var titleGroup = document.querySelector('span[class*="_titleGroup"]')
      var customTitle = typeof state.config.customHeroTitle === 'string' ? state.config.customHeroTitle.trim() : ''
      if (titleGroup && customTitle) {
        if (!customHeroEl) {
          customHeroEl = document.createElement('span')
          customHeroEl.id = 'anastasia-custom-hero-text'
        }
        if (customHeroEl.textContent !== customTitle) {
          customHeroEl.textContent = customTitle
        }
        if (customHeroEl.parentElement !== titleGroup) {
          var badge = titleGroup.querySelector('span[class*="_previewBadge"]')
          if (badge) titleGroup.insertBefore(customHeroEl, badge)
          else titleGroup.appendChild(customHeroEl)
        }
      } else if (customHeroEl && customHeroEl.parentNode) {
        customHeroEl.parentNode.removeChild(customHeroEl)
      }

      // Mount Snezhnaya Hero Ornament (0ms ResizeObserver alignment — zero flicker on resize or custom title edits)
      var headlineEl = document.querySelector('div[class*="_headline"]')
      syncHeroOrnament(headlineEl)
    } catch (_) {}

    // Mount native Sidebar-Footer quick trigger right above footer/More (open-sea pattern)
    try {
      var sbRoot = document.querySelector('[class*="_sidebarCol"] [class*="_root"]') || document.querySelector('[class*="_sidebarCol"]')
      if (sbRoot && state.config.sidebarTrigger !== false) {
        if (!sidebarBtnEl) {
          sidebarBtnEl = document.createElement('button')
          sidebarBtnEl.id = 'anastasia-sidebar-btn'
          sidebarBtnEl.type = 'button'
          sidebarBtnEl.title = '冰神主题快捷控制 (Alt+A)'
          sidebarBtnEl.innerHTML =
            '<span class="ana-sb-left">' + SIGIL_SVG + '<span>冰神主题</span></span>' +
            '<span class="ana-sb-scene">' + (state.config.useCustomMedia ? '自定义' : getScene(state.config.scene).name) + '</span>'
          sidebarBtnEl.addEventListener('click', function (e) {
            e.stopPropagation()
            if (state.showcase) { setShowcase(false); return }
            state.drawerAnchor = 'sidebar'
            toggleDrawer()
          })
        }
        if (sidebarBtnEl.parentElement !== sbRoot) {
          var footer = sbRoot.lastElementChild
          if (footer) sbRoot.insertBefore(sidebarBtnEl, footer)
          else sbRoot.appendChild(sidebarBtnEl)
        }
        sidebarBtnEl.removeAttribute('data-hidden')
      } else if (sidebarBtnEl) {
        sidebarBtnEl.setAttribute('data-hidden', '1')
      }
    } catch (_) {}

    // Smart Cryo optical depth: gently soften backdrop (+2.5px) only during scrolled/long active chats
    syncSmartDepth()
  }

  var heroResizeObs = null
  var observedHeadlineEl = null
  function syncHeroOrnament(headlineEl) {
    try {
      var hStyle = state.config.heroStyle || 'cryo'
      if (headlineEl && hStyle !== 'native' && state.config.enabled) {
        if (!heroOrnEl) {
          heroOrnEl = document.createElement('div')
          heroOrnEl.id = 'anastasia-hero-ornament'
          heroOrnEl.setAttribute('aria-hidden', 'true')
        }
        if (heroOrnEl.parentElement !== headlineEl) {
          headlineEl.appendChild(heroOrnEl)
        }
        if (typeof ResizeObserver === 'function' && observedHeadlineEl !== headlineEl) {
          if (heroResizeObs) heroResizeObs.disconnect()
          observedHeadlineEl = headlineEl
          heroResizeObs = new ResizeObserver(function () {
            if (observedHeadlineEl) syncHeroOrnament(observedHeadlineEl)
          })
          heroResizeObs.observe(headlineEl)
        }
        var hr = headlineEl.getBoundingClientRect()
        var nextKey = hStyle === 'cryo'
          ? 'cryo:' + Math.round(hr.width) + 'x' + Math.round(hr.height)
          : 'glass'
        if (heroOrnKey !== nextKey) {
          heroOrnKey = nextKey
          if (hStyle === 'cryo') {
            heroOrnEl.innerHTML =
              buildBevelFrameSvg(hr.width, hr.height) +
              '<span class="ana-ho-wing ana-ho-wing-l">' + makeHeroWingSvg('l') + '</span>' +
              '<span class="ana-ho-wing ana-ho-wing-r">' + makeHeroWingSvg('r') + '</span>' +
              '<span class="ana-ho-top">' + HERO_TOP_CROWN_SVG + '</span>' +
              '<span class="ana-ho-bottom">' + HERO_BOTTOM_DROP_SVG + '</span>'
          } else {
            heroOrnEl.innerHTML = HERO_STARLINE_SVG
          }
        }
      } else {
        if (heroOrnEl && heroOrnEl.parentNode) heroOrnEl.parentNode.removeChild(heroOrnEl)
        heroOrnKey = ''
        if (heroResizeObs) {
          heroResizeObs.disconnect()
          observedHeadlineEl = null
        }
      }
    } catch (_) {}
  }

  var focusedCardEl = null
  function syncSmartDepth() {
    var mode = state.config.chatReadability || 'smart'
    if (!state.config.enabled || mode !== 'smart' || state.showcase) {
      root.removeAttribute('data-ana-depth')
      return
    }
    try {
      var activePhase = document.querySelector('[data-phase="active"]')
      if (!activePhase) {
        root.removeAttribute('data-ana-depth')
        return
      }
      var scroller = activePhase.querySelector('[data-conversation-scroll]')
      var col = activePhase.querySelector('[class*="_column"]')
      var scrolled = scroller && scroller.scrollTop > 48
      var tallChat = col && col.getBoundingClientRect().height > window.innerHeight * 0.72
      if (scrolled || tallChat) root.setAttribute('data-ana-depth', '1')
      else root.removeAttribute('data-ana-depth')
    } catch (_) {}
  }

  function syncSelectionFocus() {
    try {
      if (focusedCardEl) {
        focusedCardEl.removeAttribute('data-ana-focus')
        focusedCardEl = null
      }
      if (!state.config.enabled || (state.config.chatReadability || 'smart') !== 'smart') return
      var sel = window.getSelection && window.getSelection()
      if (!sel || sel.isCollapsed || !sel.anchorNode) return
      var node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement
      var card = node && node.closest && node.closest('[data-chat-flow-kind="assistant-step"]')
      if (card) {
        card.setAttribute('data-ana-focus', '1')
        focusedCardEl = card
      }
    } catch (_) {}
  }

  function isEditingDrawerInput() {
    var active = document.activeElement
    return Boolean(drawerEl && active && drawerEl.contains(active) && active.tagName === 'INPUT' && active.type === 'text')
  }

  function patchConfig(patch, opts) {
    var skipRender = Boolean(opts && opts.skipDrawerRender)
    state.config = Object.assign({}, state.config, patch)
    var optimisticSnapshot = JSON.stringify(state.config) + '|' + (state.customMediaUrl || '')
    applyTokens(state.config)
    syncMedia()
    if (!skipRender && !isEditingDrawerInput()) renderDrawer()
    pollUiState()
    return fetch(state.routes.config, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (payload) {
        if (payload && payload.config) {
          var nextCustomUrl = payload.customMediaUrl || ''
          var syncedSnapshot = JSON.stringify(payload.config) + '|' + nextCustomUrl
          state.config = payload.config
          state.customMediaUrl = nextCustomUrl
          applyTokens(state.config)
          syncMedia()
          if (!skipRender && !isEditingDrawerInput() && syncedSnapshot !== optimisticSnapshot) renderDrawer()
          pollUiState()
          window.dispatchEvent(new CustomEvent('anastasia:synced', { detail: payload }))
        }
      })
      .catch(function () {})
  }

  // ── Floating Quick Control Drawer ──
  function renderDrawer() {
    if (!drawerEl) return
    var cfg = state.config
    var dark = isDarkMode()
    var scene = getScene(cfg.scene)
    var surfaceKey = dark ? 'darkSurface' : 'lightSurface'
    var surfaceVal = Math.round(Number(cfg[surfaceKey]) * 100)
    var snowVal = Math.round(Number(cfg.snowDensity) * 100)
    var auroraVal = Math.round(Number(cfg.auroraIntensity) * 100)
    var composerStyle = cfg.composerStyle || (cfg.crownOrnament === false ? 'minimal' : 'royal')
    var heroStyle = cfg.heroStyle || 'cryo'
    var heroMark = cfg.heroMark || 'cryo'
    var chatReadability = cfg.chatReadability || 'smart'
    var defaultQuote = scene.quote || '霜冕昭苏 · 裁雪辟夜，澄晓终明'

    var sceneHtml = state.scenes
      .map(function (sc) {
        var sel = !cfg.useCustomMedia && cfg.scene === sc.id ? '1' : '0'
        return (
          '<button type="button" class="ana-dw-scene" data-scene="' + sc.id + '" data-selected="' + sel + '">' +
          '<img src="' + sc.thumb + '" data-orig-src="' + sc.thumb + '" alt="' + sc.name + '" decoding="async"/>' +
          '<span>' + sc.name + '</span>' +
          '</button>'
        )
      })
      .join('')

    var presetBtns = Object.keys(state.presets)
      .map(function (pk) {
        var pr = state.presets[pk]
        return '<button type="button" class="ana-dw-btn" data-preset="' + pk + '">' + pr.label + '</button>'
      })
      .join('')

    var glassBtns = [
      { id: 'liquid', label: '液态冰晶' },
      { id: 'frosted', label: '霜雾磨砂' },
      { id: 'clear', label: '极净通透' },
    ]
      .map(function (g) {
        var active = (cfg.glassStyle || 'liquid') === g.id ? '1' : '0'
        return '<button type="button" class="ana-dw-btn" data-glass="' + g.id + '" data-active="' + active + '">' + g.label + '</button>'
      })
      .join('')

    var composerBtns = [
      { id: 'royal', label: '👑 冰冠霜雕' },
      { id: 'crystal', label: '💎 简约冰棱' },
      { id: 'minimal', label: '纯净' },
    ]
      .map(function (c) {
        var active = composerStyle === c.id ? '1' : '0'
        return '<button type="button" class="ana-dw-btn" data-composer="' + c.id + '" data-active="' + active + '">' + c.label + '</button>'
      })
      .join('')

    var heroBtns = [
      { id: 'cryo', label: '❄ 至冬圣殿' },
      { id: 'glass', label: '✦ 极夜星穹' },
      { id: 'native', label: '原生' },
    ]
      .map(function (h) {
        var active = heroStyle === h.id ? '1' : '0'
        return '<button type="button" class="ana-dw-btn" data-hero="' + h.id + '" data-active="' + active + '">' + h.label + '</button>'
      })
      .join('')

    var chatBtns = [
      { id: 'smart', label: '✨ 智能霜镜' },
      { id: 'cards', label: '❄ 常驻冰晶' },
      { id: 'column', label: '📖 霜纱卷轴' },
      { id: 'clear', label: '🫧 澄净无框' },
    ]
      .map(function (cr) {
        var active = chatReadability === cr.id ? '1' : '0'
        return '<button type="button" class="ana-dw-btn" data-chat="' + cr.id + '" data-active="' + active + '">' + cr.label + '</button>'
      })
      .join('')

    var tab = state.drawerTab === 'custom' ? 'custom' : 'scene'
    var isStatic = isStaticMotion(cfg)
    var hasCustom = Boolean(cfg.customMediaFile && state.customMediaUrl)
    var customKind = cfg.customMediaType === 'video'
      ? '视频'
      : (/\.gif(\?|$)/i.test(cfg.customMediaFile || '') ? 'GIF' : '图片')
    var customLabel = cfg.customMediaLabel || (cfg.customMediaType === 'video' ? '自定义视频壁纸' : '自定义图片壁纸')
    var customThumbHtml = ''
    if (hasCustom) {
      var thumbTag = cfg.customMediaType === 'video'
        ? '<video src="' + escapeAttr(state.customMediaUrl) + '" muted playsinline preload="metadata"></video>'
        : '<img src="' + escapeAttr(state.customMediaUrl) + '" alt="自定义壁纸" decoding="async"/>'
      customThumbHtml =
        '<div class="ana-dw-custom" data-has-media="1" data-selected="' + (cfg.useCustomMedia ? '1' : '0') + '" data-dropzone="1">' +
        '<div class="ana-dw-custom-thumb" data-action="use-custom" title="点击切换到自定义壁纸">' + thumbTag + '</div>' +
        '<div class="ana-dw-custom-info" data-action="use-custom">' +
        '<div class="ana-dw-custom-name">' + escapeAttr(customLabel) + '</div>' +
        '<div class="ana-dw-custom-meta">' + customKind + (cfg.useCustomMedia ? ' · 使用中' : ' · 点击启用') + '</div>' +
        '</div>' +
        '<button type="button" class="ana-dw-btn" data-action="upload" title="更换自定义壁纸">更换</button>' +
        '<button type="button" class="ana-dw-btn" data-action="delete-custom" title="删除自定义壁纸">✕</button>' +
        '</div>'
    } else {
      customThumbHtml =
        '<div class="ana-dw-custom" data-has-media="0" data-dropzone="1">' +
        '<button type="button" class="ana-dw-custom-empty" data-action="upload">🖼 自定义壁纸（上传或拖拽 图片 / GIF / 视频）</button>' +
        '</div>'
    }

    var motionBtns =
      '<div class="ana-dw-motion">' +
      '<button type="button" class="ana-dw-btn" data-motion="dynamic" data-active="' + (isStatic ? '0' : '1') + '">✨ 动态壁纸</button>' +
      '<button type="button" class="ana-dw-btn" data-motion="static" data-active="' + (isStatic ? '1' : '0') + '">🖼 静态壁纸</button>' +
      '</div>'

    var curEffect = cfg.liveEffect || 'snow'
    var effectBtns = isStatic
      ? ''
      : '<div class="ana-dw-effects">' +
        '<button type="button" class="ana-dw-btn" data-effect="snow" data-active="' + (curEffect === 'snow' ? '1' : '0') + '">❄ 飘雪冰晶</button>' +
        '<button type="button" class="ana-dw-btn" data-effect="stardust" data-active="' + (curEffect === 'stardust' ? '1' : '0') + '">✨ 浮光星尘</button>' +
        '<button type="button" class="ana-dw-btn" data-effect="aurora" data-active="' + (curEffect === 'aurora' ? '1' : '0') + '">🌌 流光呼吸</button>' +
        '</div>'

    var sceneBody =
      '<div class="ana-dw-grid">' + sceneHtml + '</div>' +
      customThumbHtml +
      motionBtns +
      effectBtns +
      '<div class="ana-dw-row">' + presetBtns + '</div>' +
      '<div class="ana-dw-row">' + glassBtns + '</div>' +
      '<div class="ana-dw-slider">' +
      '<div class="ana-dw-slider-head"><span>' + (dark ? '暗色画布不透明度' : '亮色画布不透明度') + '</span><span data-val="' + surfaceKey + '">' + surfaceVal + '%</span></div>' +
      '<input type="range" min="0" max="88" value="' + surfaceVal + '" data-slider="' + surfaceKey + '"/>' +
      '</div>' +
      (isStatic
        ? ''
        : '<div class="ana-dw-slider">' +
          '<div class="ana-dw-slider-head"><span>' + (curEffect === 'stardust' ? '浮光星尘密度' : curEffect === 'aurora' ? '微光尘粒密度' : '飘雪与冰晶密度') + '</span><span data-val="snowDensity">' + snowVal + '%</span></div>' +
          '<input type="range" min="0" max="150" value="' + snowVal + '" data-slider="snowDensity"/>' +
          '</div>' +
          '<div class="ana-dw-slider">' +
          '<div class="ana-dw-slider-head"><span>极光与流光强度</span><span data-val="auroraIntensity">' + auroraVal + '%</span></div>' +
          '<input type="range" min="0" max="120" value="' + auroraVal + '" data-slider="auroraIntensity"/>' +
          '</div>') +
      '<div class="ana-dw-row">' +
      '<button type="button" class="ana-dw-btn" data-action="showcase">👁 赏图</button>' +
      (isStatic ? '' : '<button type="button" class="ana-dw-btn" data-action="pause" data-active="' + (cfg.paused ? '1' : '0') + '">' + (cfg.paused ? '▶ 恢复' : '⏸ 暂停') + '</button>') +
      '<button type="button" class="ana-dw-btn" data-action="privacy" data-active="' + (cfg.privacyBlur ? '1' : '0') + '">🔒 隐私</button>' +
      (cfg.useCustomMedia ? '<button type="button" class="ana-dw-btn" data-action="clear-custom">用回内置</button>' : '') +
      '</div>'

    var customBody =
      '<div class="ana-dw-section">' +
      '<div class="ana-dw-label">聊天阅读护眼（仅对话页生效，首页保持全透）</div>' +
      '<div class="ana-dw-row">' + chatBtns + '</div>' +
      '</div>' +
      '<div class="ana-dw-section">' +
      '<div class="ana-dw-label">输入框元素</div>' +
      '<div class="ana-dw-row">' + composerBtns + '</div>' +
      '</div>' +
      '<div class="ana-dw-section">' +
      '<div class="ana-dw-label">欢迎标题 & 徽标</div>' +
      '<div class="ana-dw-row">' + heroBtns +
      '<button type="button" class="ana-dw-btn" data-action="hero-mark" data-active="' + (heroMark === 'cryo' ? '1' : '0') + '">' + (heroMark === 'cryo' ? '❄ 冰元素徽' : '🐳 小鲸鱼') + '</button>' +
      '</div>' +
      '<div class="ana-dw-input-row">' +
      '<input type="text" class="ana-dw-input" data-text="customHeroTitle" maxlength="48" placeholder="自定义欢迎标题（留空保持默认）" value="' + escapeAttr(cfg.customHeroTitle || '') + '"/>' +
      (cfg.customHeroTitle ? '<button type="button" class="ana-dw-btn" data-clear-text="customHeroTitle">默认</button>' : '') +
      '</div>' +
      '</div>' +
      '<div class="ana-dw-section">' +
      '<div class="ana-dw-label">底部铭文（留空默认当前场景铭文）</div>' +
      '<div class="ana-dw-input-row">' +
      '<input type="text" class="ana-dw-input" data-text="customQuote" maxlength="120" placeholder="' + escapeAttr('默认：' + defaultQuote) + '" value="' + escapeAttr(cfg.customQuote || '') + '"/>' +
      (cfg.customQuote ? '<button type="button" class="ana-dw-btn" data-clear-text="customQuote">默认</button>' : '') +
      '</div>' +
      '</div>' +
      '<div class="ana-dw-row">' +
      '<button type="button" class="ana-dw-btn" data-action="quote" data-active="' + (cfg.heroQuote ? '1' : '0') + '">' + (cfg.heroQuote ? '💬 底部铭文:开' : '💬 底部铭文:关') + '</button>' +
      '<button type="button" class="ana-dw-btn" data-action="privacy" data-active="' + (cfg.privacyBlur ? '1' : '0') + '">🔒 隐私模糊</button>' +
      '</div>'

    drawerEl.innerHTML =
      '<div class="ana-dw-head">' +
      '<div><div class="ana-dw-title">❄ 霜冕昭苏 · 安娜丝塔夏</div><div class="ana-dw-sub">Alt+A 面板 · Alt+V 赏图 · Alt+P 隐私</div></div>' +
      '<button type="button" class="ana-dw-btn" data-action="close">✕</button>' +
      '</div>' +
      '<div class="ana-dw-tabs">' +
      '<button type="button" class="ana-dw-tab" data-dw-tab="scene" data-active="' + (tab === 'scene' ? '1' : '0') + '">🎨 场景与质感</button>' +
      '<button type="button" class="ana-dw-tab" data-dw-tab="custom" data-active="' + (tab === 'custom' ? '1' : '0') + '">✨ 元素与阅读</button>' +
      '</div>' +
      (tab === 'custom' ? customBody : sceneBody)

    drawerEl.querySelectorAll('[data-dw-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.drawerTab = btn.getAttribute('data-dw-tab') || 'scene'
        renderDrawer()
      })
    })

    drawerEl.querySelectorAll('.ana-dw-scene img').forEach(function (img) {
      var retries = 0
      function retryThumb() {
        if (retries >= 2) return
        retries += 1
        var orig = img.getAttribute('data-orig-src') || img.src
        var sep = orig.indexOf('?') >= 0 ? '&' : '?'
        setTimeout(function () {
          if (document.contains(img)) img.src = orig + sep + 'retry=' + retries + '&t=' + Date.now()
        }, retries === 1 ? 260 : 850)
      }
      img.addEventListener('error', retryThumb)
      if (img.complete && img.naturalWidth === 0) retryThumb()
    })

    drawerEl.querySelectorAll('[data-scene]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextScene = btn.getAttribute('data-scene')
        var hadCustom = Boolean(state.config.useCustomMedia)
        // Update selection border in-place so thumbnails never flicker or abort mid-load
        drawerEl.querySelectorAll('[data-scene]').forEach(function (el) {
          el.setAttribute('data-selected', el.getAttribute('data-scene') === nextScene ? '1' : '0')
        })
        patchConfig({ scene: nextScene, useCustomMedia: false }, { skipDrawerRender: !hadCustom })
      })
    })
    drawerEl.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pk = btn.getAttribute('data-preset')
        var pr = state.presets[pk]
        if (!pr) return
        var copy = Object.assign({}, pr)
        delete copy.label
        patchConfig(copy)
      })
    })
    drawerEl.querySelectorAll('[data-glass]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        patchConfig({ glassStyle: btn.getAttribute('data-glass') })
      })
    })
    drawerEl.querySelectorAll('[data-composer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-composer')
        patchConfig({ composerStyle: next, crownOrnament: next !== 'minimal' })
      })
    })
    drawerEl.querySelectorAll('[data-hero]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        patchConfig({ heroStyle: btn.getAttribute('data-hero') })
      })
    })
    drawerEl.querySelectorAll('[data-chat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        patchConfig({ chatReadability: btn.getAttribute('data-chat') })
      })
    })
    drawerEl.querySelectorAll('input[data-text]').forEach(function (inp) {
      var key = inp.getAttribute('data-text')
      var timer = 0
      inp.addEventListener('input', function () {
        var val = inp.value
        var live = {}
        live[key] = val
        if (key === 'customQuote' && val.trim() && !state.config.heroQuote) {
          live.heroQuote = true
        }
        state.config = Object.assign({}, state.config, live)
        applyTokens(state.config)
        pollUiState()
        clearTimeout(timer)
        timer = setTimeout(function () {
          patchConfig(live, { skipDrawerRender: true })
        }, 280)
      })
      inp.addEventListener('blur', function () {
        setTimeout(function () {
          if (state.drawerOpen && !isEditingDrawerInput()) renderDrawer()
        }, 60)
      })
    })
    drawerEl.querySelectorAll('[data-clear-text]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-clear-text')
        var patch = {}
        patch[key] = ''
        patchConfig(patch)
      })
    })
    drawerEl.querySelectorAll('input[data-slider]').forEach(function (inp) {
      var key = inp.getAttribute('data-slider')
      var timer = 0
      inp.addEventListener('input', function () {
        var v = Number(inp.value)
        var label = drawerEl.querySelector('[data-val="' + key + '"]')
        if (label) label.textContent = v + '%'
        var live = {}
        live[key] = v / 100
        state.config = Object.assign({}, state.config, live)
        applyTokens(state.config)
        clearTimeout(timer)
        timer = setTimeout(function () { patchConfig(live, { skipDrawerRender: true }) }, 180)
      })
    })
    var closeBtn = drawerEl.querySelector('[data-action="close"]')
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleDrawer(false) })
    var heroMarkBtn = drawerEl.querySelector('[data-action="hero-mark"]')
    if (heroMarkBtn) {
      heroMarkBtn.addEventListener('click', function () {
        patchConfig({ heroMark: (state.config.heroMark || 'cryo') === 'cryo' ? 'fish' : 'cryo' })
      })
    }
    var quoteBtn = drawerEl.querySelector('[data-action="quote"]')
    if (quoteBtn) quoteBtn.addEventListener('click', function () { patchConfig({ heroQuote: !state.config.heroQuote }) })
    var privacyBtn = drawerEl.querySelector('[data-action="privacy"]')
    if (privacyBtn) privacyBtn.addEventListener('click', function () { patchConfig({ privacyBlur: !state.config.privacyBlur }) })
    var showcaseBtn = drawerEl.querySelector('[data-action="showcase"]')
    if (showcaseBtn) showcaseBtn.addEventListener('click', function () { setShowcase(true) })
    var pauseBtn = drawerEl.querySelector('[data-action="pause"]')
    if (pauseBtn) pauseBtn.addEventListener('click', function () { patchConfig({ paused: !state.config.paused }) })
    var clearBtn = drawerEl.querySelector('[data-action="clear-custom"]')
    if (clearBtn) clearBtn.addEventListener('click', function () { patchConfig({ useCustomMedia: false }) })
    drawerEl.querySelectorAll('[data-motion]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextMotion = btn.getAttribute('data-motion') === 'static' ? 'static' : 'dynamic'
        if (nextMotion === 'dynamic') {
          var patch = { wallpaperMotion: 'dynamic', paused: false, kenBurns: true }
          if (Number(state.config.auroraIntensity || 0) < 0.25) patch.auroraIntensity = 0.65
          if (Number(state.config.parallaxStrength || 0) < 0.2) patch.parallaxStrength = 0.55
          patchConfig(patch)
        } else {
          patchConfig({ wallpaperMotion: 'static', paused: false })
        }
      })
    })
    drawerEl.querySelectorAll('[data-effect]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextEffect = btn.getAttribute('data-effect') || 'snow'
        var patch = { liveEffect: nextEffect, wallpaperMotion: 'dynamic', paused: false }
        if (Number(state.config.snowDensity || 0) < 0.2) patch.snowDensity = 0.85
        patchConfig(patch)
      })
    })
    drawerEl.querySelectorAll('[data-action="use-custom"]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (state.config.customMediaFile) {
          patchConfig({ useCustomMedia: true })
        }
      })
    })
    var delCustomBtn = drawerEl.querySelector('[data-action="delete-custom"]')
    if (delCustomBtn) {
      delCustomBtn.addEventListener('click', function () {
        fetch(state.routes.customMedia, { method: 'DELETE' })
          .then(function (r) { return r.ok ? r.json() : null })
          .then(function (payload) {
            if (payload && payload.config) {
              state.config = payload.config
              state.customMediaUrl = ''
              applyTokens(state.config)
              syncMedia()
              renderDrawer()
              window.dispatchEvent(new CustomEvent('anastasia:synced', { detail: payload }))
            }
          })
          .catch(function () {})
      })
    }

    function uploadCustomFile(file, btnEl) {
      if (!file) return
      if (btnEl) btnEl.textContent = '上传中…'
      fetch(state.routes.customMedia + '?filename=' + encodeURIComponent(file.name), {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      })
        .then(function (r) { return r.json() })
        .then(function (payload) {
          if (payload && payload.config) {
            state.config = payload.config
            state.customMediaUrl = payload.customMediaUrl || ''
            applyTokens(state.config)
            syncMedia()
            renderDrawer()
            window.dispatchEvent(new CustomEvent('anastasia:synced', { detail: payload }))
          } else if (btnEl) {
            btnEl.textContent = (payload && payload.error) || '上传失败'
          }
        })
        .catch(function () { if (btnEl) btnEl.textContent = '上传失败' })
    }

    var dropzone = drawerEl.querySelector('[data-dropzone="1"]')
    if (dropzone) {
      dropzone.addEventListener('dragover', function (e) {
        e.preventDefault()
        dropzone.setAttribute('data-drag', '1')
      })
      dropzone.addEventListener('dragleave', function () {
        dropzone.removeAttribute('data-drag')
      })
      dropzone.addEventListener('drop', function (e) {
        e.preventDefault()
        dropzone.removeAttribute('data-drag')
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]
        if (f) uploadCustomFile(f, drawerEl.querySelector('[data-action="upload"]'))
      })
    }

    var uploadBtn = drawerEl.querySelector('[data-action="upload"]')
    if (uploadBtn) {
      uploadBtn.addEventListener('click', function () {
        var input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/png,image/jpeg,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime'
        input.onchange = function () {
          var file = input.files && input.files[0]
          if (file) uploadCustomFile(file, uploadBtn)
        }
        input.click()
      })
    }
  }

  function toggleDrawer(force) {
    if (state.showcase && force !== false) setShowcase(false)
    state.drawerOpen = typeof force === 'boolean' ? force : !state.drawerOpen
    if (drawerEl) {
      drawerEl.setAttribute('data-anchor', state.drawerAnchor || 'orb')
      drawerEl.setAttribute('data-open', state.drawerOpen ? '1' : '0')
      if (state.drawerOpen) renderDrawer()
    }
  }

  function mountCurtainIfNeeded() {
    if (!state.config.enabled || !state.config.bootCurtain) return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    try {
      if (sessionStorage.getItem('anastasia_curtain_seen') === '1') return
      sessionStorage.setItem('anastasia_curtain_seen', '1')
    } catch (_) {}

    var curtain = document.createElement('div')
    curtain.className = 'ana-curtain'
    curtain.innerHTML =
      '<div class="ana-curtain-sigil">' + SIGIL_SVG + '</div>' +
      '<div class="ana-curtain-title">霜冕昭苏 · 安娜丝塔夏</div>' +
      '<div class="ana-curtain-sub">Anastasya · Snezhnaya</div>'
    var dismissed = false
    function dismiss() {
      if (dismissed) return
      dismissed = true
      curtain.setAttribute('data-leaving', '1')
      setTimeout(function () {
        if (curtain.parentNode) curtain.parentNode.removeChild(curtain)
      }, 760)
    }
    curtain.addEventListener('click', dismiss)
    document.body.appendChild(curtain)
    setTimeout(dismiss, 1150)
  }

  function mount() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mount, { once: true })
      return
    }

    backdropEl = document.createElement('div')
    backdropEl.id = 'anastasia-backdrop'
    backdropEl.setAttribute('aria-hidden', 'true')

    stageEl = document.createElement('div')
    stageEl.className = 'ana-media-stage'

    imgSlots[0] = document.createElement('img')
    imgSlots[0].className = 'ana-media-layer'
    imgSlots[0].alt = ''
    imgSlots[1] = document.createElement('img')
    imgSlots[1].className = 'ana-media-layer'
    imgSlots[1].alt = ''

    stillCanvasEl = document.createElement('canvas')
    stillCanvasEl.className = 'ana-media-layer ana-still-layer'

    videoEl = document.createElement('video')
    videoEl.className = 'ana-media-layer'
    videoEl.muted = true
    videoEl.loop = true
    videoEl.playsInline = true
    videoEl.autoplay = true

    stageEl.appendChild(imgSlots[0])
    stageEl.appendChild(imgSlots[1])
    stageEl.appendChild(stillCanvasEl)
    stageEl.appendChild(videoEl)

    var auroraEl = document.createElement('div')
    auroraEl.className = 'ana-aurora'

    var lightShaftEl = document.createElement('div')
    lightShaftEl.className = 'ana-light-shaft'

    canvasEl = document.createElement('canvas')
    canvasEl.id = 'anastasia-canvas'
    ctx2d = canvasEl.getContext('2d')

    var veilEl = document.createElement('div')
    veilEl.className = 'ana-veil'

    var frameEl = document.createElement('div')
    frameEl.className = 'ana-frost-frame'

    backdropEl.appendChild(stageEl)
    backdropEl.appendChild(auroraEl)
    backdropEl.appendChild(lightShaftEl)
    backdropEl.appendChild(canvasEl)
    backdropEl.appendChild(veilEl)
    backdropEl.appendChild(frameEl)
    document.body.insertBefore(backdropEl, document.body.firstChild)

    fgCanvasEl = document.createElement('canvas')
    fgCanvasEl.id = 'anastasia-fg-canvas'
    fgCanvasEl.setAttribute('aria-hidden', 'true')
    fgCtx2d = fgCanvasEl.getContext('2d')
    document.body.appendChild(fgCanvasEl)

    quoteEl = document.createElement('div')
    quoteEl.id = 'anastasia-hero-quote'
    quoteTextEl = document.createElement('span')
    var quoteCloseBtn = document.createElement('button')
    quoteCloseBtn.id = 'anastasia-quote-close'
    quoteCloseBtn.type = 'button'
    quoteCloseBtn.title = '关闭底部铭文（可在快捷面板或设置中重新开启）'
    quoteCloseBtn.setAttribute('aria-label', '关闭底部铭文')
    quoteCloseBtn.textContent = '×'
    quoteCloseBtn.addEventListener('click', function (e) {
      e.stopPropagation()
      patchConfig({ heroQuote: false })
    })
    quoteEl.appendChild(quoteTextEl)
    quoteEl.appendChild(quoteCloseBtn)
    document.body.appendChild(quoteEl)

    showcaseTipEl = document.createElement('div')
    showcaseTipEl.id = 'anastasia-showcase-tip'
    showcaseTipEl.textContent = '纯享赏图中 · 点击此处或按 Esc / Alt+V 返回界面'
    showcaseTipEl.addEventListener('click', function () { setShowcase(false) })
    document.body.appendChild(showcaseTipEl)

    orbEl = document.createElement('button')
    orbEl.id = 'anastasia-orb'
    orbEl.type = 'button'
    orbEl.title = '冰神主题快捷控制 (Alt+A · Alt+V 赏图)'
    orbEl.innerHTML = SIGIL_SVG
    orbEl.addEventListener('click', function (e) {
      e.stopPropagation()
      if (state.showcase) { setShowcase(false); return }
      state.drawerAnchor = 'orb'
      toggleDrawer()
    })

    drawerEl = document.createElement('div')
    drawerEl.id = 'anastasia-drawer'
    drawerEl.setAttribute('role', 'dialog')
    drawerEl.setAttribute('aria-label', '冰神安娜丝塔夏主题快捷控制')
    drawerEl.addEventListener('click', function (e) { e.stopPropagation() })

    document.body.appendChild(orbEl)
    document.body.appendChild(drawerEl)

    document.addEventListener('click', function (e) {
      if (state.showcase && e.target !== orbEl) {
        setShowcase(false)
        return
      }
      if (state.drawerOpen) toggleDrawer(false)
      if (state.config.enabled && state.config.clickRipple && !state.config.paused && !isStaticMotion(state.config) && ripples.length < 8) {
        ripples.push({ x: e.clientX, y: e.clientY, life: 0.34, maxLife: 0.34 })
      }
    })

    // Typing detection for 1px silk border boost + subtle cryo sparks
    var typingIdleTimer = 0
    document.addEventListener('input', function (e) {
      var target = e.target
      if (!target || !(target instanceof HTMLElement)) return
      if (!target.closest('[class*="_composer"]')) return
      root.setAttribute('data-ana-typing', '1')
      emitTypingSparks(target)
      clearTimeout(typingIdleTimer)
      typingIdleTimer = setTimeout(function () {
        root.removeAttribute('data-ana-typing')
      }, 900)
    }, true)

    document.addEventListener('focusout', function () {
      clearTimeout(typingIdleTimer)
      root.removeAttribute('data-ana-typing')
    }, true)

    // Keyboard shortcuts: Alt+A (drawer), Alt+V (showcase, guarded while typing), Alt+P (privacy blur), Escape
    function isTypingTarget(el) {
      if (!el || !(el instanceof HTMLElement)) return false
      var tag = el.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
    }
    window.addEventListener('keydown', function (e) {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyA' || e.key === 'a' || e.key === 'A')) {
        e.preventDefault()
        state.drawerAnchor = 'orb'
        toggleDrawer()
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyV' || e.key === 'v' || e.key === 'V')) {
        if (isTypingTarget(e.target)) return
        e.preventDefault()
        setShowcase(!state.showcase)
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyP' || e.key === 'p' || e.key === 'P')) {
        e.preventDefault()
        patchConfig({ privacyBlur: !state.config.privacyBlur })
      } else if (e.key === 'Escape') {
        if (state.showcase) setShowcase(false)
        else if (state.drawerOpen) toggleDrawer(false)
      }
    })

    window.addEventListener('pointermove', function (e) {
      if (!width || !height) return
      mouseClientX = e.clientX
      mouseClientY = e.clientY
      mouseNormX = (e.clientX / width - 0.5) * 2
      mouseNormY = (e.clientY / height - 0.5) * 2

      if (state.config.enabled && state.config.cursorFrost && !state.config.paused && !isStaticMotion(state.config)) {
        var now = performance.now()
        if (now - lastSparkAt > 52 && sparks.length < 32) {
          lastSparkAt = now
          sparks.push({
            x: e.clientX + (Math.random() - 0.5) * 8,
            y: e.clientY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 22,
            vy: 14 + Math.random() * 18,
            size: 1.7 + Math.random() * 2.0,
            rot: Math.random() * Math.PI,
            life: 0.72,
            maxLife: 0.72,
          })
        }
      }
    }, { passive: true })

    window.addEventListener('resize', function () {
      resizeCanvas()
      syncFlakeCount()
    })

    var scrollDepthTimer = 0
    document.addEventListener('scroll', function () {
      if (scrollDepthTimer) return
      scrollDepthTimer = setTimeout(function () {
        scrollDepthTimer = 0
        syncSmartDepth()
      }, 120)
    }, true)

    document.addEventListener('selectionchange', syncSelectionFocus)

    document.addEventListener('visibilitychange', function () {
      state.visible = !document.hidden
      if (state.visible) lastFrameTime = 0
      syncAnimLoop()
    })

    window.addEventListener('anastasia:apply', function (e) {
      var payload = e && e.detail
      if (!payload || !payload.config) return
      state.config = payload.config
      if (typeof payload.customMediaUrl === 'string') {
        state.customMediaUrl = payload.customMediaUrl
      }
      applyTokens(state.config)
      syncMedia()
      if (state.drawerOpen && !isEditingDrawerInput()) renderDrawer()
      pollUiState()
    })

    var themeObs = new MutationObserver(function () {
      if (state.drawerOpen) renderDrawer()
    })
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })

    applyTokens(state.config)
    resizeCanvas()
    syncFlakeCount()
    syncMedia()
    mountCurtainIfNeeded()
    pollUiState()
    setInterval(pollUiState, 900)
    syncAnimLoop()
  }

  applyTokens(state.config)
  mount()
})()
