'use client'

import { cityThumb } from '@/game/paintings'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { LEVELS } from '@/game/levels'
import { useLang, useT } from '@/lib/i18n'
import type { Save } from '@/lib/storage'
import { STAR, textWidth } from './mapView'
import { medalFor } from './medal'
import styles from './Atlas.module.css'

type Box = { x0: number; y0: number; x1: number; y1: number }

/** Durakların konumu, Natural Earth altlığıyla aynı boylam ve enlem sisteminde. */
const COORDS: Record<string, [number, number]> = {
  istanbul: [28.98, 41.01],
  kocaeli: [29.92, 40.77],
  canakkale: [26.41, 40.15],
  edirne: [26.56, 41.68],
  bursa: [29.06, 40.19],
  antalya: [30.71, 36.9],
  sanliurfa: [38.79, 37.16],
  van: [43.38, 38.5],
  erzurum: [41.27, 39.9],
  kayseri: [35.49, 38.73],
  hatay: [36.16, 36.2],
  eskisehir: [30.52, 39.78],
  izmir: [27.14, 38.42],
  sinop: [35.15, 42.03],
  diyarbakir: [40.22, 37.91],
  ankara: [32.86, 39.93],
  konya: [32.48, 37.87],
  nevsehir: [34.71, 38.62],
  gaziantep: [37.38, 37.07],
  adana: [35.32, 37.0],
  mardin: [40.73, 37.31],
  malatya: [38.31, 38.35],
  corum: [34.95, 40.55],
  ordu: [37.88, 40.98],
  trabzon: [39.72, 41.0],
  sivas: [37.02, 39.75],
  ardahan: [42.7, 41.11],
  bayburt: [40.23, 40.26],
  amasya: [35.83, 40.65],
  mugla: [28.36, 37.21],
  rize: [40.52, 41.02],
  artvin: [41.82, 41.18],
  kars: [43.1, 40.6],
  bitlis: [42.11, 38.4],
  agri: [43.05, 39.72],
  giresun: [38.39, 40.91],
  tokat: [36.55, 40.31],
  denizli: [29.09, 37.78],
  zonguldak: [31.79, 41.45],
  mersin: [34.63, 36.81],
  karabuk: [32.62, 41.2],
  aydin: [27.84, 37.85],
  balikesir: [27.88, 39.65],
  elazig: [39.22, 38.67],
  afyon: [30.54, 38.76],
  bingol: [40.5, 38.88],
  adiyaman: [38.28, 37.76],
  kastamonu: [33.78, 41.38],
  kutahya: [29.98, 39.42],
  samsun: [36.33, 41.29],
  isparta: [30.55, 37.76],
  kahramanmaras: [36.94, 37.58],
  manisa: [27.43, 38.61],
  bolu: [31.61, 40.73],
  erzincan: [39.49, 39.75],
  tekirdag: [27.51, 40.98],
  gumushane: [39.48, 40.46],
  tunceli: [39.55, 39.11],
  burdur: [30.29, 37.72],
  aksaray: [34.03, 38.37],
  hakkari: [43.74, 37.58],
  sakarya: [30.4, 40.78],
  usak: [29.41, 38.68],
  nigde: [34.68, 37.97],
  siirt: [41.94, 37.93],
  kirklareli: [27.22, 41.73],
  yozgat: [34.81, 39.82],
  karaman: [33.22, 37.18],
  batman: [41.13, 37.89],
  bilecik: [29.98, 40.14],
  cankiri: [33.62, 40.6],
  igdir: [44.04, 39.92],
  osmaniye: [36.25, 37.07],
  duzce: [31.16, 40.84],
  kirsehir: [34.16, 39.15],
  mus: [41.49, 38.75],
  kilis: [37.12, 36.72],
  yalova: [29.27, 40.66],
  bartin: [32.34, 41.64],
  kirikkale: [33.51, 39.85],
  sirnak: [42.46, 37.52],
}

const W = 640

/**
 * Ölçüye göre harita geometrisi: `lon0` sol kenarın boylamı, `kx` derece başına birim.
 * Enlem ölçeği boylamın 1,28 katıdır (39. paralelde gerçek oran); dar ekranda `stretch` ile kuzey ve güney kıyıları arasındaki boşluk artar.
 */
function makeGeo(stretch: number, lon0: number, kx: number) {
  const X = (lon: number) => (lon - lon0) * kx
  const ky = 39.2 * stretch
  const Y = (lat: number) => (42.95 - lat) * ky
  const H = Math.round(7.65 * ky)
  const nodes = LEVELS.map((l) => {
    const [lo, la] = COORDS[l.id]
    return { x: X(lo), y: Y(la) }
  })
  // Göller Yöresi gibi yan yana gelen duraklarda yalnız nokta küçülür. Dokunma alanı aynı kalır.
  const spacing = nodes.map((a) => Math.min(...nodes.map((b) => a === b ? Infinity : Math.hypot(a.x - b.x, a.y - b.y))))
  /** Rota parçası: hafif yay (elle çizilmiş his), yön oku ortada */
  const legs = nodes.slice(1).map((b, i) => {
    const a = nodes[i]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const bend = (i % 2 ? -1 : 1) * 0.09
    const cx = (a.x + b.x) / 2 - dy * bend
    const cy = (a.y + b.y) / 2 + dx * bend
    return {
      path: `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      mx: 0.25 * a.x + 0.5 * cx + 0.25 * b.x,
      my: 0.25 * a.y + 0.5 * cy + 0.25 * b.y,
      angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      length: Math.hypot(dx, dy),
    }
  })
  return {
    H,
    X,
    Y,
    nodes,
    spacing,
    legs,
  }
}
type Geo = ReturnType<typeof makeGeo>

const SEAS = {
  tr: { black: 'Karadeniz', aegean: 'Ege', med: 'Akdeniz', marmara: 'Marmara', locked: 'Kilitli', done: 'Tamamlandı', route: 'Yolculuk Rotası', next: 'Sıradaki', finished: 'Bitti', full: 'Eksiksiz' },
  en: { black: 'Black Sea', aegean: 'Aegean', med: 'Mediterranean', marmara: 'Marmara', locked: 'Locked', done: 'Completed', route: 'Journey Route', next: 'Next', finished: 'Done', full: 'Complete' },
}

// Etiketi her ölçüde öncelikli bölgesel duraklar. Haritadaki öbür illerin adları odağa ve rotaya göre açılır.
const anchors = new Set(['istanbul', 'edirne', 'izmir', 'antalya', 'konya', 'ankara', 'sinop', 'trabzon', 'sivas', 'van', 'erzurum', 'sanliurfa', 'diyarbakir', 'adana'])

/** Metni düğüme, başka bir ada, lejanta ya da çerçeveye bindirmeden yerleştir. Önce açık duraklar.
 * Birbiriyle yarışan 81 etiket için her boy değişiminde tavlama çalıştırmak yerine sığmayan adı
 * imleç kartına ve şehir listesine bırak. Noktalar ve dokunma hedefleri hep haritada kalır. */
function placeLabels(geo: Geo, fs: number, r: number, fixed: Box[], unlocked: number, selected: number, compact: boolean) {
  const { nodes, H } = geo
  const pad = fs * 0.27
  const radiusAt = (i: number) => i === selected ? r * 1.12 + pad : i > unlocked ? r * .52 : r
  const dots = nodes.map(({ x, y }, i) => {
    const d = radiusAt(i) + pad
    return { x0: x - d, x1: x + d, y0: y - d, y1: y + d }
  })
  const used = [...fixed, ...dots]
  const labels = new Map<number, { x: number; y: number; w: number; leader?: string }>()
  // Doğal rota sırası Türkiye'nin iki kıyısını da içerir. Öncelik son iki durakta.
  const order = new Set([selected, unlocked, selected - 1, selected + 1, unlocked - 1, ...nodes.keys()])
  // Açılmayan iller arasında adları seyrek bırak. İşaretleri, seçim alanlarını ve şehir listesini koru.
  const maxLabels = Math.max(6, Math.floor((W / fs) * .44))
  const h = fs * 1.15
  for (const i of order) {
    const point = nodes[i]
    if (!point || labels.size >= maxLabels) continue
    const near = Math.abs(selected - i) <= 1 || Math.abs(unlocked - i) <= 1
    if (!near && !anchors.has(LEVELS[i].id) && (compact || i > unlocked || i % 3 === 0)) continue
    const { x, y } = point
    const w = (i === selected ? fs * .95 : 0) + fs * textWidth(LEVELS[i].name)
    const radius = radiusAt(i) + pad * 1.6
    const priority = i === selected || i === unlocked
    const offsets = priority ? [0, .5, 1, 1.5] : compact ? [0, .5] : [0]
    search: for (const ring of offsets) {
      const gap = radius + ring * h
      const dx = gap + w / 2
      const dy = gap + h / 2
      for (const [cx, cy] of [
        [x + dx, y], [x - dx, y], [x, y - dy], [x, y + dy],
        [x + dx, y - h], [x - dx, y - h], [x + dx, y + h], [x - dx, y + h],
        [x + w * .2, y - dy], [x - w * .2, y - dy], [x + w * .2, y + dy], [x - w * .2, y + dy],
        [x + w * 0.42, y - dy], [x - w * 0.42, y - dy], [x + w * 0.42, y + dy], [x - w * 0.42, y + dy],
      ]) {
        const x0 = cx - w / 2, x1 = cx + w / 2
        const y0 = cy - h / 2, y1 = cy + h / 2
        if (x0 < 2 * pad || y0 < 2 * pad || x1 > W - 2 * pad || y1 > H - 2 * pad) continue
        if (used.some((b) => b.x0 < x1 && b.x1 > x0 && b.y0 < y1 && b.y1 > y0)) continue
        used.push({ x0: x0 - pad, x1: x1 + pad, y0: y0 - pad, y1: y1 + pad })
        const tx = Math.max(x0, Math.min(x1, x))
        const ty = Math.max(y0, Math.min(y1, y))
        const leader = Math.hypot(x - tx, y - ty) > radius + fs * 0.1 ? `M${x} ${y}L${tx} ${ty}` : undefined
        labels.set(i, { x: cx, y: cy + fs * 0.34, w, leader })
        break search
      }
    }
    if (i !== selected || labels.has(i)) continue
    // Kalabalık bir bölgede en yakın yatay boşluğu bul. Deniz adları ve pusula gerekirse yer verir.
    // Tüm olası pikselleri taramak yerine yalnız durakların açtığı / kapadığı aralıkları değerlendir.
    const margin = fs * .56
    const height = fs * 1.48
    const bounds = [...dots, ...fixed.filter((b) => b.x0 === 0)]
    let score = Infinity
    let left = 0, top = 0
    for (const row of [y - height / 2, margin, H - margin - height, ...dots.flatMap((d) => [d.y0 - height, d.y1])]) {
      if (row < margin || row + height > H - margin || Math.abs(row - y) > score + height) continue
      const spans = bounds.filter((b) => b.y0 < row + height && b.y1 > row).sort((a, b) => a.x0 - b.x0)
      let lo = margin
      for (let j = 0; j <= spans.length; j++) {
        const hi = (spans[j]?.x0 ?? W - margin) - w
        if (lo <= hi) {
          const xx = Math.max(lo, Math.min(hi, x - w / 2))
          const d = Math.hypot(xx + w / 2 - x, row + height / 2 - y)
          if (d < score) { score = d; left = xx; top = row }
        }
        if (j < spans.length) lo = Math.max(lo, spans[j].x1)
      }
    }
    if (Number.isFinite(score)) {
      used.push({ x0: left - pad, y0: top - pad, x1: left + w + pad, y1: top + height + pad })
      const tx = Math.max(left, Math.min(left + w, x))
      const ty = Math.max(top, Math.min(top + height, y))
      labels.set(i, { x: left + w / 2, y: top + fs * 1.07, w, leader: `M${x} ${y}L${tx} ${ty}` })
    }
  }
  return [...labels.entries()]
}

const WIDE = makeGeo(1, 24.6, 30.6)
const NARROW = makeGeo(1.16, 25.3, 32.2)

/**
 * `detail` verilirse şehrin üstüne gelince (ya da klavyeyle odaklanınca) haritanın üstünde süzülen kart açılır: kartın
 * içini çağıran doldurur (rekor, madalya, sıra). Üstüne gelinen şehrin geliş ve gidiş yolu da seçili şehirdeki gibi öne çıkar.
 */
export default function TurkeyMap({ unlocked, selected, best, onSelect, detail, peek = null, match, browse = false }: { unlocked: number; selected: number; best?: Save['best']; onSelect?: (i: number) => void; detail?: (i: number) => React.ReactNode; /** dışarıdan öne çıkarılan şehir (listede üstüne gelinen): yolları ve düğümü vurgulanır, kart açılmaz */ peek?: number | null; /** liste süzgeci: uymayan durak solar */ match?: (i: number) => boolean; /** yalnız gezilir (Oyun Hakkında): dokunuş şehri hemen seçer, alttaki Oyna şeridi yoktur */ browse?: boolean }) {
  const lang = useLang()
  const t = useT()
  const words = SEAS[lang]
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const wrap = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [width, setWidth] = useState(W)
  // üstüne gelinen ya da odaklanan şehir (kart ve öne çıkan yollar); yoksa seçili şehir
  const [hover, setHover] = useState<number | null>(null)
  // Fare bir duraktan ötekine geçerken aradaki boşlukta kart kapanıp yollar geri dönmez; hızlı geçişte de her durak yanıp sönmez.
  const intent = useRef<ReturnType<typeof setTimeout>>(undefined)
  const wanted = useRef<number | null>(null)
  const aim = (i: number | null, wait: number) => {
    if (wanted.current === i) return
    wanted.current = i
    clearTimeout(intent.current)
    intent.current = setTimeout(() => setHover(i), wait)
  }
  const enter = (i: number) => aim(i, 45)
  const leave = () => aim(null, 160)
  useEffect(() => () => clearTimeout(intent.current), [])
  const [preview, setPreview] = useState<number | null>(null)
  const last = Math.max(0, Math.min(unlocked, LEVELS.length - 1))
  const current = selected >= 0 && selected <= last ? selected : last
  const active = preview ?? current
  const marker = onSelect ? active : selected
  const focus = hover ?? peek ?? marker
  // Son il açıldıktan sonra da unlocked son sırada kalır. Bitirme kaydını ayrıca denetle.
  const doneAt = (i: number) => !!onSelect && i <= unlocked && (best ? !!best[LEVELS[i].id] : i < unlocked)

  /** altın madalya ve üç hatıra: bu şehirde yapılacak iş kalmadı */
  const fullAt = (i: number) => {
    const b = best?.[LEVELS[i].id]
    return doneAt(i) && !!b && !b.stale && b.items.every(Boolean) && medalFor(LEVELS[i], b.timeMs) === 'altin'
  }

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /** Bir ekran pikseli kaç harita birimi: yazı ve dokunma hedefi ekranda sabit boyda kalır */
  const u = W / width
  const compact = width < 620
  const geo = width < 445 ? NARROW : WIDE
  const { H, X, Y, nodes } = geo
  const focusPoint = nodes[focus]
  const fs = (width < 270 ? 10 : compact ? 11 : 12.5) * u
  const seaFs = (compact ? 11 : 13) * u
  const r = compact ? Math.min(9, 6 * u) : 10 * u
  const hit = 18 * u
  const ink = Math.min(1.9, 1.15 * u)
  const legend = !!onSelect && !browse && !compact
  const complete = doneAt(last)

  const { seas, rose, labels } = useMemo(() => {
    const seas = [
      { key: 'black', text: words.black, x: X(compact ? 31.4 : 32.2), y: Math.max(16 * u, Y(42.5)), rot: 0, size: seaFs },
      { key: 'med', text: words.med, x: legend ? Math.max(X(32.5), 220 * u + words.med.length * seaFs * .36) : X(compact ? 30.4 : 31.6), y: Y(35.62), rot: 0, size: seaFs },
      { key: 'aegean', text: words.aegean, x: compact ? 12 * u : X(25.15), y: Y(compact ? 37.3 : 38.7), rot: -90, size: seaFs },
      ...(compact ? [] : [{ key: 'marmara', text: words.marmara, x: X(28.12), y: Y(40.64), rot: 0, size: 11 * u }]),
    ].map((s) => {
      const w = s.text.length * 0.72 * s.size
      const box: Box = s.rot ? { x0: s.x - s.size * 0.7, y0: s.y - w / 2, x1: s.x + s.size * 0.3, y1: s.y + w / 2 } : { x0: s.x - w / 2, y0: s.y - s.size * 0.8, x1: s.x + w / 2, y1: s.y + s.size * 0.25 }
      return { ...s, box }
    })
    const rose = compact ? { x: X(26.2), y: Y(36.05), r: 17 } : { x: X(39.9), y: Y(42.33), r: 15 }
    const roseBox: Box = { x0: rose.x - rose.r - 3, y0: rose.y - rose.r - 3, x1: rose.x + rose.r + 3, y1: rose.y + rose.r + 3 }
    const fixed = [...seas.map((s) => s.box), roseBox]
    if (legend) fixed.push({ x0: 0, y0: H - 4.2 * r, x1: 28 * r, y1: H })
    const labels = placeLabels(geo, fs, r, fixed, unlocked, active, compact)
    const tag = labels.find(([index]) => index === active)?.[1]
    const visible = (b: Box) => !tag || b.x1 < tag.x - tag.w / 2 || b.x0 > tag.x + tag.w / 2 || b.y1 < tag.y - fs * 1.15 || b.y0 > tag.y + fs * .5
    return { seas: seas.filter((s) => visible(s.box)), rose: visible(roseBox) ? rose : null, labels }
  }, [words, compact, geo, X, Y, H, seaFs, fs, r, u, legend, unlocked, active])

  /** Dokunma hedefleri sık şehirlerde üst üste biner: tıklanan yere en yakın şehir seçilir */
  const nearest = (e: React.MouseEvent, own: number) => {
    const m = svg.current?.getScreenCTM()?.inverse()
    let i = own
    if (m) {
      const px = e.clientX * m.a + e.clientY * m.c + m.e
      const py = e.clientX * m.b + e.clientY * m.d + m.f
      let best = Infinity
      nodes.forEach((n, j) => {
        const dist = Math.hypot(n.x - px, n.y - py)
        if (dist < best) {
          best = dist
          i = j
        }
      })
    }
    return i
  }
  const pick = (i: number) => {
    // Telefonda önce şehrin adı ve resmi gelir. Sık noktalarda yanlış koşuya girilmez.
    if (!browse && window.matchMedia('(max-width: 899px) and (min-height: 501px)').matches) setPreview(i)
    else if (i <= unlocked) onSelect?.(i)
  }

  const star = (R: number, k: number) => `M0 ${-R}L${R * k} ${-R * k}L${R} 0L${R * k} ${R * k}L0 ${R}L${-R * k} ${R * k}L${-R} 0L${-R * k} ${-R * k}Z`

  return (
    <>
    <div ref={wrap} className={`tmap ${styles.turkey}`}>
      {/* Zemin kendi katmanında: durak ya da yol değişince resim yeniden boyanmaz. */}
      <svg viewBox={`0 0 ${W} ${H}`} className={styles.ground} aria-hidden>
        <defs>
          <radialGradient id={`${uid}-vignette`} cx="50%" cy="45%" r="75%">
            <stop offset="55%" stopColor="var(--tm-ink)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--tm-ink)" stopOpacity="0.12" />
          </radialGradient>
        </defs>
          {/* 24–46° doğu ve 35–43° kuzey. Dar ekranda duraklarla birlikte aynı oranda esner. */}
          <image href="/atlas/anatolia.webp" x={X(24)} y={Y(43)} width={X(46) - X(24)} height={Y(35) - Y(43)} preserveAspectRatio="none" />
          <g stroke="var(--tm-ink)" strokeWidth=".42" opacity=".125">
            {[36, 38, 40, 42].map((lat) => <path key={lat} d={`M0 ${Y(lat)}H${W}`} />)}
            {[26, 30, 34, 38, 42].map((lon) => <path key={lon} d={`M${X(lon)} 0V${H}`} />)}
          </g>
          <rect width={W} height={H} fill={`url(#${uid}-vignette)`} />
          <rect rx={10 * u} x={3 * u} y={3 * u} width={W - 6 * u} height={H - 6 * u} fill="none" stroke="var(--tm-ink)" strokeWidth={ink * 0.6} opacity="0.4" />
      </svg>
      <div className={styles.clouds} aria-hidden />
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" role="group" aria-label={onSelect ? words.route : `${words.route}: ${LEVELS.map((l) => l.name).join(', ')}`}>
        <defs>
          <radialGradient id={`${uid}-enamel`} cx=".38" cy=".3" r=".8"><stop stopColor="#3fb394" /><stop offset=".55" stopColor="#17705f" /><stop offset="1" stopColor="#0c4a40" /></radialGradient>
          <radialGradient id={`${uid}-onyx`} cx=".38" cy=".3" r=".85"><stop stopColor="#6b4a2c" /><stop offset=".6" stopColor="#372b21" /><stop offset="1" stopColor="#1d150f" /></radialGradient>
          <linearGradient id={`${uid}-gold`} x2=".4" y2="1"><stop stopColor="#fff0b8" /><stop offset=".45" stopColor="#ffcb60" /><stop offset="1" stopColor="#e0922c" /></linearGradient>
        </defs>

        <g aria-hidden="true" pointerEvents="none">
          {seas.map((s) => (
            <text
              key={s.key}
              x={s.x}
              y={s.y}
              transform={s.rot ? `rotate(${s.rot} ${s.x} ${s.y})` : undefined}
              textAnchor="middle"
              fontSize={s.size}
              fontStyle="italic"
              letterSpacing={s.key === 'marmara' ? 0 : s.size * 0.12}
              fill="var(--tm-sea-ink)"
              stroke="var(--tm-sea)"
              strokeWidth={s.size * .24}
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {s.text}
            </text>
          ))}

          {/* pusula gülü */}
          {rose && <g transform={`translate(${rose.x} ${rose.y})`} stroke="var(--tm-ink)" strokeLinejoin="round">
            <circle r={rose.r * 0.72} fill="none" strokeWidth={ink * 0.45} strokeDasharray="1 2.4" opacity="0.7" />
            <path d={star(rose.r * 0.55, 0.2)} transform="rotate(45)" fill="var(--tm-paper)" strokeWidth={ink * 0.5} />
            <path d={star(rose.r, 0.17)} fill="var(--tm-paper)" strokeWidth={ink * 0.7} />
            <path d={`M0 ${-rose.r}L${rose.r * 0.17} ${-rose.r * 0.17}L0 0ZM0 ${rose.r}L${-rose.r * 0.17} ${rose.r * 0.17}L0 0ZM${rose.r} 0L${rose.r * 0.17} ${rose.r * 0.17}L0 0ZM${-rose.r} 0L${-rose.r * 0.17} ${-rose.r * 0.17}L0 0Z`} fill="var(--tm-route)" stroke="none" />
          </g>}

          {/* Defterde izlenen yol kiremit, sıradaki kilitli durağın bağlantısı noktalı. */}
          {geo.legs.map((leg, i) => {
            const walked = i + 1 <= unlocked
            const near = i === focus - 1 || i === focus
            // Çok sayıda tamamlanmış etap tüm ülkeyi örten bir ağ oluşturmasın.
            const nearby = Math.abs(i - focus) <= (compact ? 3 : 5) || i >= unlocked - (compact ? 3 : 6)
            if (!near && (!walked || (unlocked > (compact ? 10 : 18) && !nearby))) return null
            const a = Math.max(2.9, 3.1 * u)
            const color = walked ? 'var(--tm-route)' : 'var(--tm-ink)'
            return (
              <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={near ? 1 : .61}>
                <path d={leg.path} stroke="var(--tm-paper)" strokeWidth={ink * (near ? 4.4 : 2.8)} opacity={near ? .9 : .56} />
                <path
                  key={near ? `on-${focus}` : 'off'}
                  className={near && walked ? 'tm-draw' : undefined}
                  pathLength={near && walked ? 1 : undefined}
                  d={leg.path}
                  stroke={color}
                  strokeWidth={near ? ink * 1.8 : ink * 1.1}
                  strokeDasharray={!walked ? `0.1 ${3.6 * ink}` : near ? 1 : undefined}
                />
                {near && leg.length > r * 4.2 && (
                  <path d={`M${-a} ${-a}L${a * 1.28} 0L${-a} ${a}Z`} fill={color} transform={`translate(${leg.mx.toFixed(1)} ${leg.my.toFixed(1)}) rotate(${leg.angle.toFixed(0)})`} stroke="var(--tm-paper)" strokeWidth={ink * .64} />
                )}
              </g>
            )
          })}

        </g>

        {/* etiketler düğümlerin altında kalır: rozet her zaman okunur */}
        <g aria-hidden="true" style={{ fontFamily: 'var(--font-title)' }}>
          {labels.map(([i, p]) => p.leader && <path key={i} d={p.leader} fill="none" stroke="var(--tm-ink)" strokeWidth={ink * .85} opacity={i > unlocked ? 0.8 : 0.9} />)}
          {labels.map(([i, p]) => i === active && onSelect && (
            <rect key={i} x={p.x - p.w / 2} y={p.y - fs * 1.04} width={p.w} height={fs * 1.43} rx={fs * .64}
              fill="var(--tm-ink)" stroke={i === unlocked && !complete ? 'var(--tm-gold)' : 'var(--tm-route)'} strokeWidth={ink * 1.1} />
          ))}
          {labels.map(([i, p]) => (
            <text
              key={i}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              fontSize={fs}
              fontWeight={i === focus || (!!onSelect && i === unlocked) ? 700 : 500}
              fill={onSelect && i === active ? 'var(--tm-paper)' : i === focus ? 'var(--tm-route)' : 'var(--tm-ink)'}
              stroke={onSelect && i === active ? 'none' : 'var(--tm-paper)'}
              strokeWidth={fs * .27}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {LEVELS[i].name}
            </text>
          ))}
        </g>

        {LEVELS.map((l, i) => {
          const { x, y } = nodes[i]
          const locked = i > unlocked
          const on = i === marker
          const lit = focus === i
          const done = doneAt(i)
          const full = fullAt(i)
          const next = !!onSelect && i === unlocked && !done
          // Komşu iller yoğun olduğundan, kilit simgesi seçilen veya işaret edilen durakta büyür.
          const muted = locked && !on && !lit
          const radius = locked ? r * .54 : done && unlocked > 35 ? r * .78 : r * .94
          const rr = on || lit ? r * 1.12 : next ? r * 1.08 : Math.min(radius, geo.spacing[i] * .434)
          const label = `${l.name}${locked ? ` (${words.locked})` : done ? ` (${words.done})` : ''}`
          const badge = (
            <>
              {next && <circle className="tm-pulse" cx={x} cy={y} r={rr + 2.6 * u} fill="none" stroke="var(--tm-route)" strokeWidth={ink * 1.7} />}
              {on && <circle cx={x} cy={y} r={rr + 1.7 * u} fill="var(--tm-gold)" opacity=".58" />}
              <circle cx={x + 0.9 * u} cy={y + 1.5 * u} r={rr} fill="var(--tm-ink)" opacity={locked ? .2 : .4} />
              <circle
                cx={x}
                cy={y}
                r={rr}
                fill={locked ? 'var(--tm-paper)' : `url(#${uid}-${full ? 'onyx' : done ? 'enamel' : 'gold'})`}
                stroke={locked ? 'var(--tm-lock)' : full ? '#e3ab42' : 'var(--tm-ink)'}
                strokeWidth={ink * (muted ? .9 : 1.2)}
                opacity={muted ? .92 : 1}
              />
              {locked ? !(on || lit) ? (
                // kilitli durak boş halka değil, mürekkep noktalı bir mühür: kâğıtta okunur
                <circle cx={x} cy={y} r={rr * 0.38} fill="var(--tm-lock)" opacity=".75" />
              ) : (
                <g transform={`translate(${x} ${y}) scale(${rr / 9})`}>
                  <path d="M-2.8 -1v-2.2a2.8 2.8 0 0 1 5.6 0V-1" fill="none" stroke="var(--tm-ink)" strokeWidth="2" />
                  <rect x="-4.2" y="-1" width="8.4" height="6.2" rx="1" fill="var(--tm-ink)" />
                </g>
              ) : full ? (
                <path d={STAR} transform={`translate(${x} ${y}) scale(${rr / 11})`} fill={`url(#${uid}-gold)`} />
              ) : compact || rr < 7.7 * u ? (
                done ? (
                  <path d={`M${x - rr * 0.48} ${y + rr * 0.02}l${rr * 0.34} ${rr * 0.36}l${rr * 0.62} ${-rr * 0.74}`} fill="none" stroke="var(--tm-paper)" strokeWidth={Math.min(ink * 1.35, rr * .38)} strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <circle cx={x} cy={y} r={rr * 0.34} fill="var(--tm-ink)" />
                )
              ) : (
                <text x={x} y={y + rr * 0.37} textAnchor="middle" fontSize={rr * 1.05} fontWeight="700" fill={done ? 'var(--tm-paper)' : 'var(--tm-ink)'} style={{ fontFamily: 'var(--font-mono)' }}>
                  {l.plate}
                </text>
              )}
            </>
          )
          if (!onSelect) {
            return (
              <g key={l.id} role="img" aria-label={label}>
                {badge}
              </g>
            )
          }
          return (
            <g
              key={l.id}
              className="tm-node"
              opacity={match && !match(i) && !on && !lit ? 0.32 : undefined}
              role="button"
              tabIndex={i === (active > last ? last : active) ? 0 : -1}
              data-city-index={i}
              data-nonav
              aria-label={label}
              aria-disabled={locked}
              aria-pressed={on}
              onClick={(e) => pick(e.detail ? nearest(e, i) : i)}
              // kart yalnız fareyle ve klavye odağıyla açılır: dokunmada pointerleave gelmez, kart açık kalırdı
              onPointerMove={(e) => e.pointerType === 'mouse' && enter(nearest(e, i))}
              onPointerLeave={leave}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && enter(i)}
              onBlur={leave}
              onKeyDown={(e) => {
                if (locked || e.altKey || e.ctrlKey || e.metaKey) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(i)
                  return
                }
                const destination = ({ ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: last } as Record<string, number>)[e.key]
                if (destination === undefined) return
                e.preventDefault()
                const index = Math.max(0, Math.min(last, destination))
                setPreview(index)
                svg.current?.querySelector<SVGGElement>(`[data-city-index="${index}"]`)?.focus({ preventScroll: true })
              }}
            >
              <circle cx={x} cy={y} r={hit} fill="transparent" />
              <circle className="tm-focus" cx={x} cy={y} r={rr + 6 * u} fill="none" stroke="var(--tm-ink)" strokeWidth={1.9 * u} />
              {badge}
            </g>
          )
        })}
        {focusPoint && (
          <g className={styles.selection} style={{ transform: `translate(${focusPoint.x}px, ${focusPoint.y}px)` }} aria-hidden>
            <circle r={r * 1.12 + 3.1 * u} stroke="var(--tm-paper)" strokeWidth={3.2 * u} />
            <circle r={r * 1.12 + 3.1 * u} strokeWidth={1.65 * u} />
          </g>
        )}
        {/* lejant: bitti · sıradaki · kilitli (yalnız seçilebilir haritada) */}
        {legend && (
          <g transform={`translate(${12 * u + r * 1.1} ${H - 17 * u})`} fontSize={r * 1.1} style={{ fontFamily: 'var(--font-mono)' }}>
            <rect x={-r * 1.1} y={-r * 1.9} width={r * 25.4} height={r * 2.9} rx={6 * u} fill="var(--tm-paper)" stroke="var(--tm-ink)" strokeWidth={ink * 0.7} opacity="0.92" />
            {(
              [
                [words.finished, 'var(--tm-done)', false],
                [words.full, 'var(--tm-ink)', false],
                [words.next, 'var(--tm-gold)', false],
                [words.locked, 'var(--tm-paper)', true],
              ] as const
            ).map(([w, fill, locked], k) => (
              <g key={w} transform={`translate(${k * r * 6.3} ${-r * 0.45})`}>
                <circle r={r * 0.55} fill={fill} stroke={locked ? 'var(--tm-lock)' : 'var(--tm-ink)'} strokeWidth={ink} />
                {w === words.full && <path d={STAR} transform={`scale(${r * 0.04})`} fill="var(--tm-gold)" />}
                {locked && <circle r={r * 0.21} fill="var(--tm-lock)" opacity=".75" />}
                <text x={r * 0.95} y={r * 0.38} fill="var(--tm-ink)" fontWeight="600">
                  {w}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
      {/* süzülen şehir kartı: düğümün üstünde (yer yoksa altında), harita kenarına taşmaz; fareyi engellemez */}
      {detail && hover !== null && (() => {
        const n = nodes[hover]
        const px = (n.x / W) * 100
        const below = n.y / H < 0.5
        const l = LEVELS[hover]
        return (
          <div
            className={`tm-card ${below ? 'below' : ''}`}
            style={{ left: `clamp(92px, ${px}%, calc(100% - 92px))`, top: `${(n.y / H) * 100}%` }}
            role="status"
          >
            <span className={styles.shot} style={{ backgroundImage: `url(${cityThumb(l.id)})` }} />
            <p className="flex items-baseline justify-between gap-2">
              <span className="truncate font-display text-[15px] leading-tight text-cream">{l.name}</span>
              <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-gold">{String(l.plate).padStart(2, '0')}</span>
            </p>
            {detail(hover)}
          </div>
        )
      })()}
    </div>
    {onSelect && !browse && (
      <div className={styles.preview} role="group" aria-label={t('Şehir Seç')}>
        <button type="button" aria-label={t('Önceki Şehir')} disabled={active === 0} onClick={() => setPreview(active - 1)}>‹</button>
        <button type="button" disabled={active > last} data-replay={doneAt(active) || undefined} onClick={() => onSelect(active)} aria-live="polite">
          <span key={active} style={{ backgroundImage: `url(${cityThumb(LEVELS[active].id)})` }} aria-hidden />
          <strong>{LEVELS[active].name}</strong>
          <small>{active > last ? t('🔒 {city} bitince açılır', { city: LEVELS[active - 1].name }) : doneAt(active) ? t('▶ Yeniden Oyna') : t('▶ Oyna')}</small>
        </button>
        <button type="button" aria-label={t('Sonraki Şehir')} disabled={active === LEVELS.length - 1} onClick={() => setPreview(active + 1)}>›</button>
      </div>
    )}
    </>
  )
}
