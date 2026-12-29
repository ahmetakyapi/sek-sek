'use client'

import { useLayoutEffect, useRef } from 'react'
import { kitKey, type Kit } from '@/game/accessories'
import type { CharacterId } from '@/game/characters'
import { danceInto, danceMoment, newFront, type DanceId } from '@/game/dances'
import { drawHero, gaitInto, newPose } from '@/game/heroDraw'
import { idlePose, stanceMoment } from '@/game/stance'
import { drawWhenIdle, onScreen } from './idleDraw'

interface ScarfColor {
  color: string
  shade: string
}

/** en çok bu kadar kare önbellekte kalır (en eskisi düşer) */
const CACHE_MAX = 160
const frames = new Map<string, HTMLCanvasElement>()
const pose = newPose()
const front = newFront()

/**
 * Küçük, tam boy, önden duran karakter (oyundaki çizim, `yaw` 1): üst ve alt rengi birlikte görünür. Tek kare çizilir ve önbelleğe
 * alınır (aynı kılık, atkı ve boyutta yeniden çizilmez); canlı döngü yok, bu yüzden kart ızgarasında ağır değil.
 * `stance` / `run`: duruş ve koşu tarzı kartı; figür yandan, o duruşun ya da adımın en okunur anında çizilir.
 */
export default function FigureThumb({ id, kit, scarf, stance, run, dance, className = '' }: { id: CharacterId; kit: Kit; scarf?: ScarfColor | null; stance?: string; run?: string; dance?: DanceId; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const key = `${id}|${kitKey(kit)}|${scarf?.color ?? ''}|${scarf?.shade ?? ''}|${stance ?? ''}|${run ?? ''}|${dance ?? ''}`
  useLayoutEffect(() => {
    const cv = ref.current
    if (!cv) return
    let drawn = false
    const paint = () => {
      if (drawn) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(cv.clientWidth * dpr)
      const h = Math.round(cv.clientHeight * dpr)
      if (!w || !h) return
      cv.width = w
      cv.height = h
      drawn = true
      const c = cv.getContext('2d')!
      const k = `${key}|${w}x${h}`
      let hit = frames.get(k)
      if (hit) {
        frames.delete(k)
        frames.set(k, hit)
      } else {
        hit = document.createElement('canvas')
        hit.width = w
        hit.height = h
        const look = { acc: kit, scarf: scarf?.color, scarfS: scarf?.shade }
        const hc = hit.getContext('2d')!
        if (stance || run) {
          if (run) gaitInto(pose, 0.3, 1, run)
          else idlePose(pose, stance, stanceMoment(stance!), 0.4)
          drawHero(hc, id, pose, w * 0.5, h * 0.97, Math.min(h * 0.88, w * 1.5), false, 0.3, { ...look, moving: !!run, flow: run ? 0.7 : 0 })
        } else {
          idlePose(pose, undefined, 0, 0)
          if (dance) danceInto(pose, front, dance, danceMoment(dance))
          drawHero(hc, id, pose, w / 2, h * 0.985, Math.min(h * (dance ? 0.88 : 0.94), w * (dance ? 1.36 : 1.7)), false, 0, { ...look, yaw: 1 })
        }
        pose.front = undefined
        frames.set(k, hit)
        while (frames.size > CACHE_MAX) frames.delete(frames.keys().next().value!)
      }
      c.drawImage(hit, 0, 0)
    }
    if (onScreen(cv)) return paint()
    // görünmeyen kart sırada bekler; önce görünürse hemen çizilir
    const cancel = drawWhenIdle(paint)
    const seen = new IntersectionObserver((e) => e[e.length - 1].isIntersecting && paint())
    seen.observe(cv)
    return () => {
      cancel()
      seen.disconnect()
    }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={className} aria-hidden />
}
