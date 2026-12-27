'use client'

import { useEffect, useRef } from 'react'
import { Renderer } from '@/game/render'
import { World } from '@/game/sim'
import { useLang } from '@/lib/i18n'
import { GROUND, LEFT, SCENE_COLS, termInput, termLevel, type Term } from '@/lib/glossary'

const STEP = 1 / 120
const T = 16
/** sahnenin dünya ölçüsü; daha basık kutuda fazlası üstten ve alttan kırpılır */
const VIEW_W = SCENE_COLS * T
const VIEW_H = 13 * T
/** kırpılan sahnede zeminin kutudaki yeri (üstten pay) */
const FLOOR_AT = 0.76

/**
 * Sözlük teriminin canlı sahnesi: oyunun kendi fiziği ve çizimi, tuşlara `term.play` basar, sahne `term.loop` saniyede başa döner.
 * Hareketi azalt açıkken mekaniğin göründüğü tek kare durur. Görünmüyorsa ve sekme gizliyse çizmez.
 */
export default function MechScene({ term, className = '' }: { term: Term; className?: string }) {
  const lang = useLang()
  const box = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    const el = box.current
    if (!cv || !el) return
    const renderer = new Renderer(cv, 'smooth')
    renderer.lang = lang === 'en' ? 'en' : 'tr'
    const level = termLevel(term)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let world = new World(level)
    let t = 0
    let acc = 0
    let last = performance.now()
    let raf = 0
    const aim = () => {
      renderer.photo = { x: (LEFT + SCENE_COLS / 2) * T - renderer.viewW / 2, y: (GROUND + 2) * T - renderer.viewH }
      renderer.camX = renderer.photo.x
      renderer.camY = renderer.photo.y
    }
    const start = () => {
      world = new World(level)
      t = 0
      acc = 0
      renderer.setLevel(world)
      aim()
    }
    const step = () => {
      renderer.capture(world)
      const next = t + STEP
      world.step(STEP, termInput(term, next, t))
      t = next
      for (const e of world.events) renderer.handle(e, world)
      world.events.length = 0
    }
    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      // geniş ve alçak kutuda (telefon) dünya küçülmesin: tuval kutudan uzun çizilir, zemin aynı yerde kalacak kadar kaydırılır
      const tall = Math.max(h, (w * VIEW_H) / VIEW_W)
      // yakınlık: sahnenin eni kutuyu doldurur (tuvalin dünya pikseli tam sayı cihaz pikselidir)
      const dpr = window.devicePixelRatio || 1
      const base = tall > w ? Math.min(w / (13 * T), tall / (21 * T)) : Math.min(w / (21 * T), tall / (13 * T))
      renderer.userZoom = (Math.max(1, Math.round((w * dpr) / VIEW_W)) + 0.01) / (base * dpr)
      renderer.resize(w, tall, dpr)
      cv.style.height = `${tall}px`
      const floor = tall * (1 - (2 * T) / VIEW_H)
      cv.style.top = `${tall > h ? Math.max(h - tall, Math.min(0, h * FLOOR_AT - floor)) : 0}px`
      aim()
      if (still) renderer.render(world, 0, 1, false)
    }
    start()
    if (still) while (t < term.loop * 0.4) step()
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      if (t >= term.loop) start()
      for (acc += dt; acc >= STEP; acc -= STEP) step()
      renderer.render(world, dt, acc / STEP, false)
    }
    if (!still) raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [term, lang])
  return (
    <div ref={box} className={`relative overflow-hidden bg-ink ${className}`} aria-hidden>
      <canvas ref={ref} className="absolute inset-x-0 block w-full" />
    </div>
  )
}
