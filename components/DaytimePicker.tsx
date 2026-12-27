'use client'

import { VAKITLER, type Vakit } from '@/game/types'
import { useT } from '@/lib/i18n'

const NAME: Record<Vakit, string> = { gunduz: 'Gündüz', aksam: 'Gün Batımı', gece: 'Gece' }

/** vaktin simgesi: güneş, ufka inen güneş, hilal ve yıldız */
function DaytimeIcon({ v, on }: { v: Vakit; on: boolean }) {
  const c = on ? '#2a1a10' : 'currentColor'
  if (v === 'gunduz')
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
        <circle cx="12" cy="12" r="4.6" fill={c} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <rect key={a} x="11" y="1.6" width="2" height="3.6" rx="1" fill={c} transform={`rotate(${a} 12 12)`} />
        ))}
      </svg>
    )
  if (v === 'aksam')
    return (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
        <path d="M5 16a7 7 0 0 1 14 0z" fill={c} />
        <rect x="2" y="17" width="20" height="2" rx="1" fill={c} />
        <rect x="6" y="20.4" width="12" height="1.6" rx="0.8" fill={c} opacity="0.6" />
        {[-60, -30, 0, 30, 60].map((a) => (
          <rect key={a} x="11.2" y="3" width="1.6" height="3" rx="0.8" fill={c} transform={`rotate(${a} 12 16)`} />
        ))}
      </svg>
    )
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
      <path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.4A7 7 0 0 1 15.5 3.5z" fill={c} />
      <path d="M19 4l.7 1.6 1.6.7-1.6.7L19 8.6l-.7-1.6-1.6-.7 1.6-.7z" fill={c} />
    </svg>
  )
}

/**
 * Şehrin vakti: gündüz, gün batımı, gece. Yalnız görünüş (ışık, gök, fenerler); fizik, süre ve skor aynı.
 * Şehir kartında durur; seçim şehir başına kaydedilir ve arkadaki şehir hemen o vakte geçer.
 */
export default function DaytimePicker({ value, onChange }: { value: Vakit; onChange: (v: Vakit) => void }) {
  const t = useT()
  return (
    <div className="ml-auto flex items-center [@media(max-height:500px)]:hidden" role="radiogroup" aria-label={t('Vakit')}>
      <div className="flex gap-0.5 rounded-sm border border-line bg-ink/60 p-0.5">
        {VAKITLER.map((v) => {
          const on = v === value
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(v)}
              title={t(NAME[v])}
              aria-label={t(NAME[v])}
              className={`flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 text-[12px] font-bold transition-[background,transform] duration-150 active:scale-95 ${
                on ? (v === 'gece' ? 'bg-[#b8c4ff] text-[#2a1a10]' : v === 'aksam' ? 'bg-[#ffb07a] text-[#2a1a10]' : 'bg-gold text-[#2a1a10]') : 'text-cream/80 hover:bg-white/10'
              }`}
            >
              <DaytimeIcon v={v} on={on} />
              {on && <span className="max-[400px]:hidden">{t(NAME[v])}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
