import type { LevelDef } from '@/game/types'

/**
 * Metninde TASLAK geçen şehir (iskeleti `scripts/new-city.ts` ile yeni açılmış, metni yazılmamış): bilmeceye, çarka ve
 * Haftanın Şehri'ne girmez. Ayrı ve hafif dosya: sunucu yolları (lib/gorevler.ts → app/api/scores) da yükler.
 */
export const draftCity = (l: LevelDef) => JSON.stringify([l.subtitle, l.item, l.intro, l.facts, l.nickname ?? '', l.note]).includes('TASLAK')
