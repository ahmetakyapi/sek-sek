import { medalFor } from '@/components/medal'
import { CHALLENGES, RAGE_COURSES } from '@/game/challenges'
import { ALL_LEVELS, LEVELS } from '@/game/levels'
import { STORY_KEYS } from '@/game/stories/keys'
import { POSTCARD_BOOKS, postcardId, postcardProgress } from './bookEnding'
import { REGIONS } from './regionCup'
import { RAGE_RULES, emptyStats, type RageRule } from './extras'
import type { Save } from './storage'
import { storyStats } from './storyRules'

/**
 * Başarımlar: yolculuğun kilometre taşları. Çoğu kayıttan hesaplanır (şehir, hatıra, pul, nazar, boss, madalya, mod
 * rekorları, sayaçlar); birkaçı bir anda olan şeydir (hiç düşmeden Çok Zor bir şehir, vurulmadan boss) ve olduğu an
 * `save.feats`e yazılır. Kazanılanlar `save.ach`e geçer ki bildirim bir kez çıksın.
 * Adlar ve açıklamalar TR; İngilizcesi lib/ui.en.ts'te aynı anahtarla.
 */

/** Bir anda kazanılan başarımlar: Game.tsx yazar */
export type Feat = 'flawlessHard' | 'cleanBoss' | 'oneLifeFirst' | 'duel' | 'ghostBeaten' | 'streak7'

export interface Achievement {
  id: string
  name: string
  text: string
  icon: string
  /** [şu an, hedef]; tek seferlik olanlarda [0|1, 1] */
  progress: (s: Save) => [number, number]
}

/** Sayılı hedefler bütün defterlerden, "Türkiye Defteri" hedefleri yalnız `LEVELS`ten sayılır (öbür defterlerin hedefi kartpostaldır) */
const count = (rec: Record<string, boolean> | undefined, levels = ALL_LEVELS) => levels.filter((l) => rec?.[l.id]).length
const keeps = (s: Save, levels = ALL_LEVELS) => levels.reduce((a, l) => a + (s.best[l.id]?.items.filter(Boolean).length ?? 0), 0)
const cities = (s: Save, levels = ALL_LEVELS) => levels.filter((l) => s.best[l.id]).length
const golds = (s: Save, pick: (d: string) => boolean = () => true, levels = ALL_LEVELS) =>
  levels.filter((l) => pick(l.difficulty) && s.best[l.id] && !s.best[l.id].stale && !s.best[l.id].relaxed && medalFor(l, s.best[l.id].timeMs) === 'altin').length
const feat = (f: Feat) => (s: Save): [number, number] => [s.feats?.[f] ? 1 : 0, 1]
const stat = (k: keyof ReturnType<typeof emptyStats>, goal: number) => (s: Save): [number, number] => [Math.min(goal, (s.stats ?? emptyStats())[k]), goal]
const chals = (s: Save) => CHALLENGES.filter((c) => s.challenges?.[c.id]).length
const hard = (d: string) => d === 'Zor' || d === 'Çok Zor'
/** Sinir Bozucu rekorları (save.rules anahtarı `şehir:mod`) */
const rageKeys = (s: Save) => Object.keys(s.rules ?? {}).filter((k) => RAGE_RULES.includes(k.split(':')[1] as RageRule))
/** bir şehirde bitirilen en çok Sinir Bozucu mod */
const rageBestCity = (s: Save) => Math.max(0, ...Object.values(rageKeys(s).reduce<Record<string, number>>((m, k) => ({ ...m, [k.split(':')[0]]: (m[k.split(':')[0]] ?? 0) + 1 }), {})))
/** Kovalamaca'nın bitirildiği şehirler */
const chased = (s: Save) => Object.keys(s.rules ?? {}).filter((k) => k.endsWith(':kovala')).length
const courses = (s: Save) => RAGE_COURSES.filter((c) => s.challenges?.[c.id]).length
const N = LEVELS.length
/** Hikâye Gezisi: yalnız bugün haritada olan kişiler sayılır */
const story = (s: Save) => storyStats(s.story, (k) => STORY_KEYS.includes(k))

export const ACHIEVEMENTS: Achievement[] = [
  // yolculuk
  { id: 'firstCity', name: 'İlk Sayfa', text: 'Bir şehri bitir.', icon: '✎', progress: (s) => [Math.min(1, cities(s)), 1] },
  { id: 'tenCities', name: 'Yola Koyuldum', text: 'On şehri bitir.', icon: '⌖', progress: (s) => [Math.min(10, cities(s)), 10] },
  { id: 'cities25', name: 'Çeyrek Defter', text: 'Yirmi beş şehri bitir.', icon: '⌖', progress: (s) => [Math.min(25, cities(s)), 25] },
  { id: 'cities50', name: 'Tozlu Ayakkabılar', text: 'Elli şehri bitir.', icon: '⌖', progress: (s) => [Math.min(50, cities(s)), 50] },
  { id: 'cities100', name: 'Yüz Şehir Yüz Hikâye', text: 'Yüz şehri bitir.', icon: '⌖', progress: (s) => [Math.min(100, cities(s)), 100] },
  { id: 'cities150', name: 'Dünya Dar Geldi', text: 'Yüz elli şehri bitir.', icon: '⌖', progress: (s) => [Math.min(150, cities(s)), 150] },
  // uzun yolun ara durakları: yedi bölge ve her yurt dışı defterinin ilk on şehri
  ...REGIONS.map((r): Achievement => {
    const own = LEVELS.filter((l) => r.cities.includes(l.id))
    return { id: `region-${r.id}`, name: `${r.name} Tamam`, text: `${r.name} bölgesinin bütün şehirlerini bitir.`, icon: '⚑', progress: (s) => [cities(s, own), own.length] }
  }),
  ...POSTCARD_BOOKS.filter((b) => b.levels.length >= 10).map((b): Achievement => ({ id: `book10-${b.id}`, name: `${b.region} Yolcusu`, text: `${b.name}’nde on şehri bitir.`, icon: '✈', progress: (s) => [Math.min(10, cities(s, b.levels)), 10] })),
  { id: 'allCities', name: 'Baştan Sona', text: 'Türkiye Defteri’nin bütün şehirlerini bitir.', icon: '⚑', progress: (s) => [cities(s, LEVELS), N] },
  // toplananlar
  { id: 'keeps30', name: 'Cep Dolusu', text: 'Otuz hatıra topla.', icon: '✦', progress: (s) => [Math.min(30, keeps(s)), 30] },
  { id: 'keeps100', name: 'Ağır Çanta', text: 'Yüz hatıra topla.', icon: '✦', progress: (s) => [Math.min(100, keeps(s)), 100] },
  { id: 'keeps300', name: 'Hatıra Sandığı', text: 'Üç yüz hatıra topla.', icon: '✦', progress: (s) => [Math.min(300, keeps(s)), 300] },
  { id: 'keepsAll', name: 'Defter Dolu', text: 'Türkiye Defteri’nin bütün hatıralarını topla.', icon: '❖', progress: (s) => [keeps(s, LEVELS), N * 3] },
  // yurt dışı defterlerinin kartpostalı: defterin planındaki bütün şehirlerin hatıraları ("Yakında" şehir varken kazanılmaz)
  ...POSTCARD_BOOKS.map((b): Achievement => ({ id: postcardId(b.id), name: `${b.region} Kartpostalı`, text: `${b.name}’nin bütün hatıralarını topla.`, icon: '✈', progress: (s) => postcardProgress(b, s.best) })),
  { id: 'stamps10', name: 'Pul Meraklısı', text: 'On gizli pul bul.', icon: '✉', progress: (s) => [Math.min(10, count(s.stamps)), 10] },
  { id: 'stampsAll', name: 'Pul Koleksiyoncusu', text: 'Türkiye Defteri’nin bütün gizli pullarını bul.', icon: '✉', progress: (s) => [count(s.stamps, LEVELS), N] },
  { id: 'charms10', name: 'Göz Değmesin', text: 'On nazar boncuğu bul.', icon: '◉', progress: (s) => [Math.min(10, count(s.charms)), 10] },
  { id: 'charmsAll', name: 'Nazar Değmez', text: 'Türkiye Defteri’nin bütün nazar boncuklarını bul.', icon: '◉', progress: (s) => [count(s.charms, LEVELS), N] },
  // boss
  { id: 'bosses10', name: 'Meydan Okuyan', text: 'On boss yen.', icon: '♛', progress: (s) => [Math.min(10, count(s.bosses)), 10] },
  { id: 'bossesAll', name: 'Meydanların Efendisi', text: 'Türkiye Defteri’nin bütün boss’larını yen.', icon: '♛', progress: (s) => [count(s.bosses, LEVELS), N] },
  { id: 'usta10', name: 'Çırak', text: 'On şehrin ustasının görevini yap.', icon: '⚒', progress: (s) => [Math.min(10, count(s.ustalar ?? {})), 10] },
  { id: 'ustaAll', name: 'Usta Eli', text: 'Türkiye Defteri’ndeki bütün ustaların görevini yap.', icon: '⚒', progress: (s) => [count(s.ustalar ?? {}, LEVELS), N] },
  { id: 'full1', name: 'Hepsi Bir Arada', text: 'Bir şehirde her şeyi tek koşuda toplayıp bitir (%100).', icon: '✦', progress: (s) => [Math.min(1, Object.keys(s.full ?? {}).length), 1] },
  { id: 'cleanBoss', name: 'Ayakta Kalan', text: 'Bir boss’u hiç düşmeden yen.', icon: '⚔', progress: feat('cleanBoss') },
  // madalya
  { id: 'gold5', name: 'Altın Adım', text: 'Beş şehirde altın madalya al.', icon: '●', progress: (s) => [Math.min(5, golds(s)), 5] },
  { id: 'goldHard', name: 'Zirvede Altın', text: 'Zor ya da Çok Zor bir şehirde altın madalya al.', icon: '●', progress: (s) => [Math.min(1, golds(s, hard)), 1] },
  { id: 'goldAll', name: 'Altın Ayak', text: 'Türkiye Defteri’nin bütün şehirlerinde altın madalya al.', icon: '★', progress: (s) => [golds(s, undefined, LEVELS), N] },
  { id: 'flawlessHard', name: 'Kusursuz', text: 'Çok Zor bir şehri hiç düşmeden bitir.', icon: '✧', progress: feat('flawlessHard') },
  // modlar
  { id: 'daily', name: 'Günün Yolcusu', text: 'Bir Günlük Meydan Okuma bitir.', icon: '☀', progress: (s) => [s.meydan ? 1 : 0, 1] },
  { id: 'streak7', name: 'Her Gün Yolda', text: 'Günlük Meydan Okuma’yı yedi gün üst üste oyna.', icon: '☀', progress: feat('streak7') },
  { id: 'trio', name: 'Günün Üçlüsü', text: 'Aynı gün Meydan Okuma’yı, Günün Mücadelesi’ni ve Günün Boss’unu bitir.', icon: '☀', progress: (s) => [Math.min(1, s.trio?.days ?? 0), 1] },
  { id: 'trio7', name: 'Üçlü Alışkanlık', text: 'Günün Üçlüsü’nü yedi ayrı günde tamamla.', icon: '☀', progress: (s) => [Math.min(7, s.trio?.days ?? 0), 7] },
  { id: 'plus10', name: 'Çeşit Avcısı', text: 'Günün Çeşitleri’nden on koşu bitir.', icon: '☀', progress: (s) => [Math.min(10, s.trio?.plus ?? 0), 10] },
  { id: 'tour3', name: 'Turnuva Serisi', text: 'Haftalık Turnuva’nın üç aşamasını art arda üç hafta bitir.', icon: '☀', progress: (s) => [Math.min(3, s.turnuva?.top ?? 0), 3] },
  { id: 'rules7', name: 'Kural Ustası', text: 'Yedi farklı kuralda rekor yaz.', icon: '§', progress: (s) => [Math.min(7, new Set(Object.keys(s.rules ?? {}).map((k) => k.split(':')[1])).size), 7] },
  { id: 'rules20', name: 'Kural Kitabı', text: 'Kurallı Koşu’da yirmi rekor yaz.', icon: '§', progress: (s) => [Math.min(20, Object.keys(s.rules ?? {}).length), 20] },
  { id: 'oneLife', name: 'Tek Nefes', text: 'Tek Can kuralını ilk denemede bitir.', icon: '♥', progress: feat('oneLifeFirst') },
  { id: 'rush', name: 'Boss Rush', text: 'Boss Rush’ı bitir.', icon: '⚡', progress: (s) => [s.rush ? 1 : 0, 1] },
  // Maraton kaldırıldı (5 Aralık 2026): eski rekoru sayılır, bugün Haftalık Turnuva'yı bitirmek kazandırır
  { id: 'marathon', name: 'Maratoncu', text: 'Bir Haftalık Turnuva’nın üç aşamasını bitir.', icon: '⇶', progress: (s) => [s.maraton || s.turnuva?.done ? 1 : 0, 1] },
  { id: 'rushPlus', name: 'Kâbus Avcısı', text: 'Kâbus ya da Çifte Boss Rush’ı bitir.', icon: '⚡', progress: (s) => [Object.keys(s.rushPlus ?? {}).length ? 1 : 0, 1] },
  { id: 'coop', name: 'Yol Arkadaşı', text: 'Co-op’ta bir şehri, parkuru ya da boss’u birlikte bitir.', icon: '♥', progress: (s) => [Object.keys(s.coop ?? {}).length ? 1 : 0, 1] },
  { id: 'coop10', name: 'Can Yoldaşı', text: 'Co-op’ta on farklı rekor yaz.', icon: '♥', progress: (s) => [Math.min(10, Object.keys(s.coop ?? {}).length), 10] },
  { id: 'duel', name: 'Düellocu', text: 'Bir Düello bitir.', icon: '⚔', progress: feat('duel') },
  { id: 'ghost', name: 'Hayalet Avcısı', text: 'Skor tablosundan bir yolcunun hayaletini geç.', icon: '◌', progress: feat('ghostBeaten') },
  { id: 'challenge3', name: 'Mücadeleci', text: 'Üç mücadele haritasını bitir.', icon: '▲', progress: (s) => [Math.min(3, chals(s)), 3] },
  { id: 'challengeAll', name: 'Hepsi Bitti', text: 'Bütün mücadele haritalarını bitir.', icon: '▲', progress: (s) => [chals(s), CHALLENGES.length] },
  { id: 'cark10', name: 'Felek Dostu', text: 'Çarkıfelek’ten çıkan on koşuyu bitir.', icon: '✺', progress: (s) => [Math.min(10, s.cark?.wins ?? 0), 10] },
  { id: 'quizPerfect', name: 'Defter Kurdu', text: 'Defter Bilmecesi’nde on soruda on yap.', icon: '?', progress: (s) => [s.quiz?.perfect ? 1 : 0, 1] },
  // Hikâye Gezisi
  { id: 'storyFirst', name: 'Selam Verdim', text: 'Hikâye Gezisi’nde bir şehir insanıyla tanış.', icon: '❝', progress: (s) => [Math.min(1, story(s).met), 1] },
  { id: 'story10', name: 'Tanıdık Yüzler', text: 'On kişiyle tanış.', icon: '❝', progress: (s) => [Math.min(10, story(s).met), 10] },
  { id: 'storyStar', name: 'Gönül Dostu', text: 'Bir şehir insanına üç sorunun hepsini sor ve defter sayfasını al.', icon: '★', progress: (s) => [Math.min(1, story(s).full), 1] },
  { id: 'storyAll', name: 'Her Kapı Açık', text: 'Hikâye Gezisi’ndeki bütün kişilerle üç yıldıza ulaş.', icon: '★', progress: (s) => [story(s).full, STORY_KEYS.length] },
  // Sinir Bozucu: modlar ve Öfke Parkurları
  { id: 'rage1', name: 'Sabrın Sınavı', text: 'Bir Sinir Bozucu modu bitir.', icon: '✸', progress: (s) => [Math.min(1, rageKeys(s).length), 1] },
  { id: 'rage25', name: 'Öfke Kontrolü', text: 'Yirmi beş Sinir Bozucu rekoru yaz.', icon: '✸', progress: (s) => [Math.min(25, rageKeys(s).length), 25] },
  { id: 'rageCity', name: 'Taş Gibi Sabır', text: 'Bir şehirde bütün Sinir Bozucu modları bitir.', icon: '✸', progress: (s) => [Math.min(RAGE_RULES.length, rageBestCity(s)), RAGE_RULES.length] },
  { id: 'chase1', name: 'Kangal’dan Kaçan', text: 'Kovalamaca’yı bir şehirde bitir.', icon: '✸', progress: (s) => [Math.min(1, chased(s)), 1] },
  { id: 'chase5', name: 'Rüzgârın Oğlu', text: 'Kovalamaca’yı beş şehirde bitir.', icon: '✸', progress: (s) => [Math.min(5, chased(s)), 5] },
  { id: 'course3', name: 'Parkur Avcısı', text: 'Üç Öfke Parkuru bitir.', icon: '⚑', progress: (s) => [Math.min(3, courses(s)), 3] },
  { id: 'courseAll', name: 'Öfkenin Efendisi', text: 'Bütün Öfke Parkurlarını bitir.', icon: '⚑', progress: (s) => [courses(s), RAGE_COURSES.length] },
  // sayaçlar
  { id: 'jumps', name: 'Sek Sek', text: 'Bin kez zıpla.', icon: '⤒', progress: stat('jumps', 1000) },
  { id: 'dashes', name: 'Rüzgâr Gibi', text: 'Beş yüz dash at.', icon: '➤', progress: stat('dashes', 500) },
  { id: 'stomps', name: 'Ayak Basan', text: 'Yüz düşmanın üstüne bas.', icon: '▼', progress: stat('stomps', 100) },
  { id: 'falls', name: 'Düşe Kalka', text: 'Yüz kez düş, yine kalk.', icon: '↻', progress: stat('deaths', 100) },
  { id: 'hour', name: 'Yolda Bir Saat', text: 'Oyunda bir saat geçir.', icon: '◷', progress: stat('playMs', 3_600_000) },
]

export const isEarned = (a: Achievement, s: Save) => {
  // Bir kez kazanılan geri alınmaz: deftere şehir eklenince Kartpostal'ın hedefi büyür ama kazanılmış rozet düşmez (13 Aralık 2026)
  if (s.ach?.[a.id]) return true
  const [n, goal] = a.progress(s)
  return n >= goal
}

/** Kazanılmış ama henüz bildirilmemiş başarımlar (kayıttaki `ach`te olmayanlar) */
export const freshAchievements = (s: Save) => ACHIEVEMENTS.filter((a) => isEarned(a, s) && !s.ach?.[a.id])
