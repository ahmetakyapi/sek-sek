import { cityImage } from '@/game/paintings'
import { createContext, useContext } from 'react'
import { useT } from '@/lib/i18n'
import CityTrail from './CityTrail'
import type { LevelDef, Vakit } from '@/game/types'
import { plateOf } from '@/game/levels'

/** Panel başlığı: şehrin manzarası, posta pulu biçiminde plaka ve şehir adı. */
export default function CityBanner({ level, index, total, eyebrow, height = 120, short, wide, time, reached }: { level: LevelDef; index?: number; total?: number; eyebrow?: string; height?: number; short?: number; wide?: number; time?: Vakit; reached?: number }) {
  // Avrupa Defteri'nde pulun üstünde ülke kısaltması (GR, IT…)
  const plate = plateOf(level).text
  const t = useT()
  return (
    // short: yatay telefonda (alçak ekranda) daha basık şerit; giriş kartı kaydırmadan sığsın
    <div
      data-time={time} className="city-banner relative -mx-6 -mt-[calc(14px+1.25rem)] mb-4 wide:-mx-8 h-[var(--bh)] overflow-hidden [@media(max-height:500px)]:mb-2 [@media(max-height:500px)]:h-[var(--bh-short)] wide:h-[var(--bh-wide)] wide:[@media(max-height:700px)]:h-[var(--bh)]"
      style={{ '--bh': `${height}px`, '--bh-short': `${short ?? height}px`, '--bh-wide': `${wide ?? height}px` } as React.CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cityImage(level.id)} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '50% 45%' }} />
      <div className="banner-light absolute inset-0" />
      {time && <CityTrail level={level} reached={reached} />}
      <div className="stamp absolute right-4 top-5 origin-top-right rotate-[5deg] text-center text-[#0c142b] shadow-lg short:top-3 short:scale-[0.7]">
        <div className="border-2 border-dashed border-[#0c142b]/40 px-2.5 py-1">
          <p className="font-display text-3xl leading-none">{plate}</p>
          <p className="text-[12px] font-bold tracking-[0.1em] max-sm:hidden">{level.name.toLocaleUpperCase('tr')}</p>
        </div>
      </div>
      <div className="absolute bottom-2 left-6 right-28">
        {eyebrow || index !== undefined ? (
          <p className="text-[14px] font-semibold text-cream [text-shadow:0_1px_0_#0c142b]">
            {eyebrow ?? `${(index ?? 0) + 1} / ${total ?? 0} · ${t(level.difficulty)}`}
          </p>
        ) : null}
        <h2 className="font-display text-4xl leading-none text-cream [text-shadow:0_3px_0_#0c142b] short:text-2xl">
          {level.name}
          {level.nickname ? <span className="ml-2 whitespace-nowrap text-xl text-accent-2">({level.nickname})</span> : null}
        </h2>
      </div>
    </div>
  )
}

/** Sıkı ayar kutucukları (mola): açıklama kutucuğun ipucunda, ad ve anahtar tek satırda; iki sütunlu ızgaraya dizilir. Görünüşü `.mola .ctog` (globals.css) */
export const CompactToggles = createContext(false)
/** Ayarlar ekranının kart görünümü: adı ve anahtarı üstte, ne işe yaradığı altta (iki sütunlu ızgarada) */
export const CardToggles = createContext(false)

export function Toggle({ label, on, onChange, hint, tag }: { label: string; on: boolean; onChange: () => void; hint?: string; /** adın yanında hep görünen kısa uyarı (alçak ekranda açıklama gizlenir, bu kalır) */ tag?: string }) {
  const compact = useContext(CompactToggles)
  const card = useContext(CardToggles)
  if (card)
    return (
      <button type="button" role="switch" aria-checked={on} onClick={onChange} className={`flex h-full w-full flex-col border-2 px-3 py-2.5 text-left transition-colors ${on ? 'border-gold/45 bg-gold/[0.06]' : 'border-line bg-ink/30 hover:bg-panel-2/60'}`}>
        <span className="flex w-full items-center justify-between gap-2">
          <span className="min-w-0 text-[14px] font-semibold leading-tight text-cream">
            {label}
            {tag && <span className="block whitespace-nowrap text-[12px] font-bold text-accent-2">{tag}</span>}
          </span>
          <span className="px-switch shrink-0" data-on={on} />
        </span>
        {hint && <span className="card-hint mt-1 overflow-hidden text-[13px] leading-snug text-muted">{hint}</span>}
      </button>
    )
  if (compact)
    return (
      <button type="button" role="switch" aria-checked={on} onClick={onChange} title={hint} className="ctog flex w-full items-center justify-between gap-2 px-3 py-2 text-left short:py-1.5">
        <span className="min-w-0 text-[13px] font-semibold leading-tight text-cream">
          {label}
          {tag && <span className="block text-[12px] font-bold text-accent-2">{tag}</span>}
        </span>
        <span className="px-switch shrink-0" data-on={on} />
      </button>
    )
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onChange} className="flex w-full items-center justify-between gap-3 px-1 py-2 text-left short:py-1.5">
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-cream short:text-[13px]">
          {label}
          {tag && <span className="ml-2 whitespace-nowrap text-[12px] font-bold tracking-[0.06em] text-accent-2">{tag}</span>}
        </span>
        {/* alçak ekranda açıklama gizlenir: ayarlar kaydırmadan sığsın (adı başlık olarak kalır) */}
        {hint && <span className="toggle-hint block text-[13px] leading-snug text-muted short:hidden">{hint}</span>}
      </span>
      <span className="px-switch" data-on={on} />
    </button>
  )
}

/**
 * Açık/kapalı ayarın altında ince ses düzeyi çubuğu (0-100). Kapalıyken gizlenir: liste kısa kalsın. `onCommit` sürgü
 * bırakılınca (fare, dokunma ya da ok tuşu) çağrılır: ses örneği o an çalar, sürüklerken üst üste binmez.
 */
export function Level({ label, value, onChange, onCommit }: { label: string; value: number; onChange: (v: number) => void; onCommit?: () => void }) {
  return (
    <label className="flex items-center gap-3 px-1 pb-2 pt-0.5 text-[13px] text-muted short:pb-1.5">
      <span className="w-14 shrink-0">{label}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(value * 100)} onChange={(e) => onChange(Number(e.target.value) / 100)} onPointerUp={onCommit} onKeyUp={(e) => /^(Arrow|Home|End|Page)/.test(e.key) && onCommit?.()} className="px-range min-w-0 flex-1" aria-label={label} aria-valuetext={`%${Math.round(value * 100)}`} />
      <span className="w-9 shrink-0 text-right tabular-nums text-cream">{Math.round(value * 100)}</span>
    </label>
  )
}

/** Birkaç seçenekten biri: küçük, yan yana düğmeler (Rahat Mod hızı gibi) */
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-1 pb-2 pt-0.5 text-[13px] text-muted short:pb-1.5" role="group" aria-label={label}>
      <span className="shrink-0">{label}</span>
      {/* seçenekler eşit genişlikte; yanına sığmazsa etiketin altına kendi satırına iner: dar sütunda (molanın sağ sütunu)
          panelden taşmaz, yazısı kesilmez (1 Aralık 2026) */}
      <span className="ml-auto grid min-w-0 max-w-[240px] shrink grow basis-[176px] auto-cols-fr grid-flow-col gap-1">
        {options.map((o) => (
          <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)} className={`min-h-[28px] min-w-0 px-1 py-1 text-[13px] font-bold tabular-nums ${value === o.v ? 'bg-gold text-ink' : 'bg-ink/40 text-muted hover:text-cream [box-shadow:inset_0_0_0_2px_#37337a]'}`}>
            {o.label}
          </button>
        ))}
      </span>
    </div>
  )
}
