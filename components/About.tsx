'use client'

import BtnIcon, { type BtnIconKind } from '@/components/BtnIcon'
import { useState } from 'react'
import HeroMini from '@/components/HeroMini'
import { ItemIcon } from '@/components/HudBits'
import MechScene from '@/components/MechScene'
import TravellerStage from '@/components/TravellerStage'
import TurkeyMap from '@/components/TurkeyMap'
import { ic } from '@/components/ui'
import { CHARACTER_IDS, type CharacterId } from '@/game/characters'
import { FEATURES } from '@/game/features'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS } from '@/game/levels'
import { cityImage, cityThumb } from '@/game/paintings'
import { STORY } from '@/game/story'
import { ICON_COLS, TERMS } from '@/lib/glossary'
import { localize, storyFor, useLang, useT } from '@/lib/i18n'
import styles from './About.module.css'

const DIFF_COLOR: Record<string, string> = { Kolay: '#7fc97a', Orta: '#ffcc66', Zor: '#f08a4a', 'Çok Zor': '#e5484d' }
const DIFFS = ['Kolay', 'Orta', 'Zor', 'Çok Zor'] as const

/** Terimin simgesi: sahnesinden kesilmiş küçük resim (`public/images/glossary.webp`, `scripts/art/glossary.cjs`) */
const iconAt = (i: number) => ({ backgroundPosition: `${((i % ICON_COLS) * 100) / (ICON_COLS - 1)}% ${(Math.floor(i / ICON_COLS) * 100) / (TERMS.length / ICON_COLS - 1)}%` })

type Tab = 'hikaye' | 'yolcular' | 'rota' | 'sozluk' | 'kunye'
const TABS: [Tab, string][] = [
  ['hikaye', 'Hikâye'],
  ['yolcular', 'Yolcular'],
  ['rota', 'Rota'],
  ['sozluk', 'Sözlük'],
  ['kunye', 'Künye'],
]

/** Hikâye bölümlerinin resmi: defterin bulunduğu çarşı, bir ara sayfa, son sayfa */
const CHAPTER_CITY = ['bursa', 'mardin', 'bayburt'] as const
/** Defter kartındaki üç kutunun hatıraları */
const BOX_CITY = ['istanbul', 'bursa', 'antalya'] as const

const BOOKS = [{ id: 'turkiye', name: 'Türkiye Defteri', levels: LEVELS }, ...WORLD_BOOKS.map((b) => ({ id: b.id as string, name: b.name, levels: b.levels }))]

/** bölüm başlığı: küçük üst yazı ve büyük başlık (her sekmede aynı) */
function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-[12px] font-bold tracking-[0.18em] text-accent short:hidden">{eyebrow}</p>
      <h3 className="mt-0.5 font-display text-[26px] leading-tight text-cream max-sm:text-[22px] short:text-[20px]">{title}</h3>
    </div>
  )
}

/** ok tuşlarıyla gezilen seçim sırası: bir sonraki düğmeyi seçer ve odağı ona taşır */
function arrows(e: React.KeyboardEvent, at: number, n: number, pick: (i: number) => void) {
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? n - 1 : 0
  if (!step) return
  e.preventDefault()
  const next = (at + step) % n
  pick(next)
  ;(e.currentTarget.querySelectorAll('button')[next] as HTMLElement | undefined)?.focus()
}

/**
 * Oyun içi "Oyun Hakkında": kısa kapak ve beş sekme (Hikâye, Yolcular, Rota, Sözlük, Künye). Panel her sekmede aynı boyda durur,
 * yan yana kartlar aynı hizada biter. Seçilen şey (bölüm, yolcu, şehir, terim) yerinde değişir: hiçbir şey aşağıya açılmaz, uzun
 * metin sayfayı uzatmaz (27 Aralık 2026, kullanıcı).
 */
export default function About({ onClose, hero, heroName, best }: { onClose: () => void; hero: CharacterId; heroName: string; best?: Record<string, unknown> }) {
  const t = useT()
  const lang = useLang()
  const story = storyFor(lang) ?? STORY
  const [tab, setTab] = useState<Tab>('hikaye')
  const [chapter, setChapter] = useState(0)
  const [term, setTerm] = useState(0)
  const [book, setBook] = useState(0)
  const [city, setCity] = useState(0)
  const tabAt = TABS.findIndex(([k]) => k === tab)
  const levels = BOOKS[book].levels
  const l = localize(levels[city], lang)
  const picked = TERMS[term]
  const stats = [
    [ALL_LEVELS.length, t('Şehir{ek}', { ek: '' })],
    [ALL_LEVELS.length * 3, t('Hatıra')],
    [CHARACTER_IDS.length, t('Yolcu{ek}', { ek: '' })],
    [BOOKS.length, t('Defter{ek}', { ek: '' })],
  ] as const
  const credits: [BtnIconKind, string, string][] = [
    ['pencil', t('Tasarım ve Geliştirme'), 'Ahmet Akyapı'],
    ['music', t('Müzik'), t('Her şehrin kendi makamında, oynarken üretilir.')],
    ['book', t('Bilgi Kartları'), t('Şehirlerin tarihinden ve mutfağından derlendi.')],
  ]

  return (
    <div className={`about-panel rise pixel-panel p-0 ${styles.panel}`} role="dialog" aria-label={t('Oyun Hakkında')}>
      {/* kapak: İstanbul resmi (yolcu resmi değil: yolcular yalnız oyundaki çizimleriyle görünür), başlık ve Geri */}
      <header className={styles.cover}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cityImage('istanbul')} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101229]/90 via-[#171538]/45 to-[#171538]/10" />
        <div className="kilim absolute inset-x-0 top-0" />
        <div className="absolute inset-x-5 bottom-3 flex items-end justify-between gap-3 sm:inset-x-7 short:bottom-1.5">
          <h2 className="min-w-0 font-display text-[clamp(28px,5vw,46px)] leading-[0.95] text-cream [text-shadow:0_3px_0_#0e0d22] short:text-[26px]">{t('Oyun Hakkında')}</h2>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onClose}>
            {ic(t('← Geri'))}
          </button>
        </div>
      </header>

      <div className="seg seg-tabs mx-5 mt-3 grid shrink-0 grid-cols-[repeat(5,auto)] sm:mx-7 short:mt-2" role="tablist" aria-label={t('Oyun Hakkında')} onKeyDown={(e) => arrows(e, tabAt, TABS.length, (i) => setTab(TABS[i][0]))}>
        {TABS.map(([k, label]) => (
          <button key={k} data-tab={k} role="tab" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)} style={{ minHeight: 44 }}>
            {t(label)}
          </button>
        ))}
      </div>

      <div key={tab} className={`overlay-scroll ${styles.body}`} role="tabpanel">
        {tab === 'hikaye' && (
          <section className={styles.story}>
            <div className={`notebook ${styles.book}`}>
              <p className="flex items-baseline justify-between gap-3 font-display text-2xl">
                {t('Türkiye Defteri')}
                <span className="shrink-0 text-[12px] font-bold opacity-70">{t('{n} Sayfa', { n: LEVELS.length })}</span>
              </p>
              <p className="mt-1 text-[14px] leading-relaxed">{t('Sahafta bulunan bir yol defteri. Her şehir bir sayfa, her sayfada üç boş kutu.')}</p>
              <div className={styles.boxes} aria-hidden>
                {BOX_CITY.map((c, i) => (
                  <span key={c} style={{ animationDelay: `${0.1 + i * 0.15}s` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cityThumb(c)} alt="" />
                    <ItemIcon city={c} taken size={48} />
                  </span>
                ))}
              </div>
              <p className="text-[13px] italic">{t('“Yolun sonu, başladığım yer.”')}</p>
              <dl className={styles.stats}>
                {stats.map(([v, k]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className={`about-card ${styles.reader}`}>
              <div className={styles.scene} style={{ backgroundImage: `url(${cityThumb(CHAPTER_CITY[chapter])})` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={chapter} src={cityImage(CHAPTER_CITY[chapter])} alt="" />
                <HeroMini id={hero} tricks className={styles.walker} />
              </div>
              <div className={styles.chapters} role="tablist" aria-label={t('Yarım Kalmış Defter')} onKeyDown={(e) => arrows(e, chapter, story.length, setChapter)}>
                {story.map((p, i) => (
                  <button key={p.title} type="button" role="tab" aria-selected={chapter === i} tabIndex={chapter === i ? 0 : -1} onClick={() => setChapter(i)}>
                    <span>{i + 1}</span>
                    <em>{p.title}</em>
                  </button>
                ))}
              </div>
              {/* üç metin aynı hücrede: kutu en uzununa göre durur, bölüm değişince hiçbir şey kaymaz */}
              <div className={styles.pages} role="tabpanel">
                {story.map((p, i) => (
                  <p key={p.title} aria-hidden={chapter !== i} data-on={chapter === i || undefined}>
                    <strong aria-hidden>{p.title}</strong>
                    {p.text.replaceAll('{name}', heroName)}
                  </p>
                ))}
              </div>
            </div>
          </section>
        )}

        {tab === 'yolcular' && <TravellerStage first={hero} best={best} />}

        {tab === 'rota' && (
          <section className={styles.route}>
            <div className={`about-card ${styles.books}`}>
              <Head eyebrow={t('ROTA')} title={t('{n} Şehir, Artan Zorluk', { n: ALL_LEVELS.length })} />
              <p className="mt-1 text-[14px] leading-relaxed text-muted max-sm:hidden short:hidden">{t('Her şehir yeni bir şey öğretir, bir sonraki onu sınar.')}</p>
              <div className={styles.bookList} role="radiogroup" aria-label={t('Defter{ek}', { ek: '' })} onKeyDown={(e) => arrows(e, book, BOOKS.length, (i) => (setBook(i), setCity(0)))}>
                {BOOKS.map((b, i) => (
                  <button key={b.id} type="button" role="radio" aria-checked={book === i} tabIndex={book === i ? 0 : -1} onClick={() => (setBook(i), setCity(0))}>
                    <span className="truncate font-display text-[16px]">{t(b.name)}</span>
                    <span className="text-[13px] font-bold tabular-nums">{t('{n} Şehir', { n: b.levels.length })}</span>
                  </button>
                ))}
              </div>
              {/* zorluk anahtarı: seçili defterin şehir sayılarıyla */}
              <ul className={styles.diffs} aria-label={t('Zorluk')}>
                {DIFFS.map((d) => (
                  <li key={d}>
                    <span aria-hidden style={{ background: DIFF_COLOR[d] }} />
                    {t(d)} <b>{levels.filter((x) => x.difficulty === d).length}</b>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`about-card ${styles.atlas}`}>
              {book === 0 ? (
                <div className={styles.map}>
                  <TurkeyMap unlocked={LEVELS.length - 1} selected={city} best={{}} onSelect={setCity} browse />
                </div>
              ) : (
                <div className={styles.scene} style={{ backgroundImage: `url(${cityThumb(l.id)})` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img key={l.id} src={cityImage(l.id)} alt="" />
                </div>
              )}
              <div className={styles.stop}>
                <button type="button" className="pixel-btn" aria-label={t('Önceki Şehir')} onClick={() => setCity((city + levels.length - 1) % levels.length)}>
                  <BtnIcon kind="prev" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {book === 0 && <img key={l.id} src={cityThumb(l.id)} alt="" />}
                <div className="min-w-0 flex-1" aria-live="polite">
                  <p className="flex items-baseline gap-2">
                    <span className="truncate font-display text-[20px] leading-tight text-cream">{l.name}</span>
                    <span className="shrink-0 text-[12px] font-bold tabular-nums text-muted">{city + 1}/{levels.length}</span>
                  </p>
                  <p className={styles.feature}>{FEATURES[l.id]?.[lang]}</p>
                </div>
                <button type="button" className="pixel-btn" aria-label={t('Sonraki Şehir')} onClick={() => setCity((city + 1) % levels.length)}>
                  <BtnIcon kind="next" />
                </button>
              </div>
            </div>
          </section>
        )}

        {tab === 'sozluk' && (
          <section className={styles.glossary}>
            <div className={styles.terms} role="radiogroup" aria-label={t('Küçük Bir Sözlük')} onKeyDown={(e) => arrows(e, term, TERMS.length, setTerm)}>
              {TERMS.map((m, i) => (
                <button key={m.title} type="button" role="radio" aria-checked={term === i} aria-label={t(m.title)} title={t(m.title)} tabIndex={term === i ? 0 : -1} onClick={() => setTerm(i)}>
                  <i className={styles.icon} style={iconAt(i)} />
                  <span aria-hidden>{t(m.title)}</span>
                </button>
              ))}
            </div>
            <div className={`about-card ${styles.term}`} aria-live="polite">
              <MechScene key={picked.title} term={picked} className={styles.termScene} />
              <div className={styles.termText}>
                <h3 className="font-display text-[24px] leading-tight text-cream short:text-[20px]">{t(picked.title)}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-cream/85">{t(picked.text)}</p>
              </div>
            </div>
          </section>
        )}

        {tab === 'kunye' && (
          <section className={styles.credits}>
            <div className="about-card flex flex-col">
              <Head eyebrow={t('KÜNYE')} title={t('Bu Defteri Kim Yazdı')} />
              <dl className={styles.creditList}>
                {credits.map(([icon, k, v]) => (
                  <div key={icon}>
                    <span className={styles.creditIcon}><BtnIcon kind={icon} /></span>
                    <div className="min-w-0">
                      <dt className="text-[13px] font-bold text-accent">{k}</dt>
                      <dd className="text-[15px] leading-snug text-cream">{v}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
            <div className={`about-card ${styles.crew}`} style={{ backgroundImage: `url(${cityThumb('nevsehir')})` }} role="img" aria-label={t('Yedi Yolcu, Tek Defter')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cityImage('nevsehir')} alt="" />
              <div>
                {CHARACTER_IDS.map((id) => (
                  <HeroMini key={id} id={id} tricks />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
