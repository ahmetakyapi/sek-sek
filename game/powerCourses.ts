import type { Challenge } from './challenges'

/** Elle yerleştirilen teraslar. Her satırda aralık, üst yüzeyin satırı ve desen var.
 * Bayraklar geniş ve sabit taşta. İlk sıçrayışın dibi güvenli, ileride sivri uçlar
 * koşu hattının en az bir sıra altında kalır. Su kanalları ve çatılar farklı okunur. */
type Terrace = [gap: number, row: number, surface: string, marker?: 'F' | 'E']
function course(floor: '^' | '~', terraces: Terrace[]) {
  const width = 10 + terraces.reduce((sum, [gap, , surface]) => sum + gap + surface.length, 0)
  const map = Array.from({ length: 24 }, (_, row) => Array<string>(width).fill(row > 21 ? '#' : row === 21 ? floor : ' '))
  map[19][2] = 'P'
  map[20].fill('#', 0, 10 + terraces[0][0])
  map[21].fill('#', 0, 10 + terraces[0][0])
  let x = 10
  for (const [gap, row, surface, marker] of terraces) {
    x += gap
    for (const tile of surface) {
      map[row][x] = tile
      if (tile === '#' || tile === 'i') for (let y = row + 1; y <= 21; y++) map[y][x] = '#'
      x++
    }
    if (marker) map[row - 1][x - Math.ceil(surface.length / 2)] = marker
  }
  return map.map((r) => r.join(''))
}

export const POWER_COURSES: Challenge[] = [
  {
    id: 'guc-paris', level: 'paris', power: 'step', name: 'Çatıdan Çatıya', from: 0, to: 0, par: 16.3, gold: 14,
    // Mansart çatıların arasından yüksel. Geniş çatının ardından iki kırık saçak gelir.
    map: course('^', [
      [2, 16, '#####'], [4, 12, '===='], [5, 15, '###'], [3, 17, '#######', 'F'],
      [8, 16, '#####'], [4, 12, '==='], [3, 9, '==='], [6, 14, '#######', 'F'],
      [5, 11, 'XXX'], [5, 15, 'XXX'], [9, 15, '########', 'E'],
    ]),
  },
  {
    id: 'guc-havana', level: 'havana', power: 'echo', name: 'Malecón Dalgası', from: 0, to: 0, par: 16.4, gold: 14,
    // Kıyıdan denize açılırken ıslak mendirekler giderek kısalır.
    map: course('~', [
      [3, 18, '#######'], [6, 18, 'iiiii'], [7, 18, '########', 'F'],
      [8, 18, 'iiiii'], [5, 16, '===='], [7, 19, '########', 'F'],
      [6, 17, 'iiii'], [7, 17, 'iiii'], [8, 18, '########', 'E'],
    ]),
  },
  {
    id: 'guc-kyoto', level: 'kyoto', power: 'step', name: 'Fener Merdiveni', from: 0, to: 0, par: 19.8, gold: 17,
    // Tapınak terasları. Üst üste iki tırmanıştan sonra yaylı avludan uzun bir çıkış.
    map: course('^', [
      [3, 16, '####'], [3, 11, '===='], [3, 7, '==='], [6, 13, '########', 'F'],
      [7, 17, '##SS##'], [5, 10, '===='], [5, 8, '==='], [4, 14, '#######', 'F'],
      [7, 16, '##SS##'], [6, 9, '===='], [8, 13, 'XXX'], [7, 15, '#######', 'E'],
    ]),
  },
  {
    id: 'guc-amsterdam', level: 'amsterdam', power: 'echo', name: 'Kanal Hattı', from: 0, to: 0, par: 19.2, gold: 16,
    // İskele başlarında ters yürüyen yüzeyler. Köprüden önce hız topla.
    map: course('~', [
      [2, 18, '###777'], [8, 18, '####'], [5, 17, '888##'], [5, 17, '########', 'F'],
      [7, 16, '==='], [6, 18, '##777'], [8, 17, '#######', 'F'],
      [7, 18, '888##'], [6, 16, '===='], [7, 18, '7777'], [8, 18, '########', 'E'],
    ]),
  },
  {
    id: 'guc-cusco', level: 'cusco', power: 'step', name: 'And Terasları', from: 0, to: 0, par: 16.1, gold: 17,
    // Tek yönlü taşlar duvardan tırmanmayı engeller. İnişte geniş basamağa yönel.
    map: course('^', [
      [3, 15, '====='], [4, 10, '==='], [5, 6, '==='], [7, 12, '#######', 'F'],
      [8, 16, 'XXX'], [4, 11, '==='], [5, 7, '==='], [8, 13, '#######', 'F'],
      [8, 16, 'XXX'], [6, 12, '==='], [5, 8, '==='], [8, 11, '#######', 'E'],
    ]),
  },
  {
    id: 'guc-bangkok', level: 'bangkok', power: 'echo', name: 'Yüzen Çarşı', from: 0, to: 0, par: 18, gold: 16,
    // Pazarın yüzer tezgâhları çöker. Geniş aralığa girmeden ikinci dash'i sakla.
    map: course('~', [
      [3, 18, 'XXXXX'], [6, 17, 'XXXX'], [7, 18, '#######', 'F'],
      [8, 18, 'XXXX'], [6, 16, '==='], [7, 17, 'XXX'], [6, 17, '#######', 'F'],
      [7, 16, 'XXX'], [7, 18, 'XXX'], [6, 17, 'XXX'], [8, 18, '########', 'E'],
    ]),
  },
]
