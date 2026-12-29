'use client'

import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { BookTerrain } from '@/components/AtlasArt'
import { legD, routeD, type BookMap } from '@/components/bookMaps'
import { STAR, MAX_ZOOM, clampView, fitView, placeLabels, textWidth, zoomView, type Pt, type View } from '@/components/mapView'
import { medalFor } from '@/components/medal'
import type { BookPlace, WorldBook } from '@/game/levels'
import { cityThumb } from '@/game/paintings'
import type { BookId } from '@/game/types'
import { useT } from '@/lib/i18n'
import type { Best } from '@/lib/storage'
import styles from './Atlas.module.css'

export type State = 'done' | 'open' | 'locked' | 'soon'
export type PlanCity = {
  p: BookPlace
  i: number
  raw: WorldBook['levels'][number] | undefined
  best?: Best
  state: State
  previous?: BookPlace
}

/** Avrupa'nın kağıt uçağı */
function Plane() {
  return (
    <g transform="scale(-1 1)">
      <path d="M-15 0L13 -9 4 0 13 9z" fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4 0L13 -9" stroke="var(--color-ink)" strokeWidth="1.5" />
    </g>
  )
}

/** Amerika'nın pervaneli küçük uçağı (üstten; burnu gidiş yönünde) */
function PropPlane() {
  return (
    <g strokeLinejoin="round">
      <path d="M5 -1.8L-1 -16 -5.5 -16 -3.5 -1.8zM5 1.8L-1 16 -5.5 16 -3.5 1.8z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="1.6" />
      <path d="M-11 -1.2L-15 -7 -18 -7 -16 -1zM-11 1.2L-15 7 -18 7 -16 1z" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="1.4" />
      <path d="M15 0C13 -3 -6 -3.2 -17 -1.4L-17 1.4C-6 3.2 13 3 15 0z" fill="#fff6e0" stroke="#0a3a3b" strokeWidth="1.8" />
      <path d="M16.5 -7L16.5 7" stroke="#0a3a3b" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** Asya'nın kâğıt turnası (origami; üstten, kanatları açık) */
function Crane() {
  return (
    <g strokeLinejoin="round">
      <path d="M-3 0L3 -17 8 0 3 17z" fill="#fff1de" stroke="#7a1a2a" strokeWidth="1.6" />
      <path d="M3 -17L3 17" stroke="#7a1a2a" strokeWidth="0.9" opacity="0.5" />
      <path d="M-17 0L-4 -3.2 13 0 -4 3.2z" fill="#ffd9cc" stroke="#7a1a2a" strokeWidth="1.5" />
      <path d="M13 0L18.5 -2.6 16 0z" fill="var(--color-coral)" stroke="var(--color-ink)" strokeWidth="1.1" />
    </g>
  )
}

export function Lock() {
  return (
    <g fill="currentColor">
      <path d="M-4-1v-3a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="-7" y="-2" width="14" height="10" rx="2" />
      <circle cy="2.7" r="1.6" fill="var(--tm-paper, var(--color-ink))" />
    </g>
  )
}


/** İşaretler, yazı ve çizgiler ekranda sabit boydadır; yakınlaşınca yalnız coğrafya büyür ve adlara yer açılır. */
function useMapView(pts: Pt[], map: BookMap, still: boolean) {
  const box = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState<Pt>([map.w * 0.58, map.h * 0.58])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width > 40 && height > 40) setSize([width, height])
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [pw, ph] = size
  const base = useMemo(() => fitView(pts, pw / ph, map.w, map.h, pw < 400 ? 44 : 60, map.slack), [pts, pw, ph, map])
  const [state, setState] = useState<{ zoom: number; view: View } | null>(null)
  const zoom = state?.zoom ?? 1
  const view = useMemo(() => (state ? clampView(base, { ...state.view, w: base.w / state.zoom, h: base.h / state.zoom }) : base), [state, base])
  /**
   * Zeminin basıldığı görünüm. Harita oynarken zemin yeniden boyanmaz, hazır katman kaydırılıp büyütülür; hareket bitince yeni
   * görünümde bir kez keskin basılır. Kutunun boyu değişince beklemez.
   */
  const [settled, setSettled] = useState({ base, view })
  useEffect(() => {
    const id = setTimeout(() => setSettled({ base, view }), 140)
    return () => clearTimeout(id)
  }, [base, view])
  const ground = settled.base === base ? settled.view : view
  // Jestler son görünümü okur: kare arasında birden çok olay gelebilir.
  const live = useRef({ zoom, view, base })
  useEffect(() => { live.current = { zoom, view, base } }, [zoom, view, base])
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const show = useCallback((z: number, v: View) => {
    live.current = { ...live.current, zoom: z, view: v }
    setState(z <= 1.001 ? null : { zoom: z, view: v })
  }, [])
  const jump = useCallback((z: number, v: View) => {
    cancelAnimationFrame(raf.current)
    show(z, v)
  }, [show])
  const glide = useCallback((z: number, v: View) => {
    cancelAnimationFrame(raf.current)
    if (still) return show(z, v)
    const from = live.current
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, now - t0) / 300)
      const e = 1 - (1 - k) ** 3
      // kadrajın eni zoom ile birlikte değişir: konum da aynı orandan gelir, yolda titreme olmaz
      const w = from.view.w + (v.w - from.view.w) * e
      const { base } = live.current
      show(k < 1 ? base.w / w : z, k < 1 ? { x: from.view.x + (v.x - from.view.x) * e, y: from.view.y + (v.y - from.view.y) * e, w, h: (w * base.h) / base.w } : v)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [show, still])
  const zoomTo = useCallback((z: number, at?: Pt, instant = false) => {
    const { base, view } = live.current
    const next = Math.max(1, Math.min(MAX_ZOOM, z))
    ;(instant ? jump : glide)(next, zoomView(base, view, next, at))
  }, [glide, jump])
  /** yakındayken seçilen şehri ortaya getir */
  const centre = useCallback(([x, y]: Pt) => {
    const { zoom, base, view } = live.current
    if (zoom > 1.001) glide(zoom, clampView(base, { ...view, x: x - view.w / 2, y: y - view.h / 2 }))
  }, [glide])

  // İki parmak yakınlaştırır, tek parmak ya da fare yakındaki haritayı sürükler, tekerlek imlece yaklaşır.
  const dragged = useRef(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const down = new Map<number, Pt>()
    const at = (e: { clientX: number; clientY: number }): Pt => {
      const r = el.getBoundingClientRect()
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    }
    let travel = 0
    const start = (e: PointerEvent) => {
      if (e.button) return
      if (!down.size) {
        dragged.current = false
        travel = 0
      }
      down.set(e.pointerId, at(e))
    }
    const move = (e: PointerEvent) => {
      const old = down.get(e.pointerId)
      if (!old) return
      const now = at(e)
      const { zoom, view, base } = live.current
      if (down.size > 1) {
        const other = [...down].find(([id]) => id !== e.pointerId)![1]
        const dist = (p: Pt) => Math.hypot((p[0] - other[0]) * base.w, (p[1] - other[1]) * base.h)
        dragged.current = true
        zoomTo(zoom * (dist(now) / Math.max(1, dist(old))), [(now[0] + other[0]) / 2, (now[1] + other[1]) / 2], true)
      } else {
        travel += Math.hypot((now[0] - old[0]) * el.clientWidth, (now[1] - old[1]) * el.clientHeight)
        if (travel > 7) dragged.current = true
        if (dragged.current && zoom > 1) jump(zoom, clampView(base, { ...view, x: view.x - (now[0] - old[0]) * view.w, y: view.y - (now[1] - old[1]) * view.h }))
      }
      down.set(e.pointerId, now)
    }
    const end = (e: PointerEvent) => down.delete(e.pointerId)
    const wheel = (e: WheelEvent) => {
      // harita zaten bütün görünüyorken aşağı çevirmek sayfayı kaydırır
      if (live.current.zoom <= 1 && e.deltaY > 0) return
      e.preventDefault()
      zoomTo(live.current.zoom * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.006), at(e), true)
    }
    el.addEventListener('pointerdown', start)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', start)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      el.removeEventListener('wheel', wheel)
    }
  }, [jump, zoomTo])

  return { box, view, ground, zoom, u: view.w / pw, compact: pw < 400, zoomTo, centre, dragged }
}

/** altın madalya ve üç hatıra: yapılacak iş kalmadı */
const full = ({ raw, best }: PlanCity) => !!raw && !!best && !best.stale && best.items.every(Boolean) && medalFor(raw, best.timeMs) === 'altin'

/** Sıradaki şehirden sonra gösterilen bacak ve geride belirgin kalan etap sayısı: bütün rota haritayı ağ gibi örtmesin. */
const AHEAD = 2
const BEHIND = 2

const VEHICLE: Record<BookId, () => React.ReactNode> = { avrupa: Plane, amerika: PropPlane, asya: Crane }

/** Kâğıda basılı her şey: deniz, kara, pusula gülü, haritanın sınırında denize eriyen sis. Kendi katmanıdır, gezinirken boyanmaz. */
const Ground = memo(function Ground({ id, map, tint, view, lng, compact }: { id: string; map: BookMap; tint: (code: string) => string; view: View; lng: 'tr' | 'en'; compact: boolean }) {
  const { w, h } = map
  // Kara kutunun sınırında biter: kadraj sınırı aşıyorsa kesik kenar denize erir.
  const mist = 46
  const fade = [
    view.y < -1 && { key: 'k', at: `translate(${-w} 0)` },
    view.y + view.h > h + 1 && { key: 'g', at: `translate(${-w} ${h}) scale(1 -1)` },
    view.x < -1 && { key: 'b', at: `matrix(0 1 1 0 0 ${-h})` },
    view.x + view.w > w + 1 && { key: 'd', at: `matrix(0 1 -1 0 ${w} ${-h})` },
  ].filter((f) => !!f)
  return (
    <>
      <BookTerrain id={id} map={map} tint={tint} />
      {fade.length > 0 && (
        <g>
          <linearGradient id={`${id}-mist`} x2="0" y2="1">
            <stop stopColor="var(--tm-deep)" />
            <stop offset="1" stopColor="var(--tm-deep)" stopOpacity="0" />
          </linearGradient>
          {fade.map(({ key, at }) => (
            <g key={key} transform={at}>
              <rect y={-w} width={3 * w + h} height={w + 0.5} fill="var(--tm-deep)" />
              <rect width={3 * w + h} height={mist} fill={`url(#${id}-mist)`} />
            </g>
          ))}
        </g>
      )}
      {map.equator !== undefined && <path d={`M${-w} ${map.equator}H${2 * w}`} className="bk-equator" />}
      {/* dar ekranda gül çizilmez: duraklara yer kalsın */}
      {map.compass && !compact && (
        <g transform={`translate(${map.compass[0]} ${map.compass[1]})`}>
          <circle r="58" fill="var(--tm-paper)" opacity=".28" />
          <circle r="54" className="bk-rose-ring" />
          <circle r="44" className="bk-rose-ring bk-rose-dash" />
          {[45, 135, 225, 315].map((d) => (
            <path key={d} transform={`rotate(${d})`} d="M0 -40L6 -6 0 0 -6 -6z" className="bk-rose-b" />
          ))}
          {[0, 90, 180, 270].map((d) => (
            <g key={d} transform={`rotate(${d})`}>
              <path d="M0 -66L9 -9 0 0z" className="bk-rose-a" />
              <path d="M0 -66L-9 -9 0 0z" className="bk-rose-b" />
            </g>
          ))}
          <circle r="5" fill="var(--tm-gold)" stroke="var(--tm-ink)" strokeWidth="1.5" />
          <text y="-74" textAnchor="middle" className="bk-rose-n">
            {lng === 'en' ? 'N' : 'K'}
          </text>
        </g>
      )}
    </>
  )
})

/** Durağın damgası (28 birim). `on`: seçili durak, kilitliyse kilidi görünür. */
function Stamp({ state, full, on, uid }: { state: State; full: boolean; on: boolean; uid: string }) {
  if (state === 'done')
    return (
      <>
        <circle cx="1.5" cy="3" r="15.5" className={styles.shade} />
        <circle r="15" fill={`url(#${uid}-${full ? 'onyx' : 'enamel'})`} stroke={full ? '#f0bd4f' : 'var(--tm-ink)'} strokeWidth="2.6" />
        <circle r="12.2" fill="none" stroke={full ? '#8a6420' : '#9fdcc6'} strokeWidth=".9" opacity=".75" />
        {full ? <path d={STAR} fill={`url(#${uid}-gold)`} stroke="#7a4c12" strokeWidth=".7" transform="scale(1.08)" /> : <path d="M-6 0l4 4 8-9" fill="none" className="bk-pin-tick" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}
        <path d="M-9.4 -6.6A11.5 11.5 0 0 1 1.6 -11.4" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" opacity=".5" />
      </>
    )
  if (state === 'open')
    return (
      <>
        <ellipse cy="7" rx="8" ry="3" className={styles.shade} />
        <path d="M0 6C-10-6-14-11-14-18a14 14 0 0 1 28 0c0 7-4 12-14 24z" transform="translate(0 -14)" fill={`url(#${uid}-gold)`} stroke="var(--tm-ink)" strokeWidth="3" />
        <circle cy="-32" r="5" className="bk-pin-eye" />
        <path d="M-9.4 -36A10 10 0 0 1 -1 -42" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      </>
    )
  if (state === 'soon') return <circle r="9" className="bk-pin-soon" strokeWidth="2.5" strokeDasharray="4 4" />
  if (on)
    return (
      <g className={styles.lock}>
        <circle r="14" className="bk-pin-lock" strokeWidth="2.5" />
        <Lock />
      </g>
    )
  // kilitli durak Türkiye haritasındaki gibi mürekkep noktalı küçük mühür: ada ve rotaya yer bırakır
  return (
    <>
      <circle cx="1" cy="1.8" r="9" className={styles.shade} />
      <circle r="9" className="bk-pin-lock" strokeWidth="2.4" />
      <circle r="3.4" className={styles.seal} />
    </>
  )
}

interface Act { pick: (i: number) => void; hover: (i: number) => void; focus: (i: number) => void; go: (i: number, from: SVGElement) => void }

/**
 * Tek durak ve adı. Hiçbir zaman sırası değişmez: seçilen durağı öne almak için dizilince tarayıcı bütün durakların belirme
 * animasyonunu baştan oynatıyor, harita "gidip geliyordu" (29 Aralık 2026). Öne çıkan durak üstteki ayrı katmanda çizilir.
 */
const Pin = memo(function Pin({ c, x, y, k, fs, name, aria, on, dim, delay, uid, lab, act }: { c: PlanCity; x: number; y: number; k: number; fs: number; name: string; aria: string; on: boolean; dim: boolean; delay: number; uid: string; lab?: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }; act: Act }) {
  const { state, i } = c
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={`eu-pin eu-pin-${state} ${on ? 'eu-pin-focus' : ''}`}
      opacity={dim ? 0.3 : undefined}
      role="button"
      aria-label={aria}
      aria-pressed={on}
      tabIndex={on ? 0 : -1}
      data-stop={i}
      data-nonav
      onClick={() => act.pick(i)}
      onPointerMove={(e) => e.pointerType === 'mouse' && !e.buttons && act.hover(i)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && act.focus(i)}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        const to = ({ Enter: i, ' ': i, ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: Infinity } as Record<string, number>)[e.key]
        if (to === undefined) return
        e.preventDefault()
        if (to === i) act.pick(i)
        else act.go(to, e.currentTarget)
      }}
    >
      <g transform={`scale(${k})`}>
        <circle r="29" fill="transparent" className={styles.keyboard} />
        <g className="eu-pin-in" style={{ animationDelay: `${delay}s` }}>
          <Stamp state={state} full={full(c)} on={false} uid={uid} />
        </g>
      </g>
      {lab && (
        <text x={lab.x - x} y={lab.y - y} textAnchor={lab.anchor} className={`eu-label ${styles.name}`} data-state={state} style={{ fontSize: fs, strokeWidth: fs * 0.27 }}>
          {name}
        </text>
      )}
    </g>
  )
})

/**
 * Sıradaki şehre süzülen taşıt ve vardığı yerde açılan halka. Yol önceden örneklenir, hareketi ekran kartı yürütür: SVG içinde
 * dönen animasyon boşta duran haritada işlemcinin yarısını yiyordu.
 */
function Traveller({ path, x, y, u, size, children }: { path: string; x: number; y: number; u: number; size: number; children: React.ReactNode }) {
  const craft = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    line.setAttribute('d', path)
    const len = line.getTotalLength()
    const px = (d: number) => {
      const p = line.getPointAtLength(d)
      return [(p.x - x) / u, (p.y - y) / u] as const
    }
    const stops = Array.from({ length: 25 }, (_, i) => {
      const e = i / 24
      const at = (e < 0.5 ? 2 * e * e : 1 - 2 * (1 - e) ** 2) * len
      const [ax, ay] = px(at)
      const [bx, by] = px(Math.min(len, at + 2))
      const [cx, cy] = px(Math.max(0, at - 2))
      return { transform: `translate(${ax}px, ${ay}px) rotate(${Math.atan2(by - cy, bx - cx)}rad)`, opacity: i === 0 || i === 24 ? 0 : 1 }
    })
    const [ex, ey] = px(len)
    const runs = [
      craft.current?.animate(stops, { duration: 3400, iterations: Infinity }),
      ring.current?.animate([{ transform: `translate(${ex}px, ${ey}px) scale(.5)`, opacity: 0.9 }, { transform: `translate(${ex}px, ${ey}px) scale(2.4)`, opacity: 0 }], { duration: 1700, iterations: Infinity, easing: 'ease-out' }),
    ]
    return () => runs.forEach((r) => r?.cancel())
  }, [path, x, y, u])
  return (
    <>
      <div ref={ring} className={styles.ring} aria-hidden />
      <div ref={craft} className={styles.craft} aria-hidden>
        <svg viewBox="-24 -24 48 48" width={48 * size} height={48 * size}>{children}</svg>
      </div>
    </>
  )
}

/** Defterin haritası, alttan üste: zemin, bulut gölgesi, İpek Yolu, rota ve duraklar, taşıt, şehrin kartpostalı. */
export function RouteMap({
  map,
  book,
  plan,
  reach,
  focus,
  card,
  still,
  lng,
  label,
  match,
  onPick,
  onHover,
  onFocus,
}: {
  map: BookMap
  book: BookId
  plan: PlanCity[]
  /** ilk bitmemiş şehrin sırası (-1: hepsi bitti) */
  reach: number
  focus: string | null
  /** oyuncu bir şehrin üstünde: kartpostalı açık */
  card: boolean
  still: boolean
  lng: 'tr' | 'en'
  label: string
  /** liste süzgeci: uymayan durak solar */
  match: (c: PlanCity) => boolean
  onPick: (id: string) => void
  onHover: (id: string) => void
  onFocus: (id: string) => void
}) {
  const { origin, bend } = map
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const t = useT()
  const Vehicle = VEHICLE[book]
  // kenardaki okta yön: batı kenarında +1, doğu kenarında -1 (ok dışa, yazı içe)
  const side = origin.edge === 'e' ? -1 : 1
  // İlk durak İstanbul. Harita dışındaysa yol kenardaki işaretten çıkar.
  const start: Pt = origin.edge ? [origin.at[0] + side * 30, origin.at[1]] : origin.at
  const route = useMemo(() => [start, ...plan.map((c): Pt => [map.pin[c.p.id][0], map.pin[c.p.id][1]])], [map, plan]) // eslint-disable-line react-hooks/exhaustive-deps -- start haritadan gelir
  const { box, view, ground, zoom, u, compact, zoomTo, centre, dragged } = useMapView(route, map, still)
  const visited = reach < 0 ? plan.length : reach
  const near = Math.max(0, visited - BEHIND)
  const current = plan[reach]?.state === 'open' ? legD(route[reach], route[reach + 1], bend) : null
  const selected = plan.findIndex((city) => city.p.id === focus)
  const sel = plan[selected]
  const preview = sel && selected !== reach ? legD(route[selected], route[selected + 1], bend) : null
  const marker = sel ? route[selected + 1] : null
  const tint = useCallback((code: string) => {
    const cs = plan.filter((c) => c.p.code === code)
    if (!cs.length) return code === map.home ? 'eu-c-home' : 'eu-c-land'
    if (cs.some((c) => c.state === 'open')) return 'eu-c-open'
    if (cs.some((c) => c.state === 'done')) return 'eu-c-done'
    return 'eu-c-soon'
  }, [plan, map.home])
  const istanbul = lng === 'en' ? 'Istanbul' : 'İstanbul'
  const nameOf = (c: PlanCity) => (lng === 'en' ? c.p.nameEn : c.p.name)
  // İğnenin çizimi 28 birimlik damgadır: ekranda bitmiş durak ~17 px, kilitli mühür ~10 px.
  const k = u * (compact ? 0.52 : 0.62)
  const fs = u * (compact ? 11.5 : 13.5)
  const big = (c: PlanCity) => c.state === 'done' || c.state === 'open'
  // Adların yeri üstüne gelinen durağa bakmaz (yoksa her gezinişte yer değiştirirler); adı sığmayan durağı kartpostalı söyler.
  const anchor = card ? null : focus
  const labels = useMemo(() => {
    // Yakınlaştırma düğmelerinin kutusu (Atlas.module.css `.zoom`): altında şehir adı kalmaz.
    const pad = 56 * u
    const tray = {
      x0: map.corner === 'sw' ? view.x : view.x + view.w - pad,
      x1: map.corner === 'sw' ? view.x + pad : view.x + view.w,
      y0: map.corner === 'ne' ? view.y : view.y + view.h - 1.7 * pad,
      y1: map.corner === 'ne' ? view.y + 1.7 * pad : view.y + view.h,
    }
    return placeLabels(
      [...plan.map((c) => ({
        id: c.p.id,
        name: nameOf(c),
        x: map.pin[c.p.id][0],
        y: map.pin[c.p.id][1],
        r: (big(c) ? 15 : 9) * k,
        tall: c.state === 'open' ? 34 * k : 0,
        rank: c.p.id === anchor || c.i === reach ? 0 : 2 + Math.abs(c.i - visited),
        side: map.pin[c.p.id][2],
      })), { id: 'ev', name: istanbul, x: start[0], y: start[1], r: 9 * k, tall: 0, rank: 1.5, side: origin.edge ? (side > 0 ? 'right' : 'left') : 'up' }],
      fs,
      view,
      [tray],
    )
  }, [plan, lng, map, k, fs, view, anchor, reach, visited]) // eslint-disable-line react-hooks/exhaustive-deps -- kalanlar bunlardan türer
  const home = labels.get('ev')
  // Deniz adları şehirlere yer verir.
  const seas = useMemo(() => (map.labels ?? []).filter(([text, x, y, size]) => {
    const sf = size * u * 0.62
    const half = (textWidth(t(text)) * sf) / 2 + sf * 0.5
    if (x - half < view.x || x + half > view.x + view.w || y - sf < view.y || y + sf * 0.4 > view.y + view.h) return false
    const inBox = (x0: number, x1: number, y0: number, y1: number) => x0 < x + half && x1 > x - half && y0 < y + sf * 0.3 && y1 > y - sf
    return ![...labels.values()].some(({ box: b }) => inBox(b.x0, b.x1, b.y0, b.y1)) && !route.some(([px, py]) => inBox(px - 9 * k, px + 9 * k, py - 9 * k, py + 9 * k))
  }), [map, labels, route, view, u, k, t])
  // Duraklar değişmeyen tek bir işlev kümesi alır: gezinirken yalnız eski ve yeni durak yeniden kurulur.
  const live = useRef<Act>(null)
  useEffect(() => {
    live.current = {
      pick: (i) => {
        if (dragged.current) return
        onPick(plan[i].p.id)
        centre(route[i + 1])
      },
      hover: (i) => onHover(plan[i].p.id),
      focus: (i) => onFocus(plan[i].p.id),
      go: (to, from) => {
        const i = Math.max(0, Math.min(plan.length - 1, to))
        centre(route[i + 1])
        from.ownerSVGElement?.querySelector<SVGGElement>(`[data-stop="${i}"]`)?.focus({ preventScroll: true })
      },
    }
  })
  const act = useMemo<Act>(() => ({ pick: (i) => live.current?.pick(i), hover: (i) => live.current?.hover(i), focus: (i) => live.current?.focus(i), go: (i, from) => live.current?.go(i, from) }), [])
  // küçük mühürler altta, damgalar üstte; sıra yalnız ilerlemeyle değişir
  const drawn = useMemo(() => [...plan].sort((a, b) => Number(big(a)) - Number(big(b))), [plan])
  const frame = `${view.x} ${view.y} ${view.w} ${view.h}`
  const at = marker && { x: (marker[0] - view.x) / view.w, y: (marker[1] - view.y) / view.h }
  return (
    <>
      <svg viewBox={`${ground.x} ${ground.y} ${ground.w} ${ground.h}`} className={styles.ground} preserveAspectRatio="xMidYMid slice" aria-hidden style={{ transform: ground === view ? undefined : `translate(${((ground.x - view.x) / view.w) * 100}%, ${((ground.y - view.y) / view.h) * 100}%) scale(${ground.w / view.w})` }}>
        <Ground id={uid} map={map} tint={tint} view={ground} lng={lng} compact={compact} />
      </svg>
      <div className={styles.clouds} aria-hidden />
      {map.silk && (
        <svg viewBox={frame} className={styles.air} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <path d={routeD(map.silk, 0)} className="bk-silk-bed" />
          <path d={routeD(map.silk, 0)} className={`bk-silk ${still ? '' : 'bk-silk-go'}`} />
        </svg>
      )}
      <svg ref={box} viewBox={frame} className={`block h-full w-full ${styles.sheet}`} data-near={zoom > 1.001 || undefined} preserveAspectRatio="xMidYMid slice" role="group" aria-label={label}>
        <defs>
          <radialGradient id={`${uid}-enamel`} cx=".38" cy=".3" r=".8"><stop stopColor="#3fb394" /><stop offset=".55" stopColor="#17705f" /><stop offset="1" stopColor="#0c4a40" /></radialGradient>
          <radialGradient id={`${uid}-onyx`} cx=".38" cy=".3" r=".85"><stop stopColor="#6b4a2c" /><stop offset=".6" stopColor="#372b21" /><stop offset="1" stopColor="#1d150f" /></radialGradient>
          <linearGradient id={`${uid}-gold`} x2=".4" y2="1"><stop stopColor="#fff0b8" /><stop offset=".45" stopColor="#ffcb60" /><stop offset="1" stopColor="#e0922c" /></linearGradient>
        </defs>
        {map.equator !== undefined && (
          <text x={view.x + view.w - 12 * u} y={map.equator - 5 * u} textAnchor="end" className="bk-sea" aria-hidden style={{ fontSize: 10 * u, strokeWidth: 2.4 * u }}>
            {lng === 'en' ? 'Equator' : 'Ekvator'}
          </text>
        )}
        {seas.map(([text, x, y, size]) => (
          <text key={text} x={x} y={y} textAnchor="middle" className="bk-sea" aria-hidden style={{ fontSize: size * u * 0.62, strokeWidth: 2.4 * u }}>
            {t(text)}
          </text>
        ))}
        {/* Gidilen yolun yalnız son etapları çizilir: rota coğrafi sırada değildir, bütünü haritayı ağ gibi örter. Önde yalnız birkaç bacak noktalı görünür. */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" aria-hidden>
          {route.slice(visited + 1, visited + 1 + AHEAD).map((p, n) => {
            const next = route[visited + 2 + n]
            return next && <path key={n} d={legD(p, next, bend)} className="bk-route-soon" strokeWidth={2.2 * u} strokeDasharray={`${0.1 * u} ${5.5 * u}`} style={{ opacity: 0.75 - n * 0.35 }} />
          })}
          {visited > 0 && reach >= 0 && (
            <g opacity=".85">
              <path d={routeD(route.slice(near, visited + 1), bend)} stroke="var(--tm-paper)" strokeWidth={5 * u} opacity=".63" />
              <path d={routeD(route.slice(near, visited + 1), bend)} pathLength={1} className={still ? '' : 'eu-route'} stroke="var(--tm-route)" strokeWidth={2.3 * u} />
            </g>
          )}
          {current && (
            <>
              <path d={current} stroke="var(--tm-paper)" strokeWidth={6 * u} opacity=".58" />
              <path d={current} pathLength={1} className={`bk-route ${still ? '' : 'eu-route'}`} strokeWidth={3.1 * u} />
            </>
          )}
          {preview && (
            <g key={focus} className={styles.trace}>
              <path d={preview} stroke="var(--tm-paper)" strokeWidth={5.4 * u} opacity=".6" />
              <path d={preview} stroke="var(--tm-route)" strokeWidth={2.6 * u} strokeDasharray={selected < visited ? undefined : `${0.1 * u} ${6 * u}`} />
            </g>
          )}
        </g>
        {/* yolculuğun çıktığı yer: haritadaysa İstanbul iğnesi, değilse kenarda dışa bakan ok */}
        <g transform={`translate(${origin.at[0]} ${origin.at[1]})`} aria-hidden>
          {origin.edge && <path d={`M${side * 20} -11L${side * 6} 0 ${side * 20} 11`} fill="none" className="bk-home-arrow" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
          <circle cx={origin.edge ? side * 30 : 0} r={8 * k} className="bk-home" strokeWidth={3 * k} />
        </g>
        {home && (
          <text x={home.x} y={home.y} textAnchor={home.anchor} className="eu-label" aria-hidden style={{ fontSize: fs * 0.9, strokeWidth: fs * 0.25 }}>
            {istanbul}
          </text>
        )}
        {drawn.map((c) => {
          const { p, i, state } = c
          const name = nameOf(c)
          return (
            <Pin
              key={p.id}
              c={c}
              x={route[i + 1][0]}
              y={route[i + 1][1]}
              k={k}
              fs={fs}
              name={name}
              aria={state === 'locked' ? t('{city}: Kilitli', { city: name }) : state === 'soon' ? t('{city}: yakında', { city: name }) : name}
              on={focus === p.id}
              dim={!match(c) && focus !== p.id}
              delay={0.1 + (0.45 * i) / plan.length}
              uid={uid}
              lab={labels.get(p.id)}
              act={act}
            />
          )
        })}
        {/* Seçili durak en üstte: yakın komşusunun altında kalmaz. */}
        {marker && sel && (
          <g aria-hidden pointerEvents="none" className={styles.selection} data-still={zoom > 1.001 || undefined} style={{ transform: `translate(${marker[0]}px, ${marker[1]}px)` }}>
            <circle r={21 * k} stroke="var(--tm-paper)" strokeWidth={7 * k} />
            <circle r={21 * k} strokeWidth={3.8 * k} fill="var(--tm-gold)" fillOpacity=".3" />
          </g>
        )}
        {marker && sel && (
          <g aria-hidden pointerEvents="none" transform={`translate(${marker[0]} ${marker[1]}) scale(${k * 1.12})`}>
            <Stamp state={sel.state} full={full(sel)} on uid={uid} />
          </g>
        )}
      </svg>
      {!still && current && <Traveller path={current} x={view.x} y={view.y} u={u} size={k / u}><Vehicle /></Traveller>}
      {card && at && sel?.raw && at.x > 0 && at.x < 1 && at.y > 0 && at.y < 1 && (
        <div className={styles.postcard} data-below={at.y < 0.46 || undefined} aria-hidden style={{ '--x': `${at.x * 100}%`, '--y': `${at.y * 100}%` } as React.CSSProperties}>
          <span key={sel.p.id} data-shut={!big(sel) || undefined} style={{ backgroundImage: `url(${cityThumb(sel.raw.id)})` }} />
          <b>{nameOf(sel)}</b>
          <small>{lng === 'en' ? sel.p.countryEn : sel.p.country}</small>
        </div>
      )}
      <div className={styles.zoom} data-corner={map.corner}>
        <button type="button" data-zoom="in" aria-label={t('Yakınlaştır')} disabled={zoom >= MAX_ZOOM - 0.01} onClick={() => zoomTo(zoom * 1.6, at && zoom < 1.01 ? [at.x, at.y] : undefined)}>
          <svg viewBox="0 0 20 20" aria-hidden><path d="M4 10h12M10 4v12" /></svg>
        </button>
        <button type="button" data-zoom="out" aria-label={t('Uzaklaştır')} disabled={zoom <= 1.001} onClick={() => zoomTo(zoom < 1.7 ? 1 : zoom / 1.6)}>
          <svg viewBox="0 0 20 20" aria-hidden><path d="M4 10h12" /></svg>
        </button>
      </div>
    </>
  )
}
