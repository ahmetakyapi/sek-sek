'use client'

import { useLayoutEffect, useRef } from 'react'
import { kitKey, type Kit } from '@/game/accessories'
import type { CharacterId } from '@/game/characters'
import { newPose } from '@/game/heroDraw'
import { drawHeroTurn } from '@/game/heroTurn'
import { idlePose } from '@/game/stance'

interface ScarfColor {
  color: string
  shade: string
}

/** en çok bu kadar kare önbellekte kalır (en eskisi düşer) */
const CACHE_MAX = 160
const frames = new Map<string, HTMLCanvasElement>()
const pose = newPose()

/**
 * Küçük, tam boy, önden duran karakter (oyundaki `drawHeroTurn`): üst ve alt rengi birlikte görünür. Tek kare çizilir ve önbelleğe
 * alınır (aynı kılık, atkı ve boyutta yeniden çizilmez); canlı döngü yok, bu yüzden kart ızgarasında ağır değil.
 */
export default function FigureThumb({ id, kit, scarf, className = '' }: { id: CharacterId; kit: Kit; scarf?: ScarfColor | null; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const key = `${id}|${kitKey(kit)}|${scarf?.color ?? ''}|${scarf?.shade ?? ''}`
  useLayoutEffect(() => {
    const cv = ref.current
    if (!cv) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(cv.clientWidth * dpr)
    const h = Math.round(cv.clientHeight * dpr)
    if (!w || !h) return
    cv.width = w
    cv.height = h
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
      idlePose(pose, undefined, 0, 0)
      const size = Math.min(h * 0.98, w * 1.7)
      drawHeroTurn(hit.getContext('2d')!, id, 'front', pose, w / 2, h * 0.99, size, 0, { acc: kit, scarf: scarf?.color, scarfS: scarf?.shade })
      frames.set(k, hit)
      while (frames.size > CACHE_MAX) frames.delete(frames.keys().next().value!)
    }
    c.drawImage(hit, 0, 0)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={className} aria-hidden />
}
