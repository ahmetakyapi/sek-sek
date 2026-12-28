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

/** Filmi olmayan yenilik kendiliğinden ne kadar durur (ms); filmli yenilik bir kez oynar, sonra sıradakine geçilir */
const STAY = 7000
/** Çekim numarası: filmler ya da kapaklar aynı adla yenilenince artırılır, yoksa tarayıcı bir gün eskisini gösterir */
const TAKE = 3
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const cityOf = (go?: NoteGo) => (go?.startsWith('sehir:') ? go.slice(6) : null)

/**
 * Yenilikler vitrini (26 Aralık 2026, kullanıcı: "hiç görsel değil … bu kadar düz metin yerine görseller katmalıyız"): büyük sahnede
 * yeniliğin oyundan çekilmiş filmi (`scripts/film.ts`), yanında bir cümle ve oraya götüren düğme; altta küçük resim şeridi. Şerit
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
  const still = (k: number) => (notes[k][2] ? `/images/news/${notes[k][2]}.webp?v=${TAKE}` : cityThumb(fallback[k]))
  const clip = (k: number) => (cityOf(notes[k][3]) ? `/images/news/${notes[k][2]}-clip.mp4?v=${TAKE}` : null)
  const go2 = (k: number) => {
    setHold(true)
    setAt((k + notes.length) % notes.length)
  }
  const auto = !hold && !over && notes.length > 1
  const moving = clip(i)
  /** filmin adresi ve süresi (sn): süre okununca altındaki çizgi filmle birlikte dolar; açılmayan film resim olarak kalır */
  const [film, setFilm] = useState<{ src: string; sec: number } | null>(null)
  const sec = moving && film?.src === moving ? film.sec : null
  const timed = !moving || sec === 0

  useEffect(() => {
    if (!auto || !timed || calm()) return
    const id = setTimeout(() => setAt((i + 1) % notes.length), STAY)
    return () => clearTimeout(id)
  }, [auto, timed, i, notes.length])
  // seçilen küçük resim şeritte görünür kalır (yalnız şerit kayar, sayfa değil)
  useEffect(() => {
    const box = strip.current
    const el = box?.children[i] as HTMLElement | undefined
    if (box && el) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' })
  }, [i])

  const place = city ? bookPlace(city) : null
  const spot = place?.book.plan.find((p) => p.id === city)
  const cityName = city ? (spot ? (en ? spot.nameEn : spot.name) : ALL_LEVELS.find((l) => l.id === city)?.name) : null
  const open = !!city && (place ? bookOpen(city, save.best) : true)
  const scarf = scarfFor(scarfIdOf(save, hero))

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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!moving && <img key={i} src={still(i)} alt="" draggable={false} decoding="async" />}
          {moving && (
            <video
              key={i}
              ref={(v) => {
                // `muted` özelliği React'te HTML'e yazılmaz; sessiz sayılmayan film iPhone'da kendiliğinden başlamaz
                if (!v || calm()) return
                v.muted = true
                v.play().catch(() => {})
              }}
              src={moving}
              poster={still(i)}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-hidden="true"
              onLoadedMetadata={(e) => setFilm({ src: moving, sec: e.currentTarget.duration })}
              onError={() => setFilm({ src: moving, sec: 0 })}
              onEnded={(e) => {
                if (auto) return setAt((i + 1) % notes.length)
                e.currentTarget.currentTime = 0
                e.currentTarget.play().catch(() => {})
              }}
            />
          )}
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
              <button key={k} type="button" aria-label={t(name)} aria-pressed={k === i} tabIndex={k === i ? 0 : -1} data-auto={(k === i && auto && (timed || sec)) || undefined} style={k === i && sec ? { ['--stay' as string]: `${sec}s` } : undefined} onClick={() => go2(k)}>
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
