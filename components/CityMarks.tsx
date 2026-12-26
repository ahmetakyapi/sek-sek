'use client'

import { ItemIcon } from '@/components/HudBits'
import { MedalBadge, medalFor } from '@/components/ui'
import type { LevelDef } from '@/game/types'
import { useT } from '@/lib/i18n'
import { formatTime } from '@/lib/storage'

/**
 * Şehrin durumu resimli: rekor ve madalya, bulunan hatıralar, gizli pul, nazar boncuğu, boss (26 Aralık 2026, kullanıcı:
 * "bu ekranı da iyileştirmeliyiz"; eskiden "Pul —" "Nazar —" yazan gri haplardı). Bulunan renkli, kalan soluk ve kesik çizgili.
 */
export default function CityMarks({ level, best, stamp, charm, boss }: { level: LevelDef; best?: { timeMs: number; items: boolean[] }; stamp: boolean; charm: boolean; boss: boolean }) {
  const t = useT()
  const found = best ? best.items.filter(Boolean).length : 0
  const marks = [
    { key: 'item', name: t('Hatıra'), value: `${found}/3`, on: found > 0, icon: <ItemIcon city={level.city} taken={found > 0} size={26} /> },
    { key: 'stamp', name: t('Pul'), on: stamp, icon: <span className="cm-stamp">✦</span> },
    { key: 'charm', name: t('Nazar'), on: charm, icon: <span className="cm-charm" /> },
    {
      key: 'boss',
      name: t('Boss'),
      on: boss,
      icon: (
        <svg width="26" height="22" viewBox="0 0 26 22" fill="currentColor">
          <path d="M3 18 1 5l6.5 5L13 2l5.5 8L25 5l-2 13z" />
          <path d="M3 19.5h20V22H3z" opacity=".6" />
        </svg>
      ),
    },
  ]
  return (
    <ul className="city-marks">
      <li data-on={!!best}>
        <span className="cm-icon" aria-hidden>{best ? <MedalBadge medal={medalFor(level, best.timeMs)} /> : <span className="cm-flag">⚑</span>}</span>
        <span className="cm-name tabular-nums">{best ? formatTime(best.timeMs) : t('İlk Koşu')}</span>
      </li>
      {marks.map((m) => (
        <li key={m.key} data-on={m.on} aria-label={`${m.name}: ${m.value ?? (m.on ? t('Bulundu') : t('Saklı'))}`}>
          <span className="cm-icon" aria-hidden>{m.icon}</span>
          <span className="cm-name tabular-nums">{m.name}{m.value ? ` ${m.value}` : ''}</span>
        </li>
      ))}
    </ul>
  )
}
