/**
 * Yarım koşu: şehrin ortasında uygulama kapanınca (telefon çaldı, sistem uygulamayı öldürdü) koşu kaybolmasın.
 * Oyuncu "Bayraktan Dön" demiş gibi sürer: süre, hatıralar ve hayalet aynı kalır, bir düşüş yazılır. Böylece skor
 * tablosunun hayalet denetimi (`lib/antiCheat.ts` ghostProblem: her sıçrama bir düşüş) sürdürülen koşuda da geçerli kalır.
 * Yalnız cihazda durur; harita değişince düşer (şehir kartı söyler: `yarimEskidi`), kayıt okunamayınca sessizce.
 */
import { ALL_LEVELS } from '@/game/levels'
import { World, restore, snapshot, type Snapshot } from '@/game/sim'
import { cityVersion } from './mapVersion'
import { YARIM_KEY } from './native'

/** saklanan görüntünün biçimi: `Snapshot`a alan eklenir ya da anlamı değişirse artır, eski kayıt düşer */
const BICIM = 1
/** aynı anda bekleyen şehir: en yeniler kalır */
const ENCOK = 3

/** koşunun dünyadan ayrı duran sayaçları */
export interface YarimEk {
  ghost: number[]
  dashes: number
  /** bayrak ara süreleri (atlanan bayrak null) */
  splits: (number | null)[]
  /** boss hiç düşmeden yenildi */
  bossClean: boolean
  /** koşunun herhangi bir yeri Rahat Mod'da oynandı: bitişte de öyle sayılır */
  rahat: boolean
  /** koşan yolcunun kimliği (misafir: null); başka hesap bu koşuyu görmez */
  sahip: string | null
}

export interface YarimKosu extends YarimEk {
  b: number
  level: string
  v: string
  flag: number
  flags: number
  timeMs: number
  snap: Snapshot
}

function oku(eski = false): YarimKosu[] {
  try {
    const list = JSON.parse(localStorage.getItem(YARIM_KEY) ?? '[]') as unknown
    if (!Array.isArray(list)) return []
    return list.filter((y): y is YarimKosu => !!y && y.b === BICIM && typeof y.level === 'string' && !!y.snap && Array.isArray(y.ghost) && Array.isArray(y.splits) && y.v !== '' && (y.v === cityVersion(y.level)) !== eski)
  } catch {
    return []
  }
}

function yaz(list: YarimKosu[]) {
  try {
    if (list.length) localStorage.setItem(YARIM_KEY, JSON.stringify(list))
    else localStorage.removeItem(YARIM_KEY)
    return true
  } catch {
    return false
  }
}

/** `kim`in bekleyen yarım koşusu (misafirken koşulan, giriş yapanındır): şehir verilirse onunki, verilmezse en yenisi */
export const yarimBul = (kim: string | null, level?: string): YarimKosu | null =>
  oku().find((y) => (!level || y.level === level) && (y.sahip === null || y.sahip === kim)) ?? null

/** `kim`in bütün yarım koşuları (şehir listesi) */
export const yarimler = (kim: string | null): YarimKosu[] => oku().filter((y) => y.sahip === null || y.sahip === kim)

/** `kim`in bu şehirde yarım koşusu vardı ama yol yenilendi: sürdürülemez, şehir kartı nedenini söyler */
export const yarimEskidi = (kim: string | null, level: string): boolean =>
  oku(true).some((y) => y.level === level && (y.sahip === null || y.sahip === kim))

/** Koşuyu saklar; bayrak alınmadıysa ya da koşu bittiyse saklanacak bir şey yoktur (false) */
export function yarimSakla(w: World, ek: YarimEk): boolean {
  if (w.checkpointIndex < 0 || w.complete) return false
  const id = w.level.id
  const y: YarimKosu = { ...ek, b: BICIM, level: id, v: cityVersion(id), flag: w.checkpointIndex + 1, flags: w.checkpoints.length, timeMs: Math.round(w.time * 1000), snap: snapshot(w) }
  return yaz([y, ...oku().filter((o) => o.level !== id)].slice(0, ENCOK))
}

export const yarimSil = (level: string) => void yaz(oku().filter((y) => y.level !== level))

/** Koşuyu son bayraktan canlandırır; anlık görüntü bu sürüme uymuyorsa null (şehir baştan başlar) */
export function yarimSur(y: YarimKosu): World | null {
  const level = ALL_LEVELS.find((l) => l.id === y.level)
  if (!level) return null
  try {
    const w = new World(level)
    restore(w, y.snap)
    w.started = true
    w.retryFromCheckpoint()
    w.events = []
    const { x, y: py } = w.player
    return Number.isFinite(x) && Number.isFinite(py) && Number.isFinite(w.time) ? w : null
  } catch {
    return null
  }
}
