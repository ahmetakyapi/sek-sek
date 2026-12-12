'use client'

import { useEffect, useRef } from 'react'
import { CITY, LAYER_H, LAYER_W, buildLayers, type Layers } from '@/game/art'
import type { CityKey } from '@/game/types'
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
    if (slider) while (bottom > top + 8 && /^#+$/.test(map[bottom - 3]) && /^#+$/.test(map[bottom - 2]) && /^#+$/.test(map[bottom - 1])) bottom--
    const start = map.findIndex((r) => r.includes('P'))
    const sx = start < 0 ? 0 : map[start].indexOf('P')
    let previous = ''
    let layers: Layers | undefined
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
        const x0 = slider ? span * slider.valueAsNumber / 100 : Math.max(0, Math.min(span, sx - 3))
        return { t, x0, x1: Math.min(cols, x0 + Math.ceil(W / t)) }
      }
      // Sürüklerken ölçek sabit, sabit kartlarda yalnız görünecek parça ölçülür.
      let vis = bottom - top
      if (!slider) {
        vis = Math.min(13, rows - top)
        const w0 = frame(vis)
        let topW = rows
        for (let y = 0; y < rows && topW === rows; y++) if (map[y].slice(Math.floor(w0.x0), w0.x1).trim() !== '') topW = y
        vis = Math.max(vis, Math.min(rows - top, rows - topW + 2))
      }
      const { t: tile, x0, x1 } = frame(vis)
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
      // karolar
      const solid = (ch: string | undefined) => ch === '#' || ch === 'I' || ch === 'i' || ch === 'X' || ch === '%'
      const rect = (x: number, y: number, w: number, h: number, col: string) => {
        c.fillStyle = col
        c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
      }
      for (let y = 0; y < rows; y++)
        for (let x = Math.max(0, Math.floor(x0) - 1); x < Math.min(cols, x1 + 1); x++) {
          const ch = map[y][x]
          const px = ox + x * tile
          const py = oy + y * tile
          if (ch === ' ' || py > H || py < -tile * 2 || px > W) continue
          // Hayalet Zemin: yolcudan uzaklaştıkça karolar sise karışır
          c.globalAlpha = look?.ghost ? Math.max(0.06, 1 - Math.abs(x - sx) / 9) : 1
          if (look?.hiddenSpikes && (ch === '^' || ch === 'v')) continue
          if (look?.noFlags && ch === 'F') continue
          if (solid(ch)) {
            const topEdge = !solid(map[y - 1]?.[x])
            rect(px, py, tile, tile, ch === 'I' ? p.water[2] : ch === 'X' ? p.tileDark : p.tile)
            if (tile >= 4) {
              rect(px, py, tile, tile * 0.24, (x * 3 + y) % 5 === 0 ? 'rgba(255,235,179,.15)' : 'rgba(255,235,179,.07)')
              rect(px + tile * 0.74, py + tile * 0.22, tile * 0.26, tile * 0.78, 'rgba(12,20,43,.16)')
            }
            if (topEdge) {
              rect(px, py, tile, Math.max(1, tile * 0.3), ch === 'i' ? '#2896be' : p.tileTop)
              rect(px, py + tile * 0.3, tile, Math.max(1, tile * 0.08), 'rgba(12,20,43,.35)')
            }
          } else if (ch === '=' || ch === 'M' || ch === 'N' || ch === 'B' || ch === 'O' || ch === 'H' || ch === 'J') rect(px, py, tile, tile * 0.32, p.plank)
          else if (ch === '^' || ch === 'v') {
            c.fillStyle = p.spike[0]
            c.beginPath()
            const up = ch === '^'
            c.moveTo(px, up ? py + tile : py)
            c.lineTo(px + tile / 2, up ? py + tile * 0.25 : py + tile * 0.75)
            c.lineTo(px + tile, up ? py + tile : py)
            c.fill()
          } else if (ch === '~') rect(px, py + tile * 0.25, tile, tile * 0.75, p.water[0])
          else if ('WAZ'.includes(ch)) rect(px, py, tile, tile, ch === 'Z' ? '#a2dfea' : '#3fa9b8')
          else if ('1230'.includes(ch)) {
            c.beginPath()
            c.ellipse(px + tile * .5, py + tile * .2, tile * .55, tile, 0, 0, Math.PI * 2)
            c.fillStyle = '#382f63'
            c.fill()
            c.lineWidth = Math.max(1, tile * .22)
            c.strokeStyle = ch === '0' ? '#b896ff' : ch === '1' ? '#58f4dc' : ch === '2' ? '#ffd177' : '#ff88a5'
            c.stroke()
          } else if ('()[]6'.includes(ch)) {
            rect(px, py, tile, tile, ch === '(' ? '#e7b359' : ch === ')' ? '#8a65c8' : ch === '[' ? '#e1695b' : ch === ']' ? '#15998a' : '#7a628b')
            rect(px, py, tile, tile * .2, '#ffedc1')
          } else if ('78'.includes(ch)) {
            rect(px, py, tile, tile, p.tileDark)
            rect(px, py, tile, tile * .35, '#7ed9d7')
            rect(px + tile * (ch === '7' ? .65 : .1), py + tile * .23, tile * .22, tile * .25, '#faf8c0')
          } else if (ch === 'D') {
            rect(px, py - tile, tile, 2 * tile, '#583866')
            rect(px + tile * .3, py - tile * .6, tile * .4, tile * 1.3, '#efad59')
          } else if (ch === '5' || ch === 'p') {
            rect(px, py, tile, tile, '#915636')
            rect(px + tile * .2, py + tile * .2, tile * .6, tile * .6, ch === '5' ? '#ffce6e' : '#d59257')
          } else if ('4K9*'.includes(ch)) {
            const ring = ch === '9' || ch === '*'
            c.beginPath()
            c.arc(px + tile * .5, py + tile * .5, tile * .52, 0, Math.PI * 2)
            c.lineWidth = Math.max(1, tile * .2)
            c.strokeStyle = ch === '*' ? '#9fd8ff' : ch === '9' ? '#94f5b8' : '#f5d68d'
            if (!ring) {
              c.fillStyle = ch === '4' ? '#f5f4ff' : '#f2af40'
              c.fill()
            }
            c.stroke()
          }
          else if (ch === '{' || ch === '}') rect(px + 1, py + 1, tile - 2, tile - 2, ch === '{' ? '#ff9a7a' : '#5ad6c6')
          else if (ch === 'L') rect(px + tile * 0.42, py, tile * 0.16, tile, '#c49a5a')
          else if (ch === 'R') rect(px, py + tile * 0.4, tile, Math.max(1, tile * 0.12), '#8f96a3')
          else if (ch === 'Y') rect(px + tile * 0.1, py, tile * 0.8, tile * 0.8, '#b8682e')
          else if ('efhcuxj'.includes(ch) && ch !== ' ') {
            c.fillStyle = '#ff6b6b'
            c.beginPath()
            c.arc(px + tile / 2, py + tile * 0.62, tile * 0.36, 0, Math.PI * 2)
            c.fill()
          } else if (ch === 'F') {
            rect(px + tile * 0.3, py - tile, Math.max(1, tile * 0.12), tile * 2, '#ece6da')
            rect(px + tile * 0.42, py - tile, tile * 0.5, tile * 0.38, '#e30a17')
          } else if (ch === 'P') {
            // Küçük kadrajda da atkı ve mont ayrışsın.
            rect(px + tile * .23, py + tile * .53, tile * .56, tile * .47, '#14213e')
            rect(px + tile * .2, py - tile * .15, tile * .6, tile * .84, '#ffcf70')
            c.fillStyle = '#f0c8a0'
            c.beginPath()
            c.arc(px + tile / 2, py - tile * .55, tile * .38, 0, Math.PI * 2)
            c.fill()
            if (tile >= 5) {
              c.fillStyle = '#392641'
              c.beginPath()
              c.arc(px + tile * .45, py - tile * .55, tile * .43, Math.PI * .88, Math.PI * 1.98)
              c.fill()
              rect(px - tile * .43, py - tile * .1, tile * .68, tile * .19, '#65ddc6')
            }
            rect(px + tile * .1, py - tile * .26, tile * .76, tile * .23, '#65ddc6')
          } else if (ch === 'E') {
            // çıkış: altın kemerli kapı
            for (const [width, tint] of [[.64, '#614835'], [.45, '#ffcf70']] as const) {
              c.beginPath()
              c.arc(px + tile * .5, py - tile * .36, tile * width, Math.PI, 2 * Math.PI)
              c.lineTo(px + tile * (.5 + width), py + tile)
              c.lineTo(px + tile * (.5 - width), py + tile)
              c.fillStyle = tint
              c.fill()
            }
          }
          else if (ch === 'T' || ch === 'S') rect(px + tile * 0.25, py + tile * 0.25, tile * 0.5, tile * 0.5, ch === 'T' ? '#ff9a3c' : p.accent)
          else if (ch === '>' || ch === '<') rect(px, py + tile * 0.3, tile, tile * 0.4, p.tileDark)
        }
      c.globalAlpha = 1
      // yolcunun ekrandaki yeri: önizleme katmanları (karanlıkta ışık, yakın kamera) buraya bakar
      el.style.setProperty('--px', `${(((ox + (sx + 0.5) * tile) / W) * 100).toFixed(1)}%`)
      el.style.setProperty('--py', `${(((oy + ((start < 0 ? 20 : start) - 0.3) * tile) / H) * 100).toFixed(1)}%`)
      // haritanın sağında kalan alan: son sütunun zemini sürer
      if (ox + cols * tile < W)
        for (let y = 0; y < rows; y++)
          if (solid(map[y][cols - 1])) rect(ox + cols * tile, oy + y * tile, W - ox - cols * tile, tile, !solid(map[y - 1]?.[cols - 1]) ? p.tileTop : p.tile)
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
