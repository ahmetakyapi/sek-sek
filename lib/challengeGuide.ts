import { CHALLENGES, ESCAPE_ROOMS, MASTER_COURSES, POWER_COURSES, RAGE_COURSES, challengeMedals, courseOpen, courseScore, type Challenge } from '@/game/challenges'
import { formatGap } from '@/lib/storage'

export const tierOrder = ['kesit', 'usta', 'akis', 'efsane', 'evren', 'kabus'] as const
export type ChallengeTier = (typeof tierOrder)[number]
export const kindOf = (c: Challenge): ChallengeTier => c.tier ?? (c.map ? 'usta' : 'kesit')

/** Sabit parkur haritaları için zorluğu ilk kullanımda bir kere hesapla. Yıldızlar, liste, devam ve bitiş aynı sırayı paylaşır. */
const groups = new Map<ChallengeTier, Challenge[]>()
export function coursesIn(tier: ChallengeTier): Challenge[] {
  if (tier === 'kesit') return CHALLENGES
  const hit = groups.get(tier)
  if (hit) return hit
  const sorted = MASTER_COURSES.filter((c) => kindOf(c) === tier)
    .map((c) => ({ c, score: courseScore(c) }))
    .sort((a, b) => a.score - b.score || a.c.id.localeCompare(b.c.id))
    .map(({ c }) => c)
  groups.set(tier, sorted)
  return sorted
}

export function challengeGroup(c: Challenge) {
  if (c.power) return POWER_COURSES
  if (ESCAPE_ROOMS.some((x) => x.id === c.id)) return ESCAPE_ROOMS
  if (RAGE_COURSES.some((x) => x.id === c.id)) return RAGE_COURSES
  return coursesIn(kindOf(c))
}

/**
 * Aynı öbekte (Kesit, Usta, Efsane, Evren, Kâbus; Öfke Parkurları; Kaçış Odaları) listede bir sonraki açık mücadele.
 * Sıra listedekiyle aynıdır (elle çizilmiş kademelerde kolaydan zora). Bitiş ekranında "Sıradaki" (Enter) buna gider.
 */
export function nextChallenge(c: Challenge, finished: Set<string>, best: Record<string, number>): Challenge | null {
  const group = challengeGroup(c)
  const i = group.findIndex((x) => x.id === c.id)
  for (let j = i + 1; j < group.length; j++) if (courseOpen(group[j], finished, best)) return group[j]
  return null
}

/** Bir üst madalyanın dizini (0 altın) ve milisaniye farkı. Süre sınırına eşit koşu madalyayı alır. */
export function nextMedal(medals: readonly number[], ms: number) {
  for (let i = medals.length - 1; i >= 0; i--) {
    const gap = ms - medals[i] * 1000
    if (gap > 0) return { index: i, gap }
  }
  return null
}

/** Yalnız açık parkurlardan hedef seçilir. Aynı farkta kademenin doğal sırası korunur. */
export function challengeTargets(list: Challenge[], finished: Set<string>, best: Record<string, number>) {
  const fresh: Challenge[] = []
  const goals: { course: Challenge; gap: number }[] = []
  for (const course of list) {
    if (!courseOpen(course, finished, best)) continue
    const ms = best[course.id]
    if (!ms) fresh.push(course)
    else {
      const goal = nextMedal(challengeMedals(course), ms)
      if (goal) goals.push({ course, gap: goal.gap })
    }
  }
  return { all: list, fresh, medals: goals.sort((a, b) => a.gap - b.gap).map(({ course }) => course) }
}

// Fark küçükken 0,0 sn gösterme. Bir saniyenin altında kayıttaki milisaniyeyi koru.
export function gapText(ms: number, lang: string) {
  if (ms >= 1000) return formatGap(ms / 1000, lang)
  const value = (ms / 1000).toFixed(3)
  return lang === 'en' ? `${value} s` : `${value.replace('.', ',')} sn`
}
