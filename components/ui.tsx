'use client'

import { useT } from '@/lib/i18n'
import { tapticPattern } from '@/lib/native'
import { IS_APP } from '@/lib/site'
import { createContext, useContext, useEffect, useRef } from 'react'
import { cityImage, cityThumb } from '@/game/paintings'
import type { LevelDef } from '@/game/types'

/** Menülerin arkasındaki boyalı şehrin kimliği; oyunun kendisi görünecekse null (Game.tsx verir) */
export const MenuScene = createContext<string | null>(null)

export function Overlay({ children, dim = false, blur = false, art }: { /** arkadaki şehir (`MenuScene`in yerine) */ art?: string; children: React.ReactNode; dim?: boolean; /** arkadaki oyun hafif bulanır (Mola) */ blur?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const menu = useContext(MenuScene)
  const scene = dim ? null : (art ?? menu)
  // her ekran en üstten açılır
  useEffect(() => {
    ref.current?.scrollTo(0, 0)
  }, [])
  return (
    <>
    {scene && <div className="menu-scene" aria-hidden style={{ backgroundImage: `url(${cityImage(scene)}), url(${cityThumb(scene)})` }} />}
    <div
      ref={ref}
      className={`scene-shade overlay-scroll absolute inset-0 z-20 flex overflow-y-auto p-4 ${dim ? 'bg-ink/60' : scene ? '' : 'bg-ink/35'} ${blur ? 'backdrop-blur-[3px]' : ''}`}
      // kayan katman çentiğin altından başlar: iOS Safari durum çubuğunun altına giren kayan içeriği bulanıklaştırıyordu
      style={{ top: 'env(safe-area-inset-top)', paddingTop: '16px', paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
    >
      <div className="m-auto flex w-full justify-center">{children}</div>
    </div>
    </>
  )
}

/** düğme yazısının başındaki simgeyi ayrı tutar: simgeyle yazı arasında boşluk kalır (düğmede flex aralığı, başka yerde .ico payı) */
const ICON = /^([^\p{L}\p{N}\s"“'(%+~:?\[-]+)\s+(.+)$/su
export function ic(s: string): React.ReactNode {
  const m = ICON.exec(s)
  if (!m) return s
  return (
    <>
      <span aria-hidden="true" className="ico">
        {m[1]}
      </span>
      <span>{m[2]}</span>
    </>
  )
}

export const displayName = (l: LevelDef) => (l.nickname ? `${l.name} (${l.nickname})` : l.name)

/**
 * Dar hücrede uzun şehir adı (Kahramanmaraş, Afyonkarahisar) üç noktayla kesilmez, yazısı biraz küçülür (5 Aralık 2026,
 * kullanıcı: "hiçbir şey 3 noktayla bölünmesin"). Döner: ad uzunsa yazı boyunu oranlayan stil.
 */
export const fitName = (name: string): React.CSSProperties | undefined => (name.length > 9 ? { fontSize: `${Math.max(0.75, 9.5 / name.length).toFixed(2)}em` } : undefined)

export { medalFor, type Medal } from '@/components/medal'
import type { Medal } from '@/components/medal'

/** `mark`: renk körü paletinde rozetin içinde görünen sıra rakamı (globals.css `.cb-mark`) */
export const MEDAL: Record<Medal, { label: string; color: string; ring: string; mark: string }> = {
  altin: { label: 'Altın', color: '#ffcc66', ring: '#b8862a', mark: '1' },
  gumus: { label: 'Gümüş', color: '#d7dde6', ring: '#8f99a8', mark: '2' },
  bronz: { label: 'Bronz', color: '#d08a52', ring: '#8a5530', mark: '3' },
}

export function MedalBadge({ medal, size = 'sm' }: { medal: Medal | null; size?: 'sm' | 'lg' }) {
  const t = useT()
  if (!medal) return null
  const m = MEDAL[medal]
  const d = size === 'lg' ? 'h-9 w-9 text-[11px]' : 'h-4 w-4 text-[0px]'
  return (
    <span className="inline-flex items-center gap-1.5" title={t('{m} Madalya', { m: t(m.label) })}>
      <span className={`inline-flex items-center justify-center rounded-full border-2 font-bold text-ink ${d}`} style={{ background: m.color, borderColor: m.ring }}>
        {size === 'lg' ? '★' : ''}
        <i className="cb-mark" aria-hidden>{m.mark}</i>
      </span>
      {size === 'lg' && <span className="font-display text-base text-cream">{t('{m} Madalya', { m: t(m.label) })}</span>}
    </span>
  )
}

type Rumble = { playEffect?: (type: 'dual-rumble', p: { duration: number; strongMagnitude: number; weakMagnitude: number; startDelay?: number }) => Promise<unknown> }

/** Telefonda titreşim, bağlı oyun kolunda gürleme (aynı desen: titreş, dur, titreş…) */
let hapticScale = 1
/** Kolaylık: titreşim yoğunluğu (0 = kapalı, 0.5, 1); Game.tsx kayıttan ayarlar */
export const setHapticScale = (v: number) => {
  hapticScale = v
}
export function haptic(ms0: number | number[]) {
  try {
    if (typeof navigator === 'undefined' || hapticScale <= 0) return
    // yoğunluk: titreşim süreleri (çift indisler) oranlanır, aralar aynı kalır
    const ms = Array.isArray(ms0) ? ms0.map((d, i) => (i % 2 === 0 ? Math.max(5, Math.round(d * hapticScale)) : d)) : Math.max(5, Math.round(ms0 * hapticScale))
    // iOS uygulamasında navigator.vibrate yok: Taptic Engine
    if (IS_APP) tapticPattern(Array.isArray(ms) ? ms : [ms])
    else if ('vibrate' in navigator) navigator.vibrate(ms)
    const pads = navigator.getGamepads ? navigator.getGamepads() : []
    const parts = Array.isArray(ms) ? ms : [ms]
    for (const p of pads) {
      const act = (p as (Gamepad & { vibrationActuator?: Rumble }) | null)?.vibrationActuator
      if (!act?.playEffect) continue
      // desendeki her titreşim parçası sırasıyla; kısa vuruşlar kolda hafif, uzunlar güçlü
      let at = 0
      parts.forEach((d, i) => {
        if (i % 2 === 0) void act.playEffect!('dual-rumble', { startDelay: at, duration: Math.max(20, d * 1.5), strongMagnitude: Math.min(1, d / 60), weakMagnitude: 0.5 }).catch(() => {})
        at += d
      })
    }
  } catch {
    /* desteklenmiyor */
  }
}

/** Ekran içindeki öbeğin başlığı: renkli eşkenar dörtgen, ad ve kısa not (Modlar, Ayarlar) */
/**
 * Ayarlar bölümü: başlık ve altında tek panel; içindeki satırlar (Toggle, Choice, SetRow) ince çizgiyle ayrılır.
 * Ayarlar ekranının her bölümü bu kalıpla durur: dağınık kutular yok, aynı satır yüksekliği, sağda denetim.
 */
export function SetSection({ title, note, tone, grow, className = '', children }: { title: string; note?: string; tone?: string; /** geniş ekranda sütunun boş kalan yerinden alacağı pay (aşağı yukarı satır sayısı) */ grow?: number; className?: string; children: React.ReactNode }) {
  return (
    <section className={`set-sec min-w-0 ${className}`} style={grow ? { flexGrow: grow } : undefined}>
      <SectionTitle title={title} note={note} tone={tone} />
      <div className="set-panel mt-1.5">{children}</div>
    </section>
  )
}

/** Ayar satırı: solda ad ve açıklama, sağda denetim (düğme, seçim); `Toggle` satırıyla aynı ölçü */
export function SetRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full items-center justify-between gap-3 px-1 py-2 short:py-1.5">
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-cream short:text-[13px]">{label}</span>
        {hint && <span className="toggle-hint block text-[13px] leading-snug text-muted short:hidden">{hint}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">{children}</span>
    </div>
  )
}

export function SectionTitle({ title, note, tone = 'var(--color-gold)', className = '' }: { title: string; note?: string; tone?: string; className?: string }) {
  return (
    <h3 className={`flex min-w-0 items-baseline gap-2 ${className}`}>
      <span className="h-2.5 w-2.5 shrink-0 translate-y-[-1px] rotate-45" style={{ background: tone }} aria-hidden />
      {/* başlık tek satırda kalır, yer daralınca kısalan nottur (başlık iki satıra bölünmez) */}
      <span className="shrink-0 whitespace-nowrap font-display text-[17px] text-cream">{title}</span>
      {note && <span className="min-w-0 truncate text-[13px] text-muted">{note}</span>}
    </h3>
  )
}
