import { WORLD_BOOKS } from '@/game/levels'

/** yurt dışı şehir adları her dilde İngilizcedir: büyük harfte noktalı İ almazlar (CHIANG MAI, MUMBAI) */
const ABROAD = new Set(WORLD_BOOKS.flatMap((b) => b.levels.map((l) => l.name)))

/** şehir adının tamamı büyük harf */
export const capsName = (name: string, lang: 'tr' | 'en' = 'tr') => name.toLocaleUpperCase(ABROAD.has(name) ? 'en' : lang)
