import { describe, expect, it } from 'vitest'
import { BOSSES } from '../game/boss'
import { ALL_LEVELS as LEVELS } from '../game/levels'
import { fightBoss } from '../scripts/bossbot'

/**
 * Her şehrin boss'u dört botla yenilir (tam, zayıf, insan paylı, insan paylı zayıf). Şehirler dört dosyaya paylaştırılır
 * (`tests/bossbots-1..4.test.ts`, sıra mod 4): vitest dosyaları ayrı çekirdeklerde koşar, tek dosyada ~4 dakika süren iş
 * dörde bölünür (1 Aralık 2026). `SEHIR=isparta,kahramanmaras npx vitest run tests/bossbots` yalnız o şehirleri koşar
 * (yeni şehir eklerken bütün şehirleri beklemeye gerek yok); `HIZLI=1` hepsini atlar (`npm run test:hizli`).
 */
export function bossBots(shard: number, of = 4) {
  const only = process.env.SEHIR?.split(',').map((x) => x.trim()).filter(Boolean)
  // SEHIR verilince şehirler yalnız ilk dosyada koşar (aynı şehir dört kez dövüşmesin); öbür dosyalar atlanmış görünür
  const levels = LEVELS.filter((l, i) => (only ? shard === 0 && only.includes(l.id) : i % of === shard))
  describe.skipIf(!!process.env.HIZLI || levels.length === 0)(`boss’lar yenilebilir (bot gerçek fizikle dövüşür) ${shard + 1}/${of}`, () => {
    it.each(levels.map((l) => [l.name, l]))('%s: bot da zayıf oyuncu botu da yener', (_n, l) => {
      const r = fightBoss(l)
      expect(r.won, `kalan can ${r.hpLeft}`).toBe(true)
      expect(r.deaths).toBeLessThanOrEqual(2)
      const weak = fightBoss(l, { weak: true })
      expect(weak.won, `zayıf oyuncu: kalan can ${weak.hpLeft}`).toBe(true)
    }, 60_000)

    // insan payı: bot yalnız gösterilmiş işaretin sonucunu öngörür ve bir dilim geç tepki verir (scripts/bossbot.ts)
    it.each(levels.map((l) => [l.name, l]))('%s: yalnız işarete tepki veren bot da (tam ve zayıf) yener', (_n, l) => {
      const r = fightBoss(l, { sight: 'telegraph', limit: 240 })
      expect(r.won, `kalan can ${r.hpLeft}`).toBe(true)
      const weak = fightBoss(l, { sight: 'telegraph', weak: true, limit: 240 })
      expect(weak.won, `zayıf oyuncu: kalan can ${weak.hpLeft}`).toBe(true)
      // Kolay şehirlerde boss her yaştan oyuncu içindir: işarete tepki veren oyuncu en çok iki kez düşer
      if (BOSSES[l.city].tier === 1) expect(Math.max(r.deaths, weak.deaths)).toBeLessThanOrEqual(2)
    }, 120_000)
  })
}
