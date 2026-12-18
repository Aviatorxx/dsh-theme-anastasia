/**
 * dsh-theme-anastasia v1.4.0 — Browser live visual engine.
 *
 * Highlights:
 *  - Per-scene adaptive Cryo palette & aurora hue sync
 *  - Dual-buffer crossfade wallpapers + custom looping video/GIF + optional scene rotation
 *  - HiDPI 60fps dual-canvas 3-layer depth snowfall + vector 6-petal cryo crystals
 *  - Subtle typing cryo sparks + 1px silk border speed boost (data-ana-typing="1")
 *  - Subtle click cryo ripple (zero extra DOM, drawn on foreground canvas)
 *  - Pure Showcase mode (Alt+V) to admire Anastasia's dynamic scene distraction-free
 *  - Hero-only subtle Cryo inscription quote (hidden during active chat or modal)
 */
;(function () {
  if (window.__DSH_ANASTASIA_BOOTED__) return
  window.__DSH_ANASTASIA_BOOTED__ = true

  var BOOT = window.__DSH_ANASTASIA_THEME__ || {}
  var state = {
    version: BOOT.version || '1.4.0',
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
    showcase: false,
    thinking: false,
    visible: !document.hidden,
    sparkRgb: '180, 236, 255',
    rotateTimer: 0,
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

  var CREST_SVG =
    '<svg viewBox="0 0 180 24" width="144" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M12 13 C36 13, 56 12, 74 10" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-opacity="0.55"/>' +
    '<path d="M168 13 C144 13, 124 12, 106 10" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-opacity="0.55"/>' +
    '<path d="M46 13 L56 9 L66 13" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.6"/>' +
    '<path d="M134 13 L124 9 L114 13" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.6"/>' +
    '<polygon points="90,2 95,11 90,20 85,11" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.25"/>' +
    '<polygon points="79,11 85,8.5 85,13.5" fill="currentColor" fill-opacity="0.65"/>' +
    '<polygon points="101,11 95,8.5 95,13.5" fill="currentColor" fill-opacity="0.65"/>' +
    '<circle cx="90" cy="11" r="2" fill="currentColor"/>' +
    '<circle cx="34" cy="13" r="1.2" fill="currentColor" fill-opacity="0.7"/>' +
    '<circle cx="146" cy="13" r="1.2" fill="currentColor" fill-opacity="0.7"/>' +
    '</svg>'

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

  function applyTokens(cfg) {
    if (!cfg.enabled) {
      root.removeAttribute('data-ana')
      root.removeAttribute('data-ana-kb')
      root.removeAttribute('data-ana-paused')
      root.removeAttribute('data-ana-thinking')
      root.removeAttribute('data-ana-typing')
      root.removeAttribute('data-ana-showcase')
      root.removeAttribute('data-ana-glass')
      root.removeAttribute('data-ana-ornament')
      root.removeAttribute('data-ana-privacy')
      if (backdropEl) backdropEl.style.display = 'none'
      if (fgCanvasEl) fgCanvasEl.style.display = 'none'
      if (orbEl) orbEl.setAttribute('data-hidden', '1')
      if (sidebarBtnEl) sidebarBtnEl.setAttribute('data-hidden', '1')
      if (quoteEl) quoteEl.setAttribute('data-visible', '0')
      syncFavicon(false)
      return
    }

    var scene = getScene(cfg.scene)
    var pal = scene.palette || {}
    state.sparkRgb = pal.sparkRgb || '180, 236, 255'

    root.setAttribute('data-ana', 'on')
    root.setAttribute('data-ana-kb', cfg.kenBurns ? '1' : '0')
    root.setAttribute('data-ana-paused', cfg.paused ? '1' : '0')
    root.setAttribute('data-ana-glass', cfg.glassStyle || 'liquid')
    root.setAttribute('data-ana-ornament', cfg.crownOrnament === false ? '0' : '1')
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

    // Per-scene adaptive Cryo palette
    if (pal.darkAccent) root.style.setProperty('--ana-scene-dark-accent', pal.darkAccent)
    if (pal.darkAccentSoft) root.style.setProperty('--ana-scene-dark-accent-soft', pal.darkAccentSoft)
    if (pal.lightAccent) root.style.setProperty('--ana-scene-light-accent', pal.lightAccent)
    if (pal.auroraA) root.style.setProperty('--ana-aurora-a', pal.auroraA)
    if (pal.auroraB) root.style.setProperty('--ana-aurora-b', pal.auroraB)
    if (pal.auroraC) root.style.setProperty('--ana-aurora-c', pal.auroraC)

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
      if (sbScene) sbScene.textContent = cfg.useCustomMedia ? '自定义' : scene.name
    }
    if (quoteTextEl) {
      quoteTextEl.textContent = '❄  ' + (scene.quote || '霜冕昭苏 · 裁雪辟夜，澄晓终明') + '  ❄'
    }
    if (quoteEl && !cfg.heroQuote) {
      quoteEl.setAttribute('data-visible', '0')
    }
    syncRotationTimer()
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

  // ── Media switching with smooth crossfade ──
  function syncMedia() {
    if (!backdropEl) return
    var cfg = state.config
    if (!cfg.enabled) return

    var isCustomVideo = Boolean(cfg.useCustomMedia && state.customMediaUrl && cfg.customMediaType === 'video')
    var isCustomImage = Boolean(cfg.useCustomMedia && state.customMediaUrl && cfg.customMediaType !== 'video')
    var scene = getScene(cfg.scene)
    var src = isCustomVideo || isCustomImage ? state.customMediaUrl : scene.wallpaper
    var mediaKey = (isCustomVideo ? 'v:' : 'i:') + src

    if (mediaKey === state.currentMediaKey) {
      if (isCustomVideo && videoEl) {
        if (cfg.paused) videoEl.pause()
        else videoEl.play().catch(function () {})
      }
      return
    }
    state.currentMediaKey = mediaKey

    if (isCustomVideo) {
      imgSlots[0].setAttribute('data-active', '0')
      imgSlots[1].setAttribute('data-active', '0')
      if (videoEl.getAttribute('src') !== src) {
        videoEl.src = src
        videoEl.load()
      }
      videoEl.setAttribute('data-active', '1')
      if (!cfg.paused) videoEl.play().catch(function () {})
      return
    }

    if (videoEl) {
      videoEl.setAttribute('data-active', '0')
      try { videoEl.pause() } catch (_) {}
    }

    var nextSlot = state.activeImgSlot === 0 ? 1 : 0
    var curEl = imgSlots[state.activeImgSlot]
    var nextEl = imgSlots[nextSlot]

    nextEl.onload = function () {
      nextEl.setAttribute('data-active', '1')
      curEl.setAttribute('data-active', '0')
      state.activeImgSlot = nextSlot
    }
    nextEl.src = src
    if (nextEl.complete && nextEl.naturalWidth > 0) {
      nextEl.setAttribute('data-active', '1')
      curEl.setAttribute('data-active', '0')
      state.activeImgSlot = nextSlot
    }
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
    if (!state.config.enabled || !state.config.typingSparks || state.config.paused) return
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

  function stepAnimation(ts) {
    requestAnimationFrame(stepAnimation)
    if (!state.visible || !state.config.enabled) return

    var dt = lastFrameTime ? Math.min(0.05, (ts - lastFrameTime) / 1000) : 0.016
    lastFrameTime = ts
    var tSec = ts * 0.001

    // 1. Damped 3D mouse parallax
    var pStrength = state.config.paused ? 0 : Number(state.config.parallaxStrength || 0)
    var targetPx = -mouseNormX * 16 * pStrength
    var targetPy = -mouseNormY * 10 * pStrength
    curPx += (targetPx - curPx) * Math.min(1, dt * 4.5)
    curPy += (targetPy - curPy) * Math.min(1, dt * 4.5)
    if (stageEl) {
      stageEl.style.setProperty('--ana-px', curPx.toFixed(2) + 'px')
      stageEl.style.setProperty('--ana-py', curPy.toFixed(2) + 'px')
    }

    if (!ctx2d) return
    ctx2d.clearRect(0, 0, width, height)
    if (fgCtx2d) fgCtx2d.clearRect(0, 0, width, height)

    if (state.config.paused) return
    syncFlakeCount()

    var dark = isDarkMode()
    var speedMul = state.thinking && state.config.agentPulse ? 1.42 : 1.0
    var cursorInteract = Boolean(state.config.cursorFrost)

    // 2. 3-layer snow & cryo crystals
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]
      f.y += f.speedY * speedMul * dt
      f.x += (f.drift + Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp * 0.45) * dt
      f.angle += f.spin * speedMul * dt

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

      if (f.y > height + 24) {
        flakes[i] = createFlake(false)
        continue
      }
      if (f.x < -30) f.x = width + 24
      if (f.x > width + 30) f.x = -24

      var tw = 0.78 + 0.22 * Math.sin(tSec * 2.1 + f.twinkle)
      var a = f.alpha * tw

      if (f.layer === 2) {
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

    // Show subtle Cryo inscription quote ONLY on centered Hero screen (strict geometry check prevents ever overlapping bottom composer)
    if (quoteEl) {
      var showQuote = false
      if (state.config.heroQuote && !state.showcase) {
        try {
          var hasModal = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'))
          var card = document.querySelector('div[class*="_composer"] div[class*="_card"]')
          if (!hasModal && card) {
            var r = card.getBoundingClientRect()
            // Hero composer sits centered in viewport with >= 140px empty space below it; active chat composer sits docked at bottom
            var isCenteredHero = r.width > 200 && r.height > 40 && r.top > 120 && (window.innerHeight - r.bottom) > 140
            showQuote = isCenteredHero
          }
        } catch (_) {}
      }
      quoteEl.setAttribute('data-visible', showQuote ? '1' : '0')
    }

    // Mount subtle royal Cryo Crown crest on composer card (survives React remounts)
    try {
      var composerCard = document.querySelector('div[class*="_composer"] div[class*="_card"]')
      if (composerCard && state.config.crownOrnament !== false) {
        if (!crestEl) {
          crestEl = document.createElement('div')
          crestEl.id = 'anastasia-composer-crest'
          crestEl.setAttribute('aria-hidden', 'true')
          crestEl.innerHTML = CREST_SVG
        }
        if (crestEl.parentElement !== composerCard) {
          composerCard.appendChild(crestEl)
        }
      } else if (crestEl && crestEl.parentNode) {
        crestEl.parentNode.removeChild(crestEl)
      }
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
  }

  function patchConfig(patch) {
    state.config = Object.assign({}, state.config, patch)
    applyTokens(state.config)
    syncMedia()
    renderDrawer()
    pollUiState()
    return fetch(state.routes.config, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (payload) {
        if (payload && payload.config) {
          state.config = payload.config
          state.customMediaUrl = payload.customMediaUrl || ''
          applyTokens(state.config)
          syncMedia()
          renderDrawer()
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
    var surfaceKey = dark ? 'darkSurface' : 'lightSurface'
    var surfaceVal = Math.round(Number(cfg[surfaceKey]) * 100)
    var snowVal = Math.round(Number(cfg.snowDensity) * 100)
    var auroraVal = Math.round(Number(cfg.auroraIntensity) * 100)

    var sceneHtml = state.scenes
      .map(function (sc) {
        var sel = !cfg.useCustomMedia && cfg.scene === sc.id ? '1' : '0'
        return (
          '<button type="button" class="ana-dw-scene" data-scene="' + sc.id + '" data-selected="' + sel + '" title="' + sc.subtitle + '">' +
          '<img src="' + sc.thumb + '" alt="' + sc.name + '" loading="lazy"/>' +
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

    var glassOptions = [
      { id: 'liquid', label: '液态冰晶' },
      { id: 'frosted', label: '霜雾磨砂' },
      { id: 'clear', label: '极净通透' },
    ]
    var glassBtns = glassOptions
      .map(function (g) {
        var active = (cfg.glassStyle || 'liquid') === g.id ? '1' : '0'
        return '<button type="button" class="ana-dw-btn" data-glass="' + g.id + '" data-active="' + active + '">' + g.label + '</button>'
      })
      .join('')

    drawerEl.innerHTML =
      '<div class="ana-dw-head">' +
      '<div><div class="ana-dw-title">❄ 霜冕昭苏 · 安娜丝塔夏</div><div class="ana-dw-sub">Alt+A 面板 · Alt+V 赏图 · Alt+P 隐私</div></div>' +
      '<button type="button" class="ana-dw-btn" data-action="close">✕</button>' +
      '</div>' +
      '<div class="ana-dw-grid">' + sceneHtml + '</div>' +
      '<div class="ana-dw-row">' + presetBtns + '</div>' +
      '<div class="ana-dw-row">' + glassBtns + '</div>' +
      '<div class="ana-dw-slider">' +
      '<div class="ana-dw-slider-head"><span>' + (dark ? '暗色画布不透明度' : '亮色画布不透明度') + '</span><span data-val="' + surfaceKey + '">' + surfaceVal + '%</span></div>' +
      '<input type="range" min="0" max="88" value="' + surfaceVal + '" data-slider="' + surfaceKey + '"/>' +
      '</div>' +
      '<div class="ana-dw-slider">' +
      '<div class="ana-dw-slider-head"><span>飘雪与冰晶密度</span><span data-val="snowDensity">' + snowVal + '%</span></div>' +
      '<input type="range" min="0" max="150" value="' + snowVal + '" data-slider="snowDensity"/>' +
      '</div>' +
      '<div class="ana-dw-slider">' +
      '<div class="ana-dw-slider-head"><span>至冬极光强度</span><span data-val="auroraIntensity">' + auroraVal + '%</span></div>' +
      '<input type="range" min="0" max="120" value="' + auroraVal + '" data-slider="auroraIntensity"/>' +
      '</div>' +
      '<div class="ana-dw-row">' +
      '<button type="button" class="ana-dw-btn" data-action="quote" data-active="' + (cfg.heroQuote ? '1' : '0') + '">' + (cfg.heroQuote ? '💬 底部铭文:开' : '💬 底部铭文:关') + '</button>' +
      '<button type="button" class="ana-dw-btn" data-action="ornament" data-active="' + (cfg.crownOrnament !== false ? '1' : '0') + '">👑 冰冠纹饰</button>' +
      '<button type="button" class="ana-dw-btn" data-action="privacy" data-active="' + (cfg.privacyBlur ? '1' : '0') + '">🔒 隐私模糊</button>' +
      '</div>' +
      '<div class="ana-dw-row">' +
      '<button type="button" class="ana-dw-btn" data-action="showcase">👁 纯享赏图</button>' +
      '<button type="button" class="ana-dw-btn" data-action="pause" data-active="' + (cfg.paused ? '1' : '0') + '">' + (cfg.paused ? '▶ 恢复' : '⏸ 暂停') + '</button>' +
      '<button type="button" class="ana-dw-btn" data-action="upload">🎬 视频/动图</button>' +
      (cfg.useCustomMedia ? '<button type="button" class="ana-dw-btn" data-action="clear-custom">用回内置</button>' : '') +
      '</div>'

    drawerEl.querySelectorAll('[data-scene]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        patchConfig({ scene: btn.getAttribute('data-scene'), useCustomMedia: false })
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
        timer = setTimeout(function () { patchConfig(live) }, 180)
      })
    })
    var closeBtn = drawerEl.querySelector('[data-action="close"]')
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleDrawer(false) })
    var quoteBtn = drawerEl.querySelector('[data-action="quote"]')
    if (quoteBtn) quoteBtn.addEventListener('click', function () { patchConfig({ heroQuote: !state.config.heroQuote }) })
    var ornamentBtn = drawerEl.querySelector('[data-action="ornament"]')
    if (ornamentBtn) ornamentBtn.addEventListener('click', function () { patchConfig({ crownOrnament: state.config.crownOrnament === false }) })
    var privacyBtn = drawerEl.querySelector('[data-action="privacy"]')
    if (privacyBtn) privacyBtn.addEventListener('click', function () { patchConfig({ privacyBlur: !state.config.privacyBlur }) })
    var showcaseBtn = drawerEl.querySelector('[data-action="showcase"]')
    if (showcaseBtn) showcaseBtn.addEventListener('click', function () { setShowcase(true) })
    var pauseBtn = drawerEl.querySelector('[data-action="pause"]')
    if (pauseBtn) pauseBtn.addEventListener('click', function () { patchConfig({ paused: !state.config.paused }) })
    var clearBtn = drawerEl.querySelector('[data-action="clear-custom"]')
    if (clearBtn) clearBtn.addEventListener('click', function () { patchConfig({ useCustomMedia: false }) })
    var uploadBtn = drawerEl.querySelector('[data-action="upload"]')
    if (uploadBtn) {
      uploadBtn.addEventListener('click', function () {
        var input = document.createElement('input')
        input.type = 'file'
        input.accept = 'video/mp4,video/webm,video/quicktime,image/gif,image/webp,image/png,image/jpeg'
        input.onchange = function () {
          var file = input.files && input.files[0]
          if (!file) return
          uploadBtn.textContent = '上传中…'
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
              }
            })
            .catch(function () { uploadBtn.textContent = '上传失败' })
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

    videoEl = document.createElement('video')
    videoEl.className = 'ana-media-layer'
    videoEl.muted = true
    videoEl.loop = true
    videoEl.playsInline = true
    videoEl.autoplay = true

    stageEl.appendChild(imgSlots[0])
    stageEl.appendChild(imgSlots[1])
    stageEl.appendChild(videoEl)

    var auroraEl = document.createElement('div')
    auroraEl.className = 'ana-aurora'

    canvasEl = document.createElement('canvas')
    canvasEl.id = 'anastasia-canvas'
    ctx2d = canvasEl.getContext('2d')

    var veilEl = document.createElement('div')
    veilEl.className = 'ana-veil'

    var frameEl = document.createElement('div')
    frameEl.className = 'ana-frost-frame'

    backdropEl.appendChild(stageEl)
    backdropEl.appendChild(auroraEl)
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
      if (state.config.enabled && state.config.clickRipple && !state.config.paused && ripples.length < 8) {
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

    // Keyboard shortcuts: Alt+A (drawer), Alt+V (showcase), Alt+P (privacy blur), Escape
    window.addEventListener('keydown', function (e) {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyA' || e.key === 'a' || e.key === 'A')) {
        e.preventDefault()
        state.drawerAnchor = 'orb'
        toggleDrawer()
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyV' || e.key === 'v' || e.key === 'V')) {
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

      if (state.config.enabled && state.config.cursorFrost && !state.config.paused) {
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

    document.addEventListener('visibilitychange', function () {
      state.visible = !document.hidden
      if (state.visible) lastFrameTime = 0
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
      if (state.drawerOpen) renderDrawer()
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
    requestAnimationFrame(stepAnimation)
  }

  applyTokens(state.config)
  mount()
})()
