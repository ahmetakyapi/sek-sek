'use client'

import BtnIcon from '@/components/BtnIcon'
import { useEffect, useRef } from 'react'
import HeroMini from '@/components/HeroMini'
import { ic } from '@/components/ui'
import { CHARACTERS, type CharacterId } from '@/game/characters'
import { characterFor, useLang, useT } from '@/lib/i18n'

/** konfeti parçaları: yer ve renk sabit (rastgelelik yok), açılışta bir kez savrulur (globals.css `.nh-*`) */
const BITS: ReadonlyArray<[number, number, number, string]> = [
  [-120, -70, 220, '#f2c14e'], [-80, -110, -160, '#5ad6c6'], [-30, -130, 300, '#e87aa6'], [40, -125, -240, '#f2c14e'], [95, -100, 180, '#8ab4ff'],
  [130, -60, -200, '#e8c88a'], [-140, -20, 140, '#e87aa6'], [150, -10, 260, '#5ad6c6'], [-60, -150, 90, '#8ab4ff'], [70, -155, -120, '#e2674a'],
]

/**
 * "Yeni Yolcu" kutlaması (kilitli yolcu açılınca bir kez; game/characters.ts `unlock`): figür imza hareketini yapar
 * (Lina keman çalar, Teo fotoğraf çeker, Defne künefe yer, Ayaz horon oynar, Lale lale çizer), konfeti bir kez savrulur, ad, rol ve biyografi. "{ad} ile Yola Çık" yolcuyu seçer,
 * "Sonra" yalnız kapatır; ikisi de `save.heroSeen`e yazar (Game.tsx). Esc ve arka plan kapatır. Hareketi azalt açıkken konfeti yok.
 */
export default function NewHero({ id, onPick, onClose }: { id: CharacterId; onPick: () => void; onClose: () => void }) {
  const t = useT()
  const lang = useLang()
  const c = CHARACTERS[id]
  const en = characterFor(lang, id)
  const first = useRef<HTMLButtonElement>(null)
  const later = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const opener = document.activeElement
    first.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) later.current?.click()
      } else if (e.key === 'Tab' || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        e.stopPropagation()
        const target = document.activeElement === first.current ? later.current : first.current
        target?.focus()
      } else if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        const target = document.activeElement
        if (!e.repeat && target instanceof HTMLButtonElement && (target === first.current || target === later.current)) target.click()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('keydown', key, true)
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [id])
  return (
    <div className="safe-veil overlay-scroll fixed inset-0 z-50 flex overflow-y-auto bg-ink/70" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="nh-title" className="nh-card pixel-panel relative m-auto w-full max-w-[420px] shrink-0 p-4 text-center sm:p-6" onClick={(e) => e.stopPropagation()}>
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-[38%]">
          {BITS.map(([x, y, r, col], i) => (
            <i key={i} className="nh-bit" style={{ '--x': `${x}px`, '--y': `${y}px`, '--r': `${r}deg`, background: col, animationDelay: `${0.15 + i * 0.03}s` } as React.CSSProperties} />
          ))}
        </span>
        <p className="text-[12px] font-bold tracking-[0.16em] text-gold">{t('YENİ YOLCU')}</p>
        <div className="nh-stage mx-auto mt-2 flex justify-center">
          <HeroMini id={id} className="h-[150px] w-[140px] short:h-[110px] short:w-[104px]" />
        </div>
        <h2 id="nh-title" className="mt-1 font-display text-3xl text-cream">{c.name}</h2>
        <p className="mt-0.5 text-[13px] font-semibold text-accent-2">{en?.role ?? c.role}</p>
        <p className="mt-2 text-[14px] leading-snug text-muted nh-bio">{en?.bio ?? c.bio}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <button ref={first} className="pixel-btn primary cta justify-center py-2.5" onClick={onPick}>
            {ic(t('▶ {name} ile Yola Çık', { name: c.name }))}
          </button>
          <button ref={later} data-back className="pixel-btn justify-center py-2.5" onClick={onClose}>
            <BtnIcon kind="close" />
            {t('Sonra')}
          </button>
        </div>
      </div>
    </div>
  )
}
