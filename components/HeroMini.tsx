'use client'

import { animatePreview } from './menuCanvas'
import { useEffect, useRef } from 'react'
import { kitKey, type Kit } from '@/game/accessories'
import type { CharacterId } from '@/game/characters'
import { drawHero, drawTrickProp, newPose } from '@/game/heroDraw'
import { TRICK_T, moveStyle, newTrick, trickInto, type Trick } from '@/game/heroMoves'
import { newChain } from '@/game/turnChain'
import { danceInto, danceMoment, danceYaw, isDance, newFront } from '@/game/dances'
import { MENU_STANCE, idlePose, signatureOf } from '@/game/stance'

interface ScarfColor {
  color: string
  shade: string
}

/** imza hareketinin döngüsü (sn): bekleme pozunun ilk dilimi imza hareketidir (stance.ts: 3 sn sonra, 6,6 sn'lik dilim) */
const LOOP = 9.6
/** seçilince küçük zıplama ve bir tur dönüş (sn) */
const HOP = 0.55
/** silüet rengi (kilitli yolcu) */
const SHADOW = '#1d1828'
/** gösterinin döngüdeki yeri (sn): imza hareketinden (en uzunu 4,8 sn) sonra */
const TRICK_AT = 6.2
/** gösteride figürün tuvaldeki boyu (tuval yüksekliğinin oranı): üstte takla ve zıplayış payı */
const ROOMY = 0.6
/** izlerin renkleri: Defne'nin baharatı, Lale'nin boyası */
const SPICE = ['#c8321e', '#e0a526', '#7c9a3c']
const PAINT = ['#e2574c', '#3f8fd2', '#f0c23a', '#5fb27a']

/**
 * Yolcu seçicinin canlı küçük figürü: oyundaki çizim ve bekleme kodu (nefes, göz kırpma, imza hareketi: Lina keman çalar, Teo
 * fotoğraf çeker). `hop` değişince (seçilince) küçük bir zıplama ve dönüş; `locked` silüet çizer (renksiz, kıpırtısız).
 * Hareketi azalt açıkken tek kare: durgun bekleme pozu. Saniyede ~30 kare yeter; görünmüyorsa (boyutsuz) çizmez.
 */
/** kartlar aynı anda aynı hareketi yapmasın: yolcuya göre kayık saat (sn) */
const OFFSET: Record<CharacterId, number> = { uktun: 6.1, memo: 2.2, lina: 0, teo: 4.8, defne: 1.3, ayaz: 3.6, lale: 5.4 }

/**
 * `tricks`: kapaktaki gösteri. Figür tuvalde daha küçük durur (üstte pay) ve döngüde bir kez yolcunun kendi hamlesini yapar
 * (heroMoves `trickInto`: Lina takla, Teo omuz hamlesi, Ayaz horon sekmesi, Uktun harita ve pusula gülü, Memo zıplayarak
 * özçekim, Defne künefe çevirme, Lale boya yayı; eşya heroDraw `drawTrickProp`); Defne baharat, Lale boya, Ayaz yay izi bırakır.
 */
export default function HeroMini({ id, scarf, kit, locked = false, hop = 0, tricks = false, dancing = false, className = '' }: { id: CharacterId; scarf?: ScarfColor | null; kit?: Kit; locked?: boolean; hop?: number; tricks?: boolean; /** önden, yolcunun seçtiği dans (bölüm sonu) */ dancing?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const kitRef = useRef(kit)
  kitRef.current = kit
  const hopAt = useRef(-1)
  const key = kit ? kitKey(kit) : ''
  const color = scarf?.color
  const shade = scarf?.shade

  useEffect(() => {
    if (hop) hopAt.current = performance.now()
  }, [hop])

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const pose = newPose()
    const front = newFront()
    const tmp = newPose()
    const trick = newTrick()
    // kapaktaki figür üç çeyrek durur: baş en çok, göğüs az, kalça neredeyse hiç dönmez (ayaklar üst üste binmez); imza
    // hareketinde ve gösteride yana döner (eşya yan görünüşe göre yerleşir)
    const turn = newChain()
    const trail = moveStyle(id).trail
    const sig = signatureOf(id)
    // kartlar aynı anda aynı hareketi yapmasın: yolcuya göre kayık saat
    const offset = OFFSET[id]
    return animatePreview(cv, (c, w, h, elapsed, now, still) => {
      const hopping = !still && hopAt.current >= 0 && now - hopAt.current < HOP * 1000
      const t = still ? 0.3 : elapsed + offset
      // bekleme: imza hareketi olan yolcu döngünün başında onu yapar, öbürleri duruşun küçük hareketlerini
      idlePose(pose, kitRef.current?.look?.st ?? MENU_STANCE[id], still ? 0 : 3 + (t % LOOP), t, sig)
      const dn = kitRef.current?.look?.dn
      const own = isDance(dn) ? dn : 'ters'
      const dt = still ? danceMoment(own) : elapsed
      if (dancing) danceInto(pose, front, own, dt)
      const size = dancing ? Math.min(h * 0.92, w * 1.36) : h * (tricks ? ROOMY : 0.84)
      const base = h - h * 0.05 * (size / (h * 0.84))
      const body = tricks && !still ? trickInto(id, (t % LOOP) - TRICK_AT, pose, tmp, trick) : pose
      // gösteri öncesi ve sonrası yumuşak dönüş
      const tt = (t % LOOP) - TRICK_AT
      const near = Math.max(0, Math.min(1, (tt + 0.35) / 0.3, (TRICK_T + 0.35 - tt) / 0.3))
      const trickTurn = near * near * (3 - 2 * near)
      const yaw = dancing ? danceYaw(own, dt) : tricks ? (still ? 1 : 1 - trickTurn) : 0
      turn.ay = (dancing ? 1 : 0.3) * yaw
      turn.hy = 0.42 * yaw
      turn.py = 0.08 * yaw
      let dy = tricks && !still ? trick.dy * size : 0
      let sx = 1
      if (hopping) {
        const u = (now - hopAt.current) / (HOP * 1000)
        dy = Math.sin(Math.PI * u) * 0.16 * h
        sx = Math.cos(Math.PI * 2 * u)
        body.mood = 'happy'
      }
      const x = tricks ? w * 0.5 + trick.dx * size : w * (dancing ? 0.5 : 0.44)
      const show = tricks && !still
      if (show && trail) drawTrail(c, trail, x, base, size, trick, t)
      if (show) drawTrickProp(c, trick, body, x, base - dy, size, 'back')
      c.save()
      if (trick.rot && tricks && !still) {
        // takla: gövdenin ortası çevresinde (oyundaki gibi)
        const py = base - dy - size * 0.5
        c.translate(x, py)
        c.rotate(trick.rot)
        c.translate(-x, -py)
      }
      drawHero(c, id, body, x, base - dy, size, false, t, { moving: false, sx: Math.abs(sx) < 0.08 ? 0.08 : sx, scarf: color, scarfS: shade, acc: kitRef.current, yaw: turn.ay, chain: tricks ? turn : undefined, flow: trick.rot ? 1 : 0 })
      c.restore()
      if (show) drawTrickProp(c, trick, body, x, base - dy, size, 'front')
      if (locked) {
        c.globalCompositeOperation = 'source-atop'
        c.fillStyle = SHADOW
        c.fillRect(0, 0, w, h)
        c.globalCompositeOperation = 'source-over'
      }
    }, locked)
  }, [id, locked, color, shade, key, tricks, dancing])

  return <canvas ref={ref} className={className} aria-hidden />
}

/** gösterinin izi: Ayaz'ın altında iki yay çizgisi, Defne'den savrulan baharat, Lale'nin inişinde boya damlaları */
function drawTrail(c: CanvasRenderingContext2D, trail: NonNullable<ReturnType<typeof moveStyle>['trail']>, x: number, base: number, size: number, k: Trick, t: number) {
  const s = size / 100
  c.save()
  if (trail === 'bow' && k.air > 0.05) {
    c.globalAlpha = Math.min(1, k.air * 1.4) * 0.7
    c.strokeStyle = '#fff1cf'
    c.lineWidth = 2.2 * s
    c.lineCap = 'round'
    for (const r of [14, 22]) {
      c.beginPath()
      c.arc(x, base - k.dy * size + r * s * 0.2, r * s, Math.PI * 0.2, Math.PI * 0.8)
      c.stroke()
    }
  } else if (trail === 'spice' && k.air > 0.05) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39 + t * 0.6
      const r = (18 + ((i * 7) % 13)) * s * (0.6 + k.air * 0.6)
      c.globalAlpha = k.air * 0.9
      c.fillStyle = SPICE[i % SPICE.length]
      c.beginPath()
      c.arc(x + Math.cos(a) * r, base - k.dy * size - 30 * s + Math.sin(a) * r * 0.7, (1.6 + (i % 3) * 0.5) * s, 0, Math.PI * 2)
      c.fill()
    }
  } else if (trail === 'paint' && k.land > 0) {
    const u = 1 - k.land
    for (let i = 0; i < 6; i++) {
      const dir = (i - 2.5) / 2.5
      c.globalAlpha = Math.min(1, k.land * 1.6)
      c.fillStyle = PAINT[i % PAINT.length]
      c.beginPath()
      c.ellipse(x + dir * (10 + 26 * u) * s, base - (Math.sin(Math.PI * Math.min(1, u * 1.4)) * 16 - 1) * s, (2.6 - Math.abs(dir)) * s, (1.8 - Math.abs(dir) * 0.6) * s, 0, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.restore()
}
