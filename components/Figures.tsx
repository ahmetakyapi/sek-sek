'use client'

import { animatePreview } from './menuCanvas'
import { useEffect, useRef } from 'react'
import { BOSSES, makeBoss } from '@/game/boss'
import { drawBoss } from '@/game/bossDraw'
import { drawChaseDog } from '@/game/enemyDraw'
import type { CityKey } from '@/game/types'

/** Tuvali cihaz çözünürlüğünde kurar ve her karede çizim işlevini çağırır. */
function useCanvasLoop(draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    return animatePreview(cv, draw, false, 3)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

/** Şehrin boss’u: bölüm kartında küçük, hareketli tanıtım. */
export function BossFigure({ city, className = '' }: { city: CityKey; className?: string }) {
  const ref = useCanvasLoop(
    (c, w, h, t) => {
      const def = BOSSES[city]
      const b = makeBoss(def, 0, 0, 0, 100)
      b.state = 'move'
      b.hidden = false
      b.dir = -1
      b.t = t
      const sc = Math.min((w * 0.8) / (def.w * 1.3), (h * 0.78) / (def.h * 1.3))
      c.fillStyle = 'rgba(18,12,26,0.35)'
      c.beginPath()
      c.ellipse(w / 2, h * 0.9, def.w * sc * 0.55, h * 0.04, 0, 0, Math.PI * 2)
      c.fill()
      drawBoss(c, city, b, w / 2, h * 0.9 - Math.abs(Math.sin(t * 2.2)) * h * 0.03, sc, t)
    },
    [city],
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
