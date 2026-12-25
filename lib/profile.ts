import { medalFor, type Medal } from '@/components/medal'
import { isCharacterId } from '@/game/characters'
import { NO_KIT, type Hero, type Kit } from '@/game/accessories'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import type { LevelDef } from '@/game/types'
import { ACHIEVEMENTS, isEarned } from '@/lib/achievements'
import { emptyStats, liveStreak, scarfFor, travellerTitle } from '@/lib/extras'
import { kitOf, scarfIdOf, titleFacts, type Save } from '@/lib/storage'

/** Profilde bir şehrin satırı: en iyi süre, madalya ve toplananlar */
export interface ProfileCity {
  id: string
  timeMs: number
  deaths: number
  items: number
  plays?: number
  /** şehrin bütün yolcuları arasında süre sırası (yalnız herkese açık profilde) */
  rank?: number
  medal: Medal | null
  /** %100: üç hatıra, pul ve nazar aynı koşuda */
  full: boolean
  stamp: boolean
  charm: boolean
  boss: boolean
}

/** Profil kartının bütün verisi: oyun içi (kayıttan) ve herkese açık sayfa (sunucudan) aynı biçimi kullanır */
export interface ProfileData {
  name: string
  /** katılım günü (ISO); oyun içinde bilinmeyebilir */
  since: string | null
  hero: Hero
  kit: Kit
  scarf: string
  /** unvan (TR; arayüzde t() ile çevrilir) */
  title: string
  /** Türkiye'nin bitirilen şehirleri: toplamlar, unvan ve yol halkası bunları sayar */
  cities: Record<string, ProfileCity>
  /** yurt dışı defterlerinin bitirilen şehirleri (tabloda defter seçilince görünür) */
  world: Record<string, ProfileCity>
  /** kazanılan başarımların kimlikleri */
  earned: string[]
  /** vitrine sabitlenen en çok üç başarım (kazanılmış olanlar) */
  pins: string[]
  totals: { keeps: number; stamps: number; charms: number; bosses: number; golds: number; seals: number }
  trioDays: number
  streak: number
  /** Haftalık Turnuva kürsüleri: sıra (1-3) → kaç kez */
  podium: Record<number, number>
  /** son rekorlar (yeniden eskiye); yalnız herkese açık profilde */
  recent: { id: string; timeMs: number; at: string }[]
  runs: number
  playMs: number
}

const isHero = (h: unknown): h is Hero => isCharacterId(h)

/**
 * Kayıttan gelen sayaç. Bulut kaydı istemciden gelir ve herkese açık profile (`/oyuncu/<ad>`, Skor Tablosu'ndaki yolcu
 * ayrıntısı) çıkar: nesne ya da metin gelirse React çizimde çöker, profili açan her yolcunun ekranı düşerdi. Yalnız sonlu,
 * negatif olmayan tamsayı geçer; gerisi 0.
 */
const count = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0)

/** Vitrin: sabitlenenler (kazanılmış olanlar); hiç sabitlenmediyse en son kazanılan üç başarım */
export function showcase(earned: string[], pins: string[] | undefined): string[] {
  // kayıttaki `pins` dizi olmayabilir (istemciden gelir): yoksa sayılır
  const list = Array.isArray(pins) ? pins : undefined
  const own = (list ?? []).filter((id, i, a) => earned.includes(id) && a.indexOf(id) === i).slice(0, 3)
  if (own.length || (list && list.length)) return own
  return ACHIEVEMENTS.filter((a) => earned.includes(a.id)).map((a) => a.id).slice(-3).reverse()
}

/** kayıttaki bitirilmiş şehirler */
function citiesOf(s: Save, levels: LevelDef[]) {
  const cities: Record<string, ProfileCity> = {}
  for (const l of levels) {
    const b = s.best[l.id]
    if (!b) continue
    cities[l.id] = {
      id: l.id,
      timeMs: b.timeMs,
      deaths: b.deaths,
      items: b.items.filter(Boolean).length,
      medal: b.stale ? null : medalFor(l, b.timeMs),
      full: s.full?.[l.id] != null,
      stamp: !!s.stamps[l.id],
      charm: !!s.charms[l.id],
      boss: !!s.bosses[l.id],
    }
  }
  return cities
}

/** Kayıttan profil verisi (oyuncunun kendi defteri ya da bulut kaydı); süre sırası ve katılım günü dışarıdan gelir */
export function profileFromSave(s: Save, today: string, who: { name: string; since?: string | null }): ProfileData {
  const hero: Hero = isHero(s.character) ? s.character : 'uktun'
  const cities = citiesOf(s, LEVELS)
  const world = citiesOf(s, ALL_LEVELS.slice(LEVELS.length))
  const earned = ACHIEVEMENTS.filter((a) => isEarned(a, s)).map((a) => a.id)
  const stats = s.stats ?? emptyStats()
  return {
    name: who.name,
    since: who.since ?? null,
    hero,
    kit: kitOf(s, hero) ?? NO_KIT,
    scarf: scarfFor(scarfIdOf(s, hero)).id,
    title: travellerTitle(titleFacts(s, today)),
    cities,
    world,
    earned,
    pins: showcase(earned, s.pins),
    totals: {
      keeps: ALL_LEVELS.reduce((a, l) => a + (s.best[l.id]?.items.filter(Boolean).length ?? 0), 0),
      stamps: ALL_LEVELS.filter((l) => s.stamps[l.id]).length,
      charms: ALL_LEVELS.filter((l) => s.charms[l.id]).length,
      bosses: ALL_LEVELS.filter((l) => s.bosses[l.id]).length,
      golds: [...Object.values(cities), ...Object.values(world)].filter((c) => c.medal === 'altin').length,
      seals: ALL_LEVELS.filter((l) => s.ustalar?.[l.id]).length,
    },
    trioDays: count(s.trio?.days),
    streak: count(liveStreak(s.meydan, today)),
    podium: {},
    recent: [],
    runs: count(stats.runs),
    playMs: count(stats.playMs),
  }
}

/** Şehirde en iyi sırası olan (eşitlikte hızlı) şehir: "Beni Geç" bağlantısı ve skor kartı bunu seçer */
export function bestCity(d: ProfileData): ProfileCity | null {
  const list = Object.values(d.cities)
  if (!list.length) return null
  return [...list].sort((a, b) => (a.rank ?? 99999) - (b.rank ?? 99999) || (a.medal ? 0 : 1) - (b.medal ? 0 : 1) || a.timeMs - b.timeMs)[0]
}
