'use client'

import { useEffect, useRef, useState } from 'react'
import HeroMini from '@/components/HeroMini'
import { ic } from '@/components/ui'
import type { CharacterId } from '@/game/characters'
import { ALL_LEVELS, bookOpen, bookPlace } from '@/game/levels'
import { cityThumb } from '@/game/paintings'
import { scarfFor } from '@/lib/extras'
import { useLang, useT } from '@/lib/i18n'
import type { NoteGo, ReleaseNote } from '@/lib/releaseNotes'
import { kitOf, scarfIdOf, type Save } from '@/lib/storage'
import styles from './NewsSheet.module.css'

/** Bir yenilik kendiliğinden ne kadar durur (ms): klip iki kez döner */
const STAY = 6000

const cityOf = (go?: NoteGo) => (go?.startsWith('sehir:') ? go.slice(6) : null)

/**
 * Yenilikler vitrini (26 Aralık 2026, kullanıcı: "hiç görsel değil … bu kadar düz metin yerine görseller katmalıyız"): büyük sahnede
 * yeniliğin oyundan çekilmiş hareketli görüntüsü, yanında bir cümle ve oraya götüren düğme; altta küçük resim şeridi. Şerit
 * kendiliğinden ilerler; oyuncu seçince, üstüne gelince ya da kaydırınca durur. Hareketi azaltan cihazda resim durağandır ve ilerlemez.
 */
export default function NewsStage({ notes, fallback, save, hero, onGo }: {
  notes: ReleaseNote[]
  /** resmi olmayan eski notta gösterilecek şehir (not başına) */
  fallback: string[]
  save: Save
  hero: CharacterId
  onGo: (to: NoteGo) => void
}) {
  const t = useT()
  const en = useLang() === 'en'
  const [at, setAt] = useState(0)
  const [hold, setHold] = useState(false)
  const [over, setOver] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  const from = useRef<number | null>(null)
  const i = Math.min(at, notes.length - 1)
  const [title, body, art, go] = notes[i]
  const city = cityOf(go)
  const still = (k: number) => (notes[k][2] ? `/resimler/yenilik/${notes[k][2]}.webp` : cityThumb(fallback[k]))
  const clip = (k: number) => (cityOf(notes[k][3]) ? `/resimler/yenilik/${notes[k][2]}-klip.webp` : null)
  const go2 = (k: number) => {
    setHold(true)
    setAt((k + notes.length) % notes.length)
  }
  const auto = !hold && !over && notes.length > 1

  useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => setAt((i + 1) % notes.length), STAY)
    return () => clearTimeout(id)
  }, [auto, i, notes.length])
  // seçilen küçük resim şeritte görünür kalır (yalnız şerit kayar, sayfa değil)
  useEffect(() => {
    const box = strip.current
    const el = box?.children[i] as HTMLElement | undefined
    if (box && el) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [i])

  const place = city ? bookPlace(city) : null
  const spot = place?.book.plan.find((p) => p.id === city)
  const cityName = city ? (spot ? (en ? spot.nameEn : spot.name) : ALL_LEVELS.find((l) => l.id === city)?.name) : null
  const open = !!city && (place ? bookOpen(city, save.best) : true)
  const scarf = scarfFor(scarfIdOf(save, hero))
  const moving = clip(i)

  return (
    <div className={styles.show} onPointerEnter={(e) => setOver(e.pointerType === 'mouse')} onPointerLeave={() => setOver(false)}>
      <div className={styles.stage}>
        <div
          className={styles.screen}
          style={{ backgroundImage: `url(${still(i)})` }}
          onPointerDown={(e) => (from.current = e.clientX)}
          onPointerUp={(e) => {
            const d = from.current === null ? 0 : e.clientX - from.current
            from.current = null
            if (Math.abs(d) > 40) go2(i + (d < 0 ? 1 : -1))
          }}
        >
          <picture key={i}>
            {moving && <source srcSet={still(i)} media="(prefers-reduced-motion: reduce)" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={moving ?? still(i)} alt="" draggable={false} decoding="async" />
          </picture>
          {art === 'dans' && <HeroMini id={hero} dancing scarf={scarf.id === 'al' ? null : scarf} kit={kitOf(save, hero)} className={styles.dancer} />}
          {cityName && (
            <span className={styles.where}>
              {spot && <span className="plate" data-code={place!.book.strip} data-book={place!.book.id}><span>{spot.code}</span></span>}
              {cityName}
            </span>
          )}
        </div>
        <div key={i} className={styles.say} aria-live={auto ? 'off' : 'polite'}>
          <small className="tabular-nums">{i + 1} / {notes.length}</small>
          <h3>{t(title)}</h3>
          <p>{t(body)}</p>
          {go && (
            <button type="button" className="pixel-btn" onClick={() => onGo(city && !open ? place!.book.id : go)}>
              {city ? (open ? ic(t('▶ Oyna')) : t('Deftere Git')) : go === 'modes' ? t('Modlara Bak') : go === 'shop' ? t('Mağazaya Git') : t('Deftere Git')}
            </button>
          )}
        </div>
      </div>
      {notes.length > 1 && (
        <div className={styles.reel}>
          <button type="button" className={styles.arrow} aria-label={t('Önceki Yenilik')} onClick={() => go2(i - 1)}>‹</button>
          <div
            ref={strip}
            className={styles.strip}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
              if (!d) return
              e.preventDefault()
              e.stopPropagation()
              const k = (i + d + notes.length) % notes.length
              go2(k)
              ;(strip.current?.children[k] as HTMLElement | undefined)?.focus({ preventScroll: true })
            }}
          >
            {notes.map(([name], k) => (
              <button key={k} type="button" aria-label={t(name)} aria-pressed={k === i} tabIndex={k === i ? 0 : -1} data-auto={(k === i && auto) || undefined} onClick={() => go2(k)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={still(k)} alt="" loading="lazy" decoding="async" draggable={false} />
                <span>{t(name)}</span>
              </button>
            ))}
          </div>
          <button type="button" className={styles.arrow} aria-label={t('Sonraki Yenilik')} onClick={() => go2(i + 1)}>›</button>
        </div>
      )}
    </div>
  )
}
