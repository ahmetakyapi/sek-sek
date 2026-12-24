'use client'

import { useLang, useT } from '@/lib/i18n'
import { keyLabel, normalizeKeys, type KeyBindings } from '@/game/input'
import { useEffect, useState } from 'react'
import { drawKeepsake, drawThing } from '@/game/enemyDraw'
import { keepsakeArt } from '@/game/paintings'
import type { CityKey } from '@/game/types'

const cache = new Map<string, string>()

/** Ağ yoksa ilk hata anında yerel simgeyi üret. Defterin açılışında her şehir için tuval oluşturma. */
function localItem(city: CityKey) {
  let url = cache.get(city)
  if (!url) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 72
    drawKeepsake(cv.getContext('2d')!, city, 36, 36, 5, 0)
    url = cv.toDataURL()
    cache.set(city, url)
  }
  return url
}

export function ItemIcon({ city, taken, size = 18 }: { city: CityKey; taken: boolean; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/resimler/${keepsakeArt(city)}.webp`}
      decoding="async"
      loading="lazy"
      onError={(e) => {
        if (!e.currentTarget.src.startsWith('data:')) e.currentTarget.src = localItem(city)
      }}
      width={size}
      height={size}
      alt=""
      className={`inline-block transition-[filter,opacity] duration-300 ${taken ? 'drop-shadow-[0_0_4px_rgba(242,193,78,0.7)]' : 'opacity-45 grayscale brightness-[0.85]'}`}
    />
  )
}

/** Gizli pul ya da nazar boncuğu simgesi (oyundaki çizimin aynısı); bulunmamışsa gri ve soluk (mürekkep hattı net kalır, leke gibi durmaz). */
export function ThingIcon({ kind, taken, size = 18 }: { kind: 'stamp' | 'charm'; taken: boolean; size?: number }) {
  const [src, setSrc] = useState<string | null>(null)
  useEffect(() => {
    let url = cache.get(kind)
    if (!url) {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 72
      drawThing(cv.getContext('2d')!, kind, 36, 36, kind === 'stamp' ? 4.2 : 4.6, 0)
      url = cv.toDataURL()
      cache.set(kind, url)
    }
    setSrc(url)
  }, [kind])
  if (!src) return <span style={{ width: size, height: size }} className="inline-block" />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={size} height={size} alt="" className={`inline-block ${taken ? '' : 'opacity-45 grayscale brightness-[0.85]'}`} />
}

/** Ok tuşları çizilmiş okla, boşluk tuşu altında ⎵ çizgisiyle gösterilir: harf değil simge okunur. */
function KeyGlyph({ label, small = false }: { label: React.ReactNode; small?: boolean }) {
  const rot: Record<string, number> = { '←': 180, '→': 0, '↑': -90, '↓': 90 }
  if (typeof label === 'string' && label in rot)
    return (
      <svg width={small ? 11 : 14} height={small ? 11 : 14} viewBox="0 0 14 14" aria-hidden style={{ transform: `rotate(${rot[label]}deg)` }}>
        <path d="M2 7h8M7 3.2 10.8 7 7 10.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  if ((label === 'Boşluk' || label === 'Space') && !small)
    return (
      <span className="flex flex-col items-center leading-none">
        <span>{label}</span>
        <svg width="26" height="5" viewBox="0 0 26 5" aria-hidden className="mt-[2px] opacity-70">
          <path d="M1.5 1v2.5h23V1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  return <>{label}</>
}

/**
 * Klavye tuşu: üst yüzü açık, altında kalın kenarı olan basılabilir tuş (11 Aralık 2026, kullanıcı: tuş ipuçları çok daha
 * görsel olsun). `tone` tuşu eylemin rengine boyar (dash altın).
 */
export function Key({ children, wide = false, dim = false, tone, small = false }: { children: React.ReactNode; wide?: boolean; dim?: boolean; tone?: 'gold'; /** oyun içi ipucu şeridi: alçak tuş, ince kenar */ small?: boolean }) {
  const gold = tone === 'gold'
  const edge = small ? 3 : 4
  return (
    <kbd
      className={`relative inline-flex items-center justify-center font-mono font-bold leading-none transition-[opacity,filter] duration-200 ${small ? 'h-[22px] rounded-[5px] px-1.5 pb-[2px] text-[11px]' : 'h-8 rounded-[7px] px-2 pb-[3px] text-[12px]'} ${wide ? (small ? 'min-w-[44px]' : 'min-w-[66px]') : small ? 'min-w-[22px]' : 'min-w-8'} ${dim ? 'opacity-45 grayscale' : ''}`}
      style={{
        background: gold ? 'linear-gradient(180deg,#ffe29a 0%,#f2c14e 55%,#d99a2b 100%)' : 'linear-gradient(180deg,#4a45a0 0%,#36317e 55%,#2a2666 100%)',
        color: gold ? '#3a2208' : '#f6f4ff',
        boxShadow: gold
          ? `inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -${edge}px 0 #a8701c, 0 ${small ? 1 : 2}px 0 #5a3a0c, 0 ${small ? 2 : 3}px ${small ? 3 : 6}px rgba(0,0,0,0.45)`
          : `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -${edge}px 0 #1c1946, 0 ${small ? 1 : 2}px 0 #0b0a1e, 0 ${small ? 2 : 3}px ${small ? 3 : 6}px rgba(0,0,0,0.45)`,
      }}
    >
      <KeyGlyph label={children} small={small} />
    </kbd>
  )
}

/** Eylem resimleri (yürü, zıpla, dash, mola): tuşun ne yaptığı yazıdan önce resimden okunur. */
export function ActionIcon({ kind, size = 22 }: { kind: 'walk' | 'jump' | 'dash' | 'pause'; size?: number }) {
  const body = '#f6f4ff'
  if (kind === 'pause')
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
        <circle cx="11" cy="11" r="9.5" fill="#2a2666" stroke="#8f88e8" strokeWidth="1.5" />
        <rect x="7.2" y="6.5" width="2.6" height="9" rx="1" fill={body} />
        <rect x="12.2" y="6.5" width="2.6" height="9" rx="1" fill={body} />
      </svg>
    )
  if (kind === 'walk')
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
        <path d="M1.5 9h3M0.8 12.5h3.4M2 16h2.6" stroke="#8f88e8" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="13" cy="4" r="2.4" fill={body} />
        <path d="M12.4 7.4 10.6 12.6l3 2.2-1.2 5M10.6 12.6l-3 3.4M12.4 7.6l3.6 2.4 2.6-1.4M12.2 8.2 9 9.8l-1.2 2.6" fill="none" stroke={body} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  if (kind === 'jump')
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
        <path d="M3 20.5h16" stroke="#8f88e8" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2.4" />
        <circle cx="11" cy="3.4" r="2.3" fill={body} />
        <path d="M11 6.4v5.6M11 7.6 7.2 5.2M11 7.6l3.8-2.4M11 12l-3 2.6 1.6 2.2M11 12l3 2.6-1.6 2.2" fill="none" stroke={body} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3.6 13.5 5 9.8M18.4 13.5 17 9.8" stroke="#8f88e8" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
      <path d="M0.8 8.2h5M0.4 11.4h6.4M0.8 14.6h5" stroke="#f2c14e" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16.6" cy="5.4" r="2.3" fill="#ffe29a" />
      <path d="M15.6 8.2 10 11.2l-2.6 4.2M15.6 8.2l1 4.6-2.2 4.8M15.6 8.4l4.8 1.8M15 8.6l-4.4-1.8" fill="none" stroke="#ffe29a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Oyun içi tuş ipucu şeridi (11 Aralık 2026, kullanıcı: "göz yoruyor, kompakt olsun, yarı saydam kalmasın"): tek ince şerit, küçük
 * tuşlar, eylem resmi ve kısa ad; aralarında ince çizgi. Yalnız şehrin ilk saniyelerinde ve oyuncu bir süre kıpırdamadan durunca
 * görünür (`show`), oynarken tamamen çekilir: yarı saydam ara hâl yok. Dash hazırken altın yıldız.
 */
export function KeyHints({ canDash, show, keys }: { canDash: boolean; show: boolean; keys?: KeyBindings }) {
  const t = useT()
  const k = keyNames(keys, useLang())
  // B bir eyleme atanmışsa dansı düğmesi başlatır; azaltılmış harekette dans yok
  const danceKey = !Object.values(normalizeKeys(keys)).flat().includes('KeyB')
  const item = 'flex items-center gap-1.5 px-2.5'
  const sep = <span className="h-4 w-px bg-[#8f88e8]/30" />
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-4 transition-[opacity,transform] duration-500 ease-out ${show ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
      aria-hidden
    >
      <div className="flex items-center rounded-full py-1 pl-1 pr-1.5 text-[12px] font-semibold text-cream [background:linear-gradient(180deg,rgba(40,36,96,0.94),rgba(24,21,60,0.94))] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.1),0_0_0_1px_rgba(143,136,232,0.45),0_4px_12px_rgba(0,0,0,0.35)]">
        <span className={item}>
          <ActionIcon kind="walk" size={16} />
          <Key small>{k.left}</Key>
          <Key small>{k.right}</Key>
          <span>{t('Yürü')}</span>
        </span>
        {sep}
        <span className={item}>
          <ActionIcon kind="jump" size={16} />
          <Key small>{k.jump}</Key>
          <span>{t('Zıpla')}</span>
        </span>
        {sep}
        <span className={`${item} transition-[filter] duration-300 ${canDash ? '' : 'saturate-[0.4]'}`}>
          <ActionIcon kind="dash" size={16} />
          <Key small wide={k.dash.length > 2} dim={!canDash} tone="gold">
            {k.dash}
          </Key>
          <span className={canDash ? 'text-gold' : 'text-muted'}>{t('Dash')}</span>
          {/* hak göstergesi: dolu altın yıldız = hazır, boş halka = dolmayı bekliyor */}
          <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden>
            {canDash ? (
              <path d="M8 1.2 9.9 5.6l4.8.4-3.6 3.1 1.1 4.7L8 11.3l-4.2 2.5 1.1-4.7-3.6-3.1 4.8-.4z" fill="#ffd56b" stroke="#a8701c" strokeWidth="1" strokeLinejoin="round" />
            ) : (
              <circle cx="8" cy="8" r="5.6" fill="none" stroke="#7f8ca8" strokeWidth="2" strokeDasharray="3 2.2" />
            )}
          </svg>
        </span>
        {danceKey && (
          <span className="flex items-center max-sm:hidden motion-reduce:hidden">
            {sep}
            <span className={item}>
              <Key small>B</Key>
              <span>{t('Dans')}</span>
            </span>
          </span>
        )}
        {sep}
        <span className={item}>
          <Key small>Esc</Key>
          <span>{t('Mola')}</span>
        </span>
      </div>
    </div>
  )
}

/** Atanmış tuşların ilk (birincil) olanlarının okunur adı: rehber ve ipuçları oyuncunun tuşunu gösterir */
export function keyNames(keys: Partial<KeyBindings> | undefined, lang: string) {
  const b = normalizeKeys(keys)
  const l = lang === 'en' ? 'en' : 'tr'
  return { left: keyLabel(b.left[0], l), right: keyLabel(b.right[0], l), jump: keyLabel(b.jump[0], l), dash: keyLabel(b.dash[0], l) }
}

export type TutorialStep = 'walk' | 'jump' | 'collect' | 'flag' | 'dash'

/**
 * İlk oynayışın adım adım rehberi: tek satır, diyalog kutusunun yerinde (alt orta; telefonda yatayda iki kontrolün arası).
 * Klavyede tuşu, dokunmatikte kontrolün adını söyler.
 */
export function TutorialHint({ step, touch, keys }: { step: TutorialStep; touch: boolean; keys?: KeyBindings }) {
  const t = useT()
  const k = keyNames(keys, useLang())
  const body: Record<TutorialStep, React.ReactNode> = touch
    ? {
        walk: t('Sol Yarı: Yürü'),
        jump: t('Zıpla Düğmesi'),
        collect: t('Hatırayı Topla'),
        flag: t('Bayrağa Dokun: Düşersen Buradan Başlarsın'),
        dash: t('Dash Düğmesi'),
      }
    : {
        walk: (
          <>
            <ActionIcon kind="walk" /> <Key>{k.right}</Key> {t('Yürü')}
          </>
        ),
        jump: (
          <>
            <ActionIcon kind="jump" /> <Key>{k.jump}</Key> {t('Zıpla')}
          </>
        ),
        collect: t('Hatırayı Topla'),
        flag: t('Bayrağa Dokun: Düşersen Buradan Başlarsın'),
        dash: (
          <>
            <ActionIcon kind="dash" /> <Key wide={k.dash.length > 2} tone="gold">{k.dash}</Key> {t('Dash')}
          </>
        ),
      }
  return (
    <div className="dialog-in dlg-pos tut-pos pointer-events-none absolute inset-x-0 z-10 flex justify-center px-3" data-touch={touch ? '' : undefined} role="status" aria-live="polite">
      <p className="tut-hint flex max-w-full items-center gap-2 bg-ink/85 px-3 py-1.5 text-[14px] font-bold leading-snug text-cream sm:text-[15px]">
        <span className="tut-dot h-2 w-2 shrink-0 bg-gold" aria-hidden />
        <span className="flex items-center gap-1.5">{body[step]}</span>
      </p>
    </div>
  )
}

export type MenuIconKind = 'flag' | 'restart' | 'map' | 'shop' | 'home'
/** Mola simgeleri tek aile (14 Aralık 2026, kullanıcı: renkler tuhaf): koyu lacivert rozet, altın çizim; Ana Menü biraz sıcak */
const MENU_TINT: Record<MenuIconKind, [string, string]> = {
  flag: ['#1b2a4a', '#f2c14e'],
  restart: ['#1b2a4a', '#f2c14e'],
  map: ['#1b2a4a', '#f2c14e'],
  shop: ['#1b2a4a', '#f2c14e'],
  home: ['#3a2c14', '#f2c14e'],
}

/** Menü eylem resimleri (Mola düğmeleri): rozet içinde çizilmiş simge; harf ya da imleç işareti yerine resim (11 Aralık 2026, kullanıcı). */
export function MenuIcon({ kind, size = 30 }: { kind: MenuIconKind; size?: number }) {
  const [bg, fg] = MENU_TINT[kind]
  const ink = '#fff8ec'
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden className="shrink-0">
      <rect x="1" y="1" width="28" height="28" rx="8" fill={bg} stroke={fg} strokeWidth="1.5" />
      <rect x="2.5" y="2.5" width="25" height="11" rx="6" fill="#ffffff" opacity="0.07" />
      {kind === 'flag' && (
        <>
          <path d="M9 7v17" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M10 7.5c3-1.6 5.4 1.4 9.6 0v8.2c-4.2 1.4-6.6-1.6-9.6 0z" fill={fg} />
          <circle cx="14" cy="11.6" r="2" fill={ink} />
          <circle cx="14.8" cy="11.6" r="1.6" fill={fg} />
        </>
      )}
      {kind === 'restart' && (
        <>
          <path d="M21.5 15a6.5 6.5 0 1 1-2-4.7" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M20.6 6.4v4.8h-4.8" fill="none" stroke={fg} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === 'map' && (
        <>
          <path d="M6 9.5 11.5 7.5l7 2.4 5.5-2v13.6l-5.5 2-7-2.4L6 23.1z" fill="#2a3a5e" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M11.5 7.5v13.6M18.5 9.9v13.6" stroke={ink} strokeWidth="1.2" opacity="0.6" />
          <path d="M15 19.5s-3.6-3.6-3.6-6a3.6 3.6 0 0 1 7.2 0c0 2.4-3.6 6-3.6 6z" fill={fg} stroke="#1b2a4a" strokeWidth="1" />
          <circle cx="15" cy="13.4" r="1.3" fill="#1b2a4a" />
        </>
      )}
      {kind === 'shop' && (
        <>
          {/* çarşı tezgâhı: çizgili tente, altında tezgâh ve parlayan parça */}
          <path d="M8.5 15.5V23h13v-7.5" fill="#6a4a1a" stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M6 9h18l-1.2 5.4H7.2z" fill={ink} stroke="#7a5212" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M9.6 9l-.6 5.4M15 9v5.4M20.4 9l.6 5.4" stroke={fg} strokeWidth="2.6" />
          <path d="M7.2 14.4c1.3 1.6 2.7 1.6 4 0 1.3 1.6 2.6 1.6 3.8 0 1.2 1.6 2.6 1.6 3.8 0 1.3 1.6 2.7 1.6 4 0" fill="none" stroke={fg} strokeWidth="1.4" />
          <path d="M15 17.2l1.7 2.4-1.7 2.4-1.7-2.4z" fill={fg} stroke="#fff4d0" strokeWidth="0.8" />
        </>
      )}
      {kind === 'home' && (
        <>
          <path d="M6.5 14.5 15 7l8.5 7.5" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 13.2V23h12v-9.8" fill={fg} stroke="#3b2d6a" strokeWidth="1.2" />
          <rect x="13" y="17" width="4" height="6" rx="0.8" fill="#3b2d6a" />
        </>
      )}
    </svg>
  )
}
