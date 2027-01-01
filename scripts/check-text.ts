/**
 * Metin ve harita uyumu: bir şehrin metinleri haritasıyla uyuşuyor mu.
 *  - sayılar: haritadaki `?` kadar tabela, `n` kadar kişi metni
 *  - mekanik sözcükleri: tabela "rüzgâr", "gelgit", "halat", "termal"… diyorsa söz edilen mekanik o parçada
 *    (önceki tabeladan sonraki tabelaya, ±12 karo) var mı; giriş (intro) ve özellik satırı (features.ts) diyorsa bölümün
 *    herhangi bir yerinde var mı. Boss tabelası (arenadan önceki son tabela) boss'u anlatır, atlanır.
 *  - `--hepsi`: kişi sözleri, Gezgin notu ve düşüş lafları da (bunlar çoğu zaman manzara anlatır; uyarıyı gözle değerlendir)
 * Harita bittikten sonra metinleri gözden geçirirken koş (Adıyaman'ın ilk taslağı "rüzgâr" diyordu, haritada rüzgâr yoktu).
 * Kural yalnız oyunda var olan mekanikte çalışır (karosu sim.ts'te `case`li olan): yeni mekanik eklenince MECHS'e satır yaz.
 *
 *   npx tsx scripts/check-text.ts adiyaman kastamonu     (argümansız: bütün şehirler) · --kati: uyarı varsa çıkış kodu 1
 */
import { MARVEL_CHARS } from '../game/marvels'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { FEATURES } from '../game/features'
// Avrupa Defteri de doğrulanır (ALL_LEVELS: Türkiye + Avrupa)
import { ALL_LEVELS as LEVELS } from '../game/levels'
import type { LevelDef } from '../game/types'

export interface Mech {
  /** raporda görünen ad */
  name: string
  /** küçük harfe çevrilmiş Türkçe metinde aranır */
  re: RegExp
  /** haritadaki karşılığı olan karolar */
  chars?: string
  /** karo dışı karşılık (LevelDef bayrağı) */
  flag?: (l: LevelDef) => boolean
}

/** sözcük sınırı Türkçe harflerle (JS'in \b'si ı, ş, ğ'yi harf saymaz) */
const w = (s: string) => new RegExp(`(?<!\\p{L})(?:${s})(?!\\p{L})`, 'u')

/** mekanik sözcükleri ve haritadaki karşılıkları (lejant: .claude/rules/levels.md) */
export const MECHS: Mech[] = [
  { name: 'rüzgâr', re: /rüzg[âa]r|esinti/, flag: (l) => !!l.wind || l.map.some((r) => r.includes('ŵ')) },
  { name: 'gelgit', re: /gelgit|med[- ]cezir/, chars: 'A' },
  { name: 'halat', re: /halat/, chars: 'LRöÖ' },
  { name: 'teleferik', re: /teleferik/, chars: 'RMNOB' },
  { name: 'derin su', re: /yüzerek|yüzülür|kulaç|derin su|nefes(in|ini)? (tut|bit|kes)/, chars: 'WAZyU"+' },
  { name: 'buz / kaygan', re: w('buz|buzu|buzda|buzlu|kaygan|ıslak taş'), chars: 'IiZŌ', flag: (l) => !!l.slippery },
  { name: 'donan su', re: /don(an|ar|up) su|donup eri/, chars: 'Z' },
  { name: 'yükselen hava', re: /termal(?! otel)|yükselen (sıcak )?hava|sıcak hava(?! balon)/, chars: 'V' },
  { name: 'yüzen ada', re: /yüzen ada|ada(lar)? bat/, chars: '+' },
  { name: 'havuz teyzesi', re: /havlu fırlat|teyzeler (sağa|bakar)/, chars: '"' },
  { name: 'ritim bloğu', re: /ritim (blo|taş|sıra)/, chars: '{}' },
  { name: 'nitro', re: /nitro/, chars: 'T' },
  { name: 'sandık', re: /sandı(k|ğ)/, chars: 'p5' },
  { name: 'hazine sandığı', re: /hazine|sandığı aç|sandık aç/, chars: '5' },
  { name: 'ışınlanma kapısı', re: /ışınlan|portal/, chars: '123' },
  // "kanat" kanat halkasında, "uçuş" uçurtmada da geçer: ikisi de kabul
  { name: 'uçuş tüyü', re: w('tüy|tüyü|tüyle|tüyünü|kanat|kanatlan|uçarak|uçuş'), chars: '49ü' },
  { name: 'kanat halkası', re: /kanat halka|havada (bir kez )?zıpla/, chars: '9' },
  { name: 'evren kapısı', re: /evren kapı|gölge evren|gün evren|güneş taş|gölge taş/, chars: '0()' },
  { name: 'yürüyen bant', re: /yürüyen bant|bant(ın|lar)? (seni )?taşı/, chars: '78' },
  { name: 'plaka', re: /plaka|düğme/, chars: '_áņ' },
  { name: 'ok tuzağı', re: /ok tuza|oklar(ı)? (at|uç)/, chars: '<>' },
  { name: 'tokmak', re: /tokma(k|ğ)/, chars: 'Y' },
  { name: 'çatlak taş', re: /çatlak (taş|cam|zemin)|çöken (taş|zemin)/, chars: 'X' },
  { name: 'diken', re: /diken/, chars: '^vx' },
  { name: 'dash halkası', re: /dash halka|kristal/, chars: '*' },
  { name: 'raylı taş', re: /raylı|gidip gelen (taş|tahta|platform)|asansör/, chars: 'MNOBHJ' },
  // "bambu yayı" yay (S) değil, bambu yayıdır (ığ)
  { name: 'yay', re: w('(?<!bambu )(?:yay|yaya|yayı|yayın|yayıyla|yaylar)'), chars: 'SĵĴ' },
  { name: 'şelale', re: /şelalenin içinde|şelaleye girme|su seni aşağı/, chars: ';' },
  { name: 'açılır köprü', re: /açılır köprü|köprü (kalk|açıl)|kalkan köprü/, chars: ',' },
  { name: 'kanal teknesi', re: /tekneye bin|kanal tekne|tekne(si)? (kalk|seni)/, chars: '-' },
  { name: 'tramvay', re: /tramvaya bin|tramvay(ı)? (kalk|seni|bekle)/, chars: '/' },
  { name: 'saat dişlisi', re: /saat dişli|dişlinin tepsi|dişli(nin)? (döner|seni)|tepsiye bin/, chars: 'ç' },
  { name: 'vals pisti', re: /vals pist|pist (seni|yön|döner)|parke (seni|kayar|yön)/, chars: 'ş' },
  { name: 'yangın merdiveni', re: /yangın merdiven|merdiven (iner|in(ip|di)|toplan)/, chars: '`' },
  { name: 'bambu yayı', re: /bambu(nun)? (yay|eğil|seni|fırlat)|bambuya (bas|çık|bin)/, chars: 'ığ' },
  { name: 'uçurtma', re: /uçurtma/, chars: 'ü' },
  { name: 'fünikiler', re: /fünik|ascensor|funiculaire/, chars: 'Ç' },
  { name: 'sarkaç halat', re: /sarkaç|salıncak|sallanan halat/, chars: 'öÖ' },
  { name: 'ışık huzmesi', re: /huzme|ışık demeti|aynayı (çevir|döndür)|aynaya (in|bas|atla)|ışık kapısı/, chars: 'ŞĞñÑÜÄ' },
  { name: 'nöbet taşı', re: /nöbet taş|nöbetçi taş|nöbet değiş|(kalkanlı|baklavalı) taş/, chars: 'éÉ' },
  { name: 'çan sırası', re: /çan sırası|çanlara? (sırayla|o sırayla|doğru sırayla)|doğru çan|yanlış çan|çan kapısı|çanları(n)? (sıra|çal)/, chars: 'ßŠø' },
  { name: 'tahterevalli', re: /tahterevalli/, chars: 'ëïÏ' },
  { name: 'terazi', re: /(?<!çan )terazi|kefe(?!n)/, chars: 'â' },
  { name: 'ters yerçekimi', re: /ters yerçekim|yerçekimi (ters|dön)|tavana düş|baş aşağı/, chars: 'à' },
  { name: 'küçülme', re: /küçülme|küçül(ünce|ür|üp|en|dü)|fare deli/, chars: 'òó' },
  { name: 'mıknatıs', re: /mıknatıs taş|mıknatıs(lar)? (it|çek)|kutup kapı/, chars: 'íÍìÌ' },
  { name: 'yankı', re: /yankı (plaka|kapı)|yankın/, chars: 'áÁ' },
  { name: 'kum saati', re: /kum saati|dünya dur/, chars: 'ô' },
  { name: 'hafıza taşı', re: /hafıza taş|sahte taş/, chars: 'êÊ' },
  { name: 'çözülen köprü', re: /çözülen (halat )?köprü|köprü (arkandan )?çözül/, chars: 'õ' },
  { name: 'jimnastik çubuğu', re: /jimnastik çubuğ|demir çubu(k|ğ)|çubuğa (tutun|değ|atla)|çubuktan çubuğa/, chars: '°' },
  { name: 'vana ve havuz', re: /vana(yı|ya|lar)? (çevir|değ|dokun|bas)|vanaya|şamandıra/, chars: 'ýÝÿ' },
  { name: 'devrilen sütun', re: /sütun(u|a|lar)? (devir|devril|dash)|devrilen sütun/, chars: 'þ' },
  { name: 'basket', re: /basket(i|e)? at|pota|topu (at|al|fırlat)/, chars: 'åãÃ' },
  { name: 'bowling', re: /bowling|lobut|topu yuvarla/, chars: 'æł' },
  { name: 'hokey', re: /hokey|paka? (vur|çarp|kaldır)|kaleci/, chars: 'ħŁ' },
  { name: 'masa tenisi', re: /masa tenisi|(topu|servisi) karşıla|raket/, chars: 'ŧ' },
  { name: 'sek sek', re: /sek sek (oyna|kare|çiz)|taşlı kare|tek ayak (kare|üstünde)/, chars: 'œ' },
  { name: 'kayak rayı', re: /kayak ray|raya (bin|in|atla|kon)|rayda(n)? (kay|zıpla|bırak)/, chars: 'ž' },
  { name: 'top namlusu', re: /namlu|top(un)? (seni|içine)|toptan topa/, chars: 'čČ' },
  { name: 'izafiyet', re: /izafiyet|(sen )?durunca (dünya|zaman|her şey)/, chars: 'ī' },
  { name: 'baloncuk', re: /baloncu/, chars: 'ē' },
  { name: 'boya', re: /boya (kab|küp)|boyan(an|ınca|arak|madan)|çeşmede yıkan/, chars: 'ąęį' },
  { name: 'rüzgâr gülü', re: /rüzgâr gülü|yelkenli taş/, chars: 'ŵ' },
  { name: 'kanca halkası', re: /kanca halka|halkadan halkaya|halkaya (kanca|çekil)/, chars: 'ŝ' },
  { name: 'yansı', re: /yansı(n|man) |nilüfer(i|leri)? (yak|uyan)/, chars: 'ĭ' },
  { name: 'buz bloğu', re: /buz blo/, chars: 'Ō' },
  { name: 'dilek feneri', re: /dilek fener|ateşi (al|taşı)|feneri yak/, chars: 'Ŋŋ' },
  { name: 'şemsiye', re: /şemsiye(yi|ni) (al|aç)|şemsiyeyle süzül/, chars: 'ū' },
  { name: 'altın yük', re: /altını? (al|taşı|bırak)|ağır plaka|adak kâse/, chars: 'ġ' },
  { name: 'balon', re: /balon(a|la|u|dan) (bin|atla|yüksel|in\b)/, chars: 'őŐ' },
  { name: 'mochi', re: /mochi(ye|nin|de|den)/, chars: 'ń' },
  { name: 'kilit taşı', re: /kilit taş(ı|ını|ına)/, chars: 'ť' },
  { name: 'dantel makarası', re: /(?<!uçurtmanın )makara/, chars: 'ļ' },
  { name: 'taş yılan', re: /yılan(ın|ı)? (baş|sırt|gövde|yol)/, chars: 'Ź' },
  { name: 'okçu yayı', re: /ok(un|ların) (üst|sırt)|saplı ok|saplanan ok/, chars: 'ĵĴ' },
  { name: 'vitray', re: /vitray (karo|yol|cam)|ışıkla (birlikte )?yürü/, chars: 'ř' },
  { name: 'dublör', re: /dublör|takas yıldız|sahne işaret/, chars: 'ď' },
  { name: 'nefes bacası', re: /nefes baca|nefes al(an|ıp veren) (duvar|baca|taş)|duvarlar nefes/, chars: 'ûÛ' },
]

const sim = readFileSync(join(import.meta.dirname, '../game/sim.ts'), 'utf8')
/** kural yalnız oyunda var olan mekanikte: bayrak kuralıysa ya da karolarından biri sim.ts'te `case`liyse */
export const live = (m: Mech) => !!m.flag || [...(m.chars ?? '')].some((c) => MARVEL_CHARS.includes(c) || sim.includes(`case '${c}'`))

const low = (s: string) => s.toLocaleLowerCase('tr')

/** Bir şehrin sorunları (boş dizi: uyumlu). */
export function textProblems(l: LevelDef, opts: { features?: string; all?: boolean; mechs?: Mech[] } = {}): string[] {
  const features = opts.features ?? FEATURES[l.id]?.tr ?? ''
  const mechs = opts.mechs ?? MECHS.filter(live)
  const out: string[] = []
  const cells: { ch: string; x: number; y: number }[] = []
  l.map.forEach((row, y) => [...row].forEach((ch, x) => ch !== ' ' && ch !== '#' && cells.push({ ch, x, y })))
  const count = (ch: string) => cells.filter((c) => c.ch === ch).length
  const signs = cells.filter((c) => c.ch === '?').sort((a, b) => a.x - b.x || a.y - b.y)
  if (signs.length !== l.hints.length) out.push(`tabela: haritada ${signs.length} ?, metinde ${l.hints.length}`)
  if (l.item.split(' ').some((w) => /^\p{Ll}/u.test(w) && !['de', 've'].includes(w))) out.push(`hatıra adı başlık düzeninde değil: ${l.item}`)
  if (count('n') !== l.npcs.length) out.push(`kişi: haritada ${count('n')} n, metinde ${l.npcs.length}`)
  const has = (m: Mech, from = -Infinity, to = Infinity) => (m.flag?.(l) ?? false) || cells.some((c) => m.chars?.includes(c.ch) && c.x >= from && c.x <= to)
  const boss = cells.find((c) => c.ch === 'Q')
  // tabelalar: söz edilen mekanik bu parçada (önceki tabeladan sonrakine) görünmeli; boss tabelası atlanır
  l.hints.forEach((h, i) => {
    const s = signs[i]
    if (!s || (boss && i === signs.length - 1 && s.x < boss.x)) return
    const from = (signs[i - 1]?.x ?? 0) - 12
    const to = (signs[i + 1]?.x ?? l.map[0].length) + 12
    for (const m of mechs) if (m.re.test(low(h)) && !has(m, from, to)) out.push(`tabela ${i + 1} "${m.name}" diyor, o parçada (${Math.max(0, from)}-${to}. sütun) yok: «${h.slice(0, 64)}…»`)
  })
  // öbür metinler: mekanik bölümün herhangi bir yerinde olmalı
  const texts: [string, string][] = [
    ['giriş', l.intro],
    ['özellik (features.ts)', features],
  ]
  if (opts.all)
    texts.push(
      ...l.npcs.map((p, i): [string, string] => [`kişi ${i + 1} (${p.name})`, p.text]),
      ['not', l.note],
      ...l.quips.map((q, i): [string, string] => [`düşüş lafı ${i + 1}`, q]),
    )
  for (const [where, t] of texts) for (const m of mechs) if (m.re.test(low(t)) && !has(m)) out.push(`${where} "${m.name}" diyor, haritada yok`)
  return out
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'))
  const strict = process.argv.includes('--kati')
  const all = process.argv.includes('--hepsi')
  for (const id of ids) if (!LEVELS.some((l) => l.id === id)) console.log(`FAIL ${id}: LEVELS'te yok`)
  let bad = 0
  for (const l of ids.length ? LEVELS.filter((x) => ids.includes(x.id)) : LEVELS) {
    const p = textProblems(l, { all })
    if (p.length) bad++
    console.log(p.length ? `UYARI ${l.id}\n${p.map((x) => '     · ' + x).join('\n')}` : `OK    ${l.id}`)
  }
  process.exit(strict && bad ? 1 : 0)
}
