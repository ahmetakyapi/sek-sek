'use client'

import { useT } from '@/lib/i18n'

/** kürsü renkleri: altın, gümüş, bronz */
export const PODIUM = ['#ffcc66', '#d7dde6', '#d08a52']
export const PODIUM_NAME = ['Birinci Sıra', 'İkinci Sıra', 'Üçüncü Sıra']

/**
 * Sıra madalyonu: ilk üç madalya renginde, ışığı sol üstten alan dolu daire (üstünde rakam: renk körü de okur),
 * birincide küçük taç; dördüncüden sonrası sade rakam. Sıralama satırlarında ve yolcu ayrıntısında ortak.
 */
export function Medallion({ rank, size = 'md', crown = false }: { rank: number; size?: 'sm' | 'md'; crown?: boolean }) {
  const t = useT()
  const top = rank >= 1 && rank <= 3
  return (
    <span
      className={`lb-medal lb-medal-${size} ${top ? 'top' : ''}`}
      style={top ? { ['--podium' as string]: PODIUM[rank - 1] } : undefined}
      aria-label={top ? t(PODIUM_NAME[rank - 1]) : t('{n}. sıra', { n: rank })}
    >
      {crown && rank === 1 && (
        <span className="lb-medal-crown" aria-hidden>
          ♛
        </span>
      )}
      {rank}
    </span>
  )
}

/** Boş tablo: üstünde kimse olmayan küçük bir kürsü, başlık ve davet cümlesi */
export function EmptyPodium({ title, text, small = false }: { title: string; text: string; small?: boolean }) {
  // basamaklar: [sıra, sol x, üst y]; ön yüz 60'ta biter, üst yüz 5 birim derin
  const steps: [number, number, number][] = [
    [2, 8, 30],
    [1, 43, 17],
    [3, 78, 38],
  ]
  return (
    <div className={`lb-empty ${small ? 'small' : ''}`}>
      <svg viewBox="0 0 120 66" className="lb-empty-art" aria-hidden>
        <ellipse cx="60" cy="61" rx="56" ry="4" fill="#0e0d22" opacity="0.55" />
        {steps.map(([k, x, y]) => {
          const c = PODIUM[k - 1]
          return (
            <g key={k}>
              <polygon points={`${x + 3},${y} ${x + 31},${y} ${x + 34},${y + 5} ${x},${y + 5}`} fill={c} opacity="0.85" />
              <rect x={x} y={y + 5} width="34" height={55 - y} fill={c} opacity="0.45" />
              <rect x={x + 27} y={y + 5} width="7" height={55 - y} fill="#0e0d22" opacity="0.18" />
              <text x={x + 15} y={y + 5 + (55 - y) / 2 + 5} textAnchor="middle" className="lb-empty-num" fill="#0e0d22" opacity="0.7">
                {k}
              </text>
            </g>
          )
        })}
        <path className="lb-empty-star" d="M60 0.5 L61.7 5.6 L66.8 7.3 L61.7 9 L60 14.1 L58.3 9 L53.2 7.3 L58.3 5.6 Z" fill="#ffcc66" />
      </svg>
      <p className="lb-empty-title">{title}</p>
      <p className="lb-empty-text">{text}</p>
    </div>
  )
}
