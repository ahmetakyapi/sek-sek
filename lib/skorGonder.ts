import { istanbulDay, mondayOf, shiftDay } from '@/lib/extras'
import { invalidateRanks } from '@/lib/listRanks'
import type { Player } from '@/lib/storage'

/**
 * Modların skoru: sunucuya gider, 429 / 5xx / ağ hatasında bekleyip yeniden dener (`.claude/rules/sunucu.md`). Göndermeden önce cihazdaki
 * kuyruğa yazılır, yanıt gelince kuyruktan çıkar: bağlantı kopsa ya da sayfa kapansa da tek koşuluk skor (günlük, tur) kaybolmaz.
 * Kuyruk oyun açılınca ve bağlantı gelince boşalır (`kuyrukGonder`).
 */

/** `/api/scores` gövdesi, kimliksiz: oyuncu ve oturum gönderirken eklenir, cihazda saklanmaz */
export type SkorGovdesi = Record<string, unknown> & { level: string; day?: string; week?: string }
export interface SkorYanit {
  rank?: number
  total?: number
  week?: { total: number; rank: number; players: number } | null
}
/** `ag`: ulaşmadı (`sakli`: kuyrukta bekliyor) · `oturum`: yeniden giriş gerekir · `ret`: sunucu kabul etmedi */
export type SkorSonuc = { ok: true; data: SkorYanit } | { ok: false; neden: 'ag'; sakli: boolean } | { ok: false; neden: 'oturum' } | { ok: false; neden: 'ret'; mesaj: string }

export interface KuyrukKaydi {
  /** skorun sahibi (oyuncu kimliği): başka hesapla giriş yapılmışsa gönderilmez */
  owner: string
  body: SkorGovdesi
  at: number
}

export const KUYRUK_KEY = 'seksek:skor-kuyruk'
export const KUYRUK_EN_COK = 20
/** günü ya da haftası olmayan skorun ömrü: daha eskisi haritası değişmiş bir şehrin süresi olabilir */
const OMUR_MS = 7 * 86_400_000
/** denemeler arası bekleme (sn) */
const BEKLE = [2, 5, 12]
const YANIT_MS = 15_000

/** kayıt hâlâ gönderilebilir mi: sunucu dünün gününü ve dünün haftasını da alır */
export function gecerliKayit(k: KuyrukKaydi, now: number): boolean {
  const dun = shiftDay(istanbulDay(new Date(now)), -1)
  if (k.body.day) return k.body.day >= dun
  if (k.body.week) return mondayOf(istanbulDay(new Date(k.at))) >= mondayOf(dun)
  return now - k.at < OMUR_MS
}

const kimlik = (k: Pick<KuyrukKaydi, 'owner' | 'body'>) => `${k.owner} ${JSON.stringify(k.body)}`

/** geçerli kayıtlar; bozuk depo boş kuyruktur */
export function kuyruk(now = Date.now()): KuyrukKaydi[] {
  try {
    const list = JSON.parse(localStorage.getItem(KUYRUK_KEY) ?? '[]') as KuyrukKaydi[]
    return Array.isArray(list) ? list.filter((k) => typeof k?.owner === 'string' && typeof k.body?.level === 'string' && typeof k.at === 'number' && gecerliKayit(k, now)) : []
  } catch {
    return []
  }
}

/** Sınırı aşan kuyruktan önce yeniden koşulabilen kayıtların en eskisi düşer; günün ve haftanın tek hakkı ancak yalnız onlar kaldıysa */
function sigdir(list: KuyrukKaydi[]): KuyrukKaydi[] {
  const out = [...list]
  while (out.length > KUYRUK_EN_COK) {
    // yeni eklenen (son) kayıt aday değildir: az önce biten koşu saklanır
    const i = out.slice(0, -1).findIndex((k) => !k.body.day && !k.body.week)
    out.splice(Math.max(0, i), 1)
  }
  return out
}

/** kuyruğu yazar; depo yoksa ya da doluysa false (skor saklanamadı) */
function yaz(list: KuyrukKaydi[]): boolean {
  try {
    if (list.length) localStorage.setItem(KUYRUK_KEY, JSON.stringify(sigdir(list)))
    else localStorage.removeItem(KUYRUK_KEY)
    return true
  } catch {
    return false
  }
}

const disinda = (k: Pick<KuyrukKaydi, 'owner' | 'body'>) => kuyruk().filter((x) => kimlik(x) !== kimlik(k))

const bekle = (sn: number) => new Promise<void>((r) => setTimeout(r, sn * 1000))

async function dene(player: Player, body: SkorGovdesi, deneme: number, sakli: boolean): Promise<SkorSonuc> {
  let res: Response | null = null
  for (let k = 0; k < deneme; k++) {
    // yanıt gelmeden asılı kalan bağlantı da ağ hatasıdır
    const kes = new AbortController()
    const saat = setTimeout(() => kes.abort(), YANIT_MS)
    res = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, playerId: player.id, token: player.token }), signal: kes.signal }).catch(() => null)
    clearTimeout(saat)
    if (res && res.status !== 429 && res.status < 500) break
    if (k < deneme - 1) await bekle(Math.min(30, Math.max(Number(res?.headers.get('Retry-After') ?? 0) || 0, BEKLE[k])))
  }
  if (!res || res.status === 429 || res.status >= 500) return { ok: false, neden: 'ag', sakli }
  if (res.status === 401) return { ok: false, neden: 'oturum' }
  const j = (await res.json().catch(() => ({}))) as SkorYanit & { error?: string }
  return res.ok ? { ok: true, data: j } : { ok: false, neden: 'ret', mesaj: j.error ?? 'Skor kaydedilemedi' }
}

/** sürmekte olan gönderimler: bitiş ekranı ile kuyruk aynı skoru iki kez göndermesin */
const yolda = new Map<string, Promise<SkorSonuc>>()

function gonder(player: Player, body: SkorGovdesi, deneme: number, sakli: boolean): Promise<SkorSonuc> {
  const kayit = { owner: player.id, body }
  const key = kimlik(kayit)
  const once = yolda.get(key)
  if (once) return once
  const is = dene(player, body, deneme, sakli)
    .then((s) => {
      // ulaşan skor da, sunucunun kesin reddettiği skor da kuyruktan çıkar
      if (s.ok || s.neden === 'ret') yaz(disinda(kayit))
      if (s.ok) invalidateRanks()
      return s
    })
    .finally(() => yolda.delete(key))
  yolda.set(key, is)
  return is
}

/** Biten koşunun skoru: önce cihaza yazılır, sonra gönderilir (en çok 4 deneme) */
export function skorGonder(player: Player, body: SkorGovdesi): Promise<SkorSonuc> {
  const kayit = { owner: player.id, body, at: Date.now() }
  return gonder(player, body, BEKLE.length + 1, yaz([...disinda(kayit), kayit]))
}

/** Bekleyen skorlar (oyun açılınca, giriş yapınca, bağlantı gelince): yalnız bu oyuncununkiler, sırayla, birer deneme */
export async function kuyrukGonder(player: Player): Promise<void> {
  yaz(kuyruk())
  for (const k of kuyruk().filter((x) => x.owner === player.id)) {
    const s = await gonder(player, k.body, 1, true)
    // bağlantı hâlâ yok ya da oturum geçersiz: kalanlar bir sonrakine
    if (!s.ok && s.neden !== 'ret') return
  }
}
