/**
 * Takılana ipucu (21 Aralık 2026): aynı bayraktan art arda beşinci ve onuncu düşüşte, düşüşün nedenine göre kısa bir söz ve
 * en yakın önceki tabelanın ilgili cümlesi; on altıncıda Rahat Mod hatırlatılır (açıkken ya da geçmediği modda değil). Yalnız gösterimdir: fiziğe, süreye ve skora dokunmaz.
 * DOM'suz: Game.tsx her düşüşte `noteFall` çağırır, testler doğrudan çalıştırır.
 */
import { BOSS_TIPS, MECH_TIPS, type Tip } from '@/game/tips'
import { RIDE } from '@/game/wonders'
import { PHYS, type World } from '@/game/sim'

/** ipucunun çıktığı düşüş sayıları (aynı bayraktan) */
const STUCK_AT: readonly number[] = [5, 10, 16]
/** henüz hiç şehir bitirmemiş oyuncuya daha erken: ilk düşüşlerde "tuşu basılı tut" bilinmiyor (26 Aralık 2026, elle oynanan ilk açılış) */
const NEW_AT: readonly number[] = [2, 5, 16]

type OwnCause = 'spike' | 'water' | 'pit' | 'arrow' | 'hammer' | 'enemy' | 'breath' | 'towel' | 'chase' | 'rail'
/** düşüş anındaki olay: dünyanın durumundan okunamayan nedenler */
export type FallEvent = 'drown' | 'shriek' | 'bite' | null
/** `mech:<kart>`: hemen yakındaki mekanik · `boss:<hamle>`: dövüşte */
export type FallCause = OwnCause | `mech:${string}` | `boss:${string}`

type Line = readonly [tr: string, en: string]
/** [beşinci düşüş, onuncu düşüş] */
const LINES: Record<OwnCause, readonly [Line, Line]> = {
  spike: [
    ['Dikene çok yakından zıplıyor olabilirsin. Bir adım geriden koş, zıplamayı basılı tut.', 'You may be jumping too close to the spikes. Start a step further back and hold jump.'],
    ['Zıplayışın en tepesinde dash at: dikenin öbür yanına güvenle inersin.', 'Dash at the very top of your jump and you land safely past the spikes.'],
  ],
  water: [
    ['Kenara kadar koş, öyle zıpla. Tuşu basılı tutarsan daha uzağa gidersin.', 'Run right up to the edge before you jump. Hold the button to go further.'],
    ['Karşıya az kalıyorsa zıplayışın tepesinde dash at.', 'If you fall just short, dash at the top of your jump.'],
  ],
  pit: [
    ['Kenara kadar koş, öyle zıpla. Tuşu basılı tutarsan daha uzağa gidersin.', 'Run right up to the edge before you jump. Hold the button to go further.'],
    ['Karşı duvara değince bir daha zıpla: duvardan sekerek de çıkılır.', 'Jump again when you touch the far wall: you can bounce your way up too.'],
  ],
  arrow: [
    ['Oklar hep aynı aralıkla gelir. Biri geçince hemen ilerle.', 'The arrows always keep the same gap. Move as soon as one has passed.'],
    ['Bekle ve iki ok arasını say. Yetişemiyorsan gelen okun üstünden zıpla.', 'Wait and count the gap between two arrows. If there is no time, jump over the next one.'],
  ],
  hammer: [
    ['Tokmak titreyince dur. Vurup kalkmaya başlayınca altından geç.', 'Stop when the hammer trembles. Go under as it starts to rise.'],
    ['İki tokmağın arasında durulur: hepsini tek koşuda geçmen gerekmez.', 'You can stand between two hammers: no need to clear them all in one run.'],
  ],
  enemy: [
    ['Yandan değme: üstüne bas ya da iyice yaklaşınca dash at. Yalnız sırtı dikenli olana basılmaz, üstünden atla.', 'Not from the side: stomp it, or dash through once it is close. Only the ones with a spiked back must be jumped over.'],
    ['Acele etme, sana gelmesini bekle. Yaklaşınca zıpla ve tepesine in.', 'No rush, let it come to you. Jump as it gets close and land on its head.'],
  ],
  breath: [
    ['Dalmadan önce yüzeyde bekle, nefesin dolsun. Aşağı basılı tutarsan daha hızlı dalarsın.', 'Wait at the surface until your breath is full before you dive. Hold down to dive faster.'],
    ['Yolun ortasında yüzeye çıkılacak bir cep ara: başın sudan çıkınca nefesin dolar.', 'Look for an air pocket halfway: your breath refills once your head is above water.'],
  ],
  towel: [
    ['Teyze “Hı?” derse sana dönmek üzere. Sırtı dönükken geç.', 'When the auntie says “Huh?” she is about to turn. Pass while her back is turned.'],
    ['Suyun altındayken havlu sana değmez: bakarken dal, dönünce ilerle.', 'Towels cannot reach you under water: dive while she looks, move on when she turns away.'],
  ],
  rail: [
    ['Rayda koşulmaz, ray taşır: ucuna gelmeden az önce zıpla.', 'You do not run on a rail, it carries you: jump just before it ends.'],
    ['Yokuş aşağı hız kazan, raydan zıpla ve havada dash at.', 'Gain speed downhill, jump off the rail and dash in the air.'],
  ],
  chase: [
    ['Kangal ancak durunca ya da geri dönünce yetişir: hep ileri koş.', 'The Kangal only catches you if you stop or turn back: keep running forward.'],
    ['Düz yerde dash at, aranı aç; zor atlayışa o zaman vaktin kalır.', 'Dash on flat ground to build a lead; it buys you time for the hard jump.'],
  ],
}

const CALM_BOSS: Line = ['Bir tur hiç basmaya çalışma, yalnız kaç. Hamleleri gördükten sonra yorulduğu anı kolla.', 'For one round do not try to stomp, only dodge. Once you know its moves, watch for the moment it tires.']
/** yere dalga salan hamlelerde ikinci ipucu: dalga koşudan hızlıdır, kaçan arkadan yakalanır (elle oynanan Tiflis) */
const WAVE_BOSS: Line = ['Yerden gelen dalga senden hızlı: kaçma, sana varırken üstünden zıpla.', 'The wave on the ground is faster than you: don’t run from it, jump over it as it reaches you.']
/** dalganın başladığı kademe (`shock`, game/boss.ts): dalış 2'de, sıçrayış 3'te; altında olmayan dalga anlatılmaz */
const WAVE_FROM: Record<string, number> = { dive: 2, hop: 3, sweep: 1, teleport: 1 }
const makesWave = (w: World, cause: FallCause) => [w.boss, w.boss2].some((b) => b && cause === `boss:${b.move}` && b.def.tier >= (WAVE_FROM[b.move] ?? Infinity))
const CALM_MECH: Line = ['Güvenli yerde bir tur bekle, ne zaman değiştiğini gör, sonra yola çık.', 'Wait one full round somewhere safe, see when it changes, then go.']

/** saati olmayan mekanik: "bir tur bekle" bir şey göstermez, ikinci ipucu da ne yapılacağını söyler (nöbet taşı zıplayışla değişir; Nara, elle oynandı) */
const NO_CLOCK = new Set(['guard', 'mochi', 'rope', 'cable', 'seesaw', 'scale', 'spring', 'dashRing', 'wing', 'magnet', 'flip', 'bamboo', 'hook', 'crumble', 'ice', 'ropeBridge', 'bubble', 'umbrella', 'gold', 'keystone', 'lace', 'realm', 'bar'])

/** yanında düşülünce asıl nedenin kendisi olan mekanikler (anahtar, plaka, sandık gibi duranlar değil) */
const FALL_MECHS = new Set(['crumble', 'rhythm', 'tide', 'frost', 'falls', 'island', 'ice', 'platform', 'sema', 'balloon', 'horon', 'belt', 'gear', 'waltz', 'bamboo', 'kite', 'funi', 'swing', 'bar', 'seesaw', 'rope', 'cable', 'lift', 'spring', 'dashRing', 'wing', 'flight', 'realm', 'drawbridge', 'vehicle', 'scale', 'breath', 'guard', 'flip', 'magnet', 'echo', 'hourglass', 'memory', 'bubble', 'ropeBridge', 'cannon', 'hook', 'umbrella', 'gold', 'hotair', 'mochi', 'lace', 'serpent', 'bow', 'stained'])
const MECH_AT = new Map<string, string>()
for (const m of MECH_TIPS) if (FALL_MECHS.has(m.id)) for (const c of m.chars) MECH_AT.set(c, m.id)

const T = 16
/** raydan uçanın düşebileceği uzaklık (px) */
const RAIL_REACH = 12 * T
const NEAR = { x: 6, up: 10, down: 2 }
/** hızla düşen ve çevresinde basılacak yer olmayan yüksekten gelmiştir: tutunduğu ya da bastığı şey daha yukarıdadır (Tiflis: 14 karo yukarıdaki sarmaşıktan düşene "dikene yakın zıplıyorsun" deniyordu) */
const DEEP = { vy: PHYS.fallMax * 0.7, up: 16, hop: 4 }

/** yakında bir zıplayış boyunda basılacak zemin yok: düşüş sıradan bir zıplayıştan değil */
function fellDeep(w: World, cx: number, cy: number): boolean {
  if (w.player.vy <= DEEP.vy) return false
  for (let y = Math.max(1, cy - DEEP.hop); y <= cy + NEAR.down; y++)
    for (let x = Math.max(0, cx - NEAR.x); x <= cx + NEAR.x; x++) if (w.isSolid(x, y) && w.level.map[y - 1]?.[x] === ' ' && !w.isSolid(x, y - 1)) return false
  return true
}

/** Bu diken bir çukurun dibinde mi: sıranın iki ucu da duvar, en az birinin üstünde bir zıplayış boyunda basılacak kenar var */
function inPit(w: World, sx: number, sy: number): boolean {
  let ledge = false
  for (const d of [-1, 1]) {
    let x = sx
    while (w.level.map[sy][x] === '^') x += d
    // yanında aynı düzeyde yürünen yer olan düz zemin dikenidir (Edinburgh)
    if (!w.isSolid(x, sy)) return false
    for (let y = sy; y > sy - 3; y--) ledge ||= w.isSolid(x, y) && !w.isSolid(x, y - 1) && !w.isSolid(x, y - 2)
  }
  return ledge
}

/** düştüğü yere en yakın mekanik (yatay uzaklık önce) */
function mechNear(w: World, cx: number, cy: number): string | null {
  let best: string | null = null
  let score = Infinity
  for (let y = Math.max(0, cy - (fellDeep(w, cx, cy) ? DEEP.up : NEAR.up)); y <= Math.min(w.level.map.length - 1, cy + NEAR.down); y++)
    for (let x = Math.max(0, cx - NEAR.x); x <= cx + NEAR.x; x++) {
      const id = MECH_AT.get(w.level.map[y][x] ?? ' ')
      if (!id) continue
      // sarkaç halat asıldığı sütundan iki yana savrulur: kaçıranı ilerideki baca değil halat düşürmüştür (elle oynanan Toronto)
      const d = Math.max(0, Math.abs(x - cx) - (id === 'swing' ? 5 : 0)) + Math.abs(y - cy) * 0.25
      if (d < score) [best, score] = [id, d]
    }
  return best
}

/** Düşüşün nedeni: `death` olayının geldiği anda dünyaya bakar (oyuncu düştüğü yerde durur). */
export function fallCause(w: World, event: FallEvent = null): FallCause {
  if (event === 'drown') return 'breath'
  if (event === 'shriek') return 'towel'
  if (event === 'bite') return 'chase'
  const p = w.player
  for (const b of [w.boss, w.boss2]) if (b && b.state !== 'sleep' && b.state !== 'down') return `boss:${b.move}`
  const near = (o: { x: number; y: number; w: number; h: number }, m: number) => p.x < o.x + o.w + m && p.x + p.w > o.x - m && p.y < o.y + o.h + m && p.y + p.h > o.y - m
  const shot = w.projectiles.find((o) => near(o, 6))
  if (shot) return shot.towel ? 'towel' : 'arrow'
  if (w.enemies.some((e) => e.alive && near(e, 2))) return 'enemy'
  const cx = Math.floor((p.x + p.w / 2) / T)
  const cy = Math.floor((p.y + p.h / 2) / T)
  // raydan düşene "kenara kadar koş" denmez (Oslo, elle oynandı)
  if (p.rideWas === RIDE.rail && w.harika?.rails.some((r) => p.x > r.x && p.x < r.x + r.w + RAIL_REACH)) return 'rail'
  if (w.hammers.some((h) => Math.abs(h.x + T / 2 - (p.x + p.w / 2)) < T && p.y > h.top && p.y < h.bottom + T)) return 'hammer'
  // elinde şemsiyeyle düşene "tepede dash at" denmez (Selanik, elle oynandı)
  if (p.brolly > 0) return 'mech:umbrella'
  const mech = mechNear(w, cx, cy)
  // tavanda koşarken dikene değen kapıyı değil dikeni bilmek ister (Pisa, elle oynandı)
  if (mech === 'flip' && p.inv && [cx - 1, cx, cx + 1].some((x) => [cy - 1, cy].some((y) => w.level.map[y]?.[x] === 'v'))) return 'spike'
  // çatlak taşın yanındaki düz zemin dikenine düşen taşı değil dikeni bilmek ister (Varanasi, elle oynandı)
  if (mech === 'crumble') {
    const y = [cy, cy + 1].find((r) => [cx - 1, cx, cx + 1].some((x) => w.level.map[r]?.[x] === '^'))
    // üstünde çatlak taş olan diken taşın çukurundadır: orada düşüren taştır
    const over = y !== undefined && w.level.map.slice(Math.max(0, y - DEEP.up), y).some((r) => r.slice(Math.max(0, cx - NEAR.x), cx + NEAR.x + 1).includes('X'))
    if (y !== undefined && !over) return 'spike'
  }
  if (mech) return `mech:${mech}`
  for (let y = cy - 1; y <= cy + 1; y++)
    for (let x = cx - 1; x <= cx + 1; x++) {
      const c = w.level.map[y]?.[x]
      // çukurun dibindeki dikene düşen erken zıplamıştır: ona "bir adım geriden" denmez (Nürnberg, elle oynandı)
      if (c === '^' || c === 'v') return c === '^' && inPit(w, x, y) ? 'pit' : 'spike'
      if (c === '~') return 'water'
    }
  return 'pit'
}

/** tabelanın bu nedenle ilgili cümlesini seçen sözcükler (TR ve EN birlikte) */
const WORDS: Partial<Record<string, RegExp>> = {
  spike: /diken|dash|spike/i,
  water: /zıpla|dash|jump/i,
  pit: /zıpla|dash|sek|jump|bounce/i,
  arrow: /(?<!\p{L})ok(un|u|lar|ların|ları)?(?!\p{L})|arrow/iu,
  hammer: /tokma|çekiç|pres|hammer|stamp|press/i,
  enemy: /bas(?!am|ıl|ınc)|dash|yengeç|arı(?!z)|kirpi|kurt|stomp/i,
  breath: /nefes|dal|yüz|breath|dive|swim/i,
  towel: /teyze|havlu|sırt|auntie|towel|back/i,
  'mech:crumble': /çatlak|çürük|crack|crumbl/i,
  'mech:rhythm': /ritim|yanıp|sırayla|belir|rhythm|blink|turn/i,
  'mech:tide': /su (yüksel|çekil|dol)|köpük|gelgit|tide|foam|water/i,
  'mech:frost': /buz|don|çözül|ice|freez|thaw/i,
  'mech:falls': /şelale|fall/i,
  'mech:swing': /halat|salın|rope|swing/i,
  'mech:seesaw': /tahterevalli|tahta|seesaw|plank/i,
  'mech:realm': /evren|gece|gündüz|gölge|realm|night|shadow/i,
  'mech:flip': /ters|tavan|gökyüz|göğ|upside|ceiling|sky/i,
  'mech:magnet': /mıknatıs|kutup|kutb|çek|it(er|en)|magnet|pole/i,
  'mech:echo': /yankı|echo/i,
  'mech:hourglass': /kum saati|zaman|dur(ur|du)|hourglass|time/i,
  'mech:memory': /hafıza|parla|gerçek|sahte|aklında|memory|glow|remember/i,
  'mech:bubble': /baloncu|bubble/i,
  'mech:umbrella': /şemsiye|süzül|umbrella|glide/i,
  'mech:ice': /buz|ıslak|kay|ice|wet|slip/i,
}
/** sözcük başında arar: “arı” sözü “halatlarına”nın içinde bulunuyor, fareye çarpana halat anlatılıyordu (Buenos Aires, elle oynandı) */
const WORD_START = new Map(Object.entries(WORDS).map(([k, re]) => [k, new RegExp(`(?<!\\p{L})(?:${re!.source})`, 'iu')]))
/** yolcuyu taşıyan ok düşman değildir: tuzak okuyla ölene "yay dosttur" denmez (Paro, elle oynandı) */
const FRIEND_ARROW = /(?<!\p{L})(yay|taşı|bin|bow|ride|carr)/iu
/** şeritte iki satıra sığan en uzun tabela sözü */
export const SIGN_MAX = 120

/** Uzun tabeladan nedenle ilgili tek cümle; sığan ilgili cümle yoksa null (yanlış sözü hatırlatmaktansa susar). */
export function signLine(text: string, cause: FallCause): string | null {
  const sentences = text.split(/(?<=[.!?])\s+/)
  const re = WORD_START.get(cause)
  return (re && sentences.find((s) => re.test(s) && s.length <= SIGN_MAX && !(cause === 'arrow' && FRIEND_ARROW.test(s)))) || null
}

/** düşülen yerden önceki en yakın tabela: son bayrağın gerisindeki, geçilmiş yerin sözüdür, sayılmaz (elle oynanan Kuala Lumpur) */
function signBefore(w: World): number {
  const cp = w.checkpoints[w.checkpointIndex]
  const from = (cp ? cp.x : 0) - 4 * T
  let best = -1
  let bx = -Infinity
  for (const s of w.signs) if (s.x <= w.player.x + 2 * T && s.x >= from && s.x > bx) [best, bx] = [s.index, s.x]
  return best
}

export interface StuckState {
  world: World
  flag: number
  falls: number
}

export interface StuckTip extends Tip {
  /** hatırlatılan tabela (LevelDef.hints sırası), yoksa -1 */
  sign: number
  cause: FallCause
}

/** dikenin üstüne yukarıdan inen erken zıplamış ya da tuşu erken bırakmıştır: ona "bir adım geriden" denmez (Brussels, elle oynandı) */
const SHORT_JUMP: Line = ['Dikenin üstüne düşüyorsun. Daha geç zıpla ve tuşu basılı tut.', 'You are coming down on the spikes. Jump a little later and hold the button.']
/** dikenin üstünde ya da hemen ardında alçak blok varsa yüksek zıplayan başını çarpıp dikene düşer: "tuşu basılı tut" ters öğüttür (Valparaíso, elle oynandı) */
const LOW_JUMP: Line = ['Üstteki bloğa başını çarpıyorsun. Tuşa kısa bas, alçak zıpla; yetmezse dash at.', 'You are bumping your head on the block above. Tap jump for a low hop, and dash if you need more.']

/** gidilen yönde, altından geçilen en çok üç karo açıklıklı tavan var mı: dört karoda uzun basış daha uzağa götürür (ölçüldü: 3,8 karoya 2,8) */
function lowRoof(w: World): boolean {
  const cx = Math.floor((w.player.x + w.player.w / 2) / T)
  const cy = Math.floor((w.player.y + w.player.h / 2) / T)
  const d = w.player.facing < 0 ? -1 : 1
  for (let k = -1; k <= 2; k++) for (let y = Math.max(0, cy - 3), x = cx + k * d; y < cy - 1; y++) if (w.isSolid(x, y) && !w.isSolid(x, y + 1) && !w.isSolid(x, y + 2)) return true
  return false
}
/** küçülmüş yolcu daha alçak zıplar: büyükken yetişen boşluk ona yetmez (Nürnberg, elle oynandı) */
const SMALL_JUMP: Line = ['Küçükken zıplayışın kısadır. Kenardan zıpla, tepede dash at.', 'You jump shorter when tiny. Jump from the edge and dash at the top.']

const CALM_MODE: StuckTip = { id: 'stuck:rahat', title: 'Bir İpucu', titleEn: 'A Tip', sign: -1, cause: 'pit', text: 'Mola’da Ayarlar’dan Rahat Mod’u açarsan oyun yavaşlar. İlerlemen sayılır, rekor yazılmaz.', textEn: 'Turn on Relaxed Mode in Settings on the pause screen to slow the game down. Your progress counts, records do not.' }

/** Bir düşüşü sayar; sırası geldiyse ipucunu da verir (`calm`: bu koşuda Rahat Mod önerilebilir; `rookie`: hiç şehir bitirmemiş). Yeni bayrak ya da yeni koşu sayacı sıfırlar. */
export function noteFall(prev: StuckState | null, w: World, event: FallEvent = null, calm = false, rookie = false): { state: StuckState; tip: StuckTip | null } {
  const same = prev && prev.world === w && prev.flag === w.checkpointIndex
  const state = { world: w, flag: w.checkpointIndex, falls: same ? prev.falls + 1 : 1 }
  const step = (rookie ? NEW_AT : STUCK_AT).indexOf(state.falls)
  return { state, tip: step < 0 || (step === 2 && !calm) ? null : step === 2 ? { ...CALM_MODE } : stuckTip(w, fallCause(w, event), step) }
}

function stuckTip(w: World, cause: FallCause, step: number): StuckTip {
  const sign = signBefore(w)
  const base = { id: `stuck:${cause}`, title: 'Bir İpucu', titleEn: 'A Tip', sign, cause }
  if (cause.startsWith('boss:')) {
    const b = Object.values(BOSS_TIPS).find((x) => x.id === cause)
    // arenada tabela boss'un bütün hamlelerini sayar: kart yalnız düşüren hamleyi söyler
    const calm = makesWave(w, cause) ? WAVE_BOSS : CALM_BOSS
    return { ...base, sign: -1, text: step || !b ? calm[0] : b.text, textEn: step || !b ? calm[1] : b.textEn }
  }
  if (cause.startsWith('mech:')) {
    const m = MECH_TIPS.find((x) => `mech:${x.id}` === cause)
    const wait = !m || (step > 0 && !NO_CLOCK.has(m.id))
    return { ...base, text: wait ? CALM_MECH[0] : m.text, textEn: wait ? CALM_MECH[1] : m.textEn }
  }
  const [text, textEn] = w.player.small && !step && !w.player.inv && (cause === 'pit' || cause === 'spike') ? SMALL_JUMP : cause === 'spike' && !step && !w.player.inv && w.player.vy > 0 ? (lowRoof(w) ? LOW_JUMP : SHORT_JUMP) : LINES[cause as OwnCause][step]
  return { ...base, text, textEn }
}
