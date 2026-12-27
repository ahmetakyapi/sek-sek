import { gapText } from '@/components/Challenges'
import { PortraitHead } from '@/components/Portrait'
import { MEDAL } from '@/components/ui'
import type { CharacterId } from '@/game/characters'
import { nextMedal } from '@/lib/challengeGuide'
import { useLang, useT } from '@/lib/i18n'
import { formatSec, formatTime } from '@/lib/storage'

const ORDER = ['altin', 'gumus', 'bronz'] as const
const GOAL = ['Altına {s}', 'Gümüşe {s}', 'Bronza {s}'] as const
/** çizgi altının biraz öncesinden başlar (sıfırdan başlasa üç madalya sağ yarıya sıkışırdı) ve bronzun biraz ötesinde biter */
const LEAD = 0.72
const TAIL = 1.1

/**
 * Şehir kartının madalya çizgisi (27 Aralık 2026, kullanıcı: "timeline daha iyi durabilir"): solda en hızlı, sağda en yavaş. Çizgi, o sürede
 * alınacak madalyanın rengine boyalı; paralar kendi sürelerinde durur, alınan para parlar. Rekor, yolcunun yüzüyle çizginin üstündedir.
 */
export default function MedalTimeline({ medals, best, hero }: { medals: [number, number, number]; best?: number; hero: CharacterId }) {
  const t = useT()
  const lng = useLang()
  const mine = best ? best / 1000 : null
  const from = Math.min(medals[0] * LEAD, (mine ?? Infinity) * 0.94)
  const to = Math.max(medals[2] * TAIL, (mine ?? 0) * 1.03)
  const at = (sec: number) => Math.min(97, Math.max(3, ((sec - from) / (to - from)) * 100))
  const goal = best ? nextMedal(medals, best) : null
  const stops = medals.map(at)
  return (
    <div className="medal-line" style={{ '--altin': `${stops[0]}%`, '--gumus': `${stops[1]}%`, '--bronz': `${stops[2]}%` } as React.CSSProperties}>
      <div className="medal-line-me" aria-hidden={!mine}>
        {mine && best && (
          <span className="medal-line-face" style={{ left: `clamp(38px, ${at(mine)}%, calc(100% - 38px))` }}>
            <PortraitHead id={hero} still />
            <b>{formatTime(best)}</b>
          </span>
        )}
      </div>
      <div className="medal-line-track">
        {mine && <i className="medal-line-pin" style={{ left: `${at(mine)}%` }} aria-hidden />}
        {ORDER.map((m, i) => (
          <span key={m} className="medal-line-stop" data-got={(mine !== null && mine <= medals[i]) || undefined} data-next={goal ? goal.index === i || undefined : (!mine && i === 2) || undefined} style={{ left: `${stops[i]}%`, '--coin': MEDAL[m].color, '--ring': MEDAL[m].ring } as React.CSSProperties}>
            <i className="medal-line-coin" aria-hidden>★</i>
            <b>{formatSec(medals[i])}</b>
            <small>{t(MEDAL[m].label)}</small>
          </span>
        ))}
      </div>
      <p className="medal-line-note">
        {!best ? t('Rekorun yok: önce bronzu hedefle.') : goal ? <strong>{t(GOAL[goal.index], { s: gapText(goal.gap, lng) })}</strong> : <strong>{t('Altın senin: şimdi sıralamaya oyna.')}</strong>}
      </p>
    </div>
  )
}
