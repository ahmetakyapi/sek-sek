'use client'

import { animatePreview } from './menuCanvas'
import { useEffect, useRef } from 'react'
import { kitKey, type Kit } from '@/game/accessories'
import type { CharacterId } from '@/game/characters'
import { drawHero, newPose } from '@/game/heroDraw'
import { idlePose, signatureOf } from '@/game/stance'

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

/**
 * Yolcu seçicinin canlı küçük figürü: oyundaki çizim ve bekleme kodu (nefes, göz kırpma, imza hareketi: Lina keman çalar, Teo
 * fotoğraf çeker). `hop` değişince (seçilince) küçük bir zıplama ve dönüş; `locked` silüet çizer (renksiz, kıpırtısız).
 * Hareketi azalt açıkken tek kare: durgun bekleme pozu. Saniyede ~30 kare yeter; görünmüyorsa (boyutsuz) çizmez.
 */
/** kartlar aynı anda aynı hareketi yapmasın: yolcuya göre kayık saat (sn) */
const OFFSET: Record<CharacterId, number> = { uktun: 6.1, memo: 2.2, lina: 0, teo: 4.8, defne: 1.3, ayaz: 3.6, lale: 5.4 }

export default function HeroMini({ id, scarf, kit, locked = false, hop = 0, className = '' }: { id: CharacterId; scarf?: ScarfColor | null; kit?: Kit; locked?: boolean; hop?: number; className?: string }) {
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
    const sig = signatureOf(id)
    // kartlar aynı anda aynı hareketi yapmasın: yolcuya göre kayık saat
    const offset = OFFSET[id]
    return animatePreview(cv, (c, w, h, elapsed, now, still) => {
      const hopping = !still && hopAt.current >= 0 && now - hopAt.current < HOP * 1000
      const t = still ? 0.3 : elapsed + offset
      // bekleme: imza hareketi olan yolcu döngünün başında onu yapar, öbürleri duruşun küçük hareketlerini
      idlePose(pose, undefined, still ? 0 : 3 + (t % LOOP), t, sig)
      let dy = 0
      let sx = 1
      if (hopping) {
        const u = (now - hopAt.current) / (HOP * 1000)
        dy = Math.sin(Math.PI * u) * 0.16 * h
        sx = Math.cos(Math.PI * 2 * u)
        pose.mood = 'happy'
      }
      // yumuşak temas gölgesi figürden ayrı: zıplarken yerde kalır
      const size = h * 0.84
      drawHero(c, id, pose, w * 0.44, h * 0.95 - dy, size, false, t, { moving: false, sx: Math.abs(sx) < 0.08 ? 0.08 : sx, scarf: color, scarfS: shade, acc: kitRef.current })
      if (locked) {
        c.globalCompositeOperation = 'source-atop'
        c.fillStyle = SHADOW
        c.fillRect(0, 0, w, h)
        c.globalCompositeOperation = 'source-over'
      }
    }, locked)
  }, [id, locked, color, shade, key])

  return <canvas ref={ref} className={className} aria-hidden />
}
