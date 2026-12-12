import { WORLD_BOOKS, type WorldBook } from '@/game/levels'
import type { BookId } from '@/game/types'
import type { Save } from './storage'

/**
 * Yurt dışı defterinin sonu (yol haritası "Sonraki içerik fikirleri"): defter sonu sahnesi (`components/BookEnding.tsx`) ve
 * defter başına "Kartpostal" başarımı. Hepsi defterin **planına** bakar, oynanır şehir listesine değil: plandaki bir şehir
 * henüz "Yakında" iken ne sahne açılır ne kartpostal kazanılır. Yeni defter ya da plana yeni şehir gelince kendiliğinden işler.
 */

type Best = Save['best']

/** planın bütün şehirleri oynanır mı (hiçbiri "Yakında" değil) */
export const bookReady = (b: WorldBook) => b.plan.length > 0 && b.plan.every((p) => b.levels.some((l) => l.id === p.id))

/** defterin bütün şehirleri bitti mi: plan eksiksiz oynanır ve her şehrin rekoru var */
export const bookComplete = (b: WorldBook, best: Best) => bookReady(b) && b.plan.every((p) => !!best[p.id])

/** defterin şehirlerinde toplanan hatıra (şehir başına üç) */
const bookKeeps = (b: WorldBook, best: Best) => b.plan.reduce((a, p) => a + (best[p.id]?.items.filter(Boolean).length ?? 0), 0)

/** defter sonu sahnesinin sayıları: biten şehir, hatıra, toplam süre (eskimiş rekor süreye katılmaz, Türkiye finalindeki gibi) */
export function bookSummary(b: WorldBook, best: Best) {
  const done = b.plan.filter((p) => best[p.id])
  return {
    cities: done.length,
    total: b.plan.length,
    keeps: bookKeeps(b, best),
    keepsMax: b.plan.length * 3,
    timeMs: done.reduce((a, p) => a + (best[p.id].stale ? 0 : best[p.id].timeMs), 0),
  }
}

/** sahne ilk kez açılmalı mı: defter bitti, sahnesi henüz görülmedi */
export const bookEndingDue = (b: WorldBook, s: Pick<Save, 'best' | 'bookEndings'>) => bookComplete(b, s.best) && !s.bookEndings?.[b.id]

/** defter ekranında "Defter Sonu" düğmesi: sahne görüldüyse ya da defter bittiyse (başka cihazda bitmiş olabilir) */
export const bookEndingOpen = (b: WorldBook, s: Pick<Save, 'best' | 'bookEndings'>) => !!s.bookEndings?.[b.id] || bookComplete(b, s.best)

/** Kartpostal başarımının ilerlemesi: [toplanan hatıra, planın bütün hatıraları]; "Yakında" şehirler de hedefe sayılır */
export const postcardProgress = (b: WorldBook, best: Best): [number, number] => [bookKeeps(b, best), b.plan.length * 3]

export const postcardEarned = (b: WorldBook, best: Best) => {
  const [n, goal] = postcardProgress(b, best)
  return goal > 0 && n >= goal && bookReady(b)
}

/** Kartpostal başarımı olan defterler: en az bir şehri oynanır (boş defter başarım listesine girmez) */
export const POSTCARD_BOOKS = WORLD_BOOKS.filter((b) => b.levels.length > 0)

/** başarım kimliği */
export const postcardId = (id: BookId) => `postcard-${id}`
