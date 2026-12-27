'use client'

import BtnIcon from '@/components/BtnIcon'
import { useState } from 'react'
import NewsStage from '@/components/NewsStage'
import { fitName, ic } from '@/components/ui'
import { BOSSES } from '@/game/boss'
import { CITY_FACTS } from '@/game/cityFacts'
import type { CharacterId } from '@/game/characters'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, bookOpen, bookPlace } from '@/game/levels'
import { cityImage, cityThumb } from '@/game/paintings'
import type { BookId } from '@/game/types'
import { useLang, useT } from '@/lib/i18n'
import { CITY_CHANGES } from '@/lib/cityChanges'
import { RELEASE_NOTES, type NoteGo } from '@/lib/releaseNotes'
import { formatTime, type mapNews, type Save } from '@/lib/storage'
import styles from './NewsSheet.module.css'

/** bu kadar şehre dek kartlar büyük ve ayrıntılıdır */
const FEW = 4

type Tab = 'yenilik' | BookId | 'turkiye' | 'yenilenen'

/**
 * "Yolda Neler Değişti": sekmeli yol defteri sayfası. İlk sekmede bu sürümün yenilikleri vitrinde (`NewsStage`), ötekilerde defter defter yeni ve yenilenen şehirler resimli kart olarak durur. Açık şehir karttan
 * doğrudan oynanır; kilitli dünya şehri defterinin haritasını açar.
 */
export default function NewsSheet({ news, save, hero, onClose, onPlay, onBook, onGo }: {
  news: ReturnType<typeof mapNews>
  save: Save
  hero: CharacterId
  onClose: () => void
  onPlay: (index: number) => void
  onBook: (id: BookId) => void
  onGo: (to: NoteGo) => void
}) {
  const t = useT()
  // en yeni sürümün bütün notları; daha eskilerden resmi olanlar ve sürümü özetleyen ilk not
  const releases = [...news.added, ...news.world].filter((id) => RELEASE_NOTES[id]).reverse()
  const notes = releases.flatMap((id, r) => RELEASE_NOTES[id].filter((n, k) => r === 0 || n[2] || k === 0).map((n) => [id, n] as const)).slice(0, 24)
  const tabs = (
    [
      ['yenilik', t('Yenilikler'), 0],
      ...WORLD_BOOKS.map((b) => [b.id, t(b.region), news.world.filter((id) => bookPlace(id)?.book.id === b.id).length] as const),
      ['turkiye', t('Türkiye'), news.added.length],
      ['yenilenen', t('Yenilenen'), news.renewed.length],
    ] as [Tab, string, number][]
  ).filter(([k, , n]) => (k === 'yenilik' ? releases.length > 0 : n > 0))
  const [chosen, setTab] = useState<Tab | null>(null)
  // bulut kaydı not açıkken birleşebilir: boşalan sekmede kalınmaz
  const tab = tabs.some(([k]) => k === chosen) ? chosen! : tabs[0][0]
  /** hemen oynanabilecek yeni şehir başta durur */
  const fresh = (id: string) => Number(bookOpen(id, save.best) && !save.best[id])
  const cities = tab === 'turkiye' ? news.added : tab === 'yenilenen' ? news.renewed : news.world.filter((id) => bookPlace(id)?.book.id === tab).sort((a, b) => fresh(b) - fresh(a))
  // vitrin yoksa pencere içindekiler kadar yer kaplar
  const most = Math.max(news.added.length, news.renewed.length, ...WORLD_BOOKS.map((b) => news.world.filter((id) => bookPlace(id)?.book.id === b.id).length))
  const fit = releases.length ? undefined : most <= FEW ? most : 'cok'
  const step = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    e.stopPropagation()
    const [next] = tabs[(tabs.findIndex(([k]) => k === tab) + d + tabs.length) % tabs.length]
    setTab(next)
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`)?.focus()
  }

  return (
    <div className="safe-veil fixed inset-0 z-50 flex items-center justify-center bg-ink/80 [--gap:16px] max-sm:[--gap:10px] short:[--gap:8px]" role="dialog" aria-modal="true" aria-labelledby="harita-notu">
      <div className={`rise pixel-panel ${styles.sheet}`} data-fit={fit}>
        <header className={styles.head}>
          <div className="min-w-0">
            <p className={styles.eyebrow}>{t('Deftere Yeni Sayfalar')}</p>
            <h2 id="harita-notu" className="font-display text-3xl leading-tight text-cream max-sm:text-2xl short:text-xl">{t('Yolda Neler Değişti')}</h2>
          </div>
          {news.world.length + news.added.length > 0 && (
            <p className={styles.stamp}>
              <strong>{news.world.length + news.added.length}</strong>
              <span>{news.world.length + news.added.length === 1 ? t('Yeni Şehir{ek}', { ek: '' }) : t('Yeni Şehir')}</span>
            </p>
          )}
        </header>
        {tabs.length > 1 && (
          <div className={styles.tabs} data-many={tabs.length > 5 || undefined} role="tablist" aria-label={t('Yolda Neler Değişti')} onKeyDown={step}>
            {tabs.map(([k, name, n]) => (
              <button key={k} type="button" role="tab" id={`not-${k}`} data-tab={k} aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>
                {name}
                {n > 0 && <small>{n}</small>}
              </button>
            ))}
          </div>
        )}
        <div key={tab} className={styles.body} data-stage={tab === 'yenilik' || undefined} role="tabpanel" aria-labelledby={tabs.length > 1 ? `not-${tab}` : 'harita-notu'}>
          {tab === 'yenilik' ? (
            <NewsStage notes={notes.map(([, n]) => n)} fallback={notes.map(([id]) => id)} save={save} hero={hero} onGo={onGo} />
          ) : (
            <>
              {tab === 'yenilenen' && <p className={styles.tip}>{t('Bitirdiğin şehirlerin yolu iyileşti. Rekorun, hatıraların ve sıralaman yerinde duruyor.')}</p>}
              <ul className={styles.cities} data-few={cities.length <= FEW ? cities.length : undefined}>
                {cities.map((id) => <CityCard key={id} big={cities.length <= FEW} change={tab === 'yenilenen'} id={id} save={save} onPlay={onPlay} onBook={onBook} />)}
              </ul>
            </>
          )}
        </div>
        <footer className={styles.foot}>
          <button className="pixel-btn primary justify-center text-base" autoFocus onClick={onClose}>
            <BtnIcon kind="home" />
            {t('Tamam, Menüye Dön')}
          </button>
        </footer>
      </div>
    </div>
  )
}

function CityCard({ id, big, change, save, onPlay, onBook }: { id: string; big: boolean; change: boolean; save: Save; onPlay: (index: number) => void; onBook: (id: BookId) => void }) {
  const t = useT()
  const en = useLang() === 'en'
  const index = ALL_LEVELS.findIndex((l) => l.id === id)
  const level = ALL_LEVELS[index]
  const at = bookPlace(id)
  const place = at?.book.plan.find((p) => p.id === id)
  const open = at ? bookOpen(id, save.best) : index <= save.unlocked
  const name = place ? (en ? place.nameEn : place.name) : level.name
  const boss = BOSSES[level.city]
  const previous = at ? at.book.plan[at.book.plan.indexOf(place!) - 1] : LEVELS[index - 1]
  const best = save.best[id]
  const news = change ? CITY_CHANGES[id]?.[en ? 1 : 0] : undefined
  const before = previous && ('nameEn' in previous && en ? previous.nameEn : previous.name)
  return (
    <li>
      <button
        type="button"
        className={styles.city}
        data-open={open || undefined}
        disabled={!open && !at}
        onClick={() => (open ? onPlay(index) : onBook(at!.book.id))}
      >
        <span className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={big ? cityImage(id) : cityThumb(id)} alt="" loading="lazy" decoding="async" />
          <span className="plate" data-code={at?.book.strip} data-book={at?.book.id}><span>{place ? place.code : String(level.plate).padStart(2, '0')}</span></span>
          <strong style={fitName(name)}>{name}</strong>
        </span>
        <span className={styles.facts}>
          <span>{place ? `${en ? place.countryEn : place.country} · ` : ''}{t(level.difficulty)}</span>
          {boss && <span className={styles.boss}>{t('Boss: {name}', { name: en ? boss.nameEn : boss.name })}</span>}
          {big && <span className={styles.story}>{news ?? CITY_FACTS[id][en ? 1 : 0]}</span>}
          {big && best && (
            <span className={styles.record}>
              {t('Rekorun {time}', { time: formatTime(best.timeMs) })}
              <i>{t('{n}/3 hatıra', { n: best.items.filter(Boolean).length })}</i>
            </span>
          )}
          <b>{open ? ic(save.best[id] ? t('▶ Yeniden Oyna') : t('▶ Oyna')) : before ? ic(t('🔒 {city} bitince açılır', { city: before })) : t('Kilitli')}</b>
        </span>
      </button>
    </li>
  )
}
