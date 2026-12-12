import { useMemo } from 'react'
import type { LevelDef } from '@/game/types'
import { useT } from '@/lib/i18n'

/** Haritadaki bayrakların sırası, uzaklığı ve kotu. Gizli köşeleri ve toplananları ele vermez. */
export default function CityTrail({ level, reached }: { level: LevelDef; reached?: number }) {
  const t = useT()
  const flags = useMemo(() => {
    const out: { x: number; y: number }[] = []
    for (const [row, line] of level.map.entries()) {
      for (let i = line.indexOf('F'); i >= 0; i = line.indexOf('F', i + 1))
        out.push({ x: 12 + 280 * i / level.map[0].length, y: 7 + row * 30 / level.map.length })
    }
    return out.sort((a, b) => a.x - b.x)
  }, [level.map])
  if (!flags.length) return null
  const route = 'M6 34 ' + flags.map((f) => 'L' + f.x + ' ' + f.y).join(' ') + ' L298 26'
  const count = reached == null ? flags.length : reached + '/' + flags.length
  return (
    <div className="city-trail" title={t('Checkpoint')}>
      <svg viewBox="0 0 304 46" aria-hidden>
        <path fill="currentColor" opacity=".13" d={route + ' V46 H6 Z'} />
        <path className="itinerary" pathLength={1} d={route} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {flags.map(({ x, y }, i) => (
          <g key={i} transform={`translate(${x} ${y})`} className={reached != null && i < reached ? 'passed' : ''}>
            <circle r="3.2" stroke="currentColor" fill="var(--color-panel)" strokeWidth="1.6" />
            <path d="M0 -3V-13l8 2.5-8 3" stroke="currentColor" fill="currentColor" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      <span>{count} {t('Checkpoint')}</span>
    </div>
  )
}
