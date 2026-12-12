'use client'

import { animatePreview } from './menuCanvas'
import { useEffect, useRef, useState } from 'react'
import { BOSSES, makeBoss } from '@/game/boss'
import { bossArt } from '@/game/paintings'
import { drawBoss } from '@/game/bossDraw'
import { drawChaseDog } from '@/game/enemyDraw'
import type { CityKey } from '@/game/types'

/** Tuvali cihaz çözünürlüğünde kurar ve her karede çizim işlevini çağırır. */
function useCanvasLoop(draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void, deps: unknown[], locked = false) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    return animatePreview(cv, draw, locked, 3)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

/** Kilitli kartlar resmi indirmez. Bağlantı yoksa aynı boss'un yerel çizimi görünür. */
export function BossFigure({ city, className = '', concealed }: { city: CityKey; className?: string; concealed?: boolean }) {
  const [failed, setFailed] = useState<CityKey>()
  if (concealed || failed === city) return <BossSilhouette city={city} className={className} />
  return (
    <img
      key={city}
      alt=""
      src={`/resimler/${bossArt(city)}.webp`}
      width={256}
      height={256}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(city)}
      className={`rounded-[22%] object-cover ring-1 ring-gold/40 ${className}`}
    />
  )
}

function BossSilhouette({ city, className }: { city: CityKey; className: string }) {
  const ref = useCanvasLoop(
    (c, w, h, t) => {
      const def = BOSSES[city]
      const b = makeBoss(def, 0, 0, 0, 100)
      b.state = 'move'
      b.hidden = false
      b.dir = -1
      b.t = t
      const sc = Math.min((w * 0.5) / def.w, (h * 0.52) / def.h)
      c.fillStyle = 'rgba(18,12,26,0.35)'
      c.beginPath()
      c.ellipse(w / 2, h * 0.9, def.w * sc * 0.55, h * 0.04, 0, 0, Math.PI * 2)
      c.fill()
      drawBoss(c, city, b, w / 2, h * 0.8, sc, t, false, true)
    },
    [city],
    true,
  )
  return <canvas ref={ref} className={className} aria-hidden />
}

/** Kovalamaca'nın Kangal'ı: dörtnala koşu döngüsü (Modlar kartı) */
export function DogFigure({ className = '' }: { className?: string }) {
  const ref = useCanvasLoop((c, w, h, t) => {
    const sc = Math.min((w * 0.8) / 26, (h * 0.8) / 18)
    c.fillStyle = 'rgba(18,12,26,0.35)'
    c.beginPath()
    c.ellipse(w / 2, h * 0.9, 11 * sc, h * 0.04, 0, 0, Math.PI * 2)
    c.fill()
    drawChaseDog(c, w / 2, h * 0.9, sc, t, false, 'run')
  }, [])
  return <canvas ref={ref} className={className} aria-hidden />
}
