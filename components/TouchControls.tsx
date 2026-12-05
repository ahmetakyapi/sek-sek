'use client'

import { useT } from '@/lib/i18n'
import { useRef, useState } from 'react'
import type { InputManager } from '@/game/input'
import { haptic } from '@/components/ui'

type Kind = 'jump' | 'dash'

/**
 * Sol yarıda yüzen joystick, sağda DASH ve ZIPLA.
 * - Joystick başparmağın indiği yerde açılır; parmak çemberin dışına taşınca merkez peşinden gelir (yön değiştirmek için
 *   parmağı geri taşımak gerekmez). Dört yön gösterilir: halat, yüzme ve tek yönlü platformdan iniş için yukarı/aşağı.
 * - Sağ yarının alt kısmı bütünüyle ZIPLA'dır (DASH dairesi hariç): başparmak tam daireye denk gelmese de zıplanır.
 *   Başparmak ZIPLA'dan DASH'a kayınca kaldırmadan geçiş olur.
 */
export default function TouchControls({ input, big = false, canDash = true, focus = null }: { input: InputManager; big?: boolean; canDash?: boolean; focus?: 'stick' | 'jump' | 'dash' | null }) {
  const [stick, setStick] = useState<{ ox: number; oy: number; x: number; y: number } | null>(null)
  const [pressed, setPressed] = useState({ jump: false, dash: false })
  const stickId = useRef<number | null>(null)
  /** joystick bölgesinin ekrandaki sol üst köşesi: parmak ekran koordinatında, çizim bölgeye göre */
  const zone = useRef({ x: 0, y: 0 })
  const R = big ? 56 : 46
  const jumpD = big ? 112 : 94
  const dashD = big ? 92 : 78

  const move = (e: React.PointerEvent, ox: number, oy: number) => {
    let dx = e.clientX - ox
    let dy = e.clientY - oy
    const len = Math.hypot(dx, dy)
    if (len > R) {
      // merkez parmağın peşinden gelir: ters yöne dönmek için parmak yalnız R kadar geri gider
      ox += dx * (1 - R / len)
      oy += dy * (1 - R / len)
      dx = (dx / len) * R
      dy = (dy / len) * R
    }
    input.touch.x = dx / R
    input.touch.y = dy / R
    setStick({ ox, oy, x: dx, y: dy })
  }

  const end = () => {
    stickId.current = null
    input.touch.x = 0
    input.touch.y = 0
    setStick(null)
  }

  const block = (e: React.SyntheticEvent) => e.preventDefault()

  // her parmak hangi tuşta: başparmak ZIPLA'dan DASH'a kayınca kaldırmadan geçiş olur
  const fingers = useRef(new Map<number, Kind>())
  const sync = () => {
    const on = [...fingers.current.values()]
    const jump = on.includes('jump')
    const dash = on.includes('dash')
    // basış parmakta hissedilir (kısa tık; Ayarlar'daki titreşim yoğunluğuna uyar)
    if ((jump && !input.touch.jump) || (dash && !input.touch.dash)) haptic(6)
    if (jump && !input.touch.jump) input.pressJump()
    if (!jump && input.touch.jump) input.releaseJump()
    if (dash && !input.touch.dash) input.pressDash()
    if (!dash && input.touch.dash) input.releaseDash()
    setPressed((p) => (p.jump === jump && p.dash === dash ? p : { jump, dash }))
  }
  const lift = (e: React.PointerEvent) => {
    fingers.current.delete(e.pointerId)
    sync()
  }

  const btn = (kind: Kind) => ({
    'data-btn': kind,
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      fingers.current.set(e.pointerId, kind)
      sync()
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

  // okların yanması girdinin eşikleriyle aynı (game/input.ts: yukarı -0,5, aşağı 0,72 ve çoğunlukla dikey)
  const dir = stick ? (stick.x < -R * 0.35 ? 'left' : stick.x > R * 0.35 ? 'right' : null) : null
  const vdir = stick ? (stick.y < -R * 0.5 ? 'up' : stick.y > R * 0.72 && Math.abs(stick.x) < stick.y * 0.7 ? 'down' : null) : null

  const t = useT()
  return (
    <div className="touch-layer pointer-events-none absolute inset-0 z-10" onContextMenu={block}>
      {/* joystick bölgesi: sol yarının alt %60'ı */}
      <div
        className="pointer-events-auto absolute bottom-0 left-0 h-[60%] w-1/2"
        onContextMenu={block}
        onPointerDown={(e) => {
          if (stickId.current !== null) return
          e.preventDefault()
          stickId.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          const r = e.currentTarget.getBoundingClientRect()
          zone.current = { x: r.left, y: r.top }
          move(e, e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (e.pointerId !== stickId.current || !stick) return
          move(e, stick.ox, stick.oy)
        }}
        onPointerUp={(e) => e.pointerId === stickId.current && end()}
        onPointerCancel={(e) => e.pointerId === stickId.current && end()}
      >
        {stick ? (
          <div className="absolute" style={{ left: stick.ox - zone.current.x - R - 14, top: stick.oy - zone.current.y - R - 14 }}>
            <div className="relative rounded-full border-2 border-white/30 bg-black/25 shadow-[inset_0_0_18px_rgba(255,255,255,0.08)]" style={{ width: (R + 14) * 2, height: (R + 14) * 2 }}>
              <span className={`absolute left-2 top-1/2 -translate-y-1/2 text-lg ${dir === 'left' ? 'text-gold' : 'text-white/35'}`}>◀</span>
              <span className={`absolute right-2 top-1/2 -translate-y-1/2 text-lg ${dir === 'right' ? 'text-gold' : 'text-white/35'}`}>▶</span>
              <span className={`absolute left-1/2 top-1 -translate-x-1/2 text-[13px] ${vdir === 'up' ? 'text-gold' : 'text-white/25'}`}>▲</span>
              <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 text-[13px] ${vdir === 'down' ? 'text-gold' : 'text-white/25'}`}>▼</span>
            </div>
            <div
              className="absolute rounded-full border-2 border-white/70 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.6),rgba(255,255,255,0.25))] shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
              style={{ width: 56, height: 56, left: R + 14 - 28 + stick.x, top: R + 14 - 28 + stick.y }}
            />
          </div>
        ) : (
          <div
            className={`absolute flex items-center justify-between rounded-full border-2 bg-black/15 px-4 text-lg text-white/35 ${focus === 'stick' ? 'tut-focus border-gold' : 'border-white/15'}`}
            style={{ width: (R + 14) * 2, height: (R + 14) * 2, left: 'max(20px, env(safe-area-inset-left))', bottom: 'max(28px, env(safe-area-inset-bottom))' }}
          >
            <span>◀</span>
            <span className="h-12 w-12 rounded-full border-2 border-white/25 bg-white/10" />
            <span>▶</span>
          </div>
        )}
      </div>

      {/* geniş zıplama bölgesi: sağ yarının alt %62'si; DASH ve ZIPLA daireleri bunun üstünde */}
      <div className="pointer-events-auto absolute bottom-0 right-0 h-[62%] w-1/2" aria-hidden {...btn('jump')} />
      <div
        className="pointer-events-none absolute flex items-end gap-3"
        style={{ right: 'max(14px, env(safe-area-inset-right))', bottom: 'max(22px, env(safe-area-inset-bottom))' }}
      >
        <button type="button" aria-label={t("Dash")} className="pointer-events-auto p-3" {...btn('dash')}>
          <span
            className={`flex flex-col items-center justify-center rounded-full border-2 font-display text-sm text-cream shadow-[inset_0_-4px_0_rgba(0,0,0,0.35)] transition-transform duration-75 ${focus === 'dash' ? 'tut-focus' : ''} ${pressed.dash ? 'translate-y-0.5 scale-95 border-gold bg-[#2f2b6a]/90 shadow-[0_0_0_5px_rgba(244,180,0,0.28)]' : canDash ? 'border-[#e2554e] bg-[radial-gradient(circle_at_32%_26%,rgba(86,78,160,0.78),rgba(30,27,70,0.72))] shadow-[0_0_12px_rgba(214,64,58,0.45),inset_0_-4px_0_rgba(0,0,0,0.3)]' : 'border-white/20 bg-[#221f4a]/50 opacity-55'}`}
            style={{ width: dashD, height: dashD }}
          >
            <span className="text-xl leading-none">»</span>
            {t('DASH')}
          </span>
        </button>
        <button type="button" aria-label={t("Zıpla")} className="pointer-events-auto mb-8 p-2" {...btn('jump')}>
          <span
            className={`flex flex-col items-center justify-center rounded-full border-2 border-[#b4bcff] font-display text-base text-white shadow-[inset_0_-5px_0_rgba(0,0,0,0.3)] transition-transform duration-75 ${focus === 'jump' ? 'tut-focus' : ''} ${pressed.jump ? 'translate-y-0.5 scale-95 bg-[#4554d8]/95 shadow-[0_0_0_6px_rgba(180,188,255,0.3)]' : 'bg-[radial-gradient(circle_at_32%_26%,rgba(96,110,236,0.86),rgba(44,52,168,0.8))]'}`}
            style={{ width: jumpD, height: jumpD }}
          >
            <span className="text-2xl leading-none">▲</span>
            {t('ZIPLA')}
          </span>
        </button>
      </div>
    </div>
  )
}
