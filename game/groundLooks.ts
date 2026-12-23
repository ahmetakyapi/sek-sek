/**
 * Ground look similarity (pure, no DOM): how close two cities' ground identities are. The audit script (`scripts/audit-looks.ts`) and
 * `tests/groundLooks.test.ts` use it to keep two cities from sharing the same stone, cover and palette.
 */
export interface LookKey {
  city: string
  mat: string
  cap: string
  pal: { tile: string; tileLight: string; tileDark: string; tileTop: string }
}

/** stone kinds that read alike at game size (the step between two of the same family is small) */
const FAMILIES = [['ashlar', 'quadratum'], ['cyclop', 'rock', 'granite'], ['karst', 'sand', 'marble'], ['strata', 'canyon', 'earth', 'coal'], ['mossy', 'schist'], ['brick']]
/** cover kinds that read alike (dressed stone bands and plain stone) */
const CAP_FAMILIES = [['stone', 'merlon'], ['cini', 'zsolnay', 'jade', 'dancheong', 'tamagaki', 'calcada', 'pflaster', 'geo', 'aguayo', 'thunder', 'brass'], ['grass', 'dry', 'sakura'], ['snow', 'salt', 'mud', 'dune']]

const rgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
const dist = (a: string, b: string) => {
  const x = rgb(a)
  const y = rgb(b)
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
const family = (list: string[][], k: string) => list.findIndex((f) => f.includes(k))

/** palette distance (mean RGB distance of the four ground colours) plus a step for a different stone kind or cover */
export function lookDistance(a: LookKey, b: LookKey): number {
  const pal = (dist(a.pal.tile, b.pal.tile) + dist(a.pal.tileLight, b.pal.tileLight) + dist(a.pal.tileDark, b.pal.tileDark) + dist(a.pal.tileTop, b.pal.tileTop)) / 4
  const mat = a.mat === b.mat ? 0 : family(FAMILIES, a.mat) === family(FAMILIES, b.mat) ? 35 : 90
  const cap = a.cap === b.cap ? 0 : family(CAP_FAMILIES, a.cap) === family(CAP_FAMILIES, b.cap) ? 15 : 60
  return pal + mat + cap
}

export interface LookPair {
  a: string
  b: string
  d: number
  matA: string
  matB: string
  capA: string
  capB: string
}

/** every pair of looks, closest first */
export function similarPairs(looks: LookKey[]): LookPair[] {
  const out: LookPair[] = []
  for (let i = 0; i < looks.length; i++)
    for (let j = i + 1; j < looks.length; j++) {
      const a = looks[i]
      const b = looks[j]
      out.push({ a: a.city, b: b.city, d: lookDistance(a, b), matA: a.mat, matB: b.mat, capA: a.cap, capB: b.cap })
    }
  return out.sort((p, q) => p.d - q.d)
}
