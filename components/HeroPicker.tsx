'use client'

import { useRef, useState } from 'react'
import HeroMini from '@/components/HeroMini'
import { PortraitFill, PortraitHead } from '@/components/Portrait'
import type { Kit } from '@/game/accessories'
import { CHARACTERS, CHARACTER_IDS, heroOpen, unlockNeed, type CharacterId } from '@/game/characters'
import { characterFor, useLang, useT } from '@/lib/i18n'

interface ScarfColor {
  color: string
  shade: string
}

/** Boyut varyantları: lg şehir kartı, md kurulum ekranları (Düello, Co-op), sm mola ve dar çubuklar */
export type HeroPickerSize = 'lg' | 'md' | 'sm'

const SIZE: Record<HeroPickerSize, { card: string; fig: string; name: string }> = {
  lg: { card: 'min-h-[72px] px-1 pb-0.5 pt-0.5 short:min-h-[60px]', fig: 'h-[42px] short:h-[38px]', name: 'text-[17px] max-sm:text-base short:text-base' },
  md: { card: 'min-h-[66px] px-1 pb-1 pt-0.5 short:min-h-[56px]', fig: 'h-[46px] short:h-[38px]', name: 'text-base' },
  sm: { card: 'min-h-[60px] px-1 pb-0.5 pt-0.5 short:min-h-[48px]', fig: 'h-[42px] short:h-[32px]', name: 'text-[14px]' },
}

/**
 * Yolcu seçici (Uktun, Memo, Avrupa Defteri'nin Lina ile Teo'su ve misafir yolcular Defne, Ayaz, Lale): kartlar dörtlü
 * sıralarda (yedi kart 4+3; `stack`: dar kutularda üçlü; `row`: alçak ekran çubuğunda tek sıra), her kartta oyundaki çizimle
 * canlı küçük figür (nefes, göz kırpma, imza hareketi: Lina keman çalar, Teo fotoğraf çeker, Defne künefe yer, Ayaz horon
 * oynar, Lale duvara lale çizer) ve ad; rol erişilebilirlik etiketinde ve ipucunda (kartlar kısa kalsın diye kartta yazmaz).
 * Seçilince figür küçük bir zıplama ve dönüş yapar; seçili kart tonlu çerçeve ve tikli. Kilitli yolcu (`best`e göre,
 * game/characters.ts `heroOpen`) silüet olarak görünür, silüetin üstünde kısa açılma koşulu ("Atina’yı Bitir", "Avrupa’da 3
 * Şehir · 1/3"; alçak ekranda yalnız kilit ve ilerleme, tamamı etikette ve ipucunda); seçilemez.
 * Şehir kartında, Düello ve Co-op kurulumunda, molada ve Mağaza'da aynı görünüm; yalnız boyut değişir. Klavye: ←/→ (ve ↑/↓)
 * açık komşuya geçer, 1-7 doğrudan seçer (odak seçicideyken); Tab yalnız seçili karta durur (radyo grubu). Odak halkası
 * altın, hedef en az 56 px (alçak ekranda 48 px). Hareketi azalt açıkken figür durgun, geçiş animasyonu yok.
 */
export default function HeroPicker({
  value,
  onChange,
  best,
  size = 'lg',
  label,
  tone = 'var(--color-gold)',
  scarfOf,
  kitOf,
  stack = false,
  row = false,
  illustrated = false,
  faces = false,
  className = '',
}: {
  value: CharacterId
  onChange: (id: CharacterId) => void
  /** kaydın en iyi süreleri (`save.best`): Avrupa yolcularının kilidi buna göre açılır */
  best: Record<string, unknown> | undefined
  size?: HeroPickerSize
  /** erişilebilirlik etiketi (varsayılan "Yolcu"); Düello'da "1. Oyuncunun Yolcusu" gibi */
  label?: string
  /** seçili kartın çerçeve rengi (iki oyunculu ekranlarda oyuncunun rengi) */
  tone?: string
  scarfOf?: (id: CharacterId) => ScarfColor | null
  kitOf?: (id: CharacterId) => Kit | undefined
  /** dar kutularda üçlü sıralar (oyuncu başına seçici) */
  stack?: boolean
  /** tek sıra (alçak ekranın alt çubuğu, düğmelerin üstünde): kartlar yan yana, kutuyu eşit paylaşır */
  row?: boolean
  /** Karakter galerisinde açık yolcuları resimli portreleriyle göster. */
  illustrated?: boolean
  /** figür yerine yüz (mola): küçük kartta boy figürü seçilmiyordu, yüz yolcuyu ilk bakışta tanıtır */
  faces?: boolean
  className?: string
}) {
  const t = useT()
  const lng = useLang()
  const box = useRef<HTMLDivElement>(null)
  // seçim sayacı: her yeni seçimde seçilen kartın figürü bir kez zıplar
  const hops = useRef<Partial<Record<CharacterId, number>>>({})
  const [hint, setHint] = useState<CharacterId | null>(null)
  const s = SIZE[size]
  const open = (id: CharacterId) => heroOpen(id, best)

  const pick = (id: CharacterId, focus = false) => {
    if (!open(id)) {
      setHint((current) => current === id ? null : id)
      return
    }
    setHint(null)
    if (id !== value) {
      hops.current[id] = (hops.current[id] ?? 0) + 1
      onChange(id)
    }
    if (focus) box.current?.querySelector<HTMLElement>(`[data-hero="${id}"]`)?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const list = CHARACTER_IDS.filter(open)
    const at = Math.max(0, list.indexOf(value))
    let next: CharacterId | null = null
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = list[(at + list.length - 1) % list.length]
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = list[(at + 1) % list.length]
    else if (/^[1-7]$/.test(e.key)) next = CHARACTER_IDS[Number(e.key) - 1]
    if (!next) return
    e.preventDefault()
    e.stopPropagation()
    pick(next, true)
  }

  const requirement = hint && unlockNeed(hint, best, lng === 'en')
  return (
    <div className={`relative min-w-0 ${className}`}>
      <div ref={box} role="radiogroup" data-pair={stack || undefined} onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHint(null)
      }} aria-label={label ?? t('Yolcu')} onKeyDown={onKey} className={`hero-picker grid gap-1.5 short:gap-1 ${row ? 'grid-flow-col auto-cols-[minmax(0,1fr)]' : stack ? 'grid-cols-3 short:min-[800px]:grid-cols-4' : 'grid-cols-4'}`}>
        {CHARACTER_IDS.map((id) => {
          const on = value === id
          const c = CHARACTERS[id]
          const role = characterFor(lng, id)?.role ?? c.role
          const need = unlockNeed(id, best, lng === 'en')
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={need ? true : undefined}
              aria-label={need ? `${c.name}, ${t('Kilitli')}: ${need.text}${need.progress ? ` (${need.progress})` : ''}` : `${c.name}, ${role}`}
              title={need ? `${need.text}${need.progress ? ` · ${need.progress}` : ''}` : role}
              data-hero={id}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(id)}
              // fareyle kilitli kartın üstüne gelince koşul notta görünür (kartta yalnız kilit ve ilerleme kalır)
              onMouseEnter={need ? () => setHint(id) : undefined}
              onMouseLeave={need ? () => setHint((h) => (h === id ? null : h)) : undefined}
              className={`hero-card relative flex min-w-0 flex-col items-center border-2 text-center transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${s.card} ${need ? 'cursor-not-allowed border-line/60 bg-ink/40' : on ? 'bg-ink/60' : 'border-line bg-panel-2 opacity-90 hover:border-accent-2 hover:opacity-100'}`}
              style={on ? { borderColor: tone, boxShadow: `inset 0 0 0 2px color-mix(in srgb, ${tone} 35%, transparent)` } : undefined}
            >
              <span className={`relative block w-full shrink-0 ${s.fig}`}>
                {illustrated ? (
                  <span key={hops.current[id]} className="gallery-face"><PortraitFill id={id} live={on} face /></span>
                ) : faces ? (
                  <span className="absolute inset-0 flex justify-center">
                    <PortraitHead id={id} still={!on} scarf={scarfOf?.(id) ?? null} accessory={kitOf?.(id)} className={need ? 'opacity-35 grayscale' : ''} />
                  </span>
                ) : (
                  <HeroMini id={id} scarf={scarfOf?.(id) ?? null} kit={kitOf?.(id)} locked={!!need} hop={hops.current[id] ?? 0} className="absolute inset-0 h-full w-full" />
                )}
                {need && (
                  <span className="hero-lock absolute inset-0 flex flex-col items-center justify-center px-0.5 text-[11px] font-semibold leading-[1.15] text-cream [text-shadow:0_1px_2px_#000]">
                    <span>
                      <svg aria-hidden className="inline-block align-text-bottom text-gold" width="13" height="15" viewBox="0 0 16 18" fill="none">
                        <path d="M4 8V6a4 4 0 0 1 8 0v2" stroke="currentColor" strokeWidth="2"/>
                        <rect x="1" y="7" width="14" height="10" rx="3" fill="currentColor"/>
                        <path d="M8 11v2" stroke="#141b34" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      {/* ilerlemeli koşulda kartta kilit + ilerleme hapı; koşulun metni notta ve başlıkta */}
                      {!need.progress && <span className="hero-requirement short:hidden"> {need.short}</span>}
                    </span>
                    {need.progress && <span className="nowrap text-gold">{need.progress}</span>}
                  </span>
                )}
              </span>
              <span className={`block font-display leading-tight ${need ? 'text-muted' : 'text-cream'} ${s.name} ${stack ? 'short:-mx-1 short:text-center short:text-[11px] short:tracking-tight' : 'max-w-full'}`}>{c.name}</span>
              {on && (
                <span aria-hidden className="hero-selected absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-ink text-[13px] font-bold leading-none text-ink" style={{ background: tone }}>
                  ✓
                </span>
              )}
            </button>
          )
        })}
      </div>
      {/* Açılma koşulu yatay kayan kartların dışında kalır. */}
      {hint && requirement && (
        <span role="status" className="hero-locked-note">{CHARACTERS[hint].name} · {requirement.text} {requirement.progress}</span>
      )}
    </div>
  )
}
