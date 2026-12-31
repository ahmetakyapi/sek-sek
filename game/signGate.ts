/**
 * Tabela balonunun açılma kapısı (9 Aralık 2026, kullanıcı: arenanın solundaki boss tabelası her geçişte ve her doğuşta
 * ekranı kaplıyor, göz yoruyordu). Saf işlev: `render.ts` `drawDialog` her kare çağırır, `tests/signGate.test.ts` sınar.
 * - Koşarak geçene hiç açılmaz: yanında yavaş (`walk` px/sn altı) geçen süre `first` saniyeyi bulunca açılır.
 * - Okunmuş tabela yalnız yanında yerde durup (`still` px/sn altı) `again` saniye bekleyene yeniden açılır.
 * - Boss uyanıkken susar (arenadaki dövüşün ortasında kutu açılmaz).
 * - Acele edilince bekleme iki kat hızla geri sayar (titreyen joystick kapıyı kendiliğinden açmasın).
 */
export const SIGN_GATE = { first: 0.5, again: 1.3, walk: 60, still: 5 }

export interface SignCalm {
  /** bu tabela bu oturumda okundu mu */
  seen: boolean
  grounded: boolean
  vx: number
  bossAwake: boolean
}

/** yeni bekleme süresi ve balonun açılıp açılmayacağı */
export function signGate(wait: number, dt: number, s: SignCalm): { wait: number; open: boolean } {
  if (s.bossAwake) return { wait: 0, open: false }
  const calm = s.seen ? s.grounded && Math.abs(s.vx) < SIGN_GATE.still : Math.abs(s.vx) < SIGN_GATE.walk
  const next = calm ? wait + dt : Math.max(0, wait - dt * 2)
  return { wait: next, open: next >= (s.seen ? SIGN_GATE.again : SIGN_GATE.first) }
}

/** İlk kez dinlenen söz, oyuncu yürüyüp gitse de açıldığı andan beri bu kadar durur (sn): okunacak kadar, en çok 5 */
export const readSeconds = (text: string) => Math.min(5, 1 + text.length * 0.045)

/**
 * Yanında duran "aşağı"ya basınca söz ilerler, son sayfada kapanır; bir daha basınca baştan açılır (27 Aralık 2026: altı şehirde
 * elle oynayanlar uzun sözün süreyi yediğini ve tabelayı, vanayı, balonu örttüğünü yazdı).
 */
export const turnPage = (page: number, pages: number, shut: boolean) => (shut ? { page: 0, shut: false } : page < pages - 1 ? { page: page + 1, shut: false } : { page: 0, shut: true })

/** cümle sonu: "St. Elmo" ve "Mr. Lim" gibi kısaltmanın noktası bölmez (27 Aralık 2026: Valletta tabelası "1 St." diye başlıyordu); "21. Yüzyıl" sıra sayısı da bölünmez (elle oynanan Kanazawa) */
export const splitSentences = (text: string) => text.split(/(?<=[.;!?…])(?<!(?<!\p{L})(?:St|Mr|Mrs|Dr|Mt)\.)(?<!(?<!\d)\d{1,2}\.)\s+/u)

/** sayfanın aranan boyu, bölünen cümlenin sınırı ve tek başına sayfa olmayacak kadar kısa söz (harf) */
const PAGE = { fit: 90, max: 112, stub: 24 }

/**
 * Şehir insanının sözü sayfa sayfa gelir (26 Aralık 2026: Oslo'da ilk söz 200 harf, 7 satırdı ve yürüyen okuyamıyordu). İlk sayfa yanından
 * geçene yeter; kalanı yanında bekleyene sırayla açılır, gidip dönen kaldığı yerden dinler (`render.ts` `pickDialog`).
 */
export function talkPages(text: string): string[] {
  const cut = (s: string, at: RegExp) => (s.length > PAGE.max ? s.split(at) : [s])
  // tabelada `;` yeni maddedir; insan sözünde cümle bölünmez, sayfa küçük harfle başlamasın (Nara, elle oynandı)
  const whole = splitSentences(text).reduce<string[]>((all, s) => (all.at(-1)?.endsWith(';') ? [...all.slice(0, -1), `${all.at(-1)} ${s}`] : [...all, s]), [])
  const parts = whole.flatMap((s) => cut(s, /(?<=;)\s+/)).flatMap((s) => cut(s, /(?<=:)\s+/)).flatMap((s) => cut(s, /(?<=,)\s+/))
  const pages: string[] = []
  for (const s of parts) {
    const last = pages.at(-1)
    const long = last === undefined ? Infinity : last.length + s.length + 1
    if (long <= PAGE.fit || (long <= PAGE.max && Math.min(last!.length, s.length) < PAGE.stub)) pages[pages.length - 1] = `${last} ${s}`
    else pages.push(s)
  }
  return pages
}
