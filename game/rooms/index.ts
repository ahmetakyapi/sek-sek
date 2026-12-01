import type { Challenge } from '../challenges'
import { ROOMS_A } from './oda-a'
import { ROOMS_B } from './oda-b'

/**
 * Kaçış Odaları (1 Aralık 2026, kullanıcı isteği): kısa, kapalı, kafa yoran bulmaca odaları. Her oda bir kaçış oyunu gibi
 * kurulur: anahtarı bul, sandığı aç (gizli köprü belirir), ışınlanma kapılarının hangisinin nereye çıktığını çöz, uçuş tüyüyle
 * yetiş, düğme sırası ve sandık itme. Mücadele altyapısıyla oynanır (`map` dolu, skor `mucadele:<id>`, altın `gold`), kimlik
 * `oda-<yer>-<fikir>`. Açılış: görünüş şehri bitince. Turnuvaya, Günün Mücadelesi'ne, Gezgin Turu'na ve Parkur Zinciri'ne girmez.
 * Kanıt: `npx tsx scripts/verify-challenges.ts <id>` ve `scripts/fast-time.ts <id>`. Modlar → Kaçış Odaları listeler.
 */
export const ESCAPE_ROOMS: Challenge[] = [...ROOMS_A, ...ROOMS_B]
