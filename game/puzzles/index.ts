import type { Challenge } from '../challenges'
import { EUROPE_COURSES } from './europe'
import { PUZZLE_COURSES_B } from './riddle'
import { NATURE_COURSES } from './nature'
import { FLOW_COURSES } from './flow'
import { LEGEND_COURSES } from './legend'
import { REALM_COURSES_A } from './universe-a'
import { REALM_COURSES_B } from './universe-b'
import { NIGHTMARE_WORKSHOP } from './nightmare-workshop'
import { NIGHTMARE_WEST } from './nightmare-west'
import { NIGHTMARE_EAST } from './nightmare-east'
import { NIGHTMARE_SKY } from './nightmare-sky'
import { NIGHTMARE_WINGS } from './nightmare-wing'
import { NIGHTMARE_MIXED } from './nightmare-mixed'
import { NIGHTMARE_WORLD_A } from './nightmare-world-a'
import { NIGHTMARE_WORLD_B } from './nightmare-world-b'
import { MASTERY_COURSES, MASTERY_LEGENDS } from './mastery'
import { TIMING_COURSES } from './timing'

/**
 * Usta Parkurları (Modlar → Mücadeleler, şehir kesitlerinin altında): elle çizilmiş, kısa ama çok zor ve kafa yoran
 * bölümler. Kesitlerden farkı: şehrin yolundan alınmaz, bir fikri (ritim, gelgit, raylı platform, düğme sırası, sandık,
 * anahtar) baştan sona işler. Mücadele altyapısıyla oynanır (`map` dolu; skor `mucadele:<id>`, altın `gold`:
 * en hızlı makro yolu × 1,15, `scripts/fast-time.ts`). Turnuvaya ve Günün Mücadelesi'ne girmez (CHALLENGES'ta değil: haftanın seçimi kaymasın).
 * `level` görünüşü veren şehirdir, parkur o şehir bitince açılır. Kanıt: `npx tsx scripts/verify-challenges.ts <id>`.
 * Efsane Parkurları (`tier: 'efsane'`, legend.ts) listenin sonunda kendi başlığıyla durur; bir Efsane parkuru, görünüş
 * şehri bitmiş ve en az üç Usta Parkuru tamamlanmışsa açılır (`courseOpen`). Kâbus Parkurları (`tier: 'kabus'`, nightmare-*.ts) en
 * üst kademedir: Efsane'den uzun, dinlenmesiz, düşman ve ok tuzağı da yolda; üç Efsane Parkuru bitince açılır. Evren Parkurları (`tier: 'evren'`,
 * universe-*.ts) Gün ve Gölge evrenleri arasında geçer (Evren Kapısı `0`, güneş taşı `(`, gölge taşı `)`); Efsane gibi üç Usta Parkuru ister.
 * mastery.ts ikinci defterin mekaniklerini (ıslak taş, bant, ışınlanma, kanat halkası, tüy, halat) Usta ve Efsane kademesinde öğretir.
 * europe.ts Avrupa Defteri'nin mekaniklerini (açılır köprü, kanal teknesi, tramvay) işler; görünüş şehri yurt dışındadır (`ALL_LEVELS`).
 * nightmare-world-a.ts / nightmare-world-b.ts (21 Aralık 2026, kullanıcı: "çok zor yeni mücadele bölümleri"): dünya defterlerinin yeni mekanikleriyle Kâbus
 * Parkurları (sarkaç halat, fünikiler, ışık ve ayna, tahterevalli, bambu yayı, uçurtma, baca sekmesi; Kopenhag, Valparaíso, Floransa, Taipei).
 * Yeni parkur yolu: `.claude/skills/yeni-parkur`.
 */
export const MASTER_COURSES: Challenge[] = [...TIMING_COURSES, ...PUZZLE_COURSES_B, ...NATURE_COURSES, ...MASTERY_COURSES, ...EUROPE_COURSES, ...LEGEND_COURSES, ...MASTERY_LEGENDS, ...FLOW_COURSES, ...NIGHTMARE_WEST, ...NIGHTMARE_EAST, ...NIGHTMARE_SKY, ...NIGHTMARE_WORKSHOP, ...NIGHTMARE_WINGS, ...NIGHTMARE_MIXED, ...NIGHTMARE_WORLD_A, ...NIGHTMARE_WORLD_B, ...REALM_COURSES_A, ...REALM_COURSES_B]
