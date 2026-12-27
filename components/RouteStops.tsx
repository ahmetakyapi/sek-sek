'use client'

import { useRef } from 'react'
import { LEVELS } from '@/game/levels'
import { localize, useLang, useT } from '@/lib/i18n'

/** Plaka sırası ile oyun sırası farklı. Sıradaki durağın iki yanında ilerle ve uçlarda pencereyi sabitle.
 * Her durağın altında şehrin adı yazar: plakayı bilmeyen de seçer (27 Aralık 2026, kullanıcı: "şehir seçteki kısım küçük kalıyor, anlaşılması zor"). */
export default function RouteStops({ shown, last, best, onPick }: {
  shown: number
  last: number
  best: Record<string, unknown>
  onPick: (index: number) => void
}) {
  const t = useT()
  const lang = useLang()
  const rail = useRef<HTMLDivElement>(null)
  const count = 5
  const start = Math.max(0, Math.min(shown - 2, LEVELS.length - count))
  // dar panelde yalnız ortadaki üç durak sığar (globals.css): adlar üst üste binmez
  const near = Math.max(0, Math.min(shown - 1, LEVELS.length - 3))
  const limit = Math.min(LEVELS.length - 1, last)
  const choose = (index: number) => {
    if (index < 0 || index > limit) return
    onPick(index)
  }
  return (
    <div ref={rail} className="route-stops" data-nonav role="group" aria-label={t('Yolculuk')}
      onKeyDown={(e) => {
        if (limit < 0 || e.altKey || e.ctrlKey || e.metaKey) return
        const target = ({ ArrowLeft: shown - 1, ArrowRight: shown + 1, Home: 0, End: limit } as Record<string, number>)[e.key]
        if (target === undefined) return
        e.preventDefault()
        choose(target)
        requestAnimationFrame(() => rail.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true }))
      }}
    >
      <button type="button" disabled={shown <= 0 || last < 0} aria-label={t('Önceki Şehir')} onClick={() => choose(shown - 1)}>‹</button>
      {LEVELS.slice(start, start + count).map((city, offset) => {
        const index = start + offset
        const current = index === shown
        const locked = index > limit && !current
        const name = localize(city, lang).name
        const label = locked ? name + ' · ' + t('Kilitli') : name
        return (
          <button key={city.id} type="button" aria-label={label} title={label} aria-pressed={current}
            disabled={index > limit} data-done={!!best[city.id]} data-far={index < near || index > near + 2 || undefined} tabIndex={current ? 0 : -1}
            onClick={() => choose(index)}>
            <span>{String(city.plate).padStart(2, '0')}</span>
            <small>{name.replace('Kahramanmaraş', 'Kahraman\u00ADmaraş')}</small>
          </button>
        )
      })}
      <button type="button" disabled={shown >= limit} aria-label={t('Sonraki Şehir')} onClick={() => choose(shown + 1)}>›</button>
    </div>
  )
}
