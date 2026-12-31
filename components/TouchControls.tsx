'use client'

import { useT } from '@/lib/i18n'
import { useEffect, useRef, useState } from 'react'
import type { InputManager } from '@/game/input'
import { haptic } from '@/components/ui'
import { spotStyle, usePlace, type TouchKind } from '@/lib/touchPlace'
import styles from './TouchControls.module.css'

type Kind = TouchKind

/** ZIPLA ve DASH dairesinin yüzü (oyunda ve Düğmeleri Yerleştir'de aynı) */
export function ButtonFace({ kind, focus = false }: { kind: Kind; focus?: boolean }) {
  const t = useT()
  return (
    <span className={`${styles.face} ${focus ? 'tut-focus' : ''}`}>
      {kind === 'dash' ? (
        <svg viewBox="0 0 36 28" aria-hidden fill="currentColor">
          <path d="M8 3h7l10 11-10 11H8l10-11ZM20 3h6l10 11-10 11h-6l10-11Z" />
          <path d="M4 10h5M1 15h11m-6 5h2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.3" />
        </svg>
      ) : (
        <svg viewBox="0 0 36 34" aria-hidden fill="currentColor">
          <path d="M17 2q1-1 2 0l14 15q1 2-1 2l-10-4v13q0 2-2 2h-4q-2 0-2-2V15L4 19q-2 0-1-2Z" />
          <path d="M8 22v5m20-5v5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4" />
        </svg>
      )}
      {kind === 'dash' ? t('DASH') : t('ZIPLA')}
    </span>
  )
}

/**
 * Sol yarıda yüzen joystick, sağda DASH ve ZIPLA.
 * - Joystick başparmağın indiği yerde açılır; parmak çemberin dışına taşınca merkez peşinden gelir (yön değiştirmek için
 *   parmağı geri taşımak gerekmez). Dört yön gösterilir: halat, yüzme ve tek yönlü platformdan iniş için yukarı/aşağı.
 * - Sağ yarının alt kısmı bütünüyle ZIPLA'dır (DASH dairesi hariç): başparmak tam daireye denk gelmese de zıplanır.
 *   Başparmak ZIPLA'dan DASH'a kayınca kaldırmadan geçiş olur.
 */
export default function TouchControls({ input, big = false, canDash = true, focus = null }: { input: InputManager; big?: boolean; canDash?: boolean; focus?: 'stick' | 'jump' | 'dash' | null }) {
  const place = usePlace()
  const [pressed, setPressed] = useState({ jump: false, dash: false })
  const fingers = useRef(new Map<number, Kind>())
  const dial = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLSpanElement>(null)
  const stick = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null)

  // Merkez, yön ve tutamak aynı olayda güncellenir. Sürükleme sırasında React çizimi gerekmez.
  const move = (e: React.PointerEvent) => {
    const origin = stick.current
    const ring = dial.current
    if (!origin || e.pointerId !== origin.id || !ring || !knob.current) return
    // travel radius follows the drawn ring (120px -> 46, big 140px -> 56, short landscape 88px -> 30)
    const half = ring.offsetWidth / 2
    const R = half - 14
    let dx = e.clientX - origin.x
    let dy = e.clientY - origin.y
    const len = Math.hypot(dx, dy)
    if (len > R) {
      dx *= R / len
      dy *= R / len
      origin.x = e.clientX - dx
      origin.y = e.clientY - dy
    }
    const x = dx / R
    const y = dy / R
    input.touch.x = x
    input.touch.y = y
    ring.style.transform = `translate3d(${origin.x - origin.left - half}px, ${origin.y - origin.top - half}px, 0)`
    knob.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`

    // game/input.ts ile aynı basma ve bırakma eşikleri
    const last = ring.dataset.x
    const dir = x < (last === 'left' ? -0.18 : -0.28) ? 'left' : x > (last === 'right' ? 0.18 : 0.28) ? 'right' : ''
    const vertical = y < -0.5 ? 'up' : y > 0.72 && Math.abs(x) < y * 0.7 ? 'down' : ''
    if (dir !== last) ring.dataset.x = dir
    if (vertical !== ring.dataset.y) ring.dataset.y = vertical
  }

  const end = (e?: React.PointerEvent) => {
    if (e && e.pointerId !== stick.current?.id) return
    stick.current = null
    input.touch.x = 0
    input.touch.y = 0
    const ring = dial.current
    if (ring) {
      delete ring.dataset.held
      delete ring.dataset.x
      delete ring.dataset.y
      ring.style.transform = ''
    }
    if (knob.current) knob.current.style.transform = ''
  }

  // Uygulama arka plana alınırsa tarayıcı parmakların kalkışını bildirmeyebilir.
  useEffect(() => {
    const reset = () => {
      end()
      fingers.current.clear()
      input.releaseJump()
      input.releaseDash()
    }
    const cancel = () => {
      reset()
      setPressed({ jump: false, dash: false })
    }
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', cancel)
    return () => {
      window.removeEventListener('blur', cancel)
      document.removeEventListener('visibilitychange', cancel)
      reset()
    }
  }, [input])

  const block = (e: React.SyntheticEvent) => e.preventDefault()

  // her parmak hangi tuşta: başparmak ZIPLA'dan DASH'a kayınca kaldırmadan geçiş olur
  const sync = (fresh?: Kind) => {
    const on = [...fingers.current.values()]
    const jump = on.includes('jump')
    const dash = on.includes('dash')
    // basış parmakta hissedilir (kısa tık; Ayarlar'daki titreşim yoğunluğuna uyar)
    if (fresh || (jump && !input.touch.jump) || (dash && !input.touch.dash)) haptic(6)
    // her yeni parmak yeni basıştır: sağ yarıda duran bir parmak ya da avuç öbürünün vuruşunu yutmaz
    if (fresh === 'jump' || (jump && !input.touch.jump)) input.pressJump()
    if (!jump && input.touch.jump) input.releaseJump()
    if (fresh === 'dash' || (dash && !input.touch.dash)) input.pressDash()
    if (!dash && input.touch.dash) input.releaseDash()
    setPressed((p) => (p.jump === jump && p.dash === dash ? p : { jump, dash }))
  }
  const lift = (e: React.PointerEvent) => {
    if (fingers.current.delete(e.pointerId)) sync()
  }

  const btn = (kind: Kind) => ({
    'data-btn': kind,
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      fingers.current.set(e.pointerId, kind)
      sync(kind)
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!fingers.current.has(e.pointerId)) return
      const over = (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-btn]') as HTMLElement | null)?.dataset.btn as Kind | undefined
      if (over && over !== fingers.current.get(e.pointerId)) {
        fingers.current.set(e.pointerId, over)
        sync()
      }
    },
    onPointerUp: lift,
    onPointerCancel: lift,
    onLostPointerCapture: lift,
    onContextMenu: block,
  })

  const t = useT()
  return (
    <div className={`touch-layer ${styles.controls}`} data-big={big} onContextMenu={block}>
      <div
        className={styles.zone}
        aria-hidden
        onPointerDown={(e) => {
          // son inen parmak çemberi devralır: ekranda unutulan parmak yürüyüşü kilitlemez
          if (!dial.current) return
          end()
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
          const { left, top } = e.currentTarget.getBoundingClientRect()
          stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left, top }
          dial.current.dataset.held = ''
          move(e)
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      >
        <div ref={dial} data-dial className={`${styles.dial} ${focus === 'stick' ? 'tut-focus' : ''}`}>
          <svg viewBox="0 0 120 120" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="60" cy="60" r="39" stroke="currentColor" opacity=".23" strokeDasharray="1 8.42" />
            <path className={styles.left} d="m18 52-8 8 8 8" />
            <path className={styles.right} d="m102 52 8 8-8 8" />
            <path className={styles.up} d="m53 17 7-7 7 7" />
            <path className={styles.down} d="m53 103 7 7 7-7" />
          </svg>
          <span ref={knob} className={styles.knob} />
        </div>
      </div>

      {/* Sağ yarının alt kısmı da zıplatır. Tuşların dairesel alanları bu bölgenin önündedir. */}
      <div className={styles.jumpZone} aria-hidden {...btn('jump')} />
      <div className={styles.actions}>
        <button type="button" aria-label={t('Dash')} aria-pressed={pressed.dash} data-ready={canDash} className={styles.dash} style={spotStyle(place.dash)} {...btn('dash')}>
          <ButtonFace kind="dash" focus={focus === 'dash'} />
        </button>
        <button type="button" aria-label={t('Zıpla')} aria-pressed={pressed.jump} className={styles.jump} style={spotStyle(place.jump)} {...btn('jump')}>
          <ButtonFace kind="jump" focus={focus === 'jump'} />
        </button>
      </div>
    </div>
  )
}
