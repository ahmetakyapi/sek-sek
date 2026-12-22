/**
 * Çan Sırası (`ß` çan, `Š` çan kapısı, `ø` ipucu panosu; 21 Aralık 2026): haritadan bulmaca kuran saf mantık. Dünya (`sim.ts`
 * CHIME_GATE), çizim (`guardDraw.ts`), düzenleyicinin denetimi (`lib/customLevel.ts`) ve testler aynı yerden okur.
 *
 * Kurallar (rastgele yok, hepsi haritadan):
 * - Bir satırdaki bitişik 1-4 `ø` tek panodur; bir pano bir bulmacadır.
 * - Çan, kendisine en yakın panonundur (karo olarak yatay + dikey uzaklık; eşitlikte asıl haritada daha soldaki, sonra daha üstteki pano).
 *   Bitişik `Š` karoları tek kapıdır ve bütün hâlinde en yakın panoya bağlanır.
 * - Çanın kimliği (rengi ve biçimi) gruptaki yerinden gelir: soldan sağa daire, kare, üçgen, yıldız (aynı sütunda üstteki önce).
 *   Aynalı haritada asıl sütun sayılır: aynı çan aynı biçimi, pano aynı diziyi gösterir.
 * - Doğru sırayı panonun GENİŞLİĞİ seçer (`CHIME_ORDERS`): tasarımcı `ø`, `øø`, `øøø` ya da `øøøø` yazar. Hiçbir dizi düz soldan
 *   sağa ya da sağdan sola değildir: panoya bakmadan geçilmez.
 */
export const CHIME_BELL = 'ß'
export const CHIME_GATE_CH = 'Š'
export const CHIME_BOARD = 'ø'
/** bir panoya bağlı çan sayısı */
export const CHIME_MIN = 3
export const CHIME_MAX = 4

/** CHIME_ORDERS[çan sayısı][pano genişliği - 1]: basılacak çanların kimlikleri (0 en soldaki) */
export const CHIME_ORDERS: Readonly<Record<number, readonly (readonly number[])[]>> = {
  3: [[2, 0, 1], [1, 2, 0], [1, 0, 2], [0, 2, 1]],
  4: [[1, 3, 0, 2], [2, 0, 3, 1], [3, 1, 0, 2], [0, 3, 1, 2]],
}

export interface ChimeCell {
  tx: number
  ty: number
}

export interface ChimeGroup {
  /** panonun sol ve sağ sütunu, satırı */
  x0: number
  x1: number
  ty: number
  /** çanlar kimlik sırasıyla (0 asıl haritada en soldaki) */
  bells: ChimeCell[]
  /** kapı karoları */
  gates: ChimeCell[]
  /** basılacak kimlikler; çan sayısı 3-4 değilse ya da pano 4'ten genişse boş (kapı hiç açılmaz: `chimeProblem` söyler) */
  order: readonly number[]
}

export function chimeGroups(map: readonly string[], mirror = false): ChimeGroup[] {
  const cols = Math.max(0, ...map.map((r) => r.length))
  const own = (x: number) => (mirror ? cols - 1 - x : x)
  const groups: ChimeGroup[] = []
  const bells: ChimeCell[] = []
  const gateAt = new Set<number>()
  map.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      const ch = row[tx]
      if (ch === CHIME_BELL) bells.push({ tx, ty })
      else if (ch === CHIME_GATE_CH) gateAt.add(ty * cols + tx)
      else if (ch === CHIME_BOARD && row[tx - 1] !== CHIME_BOARD) {
        let x1 = tx
        while (row[x1 + 1] === CHIME_BOARD) x1++
        groups.push({ x0: tx, x1, ty, bells: [], gates: [], order: [] })
      }
    }
  })
  groups.sort((a, b) => Math.min(own(a.x0), own(a.x1)) - Math.min(own(b.x0), own(b.x1)) || a.ty - b.ty)
  /** en yakın pano; dizi asıl haritanın soluna göre sıralı olduğundan eşitlikte ilk bulunan kalır */
  const nearest = (cells: ChimeCell[]) => {
    let best: ChimeGroup | null = null
    let bestD = Infinity
    for (const g of groups)
      for (const c of cells) {
        const d = Math.max(0, g.x0 - c.tx, c.tx - g.x1) + Math.abs(c.ty - g.ty)
        if (d < bestD) {
          bestD = d
          best = g
        }
      }
    return best
  }
  for (const b of bells) nearest([b])?.bells.push(b)
  for (const start of [...gateAt]) {
    if (!gateAt.delete(start)) continue
    const cells: ChimeCell[] = []
    const stack = [start]
    while (stack.length) {
      const k = stack.pop()!
      const tx = k % cols
      cells.push({ tx, ty: Math.floor(k / cols) })
      for (const n of [tx > 0 ? k - 1 : -1, tx < cols - 1 ? k + 1 : -1, k - cols, k + cols]) if (gateAt.delete(n)) stack.push(n)
    }
    nearest(cells)?.gates.push(...cells)
  }
  for (const g of groups) {
    g.bells.sort((a, b) => own(a.tx) - own(b.tx) || a.ty - b.ty)
    g.order = CHIME_ORDERS[g.bells.length]?.[g.x1 - g.x0] ?? []
  }
  return groups
}

/** Haritadaki ilk çan bulmacası sorunu (Türkçe, arayüz t() ile çevirir); yoksa null */
export function chimeProblem(map: readonly string[]): string | null {
  const groups = chimeGroups(map)
  if (!groups.length) return map.some((r) => r.includes(CHIME_BELL) || r.includes(CHIME_GATE_CH)) ? 'Çan ya da çan kapısı var ama ipucu panosu yok.' : null
  for (const g of groups) {
    if (g.x1 - g.x0 >= 4) return 'İpucu panosu en çok dört karo geniş olabilir.'
    if (g.bells.length < CHIME_MIN || g.bells.length > CHIME_MAX) return 'Her ipucu panosuna üç ya da dört çan gerekir (çan en yakın panoya bağlanır).'
    if (!g.gates.length) return 'İpucu panosunun açacağı bir çan kapısı yok.'
  }
  return null
}
