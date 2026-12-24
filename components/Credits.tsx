'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** saniyede kayan yükseklik (px): iki sütunlu küçük satırlar rahat okunur */
const SPEED = 48

/**
 * Akan jenerik. İlk satır açılır açılmaz ekranda durur (24 Aralık 2026: başlangıç payı panelin eniyle ölçülüyordu, yatay telefonda
 * panel altı saniye boş kalıyordu), sonra uzunluğu ne olursa olsun aynı hızda akar; son söz ekranda kalır.
 * "Hareketi azalt" açıkken akmaz, elle kaydırılır (globals.css `.credits-*`).
 */
export default function Credits({ className, children }: { className: string; children: ReactNode }) {
  const roll = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = roll.current
    if (el) el.style.animationDuration = `${Math.max(12, Math.round(el.scrollHeight / SPEED))}s`
  }, [])
  return (
    <div className={`credits-mask relative overflow-hidden ${className}`}>
      <div ref={roll} className="credits-roll mx-auto max-w-md">
        {children}
      </div>
    </div>
  )
}
