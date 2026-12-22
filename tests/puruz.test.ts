import { expect, it } from 'vitest'
import { MOVES, pops } from '@/scripts/art/puruz'

/**
 * Karakterin eli, ayağı ve başı bir karede "atmaz" (22 Aralık 2026, kullanıcı: "karakter animasyonları kusursuz olmalı"). Sayı, iki komşu
 * karenin adım farkıdır (boyun yüzdesi, 120 Hz). Baca sekmesinde 67, duvar tırmanışında 54, dönüşte 33 olan sıçramalar burada
 * yakalandı: aynalanan poz bir kare geç çiziliyor, tırmanış pozu birden kesiliyor, süren geçiş eski yanda kalıyordu.
 * Dash bilerek serttir (45 ms'de toplanıp fırlar). Aşan kareyi görmek için: `npx tsx scripts/art/puruz.ts --kim=<yolcu> --ne=<hareket>`.
 */
const LIMIT: Record<string, number> = { kalkis: 12, dur: 14, donus: 17, yavas: 10, zipla: 13, yerinde: 15, kisa: 12, baca: 25, duvar: 16, kay: 15, dash: 33, havadash: 33, yukaridash: 33 }

it.each(Object.keys(MOVES))('%s: uzuvlar kareler arasında sıçramaz', (move) => {
  const worst = pops(['lina', 'uktun', 'memo', 'teo'], [move]).sort((a, b) => b.jump - a.jump)[0]
  expect(worst.jump, `${worst.hero} @${worst.frame} ${worst.part}`).toBeLessThan(LIMIT[move])
})
