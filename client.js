/**
 * dsh-theme-anastasia v1.8.0 — Client Settings Panel (`settings.section` slot).
 */
window.__ModuleLoader__.load({
  id: 'dsh-theme-anastasia',
  factory: function (require) {
    var module = { exports: {} }
    var exports = module.exports
    var React = require('react')
    var h = React.createElement

    var CONFIG_URL = '/dsh-theme-anastasia/config.json'
    var CUSTOM_MEDIA_URL = '/dsh-theme-anastasia/custom-media'

    var C = {
      label: 'var(--dsw-alias-label-primary)',
      dim: 'var(--dsw-alias-label-secondary)',
      border: 'var(--dsw-alias-border-l2)',
      layer: 'var(--dsw-alias-bg-layer-1)',
      brand: 'var(--dsw-alias-brand-primary)',
      ok: 'var(--dsw-alias-state-success-primary)',
    }

    var S = {
      wrap: { display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '20px' },
      card: {
        border: '1px solid ' + C.border,
        borderRadius: '12px',
        background: C.layer,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      },
      title: { fontSize: '13.5px', fontWeight: 600, color: C.label },
      sub: { fontSize: '11.5px', color: C.dim, lineHeight: 1.5 },
      row: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
      btn: {
        fontSize: '12px',
        padding: '5px 11px',
        borderRadius: '8px',
        border: '1px solid ' + C.border,
        background: 'transparent',
        color: C.label,
        cursor: 'pointer',
      },
      btnActive: {
        fontSize: '12px',
        padding: '5px 11px',
        borderRadius: '8px',
        border: '1px solid ' + C.brand,
        background: 'color-mix(in srgb, ' + C.brand + ' 18%, transparent)',
        color: C.label,
        fontWeight: 600,
        cursor: 'pointer',
      },
      grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '10px',
      },
      sliderRow: { display: 'flex', flexDirection: 'column', gap: '4px' },
      sliderHead: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: C.label },
      range: { width: '100%', accentColor: '#38bdf8', cursor: 'pointer' },
      input: {
        flex: 1,
        minWidth: '180px',
        fontSize: '12.5px',
        padding: '6px 10px',
        borderRadius: '8px',
        border: '1px solid ' + C.border,
        background: 'transparent',
        color: C.label,
        outline: 'none',
      },
    }

    function broadcast(payload) {
      if (!payload) return
      window.dispatchEvent(new CustomEvent('anastasia:apply', { detail: payload }))
    }

    function SettingsPage() {
      var dataState = React.useState(null)
      var data = dataState[0]
      var setData = dataState[1]
      var statusState = React.useState('')
      var status = statusState[0]
      var setStatus = statusState[1]
      var textTimersRef = React.useRef({})

      function updateTextDebounced(key, value, extraPatch) {
        if (!data) return
        var patch = Object.assign({}, extraPatch || {})
        patch[key] = value
        var optimistic = Object.assign({}, data, { config: Object.assign({}, data.config, patch) })
        setData(optimistic)
        broadcast(optimistic)
        if (textTimersRef.current[key]) clearTimeout(textTimersRef.current[key])
        textTimersRef.current[key] = setTimeout(function () {
          fetch(CONFIG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
          })
            .then(function (r) { return r.ok ? r.json() : null })
            .then(function (payload) {
              if (payload) {
                broadcast(payload)
              }
            })
            .catch(function () { setStatus('保存失败') })
        }, 280)
      }

      var load = React.useCallback(function () {
        fetch(CONFIG_URL, { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.json() : null })
          .then(function (payload) { if (payload) setData(payload) })
          .catch(function () { setStatus('无法读取主题配置') })
      }, [])

      React.useEffect(function () {
        load()
        var onSynced = function (e) { if (e && e.detail) setData(e.detail) }
        window.addEventListener('anastasia:synced', onSynced)
        return function () { window.removeEventListener('anastasia:synced', onSynced) }
      }, [load])

      function update(patch) {
        if (!data) return
        var optimistic = Object.assign({}, data, { config: Object.assign({}, data.config, patch) })
        setData(optimistic)
        broadcast(optimistic)
        fetch(CONFIG_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        })
          .then(function (r) { return r.ok ? r.json() : null })
          .then(function (payload) {
            if (payload) {
              setData(payload)
              broadcast(payload)
            }
          })
          .catch(function () { setStatus('保存失败') })
      }

      function resetDefaults() {
        setStatus('正在恢复默认…')
        fetch(CONFIG_URL, { method: 'DELETE' })
          .then(function (r) { return r.ok ? r.json() : null })
          .then(function (payload) {
            if (payload) {
              setData(payload)
              broadcast(payload)
              setStatus('已恢复默认配置')
            }
          })
          .catch(function () { setStatus('恢复失败') })
      }

      function handleUpload(e) {
        var file = e.target.files && e.target.files[0]
        if (!file) return
        setStatus('正在上传 ' + file.name + ' …')
        fetch(CUSTOM_MEDIA_URL + '?filename=' + encodeURIComponent(file.name), {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
        })
          .then(function (r) { return r.json() })
          .then(function (payload) {
            if (payload && payload.error) {
              setStatus('上传失败：' + payload.error)
              return
            }
            if (payload && payload.config) {
              setData(payload)
              broadcast(payload)
              setStatus('已应用自定义壁纸：' + file.name)
            }
          })
          .catch(function () { setStatus('上传失败') })
      }

      function clearCustom() {
        fetch(CUSTOM_MEDIA_URL, { method: 'DELETE' })
          .then(function (r) { return r.json() })
          .then(function (payload) {
            if (payload && payload.config) {
              setData(payload)
              broadcast(payload)
              setStatus('已切回内置冰神壁纸')
            }
          })
          .catch(function () {})
      }

      if (!data) {
        return h('div', { style: S.sub }, status || '正在加载冰神主题配置…')
      }

      var cfg = data.config || {}
      var scenes = data.scenes || []
      var presets = data.presets || {}

      var sliders = [
        { key: 'darkSurface', label: '暗色画布不透明度（至冬极夜 · 越低越通透）', min: 0, max: 88, unit: '%', scale: 100 },
        { key: 'lightSurface', label: '亮色画布不透明度（霜雪圣殿 · 越低越通透）', min: 0, max: 90, unit: '%', scale: 100 },
        { key: 'darkVeil', label: '暗色背景压暗遮罩', min: 0, max: 70, unit: '%', scale: 100 },
        { key: 'lightVeil', label: '亮色背景提亮薄纱', min: 0, max: 65, unit: '%', scale: 100 },
        { key: 'bgBrightness', label: '壁纸画面亮度调节', min: 65, max: 125, unit: '%', scale: 100 },
        { key: 'blurPx', label: '壁纸背景柔焦模糊', min: 0, max: 16, unit: 'px', scale: 1 },
        { key: 'panelOpacity', label: '弹层 / 设置页不透明度（推荐 ≥90%）', min: 75, max: 100, unit: '%', scale: 100 },
        { key: 'snowDensity', label: '三层景深飘雪 & 六角冰晶密度', min: 0, max: 150, unit: '%', scale: 100 },
        { key: 'auroraIntensity', label: '至冬极光流光强度', min: 0, max: 120, unit: '%', scale: 100 },
        { key: 'parallaxStrength', label: '3D 鼠标微视差幅度', min: 0, max: 120, unit: '%', scale: 100 },
      ]

      var toggles = [
        { key: 'heroQuote', label: '空页底部铭文（可关闭）' },
        { key: 'crownOrnament', label: '屏幕四角微霜纹饰' },
        { key: 'sidebarTrigger', label: '侧栏底部快捷入口' },
        { key: 'privacyBlur', label: '隐私模糊工作区名 (Alt+P)' },
        { key: 'customFavicon', label: '冰晶浏览器标签图标' },
        { key: 'kenBurns', label: '缓慢呼吸运镜' },
        { key: 'cursorFrost', label: '光标霜尘星屑' },
        { key: 'typingSparks', label: '打字微冰晶星芒' },
        { key: 'clickRipple', label: '点击冰花微漪' },
        { key: 'agentPulse', label: 'AI思考极光与思考行流光' },
        { key: 'bootCurtain', label: '首次解冻入场幕' },
        { key: 'floatingOrb', label: '右下角快捷球 (Alt+A)' },
        { key: 'paused', label: '暂停全部动效' },
      ]

      var activeScene = scenes.filter(function (s) { return s.id === cfg.scene })[0] || scenes[0] || {}
      var defaultSceneQuote = activeScene.quote || '霜冕昭苏 · 裁雪辟夜，澄晓终明'
      var curComposerStyle = cfg.composerStyle || (cfg.crownOrnament === false ? 'minimal' : 'royal')
      var curHeroStyle = cfg.heroStyle || 'cryo'
      var curHeroMark = cfg.heroMark || 'cryo'
      var curChatReadability = cfg.chatReadability || 'smart'

      function exportJson() {
        try {
          var blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' })
          var a = document.createElement('a')
          a.href = URL.createObjectURL(blob)
          a.download = 'dsh-theme-anastasia-config.json'
          a.click()
          setTimeout(function () { URL.revokeObjectURL(a.href) }, 2000)
          setStatus('已导出当前配置 JSON')
        } catch (_) {
          setStatus('导出失败')
        }
      }

      function importJson(e) {
        var file = e.target.files && e.target.files[0]
        if (!file) return
        var reader = new FileReader()
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || '{}'))
            if (parsed && typeof parsed === 'object') {
              delete parsed.customMediaFile
              delete parsed.useCustomMedia
              update(parsed)
              setStatus('已导入配置并实时生效')
            }
          } catch (_) {
            setStatus('配置文件格式无效')
          }
        }
        reader.readAsText(file)
      }

      return h(
        'div',
        { style: S.wrap },

        h(
          'div',
          { style: S.card },
          h('div', { style: S.title }, '❄ 霜冕昭苏 · 冰之女皇安娜丝塔夏 (v' + (data.version || '1.8.0') + ')'),
          h('div', { style: S.sub }, '所有调节均实时生效；快捷键 Alt+A 面板、Alt+V 纯享赏图、Alt+P 隐私模糊工作区名。'),
          h(
            'div',
            { style: S.row },
            h(
              'button',
              {
                style: cfg.enabled ? S.btnActive : S.btn,
                onClick: function () { update({ enabled: !cfg.enabled }) },
              },
              cfg.enabled ? '主题已启用 · 点击停用' : '主题已停用 · 点击启用',
            ),
            Object.keys(presets).map(function (pk) {
              var pr = presets[pk]
              return h(
                'button',
                {
                  key: pk,
                  style: S.btn,
                  onClick: function () {
                    var copy = Object.assign({}, pr)
                    delete copy.label
                    update(copy)
                    setStatus('已切换预设：' + pr.label)
                  },
                },
                '预设：' + pr.label,
              )
            }),
            h('button', { style: S.btn, onClick: resetDefaults }, '恢复默认'),
            h('button', { style: S.btn, onClick: exportJson }, '导出配置'),
            h(
              'label',
              { style: Object.assign({}, S.btn, { display: 'inline-block' }) },
              '导入配置',
              h('input', { type: 'file', accept: 'application/json', style: { display: 'none' }, onChange: importJson }),
            ),
          ),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '玻璃质感：'),
            [
              { id: 'liquid', label: '液态冰晶' },
              { id: 'frosted', label: '霜雾磨砂' },
              { id: 'clear', label: '极净通透' },
            ].map(function (g) {
              return h(
                'button',
                {
                  key: g.id,
                  style: (cfg.glassStyle || 'liquid') === g.id ? S.btnActive : S.btn,
                  onClick: function () { update({ glassStyle: g.id }) },
                },
                g.label,
              )
            }),
          ),
          status ? h('div', { style: { fontSize: '11.5px', color: C.ok } }, status) : null,
        ),

        h(
          'div',
          { style: S.card },
          h('div', { style: S.title }, '输入框、欢迎标题与底部铭文定制'),
          h('div', { style: S.sub }, '自由定制输入框至冬冰冠装饰、欢迎标题排版/徽标/文案，以及底部铭文内容（留空即使用当前默认内容）。'),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '聊天阅读护眼：'),
            [
              { id: 'smart', label: '✨ 智能霜镜（短笺不挡人 · 悬停/长文自动凝霜 · 滚动微景深 · 推荐）' },
              { id: 'cards', label: '❄ 常驻冰晶卡（始终高对比磨砂卡）' },
              { id: 'column', label: '📖 霜纱卷轴（居中整列阅读）' },
              { id: 'clear', label: '🫧 澄净无框（强化背光赏图）' },
            ].map(function (cr) {
              return h(
                'button',
                {
                  key: cr.id,
                  style: curChatReadability === cr.id ? S.btnActive : S.btn,
                  onClick: function () { update({ chatReadability: cr.id }) },
                },
                cr.label,
              )
            }),
          ),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '输入框装饰：'),
            [
              { id: 'royal', label: '👑 至冬冰冠（皇冠+四角霜纹+冰晶发送钮）' },
              { id: 'crystal', label: '💎 简约冰棱' },
              { id: 'minimal', label: '纯净原生' },
            ].map(function (c) {
              return h(
                'button',
                {
                  key: c.id,
                  style: curComposerStyle === c.id ? S.btnActive : S.btn,
                  onClick: function () { update({ composerStyle: c.id, crownOrnament: c.id !== 'minimal' }) },
                },
                c.label,
              )
            }),
          ),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '欢迎标题与工作区栏：'),
            [
              { id: 'cryo', label: '❄ 至冬圣殿（八角冰晶圣匾+双翼冰枪+斜切铭牌）' },
              { id: 'glass', label: '✦ 极夜星穹（无框极光雾+星轨冰棱底线）' },
              { id: 'native', label: '原生极简' },
            ].map(function (hs) {
              return h(
                'button',
                {
                  key: hs.id,
                  style: curHeroStyle === hs.id ? S.btnActive : S.btn,
                  onClick: function () { update({ heroStyle: hs.id }) },
                },
                hs.label,
              )
            }),
          ),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '欢迎标题徽标：'),
            [
              { id: 'cryo', label: '❄ 原神风立体冰元素徽记' },
              { id: 'fish', label: '🐳 保留原版小鲸鱼' },
            ].map(function (hm) {
              return h(
                'button',
                {
                  key: hm.id,
                  style: curHeroMark === hm.id ? S.btnActive : S.btn,
                  onClick: function () { update({ heroMark: hm.id }) },
                },
                hm.label,
              )
            }),
          ),
          h(
            'div',
            { style: S.sliderRow },
            h('div', { style: S.sub }, '自定义欢迎主标题（留空保持 DSH 原生「Into the Unknown / 探索未至之境」）：'),
            h(
              'div',
              { style: S.row },
              h('input', {
                type: 'text',
                maxLength: 48,
                value: cfg.customHeroTitle || '',
                placeholder: '留空使用原生标题，或输入自定义标题…',
                style: S.input,
                onChange: function (e) { updateTextDebounced('customHeroTitle', e.target.value) },
              }),
              h('button', { style: S.btn, onClick: function () { update({ customHeroTitle: '霜临至冬 · 探索未至之境' }) } }, '填入：霜临至冬'),
              h('button', { style: S.btn, onClick: function () { update({ customHeroTitle: '' }) } }, '恢复默认'),
            ),
          ),
          h(
            'div',
            { style: S.sliderRow },
            h('div', { style: S.sub }, '自定义底部铭文（留空默认显示当前场景铭文：「' + defaultSceneQuote + '」）：'),
            h(
              'div',
              { style: S.row },
              h('input', {
                type: 'text',
                maxLength: 120,
                value: cfg.customQuote || '',
                placeholder: '默认：' + defaultSceneQuote,
                style: S.input,
                onChange: function (e) {
                  var v = e.target.value
                  var extra = v.trim() && !cfg.heroQuote ? { heroQuote: true } : null
                  updateTextDebounced('customQuote', v, extra)
                },
              }),
              h(
                'button',
                {
                  style: cfg.heroQuote ? S.btnActive : S.btn,
                  onClick: function () { update({ heroQuote: !cfg.heroQuote }) },
                },
                cfg.heroQuote ? '铭文已显示' : '铭文已隐藏',
              ),
              h('button', { style: S.btn, onClick: function () { update({ customQuote: '' }) } }, '恢复默认铭文'),
            ),
          ),
        ),

        h(
          'div',
          { style: S.card },
          h('div', { style: S.title }, '内置超清壁纸场景（自动联动场景色相与极光）'),
          h(
            'div',
            { style: S.grid },
            scenes.map(function (sc) {
              var selected = !cfg.useCustomMedia && cfg.scene === sc.id
              return h(
                'div',
                {
                  key: sc.id,
                  onClick: function () { update({ scene: sc.id, useCustomMedia: false }) },
                  style: {
                    borderRadius: '10px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: selected ? '2px solid #38bdf8' : '1px solid ' + C.border,
                    boxShadow: selected ? '0 0 0 2px rgba(56,189,248,0.22)' : 'none',
                  },
                },
                h('img', {
                  src: sc.thumb,
                  alt: sc.name,
                  decoding: 'async',
                  onError: function (e) {
                    var img = e.currentTarget
                    var n = Number(img.dataset.retry || '0')
                    if (n >= 2) return
                    img.dataset.retry = String(n + 1)
                    var sep = sc.thumb.indexOf('?') >= 0 ? '&' : '?'
                    setTimeout(function () {
                      img.src = sc.thumb + sep + 'retry=' + (n + 1) + '&t=' + Date.now()
                    }, n === 0 ? 280 : 900)
                  },
                  style: { width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block' },
                }),
                h(
                  'div',
                  { style: { padding: '7px 9px' } },
                  h('div', { style: { fontSize: '12.5px', fontWeight: 600, color: C.label } }, sc.name),
                  h('div', { style: { fontSize: '11px', color: C.dim, marginTop: '2px' } }, sc.subtitle),
                ),
              )
            }),
          ),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '构图焦点：'),
            [
              { v: '', t: '场景默认' },
              { v: 'left', t: '偏左' },
              { v: 'center', t: '居中' },
              { v: 'right', t: '偏右（避开侧栏）' },
            ].map(function (opt) {
              return h(
                'button',
                {
                  key: opt.v || 'auto',
                  style: (cfg.focusOverride || '') === opt.v ? S.btnActive : S.btn,
                  onClick: function () { update({ focusOverride: opt.v }) },
                },
                opt.t,
              )
            }),
          ),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '定时轮播：'),
            [
              { v: 0, t: '关闭' },
              { v: 10, t: '每 10 分钟' },
              { v: 30, t: '每 30 分钟' },
              { v: 60, t: '每 60 分钟' },
            ].map(function (opt) {
              return h(
                'button',
                {
                  key: String(opt.v),
                  style: Number(cfg.rotateMinutes || 0) === opt.v ? S.btnActive : S.btn,
                  onClick: function () { update({ rotateMinutes: opt.v }) },
                },
                opt.t,
              )
            }),
          ),
        ),

        h(
          'div',
          { style: S.card },
          h('div', { style: S.title }, '自定义壁纸与动静态模式'),
          h('div', { style: S.sub }, '上传任意本地图片（PNG / JPG / WebP / AVIF / GIF）或循环视频（MP4 / WebM / MOV，上限 80MB）作为背景壁纸，并可一键切换「动态壁纸」或「静态壁纸」模式。'),
          h(
            'div',
            { style: S.row },
            h('span', { style: S.sub }, '壁纸模式：'),
            [
              { id: 'dynamic', label: '✨ 动态壁纸（静态图自动升级 2.5D 活画 + 提色流光；视频/GIF 循环）' },
              { id: 'static', label: '🖼 静态壁纸（纯静态画面，视频/GIF 冻帧，关闭动效零 GPU 占用）' },
            ].map(function (m) {
              var active = (cfg.wallpaperMotion || 'dynamic') === m.id
              return h(
                'button',
                {
                  key: m.id,
                  style: active ? S.btnActive : S.btn,
                  onClick: function () {
                    if (m.id === 'dynamic') {
                      var p = { wallpaperMotion: 'dynamic', paused: false, kenBurns: true }
                      if (Number(cfg.auroraIntensity || 0) < 0.25) p.auroraIntensity = 0.65
                      if (Number(cfg.parallaxStrength || 0) < 0.2) p.parallaxStrength = 0.55
                      update(p)
                    } else {
                      update({ wallpaperMotion: 'static', paused: false })
                    }
                  },
                },
                m.label,
              )
            }),
          ),
          (cfg.wallpaperMotion || 'dynamic') !== 'static'
            ? h(
                'div',
                { style: S.row },
                h('span', { style: S.sub }, '动态氛围风格（自动提取自定义静态图主色）：'),
                [
                  { id: 'snow', label: '❄ 飘雪冰晶' },
                  { id: 'stardust', label: '✨ 浮光星尘（百搭任意静态图）' },
                  { id: 'aurora', label: '🌌 流光呼吸（极简电影感）' },
                ].map(function (ef) {
                  var active = (cfg.liveEffect || 'snow') === ef.id
                  return h(
                    'button',
                    {
                      key: ef.id,
                      style: active ? S.btnActive : S.btn,
                      onClick: function () {
                        var p = { liveEffect: ef.id, wallpaperMotion: 'dynamic', paused: false }
                        if (Number(cfg.snowDensity || 0) < 0.2) p.snowDensity = 0.85
                        update(p)
                      },
                    },
                    ef.label,
                  )
                }),
              )
            : null,
          cfg.customMediaFile && data.customMediaUrl
            ? h(
                'div',
                {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px',
                    borderRadius: '10px',
                    border: cfg.useCustomMedia ? '1.5px solid #38bdf8' : '1px solid ' + C.border,
                    background: 'rgba(56, 189, 248, 0.06)',
                    flexWrap: 'wrap',
                  },
                },
                h(
                  'div',
                  {
                    style: {
                      width: '150px',
                      aspectRatio: '16 / 9',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      flexShrink: 0,
                      background: 'rgba(10, 24, 48, 0.35)',
                    },
                  },
                  cfg.customMediaType === 'video'
                    ? h('video', {
                        src: data.customMediaUrl,
                        muted: true,
                        loop: true,
                        playsInline: true,
                        autoPlay: (cfg.wallpaperMotion || 'dynamic') !== 'static',
                        style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
                      })
                    : h('img', {
                        src: data.customMediaUrl,
                        alt: cfg.customMediaLabel || '自定义壁纸',
                        style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
                      }),
                ),
                h(
                  'div',
                  { style: { flex: 1, minWidth: '180px', display: 'flex', flexDirection: 'column', gap: '4px' } },
                  h('div', { style: { fontSize: '13px', fontWeight: 600, color: C.label } }, cfg.customMediaLabel || '已上传自定义壁纸'),
                  h(
                    'div',
                    { style: S.sub },
                    (cfg.customMediaType === 'video' ? '视频素材' : (/\.gif$/i.test(cfg.customMediaFile || '') ? 'GIF 动图' : '图片素材')) +
                      ' · ' +
                      (cfg.useCustomMedia ? '当前正在使用' : '已保存，未启用') +
                      ' · ' +
                      ((cfg.wallpaperMotion || 'dynamic') === 'static' ? '静态模式' : '动态模式'),
                  ),
                ),
              )
            : null,
          h(
            'div',
            { style: S.row },
            h(
              'label',
              { style: Object.assign({}, S.btnActive, { display: 'inline-block' }) },
              cfg.customMediaFile ? '更换自定义壁纸…' : '选择本地图片 / 视频壁纸…',
              h('input', {
                type: 'file',
                accept: 'image/png,image/jpeg,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime',
                style: { display: 'none' },
                onChange: handleUpload,
              }),
            ),
            cfg.customMediaFile
              ? h(
                  'button',
                  {
                    style: cfg.useCustomMedia ? S.btnActive : S.btn,
                    onClick: function () { update({ useCustomMedia: !cfg.useCustomMedia }) },
                  },
                  cfg.useCustomMedia ? '切回内置场景' : '启用自定义壁纸',
                )
              : null,
            cfg.customMediaFile
              ? h('button', { style: S.btn, onClick: clearCustom }, '删除自定义壁纸')
              : null,
          ),
        ),

        h(
          'div',
          { style: S.card },
          h('div', { style: S.title }, '透明度、飘雪与极光细调'),
          sliders.map(function (item) {
            var raw = Number(cfg[item.key])
            var shown = Math.round((Number.isFinite(raw) ? raw : 0) * item.scale)
            return h(
              'div',
              { key: item.key, style: S.sliderRow },
              h(
                'div',
                { style: S.sliderHead },
                h('span', null, item.label),
                h('span', { style: { color: C.dim } }, shown + item.unit),
              ),
              h('input', {
                type: 'range',
                min: item.min,
                max: item.max,
                step: 1,
                value: shown,
                style: S.range,
                onChange: function (e) {
                  var p = {}
                  p[item.key] = Number(e.target.value) / item.scale
                  update(p)
                },
              }),
            )
          }),
        ),

        h(
          'div',
          { style: S.card },
          h('div', { style: S.title }, '细节动效与小巧思开关'),
          h(
            'div',
            { style: S.row },
            toggles.map(function (tg) {
              var on = Boolean(cfg[tg.key])
              return h(
                'button',
                {
                  key: tg.key,
                  style: on ? S.btnActive : S.btn,
                  onClick: function () {
                    var p = {}
                    p[tg.key] = !on
                    update(p)
                  },
                },
                (on ? '✓ ' : '') + tg.label,
              )
            }),
          ),
        ),
      )
    }

    function apply(ctx) {
      window.__DSH_ANASTASIA_CLIENT__ = 'applied'
      ctx.slots.inject('settings.section', function () {
        window.__DSH_ANASTASIA_CLIENT__ = 'slot-registered'
        return ctx.slots.register(
          {
            name: 'settings.section',
            id: 'theme-anastasia',
            order: 22,
            label: function () {
              return '冰神主题'
            },
          },
          SettingsPage,
        )
      })
    }

    exports.apply = apply
    exports.inject = ['slots']
    return module.exports
  },
})
