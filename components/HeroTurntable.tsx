'use client'

import { useEffect, useRef } from 'react'
import { kitKey, type Kit } from '@/game/accessories'
import type { CharacterId } from '@/game/characters'
import { drawHero } from '@/game/heroDraw'
import { drawHeroTurn } from '@/game/heroTurn'
import { demoPose, newDemo, signatureOf, type DemoMode } from '@/game/stance'

interface ScarfColor {
  color: string
  shade: string
}

/** kendiliğinden dönüş hızı (radyan/sn): bir tur ~9 sn */
const SPIN = (Math.PI * 2) / 9
/** dört görüş: yan (sağa), ön, yan (sola), arka; her biri çeyrek tur */
const Q = Math.PI / 2
/** bırakınca en yakın görüşe oturan yayın sertliği (kritik sönümlü, 1/sn): ~0,7 sn'de yerine oturur */
const SETTLE = 6.5
/** sürüklemede piksel başına dönüş: önizlemenin genişliği kadar sürükleme ~1 tur */
const DRAG_TURN = Math.PI * 2
/** ok tuşunun bir adımı: çeyrek tur, bir görüşten sonrakine */
const KEY_STEP = Q
/** görünen açı her görüşte biraz oyalanır, geçişte çabuk akar (geçiş sıkıştırma + çapraz geçiştir: kısa sürsün) */
const DWELL = 0.5
const shown = (a: number) => a - (DWELL / 4) * Math.sin(4 * a)
/** yan görüş komşusuna dönerken gövdenin en çok daralması (oyundaki dönüşle aynı: `TURN_K`) */
const YAW_SQUEEZE = 0.22
/** önden ve arkadan görüş geçişte bu kadar daralır (oyunda 0,8 → 1) */
const FRONT_SQUEEZE = 0.2
const smooth = (e0: number, e1: number, x: number) => {
  const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)))
  return u * u * (3 - 2 * u)
}

/**
 * Kritik sönümlü yayın kapalı biçimi: x hedefe uzaklık, v hız; dt ne olursa olsun aynı yol (kare hızından bağımsız).
 */
function springStep(x: number, v: number, w: number, dt: number): [number, number] {
  const e = Math.exp(-w * dt)
  const b = v + w * x
  return [(x + b * dt) * e, (v - w * b * dt) * e]
}

/**
 * Mağazanın döner sahnesi: karakter seçilen kombin ve görünümle canlı durur (oyundaki poz kodu: game/stance.ts) ve 360
 * derece döndürülür. Dört gerçek görüş var: yan (sağa; oyundaki çizim), ön ve arka (game/heroTurn.ts: portre yüzü, sırt
 * eşyası arkadan tam), yan (sola). Görüşler arasında kısa bir yatay sıkıştırma (en dar anda gövdenin %62'si) ve çapraz
 * geçiş olur; arkası dönükken gövde biraz koyulaşır, önü dönükken ılık ışık alır, gölge elipsi daralır, sahne tablasının
 * çivileri aynı açıyla döner. Fareyle ya da parmakla yatay sürüklenir (dikey sürükleme sayfayı kaydırır), odaktayken
 * ←/→ çeyrek tur döndürür, Home baştaki yan görünüşe döner. Bırakınca yay en yakın görüşe oturtur; `spin` açıkken yavaşça
 * kendi döner. Her şey saate bağlı; hareket azaltma seçiliyse kendiliğinden dönmez, yay beklemeden oturur.
 */
export default function HeroTurntable({ hero, kit, scarf, mode, spin, onStopSpin, label, className = '' }: { hero: CharacterId; kit: Kit; scarf: ScarfColor | null; mode: DemoMode; spin: boolean; /** ok tuşu kendiliğinden dönüşü durdurur */ onStopSpin: () => void; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  const key = kitKey(kit)
  const kitRef = useRef({ kit, scarf })
  kitRef.current = { kit, scarf }
  const wake = useRef<() => void>(() => {})
  /** dönüş durumu: açı, hız, hedef, sürükleme */
  const turn = useRef({ a: 0, v: 0, target: 0, drag: false, px: 0, pa: 0, pt: 0, spin, dirty: true })
  turn.current.spin = spin

  // dönüş kapanınca en yakın görüşe otur
  useEffect(() => {
    const s = turn.current
    if (spin && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      s.target = Math.round(s.a / Q) * Q + Q
      onStopSpin()
    }
    // (ok tuşu durdurduysa hedefi zaten koymuştur: hedef açıdan ayrıysa dokunma)
    if (!spin && !s.drag && s.target === s.a) {
      s.target = Math.round(s.a / Q) * Q
    }
    s.dirty = true
    wake.current()
  }, [spin, key, scarf?.color, scarf?.shade])

  useEffect(() => {
    const cv = ref.current
    const el = box.current
    if (!cv || !el) return
    const c = cv.getContext('2d')!
    const layer = document.createElement('canvas')
    const lc = layer.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let still = reduced.matches
    const demo = newDemo()
    const s = turn.current
    s.dirty = true
    let raf = 0
    let last = -1
    let prev = performance.now()
    let shownDeg = -1
    const t0 = prev

    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(cv.clientWidth * dpr)
      const h = Math.round(cv.clientHeight * dpr)
      if (!w || !h) return
      const dt = Math.min(0.1, Math.max(0, (now - prev) / 1000))
      prev = now
      // dönüşün adımı
      if (!s.drag) {
        if (s.spin && !still) {
          s.v = SPIN + (s.v - SPIN) * Math.exp(-3 * dt)
          s.a += s.v * dt
          s.target = s.a
        } else if (still) {
          s.a = s.target
          s.v = 0
        } else {
          const [x, v] = springStep(s.a - s.target, s.v, SETTLE, dt)
          s.a = s.target + x
          s.v = v
          if (Math.abs(x) < 1e-4 && Math.abs(v) < 1e-3) {
            s.a = s.target
            s.v = 0
          }
        }
      }
      const moving = s.drag || s.v !== 0 || s.a !== s.target
      const resized = cv.width !== w || cv.height !== h
      // dönerken her kare, dururken ~30 kare (hareket azaltmada yalnız değişince)
      if (!resized && !moving && !s.dirty && (still ? last >= 0 : now - last < 33)) return
      s.dirty = moving
      if (resized) {
        cv.width = w
        cv.height = h
      }
      last = now
      const t = still ? (mode === 'zipla' ? .48 : mode === 'dash' ? .5 : mode === 'duvar' || mode === 'selam' ? .6 : .08) : (now - t0) / 1000
      const { kit: k, scarf } = kitRef.current
      const d = demoPose(demo, mode, t, k.look?.st, k.look?.rs, signatureOf(hero), hero)
      // görünen açı → iki komşu görüş ve aralarındaki geçiş payı
      const u = shown(s.a) / Q
      const i0 = Math.floor(u)
      const f = u - i0
      const e = 1 - Math.abs(2 * f - 1)
      const sx = 1 - FRONT_SQUEEZE * e * e * (3 - 2 * e)
      // kısa çapraz geçiş: iki görüş yalnız dönüşün ortasında üst üste biner (soluk hayalet kalmaz)
      const topA = smooth(0.45, 0.57, f)
      const baseA = 1 - smooth(0.5, 0.57, f)
      const viewOf = (i: number) => ((i % 4) + 4) % 4
      /**
       * Hacimli dönüş (14 Aralık 2026, kullanıcı: karakter kâğıt gibi dönmesin, Mağaza önizlemesi de): görüş komşusuna
       * yaklaştıkça yan görüşte gövde ekseni döner (oyundaki `yaw`: öne dönerken uzak kol ve bacak öne, arkaya dönerken
       * geriye kayar), yalnız biraz daralır; önden ve arkadan görüş geçişte hafifçe daralır. Bütün gövde kâğıt gibi ezilmez.
       */
      // geçiş payı: taban görüş f büyüdükçe, üstteki görüş f küçüldükçe döner (ikisi ortada buluşur)
      const turnOf = (v: number, other: number, k: number) => {
        const amount = Math.min(1, k * 2)
        if (v === 0 || v === 2) return { yaw: (other === 1 ? 1 : -1) * amount, sx: 1 - YAW_SQUEEZE * amount }
        return { yaw: 0, sx: 1 - FRONT_SQUEEZE * amount }
      }
      // gölge ve ışık için ağırlıklı görüş: yan görüşte geniş, önde/arkada dar; arka koyu, ön ılık
      const wOf = (v: number) => (v % 2 === 0 ? 1 : 0)
      const wide = wOf(viewOf(i0)) * (1 - topA) + wOf(viewOf(i0 + 1)) * topA
      // Denetimler tuvalin dışında. Sahne daraldığında karakter tablanın üstünde ortalı kalsın.
      const size = Math.min(h * .72, w * .84)
      const ground = h * .53 + size * .46
      const cx = w / 2
      c.clearRect(0, 0, w, h)

      // sahne tablası: dönen çivileriyle derinlik ipucu
      const rx = Math.min(w * 0.46, size * 0.6)
      const ry = rx * 0.2
      const plate = c.createLinearGradient(0, ground - ry, 0, ground + ry)
      plate.addColorStop(0, '#575382')
      plate.addColorStop(.26, '#45446e')
      plate.addColorStop(1, '#252646')
      c.fillStyle = plate
      c.beginPath()
      c.ellipse(cx, ground, rx, ry, 0, 0, Math.PI * 2)
      c.fill()
      c.lineWidth = Math.max(1, dpr * 1.5)
      c.strokeStyle = 'rgba(255,213,129,0.72)'
      c.stroke()
      // tablanın ön kenarı: kalınlık
      c.fillStyle = '#171933'
      c.beginPath()
      c.ellipse(cx, ground, rx, ry, 0, 0, Math.PI)
      c.ellipse(cx, ground + ry * 0.35, rx, ry, 0, Math.PI, 0, true)
      c.fill()
      c.beginPath()
      c.ellipse(cx, ground, rx * .91, ry * .91, 0, 0, Math.PI)
      c.strokeStyle = 'rgba(255,225,155,0.5)'
      c.stroke()
      for (let i = 0; i < 12; i++) {
        const th = (i / 12) * Math.PI * 2 + s.a
        const front = Math.sin(th)
        const r = Math.max(1, dpr * (1.6 + front * 0.8))
        c.fillStyle = `rgba(255,214,150,${0.22 + 0.4 * (front * 0.5 + 0.5)})`
        c.beginPath()
        c.arc(cx + Math.cos(th) * rx * 0.82, ground + front * ry * 0.82, r, 0, Math.PI * 2)
        c.fill()
      }

      // gölge: zıplarken küçülür, önden/arkadan bakınca daralır
      // zıplayış sahnenin tepesine çarpmasın: üst payın altında yumuşakça kısılır
      const room = Math.max(1, ground - size * 1.1 - 3 * dpr)
      const lift = room * Math.tanh((d.dy * size) / room)
      c.fillStyle = `rgba(10,9,26,${0.5 - Math.min(0.25, d.dy * 0.3)})`
      c.beginPath()
      c.ellipse(cx, ground, size * 0.24 * (1 - d.dy * 0.35) * (0.72 + 0.28 * wide) * sx, size * 0.04, 0, 0, Math.PI * 2)
      c.fill()

      // Yan görünüşü doğrudan çiz. Ön/arka ışığı ve dönüş geçişi için tek tamponu yeniden kullan.
      const paint = (v: number, alpha: number) => {
        const direct = (v === 0 || v === 2) && alpha === 1
        const g = direct ? c : lc
        if (!direct) {
          if (layer.width !== w) layer.width = w
          if (layer.height !== h) layer.height = h
          g.clearRect(0, 0, w, h)
        }
        const base = v === viewOf(i0)
        const tr = turnOf(v, base ? viewOf(i0 + 1) : viewOf(i0), base ? f : 1 - f)
        const o = { moving: d.moving, flow: d.flow, sx: d.kx * tr.sx, sy: d.ky, scarf: scarf?.color, scarfS: scarf?.shade, acc: k, yaw: tr.yaw }
        if (v === 0 || v === 2) drawHero(g, hero, d.pose, cx, ground - lift, size, v === 2, t, o)
        else drawHeroTurn(g, hero, v === 1 ? 'front' : 'back', d.pose, cx, ground - lift, size, t, o)
        if (direct) return
        g.globalCompositeOperation = 'source-atop'
        g.fillStyle = v === 3 ? 'rgba(18,14,44,0.16)' : v === 1 ? 'rgba(255,222,170,0.07)' : 'rgba(0,0,0,0)'
        if (v === 1 || v === 3) g.fillRect(0, 0, w, h)
        g.globalCompositeOperation = 'source-over'
        c.globalAlpha = alpha
        c.drawImage(layer, 0, 0)
        c.globalAlpha = 1
      }
      if (baseA > 0.001) paint(viewOf(i0), baseA)
      if (topA > 0.001) paint(viewOf(i0 + 1), topA)

      // erişilebilirlik: kaydırıcının değeri (yalnız değişince)
      const deg = Math.round((((-s.a * 180) / Math.PI) % 360 + 360) % 360) % 360
      if (deg !== shownDeg) {
        shownDeg = deg
        el.setAttribute('aria-valuenow', String(deg))
        el.setAttribute('aria-valuetext', `${deg}°`)
      }
    }
    const frame = (now: number) => {
      raf = still ? 0 : requestAnimationFrame(frame)
      draw(now)
    }
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const motion = () => {
      still = reduced.matches
      s.dirty = true
      wake.current()
    }
    const resize = new ResizeObserver(wake.current)
    resize.observe(cv)
    reduced.addListener(motion)
    frame(prev)
    return () => {
      wake.current = () => {}
      cancelAnimationFrame(raf)
      reduced.removeListener(motion)
      resize.disconnect()
    }
  }, [hero, mode])

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    const s = turn.current
    s.drag = true
    s.px = e.clientX
    s.pa = s.a
    s.pt = performance.now()
    s.v = 0
    s.dirty = true
    wake.current()
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    const s = turn.current
    if (!s.drag) return
    const wdt = Math.max(120, box.current?.clientWidth ?? 240)
    const now = performance.now()
    const a = s.pa - ((e.clientX - s.px) / wdt) * DRAG_TURN
    const dt = Math.max(0.001, (now - s.pt) / 1000)
    // bırakma hızı: son hareketlerin yumuşatılmış ortalaması
    s.v = s.v * 0.6 + ((a - s.a) / dt) * 0.4
    s.a = a
    s.pt = now
    s.dirty = true
    wake.current()
  }
  const onUp = () => {
    const s = turn.current
    if (!s.drag) return
    s.drag = false
    // durmuş parmak fırlatmaz
    if (performance.now() - s.pt > 90) s.v = 0
    s.v = Math.max(-12, Math.min(12, s.v))
    s.target = Math.round((s.a + s.v * 0.18) / Q) * Q
    s.dirty = true
    wake.current()
  }
  const onKey = (e: React.KeyboardEvent) => {
    const s = turn.current
    const dir = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
    if (dir) {
      // bir basış çeyrek tur: sonraki görüşe yayla döner; basılı tutunca döner durur
      e.preventDefault()
      e.stopPropagation()
      const from = s.spin ? s.a : s.target
      const next = Math.round(from / Q) * Q + dir * KEY_STEP
      if (Math.abs(next - s.a) <= KEY_STEP * 1.5) s.target = next
      if (s.spin) {
        s.v = 0
        s.spin = false
        onStopSpin()
      }
    } else if (e.key === 'Home') {
      e.preventDefault()
      s.target = Math.round(s.a / (Math.PI * 2)) * Math.PI * 2
    } else return
    s.dirty = true
    wake.current()
  }

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={0}
      aria-valuetext="0°"
      data-turn
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onKeyDown={onKey}
      className={`cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-gold ${className}`}
    >
      <canvas ref={ref} className="pointer-events-none block h-full w-full" aria-hidden />
    </div>
  )
}
