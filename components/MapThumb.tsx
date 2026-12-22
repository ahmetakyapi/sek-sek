'use client'

import { useEffect, useRef } from 'react'
import { CITY, LAYER_H, LAYER_W, buildLayers, type Layers } from '@/game/art'
import type { CityKey } from '@/game/types'
import { courseArt, type CourseArt } from '@/components/editorScene'
import { thumbColors } from '@/lib/editorKit'
import styles from './MapThumb.module.css'

/**
 * Haritanın kuşbakışı: karo başına bir piksel, şehrin paletiyle (lib/editorKit.ts thumbColors). Topluluk galerisi
 * ve mücadele/parkur ekranı kullanır. `minW`: kısa haritada gök ve zemin bu genişliğe dek sürer (kart oranı korunur).
 */
export default function MapThumb({ map, city, minW = 0, className = 'block h-full w-auto max-w-none', fit = 'contain' }: { map: string[]; city: CityKey; minW?: number; className?: string; /** contain: oran korunur · fill: kutuyu doldurur (ince şeritte yolun silueti) */ fit?: 'contain' | 'fill' }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    const c = cv?.getContext('2d')
    if (!cv || !c || !map.length) return
    const p = CITY[city]
    const w = map[0].length
    cv.width = Math.max(w, minW)
    cv.height = map.length
    const sky = c.createLinearGradient(0, 0, 0, cv.height)
    p.sky.forEach((col, i) => sky.addColorStop(i / (p.sky.length - 1), col))
    c.fillStyle = sky
    c.fillRect(0, 0, cv.width, cv.height)
    const color = thumbColors(p)
    map.forEach((row, y) => {
      for (let x = 0; x < w; x++) {
        const ch = row[x]
        const col = color[ch]
        if (!col) continue
        c.fillStyle = ch === '#' && y > 0 && map[y - 1][x] !== '#' ? p.tileTop : col
        c.fillRect(x, ch === 'E' || ch === 'F' ? y - 1 : y, 1, ch === 'E' || ch === 'F' ? 2 : 1)
      }
      const last = row[w - 1]
      if (cv.width > w && (last === '#' || last === '~')) {
        c.fillStyle = last === '#' ? (y > 0 && map[y - 1][w - 1] !== '#' ? p.tileTop : p.tile) : p.water[0]
        c.fillRect(w, y, cv.width - w, 1)
      }
    })
  }, [map, city, minW])
  // oran korunur: kutu haritadan farklı oranlıysa harita ortalanır, kalan yer zeminin rengiyle kalır
  return <canvas key={city} ref={ref} className={`${styles.surface} ${className}`} style={{ imageRendering: 'pixelated', objectFit: fit }} aria-hidden />
}

const layerCache = new Map<CityKey, Layers>()
const layersOf = (city: CityKey) => {
  // Üç katmanlı tuvalleri bütün şehirler gezildikten sonra da bellekte tutma.
  const layers = layerCache.get(city) ?? buildLayers(city)
  layerCache.delete(city)
  layerCache.set(city, layers)
  if (layerCache.size > 6) layerCache.delete(layerCache.keys().next().value!)
  return layers
}

/**
 * Parkur kartının görseli: parkurun kendisi oyunun diliyle, kartın tamamını kaplar. Arkada şehrin kendi parallax
 * katmanları (kale, cami, köprü siluetleri; oyundaki arka planın aynısı), önde parkurun karoları şehrin paletiyle
 * (diken, su, düşman, bayrak ve hatıralar renkli). Kadraj yolun geçtiği yüksekliğe oturur; kart ölçüsü değişince
 * yeniden çizilir. Mücadele, Öfke Parkuru ve Haftalık Turnuva kartları kullanır.
 */
/** Sahnenin zor mod görünüşleri (Sinir Bozucu önizlemesi): dikenler gizli, zemin uzakta sise karışır, bayrak yok */
export interface SceneLook {
  hiddenSpikes?: boolean
  ghost?: boolean
  noFlags?: boolean
}

export function CourseScene({ map, city, className = '', look, children, canvasStyle, panLabel }: { map: string[]; city: CityKey; className?: string; look?: SceneLook; children?: React.ReactNode; /** tuvale CSS dönüşümü (ters ekran, ayna, yakın kamera önizlemesi) */ canvasStyle?: React.CSSProperties; /** Açık parkurda tüm haritayı dokunarak ya da oklarla inceleme */ panLabel?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const pan = useRef<HTMLInputElement>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = box.current
    const cv = ref.current
    if (!el || !cv) return
    const slider = pan.current
    const rows = map.length
    const cols = map[0].length
    let top = map.findIndex((r) => r.trim() !== '')
    top = Math.max(0, Math.min(rows - 8, (top < 0 ? rows - 8 : top) - 2))
    // Kesitlerde taban bazen sekiz satır kesintisiz taş. İki sıra taş kalsın, kadraj yolun kendisine açılsın.
    let bottom = rows
    while (bottom > top + 8 && /^#+$/.test(map[bottom - 3]) && /^#+$/.test(map[bottom - 2]) && /^#+$/.test(map[bottom - 1])) bottom--
    const start = map.findIndex((r) => r.includes('P'))
    const sx = start < 0 ? 0 : map[start].indexOf('P')
    // kural önizlemesi: yolcu ve başlangıcı kadrajın öznesi, altta üç sıra zemin yeter
    if (look && start >= 0) bottom = Math.min(rows, start + 4)
    let previous = ''
    let layers: Layers | undefined
    let art: CourseArt | undefined
    let artTile = 0
    const shown = look?.hiddenSpikes || look?.noFlags ? map.map((r) => (look.hiddenSpikes ? r.replace(/[\^v]/g, ' ') : r).replace(look.noFlags ? /F/g : /(?!)/, ' ')) : map
    const draw = () => {
      const c = cv.getContext('2d')
      const W = el.clientWidth
      const H = el.clientHeight
      if (!c || !W || !H) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const key = `${W}:${H}:${dpr}:${slider?.value}`
      if (previous === key) return
      previous = key
      if (cv.width !== Math.round(W * dpr)) cv.width = Math.round(W * dpr)
      if (cv.height !== Math.round(H * dpr)) cv.height = Math.round(H * dpr)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.imageSmoothingEnabled = true
      const p = CITY[city]
      // gök
      const sky = c.createLinearGradient(0, 0, 0, H)
      p.sky.forEach((col, k) => sky.addColorStop(k / (p.sky.length - 1), col))
      c.fillStyle = sky
      c.fillRect(0, 0, W, H)
      if (p.sun) {
        const { x, y, r, glow, color } = p.sun
        const radius = Math.max(2, (r * H) / 200)
        for (const [size, tint] of [[radius * 1.7, glow], [radius, color]] as const) {
          c.beginPath()
          c.arc(x * W, y * H, size, 0, 2 * Math.PI)
          c.fillStyle = tint
          c.fill()
        }
      }
      // kadraj: haritanın dolu satırlarından iki satır yukarıdan başlar, dibe dek
      // dikeyde oynanan bant (en çok 13 satır, dibe oturur); yatayda yolcunun başladığı yerden kart enince
      // dikey parkurda (baca, kule) pencereye giren en yüksek dolu satıra dek açılır
      const frame = (v: number) => {
        const t = Math.max(H / v, W / cols)
        const span = Math.max(0, cols - W / t)
        const x0 = slider ? span * slider.valueAsNumber / 100 : Math.max(0, Math.min(span, sx - (look ? 4 : 3)))
        return { t, x0, x1: Math.min(cols, x0 + Math.ceil(W / t)) }
      }
      // Sürüklerken ölçek sabit, sabit kartlarda yalnız görünecek parça ölçülür.
      let vis = bottom - top
      if (!slider) {
        vis = look ? 10 : Math.min(13, bottom - top)
        const w0 = frame(vis)
        let topW = rows
        for (let y = 0; !look && y < rows && topW === rows; y++) if (map[y].slice(Math.floor(w0.x0), w0.x1).trim() !== '') topW = y
        vis = Math.max(vis, Math.min(bottom - top, bottom - topW + 2))
      }
      const { t: tile, x0 } = frame(vis)
      if (slider) {
        const visible = Math.min(1, W / (cols * tile))
        slider.hidden = visible > 0.995
        slider.style.setProperty('--visible', `${(visible * 100).toFixed(2)}%`)
      }
      const oy = H - bottom * tile
      const ox = -x0 * tile
      // parallax katmanları: tabanları zemin çizgisine (yaklaşık 20. satır) oturur, kartın eni boyunca yinelenir
      const L = layers ??= layersOf(city)
      const ground = oy + (start < 0 ? 20 : start + 1) * tile
      const k = Math.max(0.35, (ground / LAYER_H) * 2.4)
      for (const [cvL, f] of [[L.far, 0.55], [L.mid, 0.8], [L.near, 1]] as const) {
        c.globalAlpha = .5 + f * .5
        const lw = LAYER_W * k * f
        const lh = LAYER_H * k * f
        for (let x = -((-ox * (1 - f)) % lw); x < W; x += lw) c.drawImage(cvL, x, ground - lh + 6 * k, lw, lh)
      }
      c.globalAlpha = 1
      c.fillStyle = 'rgba(12,20,43,.10)'
      c.fillRect(0, 0, W, H)
      // karolar, canlılar ve yolcu: oyunun kendi çizimi
      const tileDev = tile * dpr
      if (!art || artTile !== tileDev) {
        art = courseArt(shown, city, tileDev)
        artTile = tileDev
      }
      if (look?.ghost) {
        // Hayalet Zemin: yolcudan uzaklaştıkça karolar sise karışır
        const g = document.createElement('canvas')
        g.width = cv.width
        g.height = cv.height
        const gc = g.getContext('2d')!
        art.draw(gc, x0, bottom - H / tile, g.width, g.height)
        const at = (ox + (sx + 0.5) * tile) * dpr
        const fog = gc.createRadialGradient(at, g.height / 2, 0, at, g.height / 2, tileDev * 9)
        fog.addColorStop(0, '#000')
        fog.addColorStop(1, 'rgba(0,0,0,.08)')
        gc.globalCompositeOperation = 'destination-in'
        gc.fillStyle = fog
        gc.fillRect(0, 0, g.width, g.height)
        c.drawImage(g, 0, 0, W, H)
      } else {
        art.draw(c, x0, bottom - H / tile, cv.width, cv.height)
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      // yolcunun ekrandaki yeri: önizleme katmanları (karanlıkta ışık, yakın kamera) buraya bakar
      el.style.setProperty('--px', `${(((ox + (sx + 0.5) * tile) / W) * 100).toFixed(1)}%`)
      el.style.setProperty('--py', `${(((oy + ((start < 0 ? 20 : start) - 0.3) * tile) / H) * 100).toFixed(1)}%`)
      el.style.setProperty('--ground', `${(((oy + ((start < 0 ? 20 : start) + 1) * tile) / H) * 100).toFixed(1)}%`)
      // alt kenarda hafif koyuluk: kart yazısı ve çerçeveyle karışmasın
      const fade = c.createLinearGradient(0, H * 0.6, 0, H)
      fade.addColorStop(0, 'rgba(12,20,43,0)')
      fade.addColorStop(1, 'rgba(12,20,43,.28)')
      c.fillStyle = fade
      c.fillRect(0, H * 0.6, W, H * 0.4)
    }
    let raf = 0
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw() })
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    slider?.addEventListener('input', schedule)
    return () => {
      ro.disconnect()
      slider?.removeEventListener('input', schedule)
      cancelAnimationFrame(raf)
    }
  }, [map, city, look?.hiddenSpikes, look?.ghost, look?.noFlags, panLabel])
  return (
    <div ref={box} className={`relative overflow-hidden border-2 border-line bg-ink ${className}`} style={{ backgroundImage: `linear-gradient(${CITY[city].sky.join(',')})` }}>
      <canvas key={city} ref={ref} className={`absolute inset-0 h-full w-full ${styles.surface} ${styles.preview}`} style={canvasStyle} aria-hidden />
      {panLabel && <input key={`pan-${city}`} ref={pan} type="range" min={0} max={100} step={1} defaultValue={0} className={styles.pan} aria-label={panLabel} title={panLabel} />}
      {children}
    </div>
  )
}
