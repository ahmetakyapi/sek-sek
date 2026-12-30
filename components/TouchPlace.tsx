'use client'

import { useEffect, useRef, useState } from 'react'
import BtnIcon from '@/components/BtnIcon'
import { ButtonFace } from '@/components/TouchControls'
import { haptic } from '@/components/ui'
import { useT } from '@/lib/i18n'
import { HOME, SIZE, collide, savePlace, spotStyle, usePlace, type Place, type Spot, type TouchKind } from '@/lib/touchPlace'
import styles from './TouchControls.module.css'

const KINDS: TouchKind[] = ['dash', 'jump']
/** sol baştaki bu pay joystick'indir (`.placeArea` aynı yerden başlar) */
const LEFT = 0.42

/** Düğmeleri Yerleştir: ZIPLA ve DASH sürüklenir, seçilenin boyu kaydırıcıyla değişir. Joystick'in sağında, göstergelerin altında ve üst üste binmeden durur. */
export default function TouchPlace({ big, onClose }: { big: boolean; onClose: () => void }) {
  const t = useT()
  const saved = usePlace()
  const [place, setPlace] = useState<Place>(saved)
  const [picked, setPicked] = useState<TouchKind>('dash')
  const root = useRef<HTMLDivElement>(null)
  const btns = useRef<Record<TouchKind, HTMLButtonElement | null>>({ jump: null, dash: null })
  const drag = useRef<{ id: number; x: number; y: number; from: Spot } | null>(null)

  // telefon döndürülünce o yönün kendi yerleşimi gelir
  const [seen, setSeen] = useState(saved)
  if (seen !== saved) {
    setSeen(saved)
    setPlace(saved)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  /** düğmenin verilen yerdeki dairesi (px); varsayılan yeri DOM'dan okunur */
  const circle = (kind: TouchKind, s: Spot) => {
    const box = root.current!.getBoundingClientRect()
    const el = btns.current[kind]!
    const parent = el.offsetParent as HTMLElement
    const p = parent.getBoundingClientRect()
    return { x: p.left - box.left + el.offsetLeft + el.offsetWidth / 2 + s.x * box.width, y: p.top - box.top + el.offsetTop + el.offsetHeight / 2 + s.y * box.height, r: (el.offsetWidth / 2) * s.s, W: box.width, H: box.height }
  }
  /** sınırların içine çeker; öbür düğmeye binerse onun kenarından kayar, sığmıyorsa yerinde kalır */
  const tryPut = (kind: TouchKind, s: Spot) => {
    const c = circle(kind, s)
    const other = circle(kind === 'jump' ? 'dash' : 'jump', place[kind === 'jump' ? 'dash' : 'jump'])
    const top = c.H * (c.H > c.W ? 0.4 : 0.26)
    const fit = (x: number, y: number) => ({ ...c, x: Math.min(c.W - c.r - 4, Math.max(c.W * LEFT + c.r, x)), y: Math.min(c.H - c.r - 4, Math.max(top + c.r, y)) })
    let at = fit(c.x, c.y)
    if (collide(at, other)) {
      const d = Math.hypot(at.x - other.x, at.y - other.y) || 1
      const k = (at.r + other.r) / d
      at = fit(other.x + (at.x - other.x) * k, other.y + (at.y - other.y) * k)
      if (collide(at, other)) return
    }
    setPlace({ ...place, [kind]: { x: s.x + (at.x - c.x) / c.W, y: s.y + (at.y - c.y) / c.H, s: s.s } })
  }
  const nudge = (e: React.KeyboardEvent, kind: TouchKind) => {
    const d = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[e.key]
    if (!d) return
    e.preventDefault()
    e.stopPropagation()
    tryPut(kind, { ...place[kind], x: place[kind].x + d[0], y: place[kind].y + d[1] })
  }
  const moved = KINDS.some((k) => place[k].x || place[k].y || place[k].s !== 1)
  const name = (k: TouchKind) => (k === 'jump' ? t('ZIPLA') : t('DASH'))

  return (
    <div ref={root} className={`${styles.controls} ${styles.placing}`} data-big={big} role="dialog" aria-modal="true" aria-label={t('Düğmeleri Yerleştir')}>
      <div className={styles.placeArea} aria-hidden />
      <div className={`${styles.placeCard} pixel-panel no-kilim`}>
        <h2 className="font-display text-[20px] leading-tight text-cream">{t('Düğmeleri Yerleştir')}</h2>
        <p className="mt-1 text-[13px] leading-snug text-muted">{t('Düğmeyi başparmağının altına sürükle. Dik ve yatay ekran ayrı hatırlanır.')}</p>
        <label className="mt-3 grid gap-1.5 text-[13px] font-semibold text-cream">
          <span className="flex justify-between gap-2">
            {t('{ad} Boyu', { ad: name(picked) })}
            <span className="tabular-nums text-gold">{Math.round(place[picked].s * 100)}</span>
          </span>
          <input type="range" className="w-full accent-gold" min={SIZE.min} max={SIZE.max} step={SIZE.step} value={place[picked].s} onChange={(e) => tryPut(picked, { ...place[picked], s: Number(e.target.value) })} />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="pixel-btn min-h-[44px] justify-center px-2 text-[13px]" disabled={!moved} onClick={() => setPlace({ jump: HOME, dash: HOME })}>
            <BtnIcon kind="retry" />
            {t('Varsayılan')}
          </button>
          <button className="pixel-btn primary min-h-[44px] justify-center px-2 text-[14px]" autoFocus onClick={() => (savePlace(moved ? place : null), onClose())}>
            <BtnIcon kind="check" />
            {t('Kaydet')}
          </button>
        </div>
        <button className="mt-1.5 min-h-[36px] w-full text-[13px] font-semibold text-muted hover:text-cream" onClick={onClose}>
          {t('Vazgeç')}
        </button>
      </div>
      <div className={styles.actions}>
        {KINDS.map((kind) => (
          <button
            key={kind}
            ref={(el) => { btns.current[kind] = el }}
            type="button"
            aria-label={t('{ad} düğmesi, ok tuşlarıyla da taşınır', { ad: name(kind) })}
            data-picked={picked === kind}
            className={styles[kind]}
            style={spotStyle(place[kind])}
            onKeyDown={(e) => nudge(e, kind)}
            onFocus={() => setPicked(kind)}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              setPicked(kind)
              drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: place[kind] }
              haptic(6)
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || d.id !== e.pointerId || !root.current) return
              tryPut(kind, { ...d.from, x: d.from.x + (e.clientX - d.x) / root.current.clientWidth, y: d.from.y + (e.clientY - d.y) / root.current.clientHeight })
            }}
            onPointerUp={() => { drag.current = null }}
            onPointerCancel={() => { drag.current = null }}
          >
            <ButtonFace kind={kind} />
          </button>
        ))}
      </div>
    </div>
  )
}
