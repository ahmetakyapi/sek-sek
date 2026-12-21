/**
 * İlk karşılaşma kartları (21 Aralık 2026, kullanıcı: "ilk gördüğümüz yerlerde anlatmalı, mesela ışın çıkınca; bossdaki
 * butonları da anlatmak lazım, nasıl geçeceğine dair daha bilgilendirici olmalı").
 *
 * Bir mekanik ekranda ilk kez görününce ya da bir boss hamlesi ilk kez başlayınca oyun kısa bir kart gösterir: ne olduğu ve
 * ne yapılacağı (tek cümle, TR + EN). Her kart oyuncu başına bir kez çıkar; görülenler kayıtta `tips` (bulutla birleşir).
 * DOM'suz: Game.tsx her 0,1 sn `nextTip` sorar, testler doğrudan çağırır.
 */
import type { BossMove } from './boss'
import type { World } from './sim'

export interface Tip {
  id: string
  title: string
  text: string
  titleEn: string
  textEn: string
}

interface MechTip extends Tip {
  /** haritada bu karakterlerden biri görünürse kart çıkar */
  chars: string
}

/** mekanik kartları: sıra öncelik değildir; aynı karede birden çok görünürse soldaki (önce görülen) seçilir */
export const MECH_TIPS: readonly MechTip[] = [
  { id: 'crumble', chars: 'X', title: 'Çatlak Taş', text: 'Üstüne basınca çöker: durmadan geç.', titleEn: 'Cracked Stone', textEn: 'It crumbles under your feet: keep moving.' },
  { id: 'spring', chars: 'S', title: 'Yay', text: 'Üstüne in, seni yükseğe fırlatır.', titleEn: 'Spring', textEn: 'Land on it and it throws you high.' },
  { id: 'arrow', chars: '><', title: 'Ok Tuzağı', text: 'Oklar sırayla gelir: ritmi izle, iki okun arasında geç.', titleEn: 'Arrow Trap', textEn: 'Arrows come in a rhythm: watch it and slip through between two.' },
  { id: 'dashRing', chars: '*', title: 'Dash Halkası', text: 'İçinden geçince havada dash hakkın yenilenir.', titleEn: 'Dash Ring', textEn: 'Pass through it to refill your dash in the air.' },
  { id: 'switch', chars: '_[]', title: 'Plaka', text: 'Plakaya basınca renkli taşlar yer değiştirir: önce hangisinin açık olması gerektiğine bak.', titleEn: 'Plate', textEn: 'Step on the plate and the coloured blocks swap: first check which ones you need open.' },
  { id: 'key', chars: 'KD', title: 'Anahtar ve Kapı', text: 'Anahtarı al, kilitli kapı açılır.', titleEn: 'Key and Door', textEn: 'Grab the key and the locked door opens.' },
  { id: 'swim', chars: 'W', title: 'Derin Su', text: 'Suda zıplama kulaçtır; nefesin bitmeden yüzeye çık, kıyının dibinden sıçrayarak çık.', titleEn: 'Deep Water', textEn: 'In water, jump is a stroke; surface before your breath runs out and leap out next to the shore.' },
  { id: 'rope', chars: 'L', title: 'Halat', text: 'Havadayken halata değ, tutunursun; yukarı ve aşağıyla tırman, zıplayınca bırak.', titleEn: 'Rope', textEn: 'Touch the rope in the air to grab it; climb with up and down, jump to let go.' },
  { id: 'cable', chars: 'R', title: 'Teleferik', text: 'Altından zıplayıp asıl, yön tuşlarıyla ilerle, zıplayınca bırak.', titleEn: 'Cable', textEn: 'Jump up to hang on, move along with the arrows, jump to let go.' },
  { id: 'rhythm', chars: '{}', title: 'Ritim Taşları', text: 'Taşlar sırayla belirir: yanıp sönen taş birazdan kaybolur.', titleEn: 'Rhythm Blocks', textEn: 'The blocks take turns: a blinking block is about to vanish.' },
  { id: 'nitro', chars: 'T', title: 'Nitro', text: 'Alınca kısa bir süre çok hızlı koşarsın, atlayışın da uzar.', titleEn: 'Nitro', textEn: 'Grab it to run very fast for a moment; your jumps stretch too.' },
  { id: 'tide', chars: 'A', title: 'Gelgit', text: 'Su saatle dolar ve çekilir: köpük yanıp sönünce değişmek üzere.', titleEn: 'Tide', textEn: 'The water rises and drains on a clock: when the foam blinks, it is about to turn.' },
  { id: 'frost', chars: 'Z', title: 'Donan Su', text: 'Su donup çözülür: buz çatlayınca suya döner, üstünde oyalanma.', titleEn: 'Freezing Water', textEn: 'The water freezes and thaws: when the ice cracks it turns to water, so do not linger.' },
  { id: 'falls', chars: ';', title: 'Şelale', text: 'Şelalede zıplama kısalır, düşüş hızlanır: koşarak ya da dash ile geç.', titleEn: 'Waterfall', textEn: 'In the falls your jump shortens and you drop faster: run or dash through.' },
  { id: 'lift', chars: 'V', title: 'Yükselen Hava', text: 'Sıcak hava seni yukarı taşır; tepede yana atla.', titleEn: 'Rising Air', textEn: 'Warm air carries you up; hop off to the side at the top.' },
  { id: 'island', chars: '+', title: 'Yüzen Ada', text: 'Üstünde durursan batar: kısa basıp geç.', titleEn: 'Floating Island', textEn: 'It sinks if you stand on it: step lightly and move on.' },
  { id: 'aunt', chars: '"', title: 'Havuz Teyzesi', text: 'Baktığı yönde seni görürse havlu fırlatır: sırtı dönükken geç ya da dal.', titleEn: 'Pool Auntie', textEn: 'If she sees you she throws a towel: pass while her back is turned, or dive.' },
  { id: 'portal', chars: '123', title: 'Işınlanma Kapısı', text: 'Aynı renkteki öbür kapıya çıkarsın; hızın korunur.', titleEn: 'Portal', textEn: 'You come out of the other door of the same colour, keeping your speed.' },
  { id: 'flight', chars: '4', title: 'Uçuş Tüyü', text: 'Tüyü al: zıplamayı basılı tutunca yükselirsin, bırakınca süzülürsün.', titleEn: 'Flight Feather', textEn: 'Grab it: hold jump to rise, let go to glide.' },
  { id: 'chest', chars: '56', title: 'Hazine Sandığı', text: 'Anahtarla sandığı aç: gizli köprü taşları belirir.', titleEn: 'Treasure Chest', textEn: 'Open the chest with the key and the hidden bridge stones appear.' },
  { id: 'belt', chars: '78', title: 'Yürüyen Bant', text: 'Bant seni okun yönüne taşır; ters yönde yavaş yürünür.', titleEn: 'Conveyor Belt', textEn: 'The belt carries you the way its arrows point; walking against it is slow.' },
  { id: 'wing', chars: '9', title: 'Kanat Halkası', text: 'İçinden geç: havada bir kez daha zıplayabilirsin.', titleEn: 'Wing Ring', textEn: 'Pass through it to get one extra jump in the air.' },
  { id: 'realm', chars: '0()', title: 'Evren Kapısı', text: 'Kapıdan geçince evren değişir: güneş taşı Gün’de, gölge taşı Gölge’de katıdır.', titleEn: 'Realm Gate', textEn: 'Pass the gate to switch realms: sun stones are solid by day, shadow stones in the shadow realm.' },
  { id: 'vehicle', chars: '-/', title: 'Binilen Araç', text: 'Üstüne zıpla: araç kalkar ve seni hattın sonuna götürür.', titleEn: 'Ride', textEn: 'Jump on board: it sets off and takes you to the end of the line.' },
  { id: 'drawbridge', chars: ',', title: 'Açılır Köprü', text: 'Zil çalınca köprü kalkar: kıyıda bekle, inince geç.', titleEn: 'Drawbridge', textEn: 'When the bell rings the bridge lifts: wait on the bank and cross once it is down.' },
  { id: 'gear', chars: 'ç', title: 'Saat Dişlisi', text: 'Zil çalınca tepsiler çeyrek tur döner: dururken bin, dururken in.', titleEn: 'Clock Gear', textEn: 'When the bell rings the trays turn a quarter: board and step off while they rest.' },
  { id: 'waltz', chars: 'ş', title: 'Vals Pisti', text: 'Pist ölçüye göre yön değiştirir; lambalar yanınca dönmek üzere.', titleEn: 'Waltz Floor', textEn: 'The floor changes direction with the beat; when the lamps flash it is about to turn.' },
  { id: 'ladder', chars: '`', title: 'Yangın Merdiveni', text: 'Altına gel, merdiven iner; zıplayıp tutun ve tırman.', titleEn: 'Fire Escape', textEn: 'Stand under it and the ladder drops; jump, grab it and climb.' },
  { id: 'bamboo', chars: 'ığ', title: 'Bambu Yayı', text: 'Üstünde dur, bambu eğilir: zıplayınca fırlatır, dolunca kendisi atar.', titleEn: 'Bamboo Spring', textEn: 'Stand on it and the bamboo bends: jump to launch, or wait and it throws you itself.' },
  { id: 'kite', chars: 'ü', title: 'Uçurtma İpi', text: 'Zıplayıp tutamağa tutun, rüzgâr seni taşır; zıplayınca bırakırsın.', titleEn: 'Kite Line', textEn: 'Jump up and grab the handle; the wind carries you, jump to let go.' },
  { id: 'funi', chars: 'Çİ', title: 'Fünikiler', text: 'Kabine bin, kısa bir an sonra rayda yola çıkar; vardığı yerde in.', titleEn: 'Funicular', textEn: 'Step into the cabin; after a moment it climbs the rail, step off where it stops.' },
  { id: 'swing', chars: 'öÖ', title: 'Sarkaç Halat', text: 'Havadayken halatın ucuna tutun; sallanırken zıplayınca o yöne fırlarsın.', titleEn: 'Swinging Rope', textEn: 'Grab the end of the rope in the air; jump mid-swing to fly that way.' },
  { id: 'beam', chars: 'ŞĞñÑÜÄ', title: 'Işık Huzmesi', text: 'Aynanın üstüne zıplayıp in, ayna döner. Işını alıcıya ulaştır: kapı açılır.', titleEn: 'Light Beam', textEn: 'Jump and land on a mirror to turn it. Guide the beam to the receiver and the door opens.' },
  { id: 'seesaw', chars: 'ïÏë', title: 'Tahterevalli', text: 'Yüksek ucuna yukarıdan sert in: karşıya fırlarsın. Usulca basarsan yavaşça yatar.', titleEn: 'Seesaw', textEn: 'Drop hard onto the high end to fly across. Step on gently and it tilts slowly.' },
]

/** boss hamlesi kartları: hamle ilk kez başlayınca (işaret anında) çıkar; hepsi kuralın kendisiyle biter */
export const BOSS_TIPS: Readonly<Record<BossMove, Tip>> = {
  charge: { id: 'boss:charge', title: 'Toslama', text: 'Boss başını eğip üstüne koşar: kenara çekil ya da üstünden atla. Yorulunca üstüne bas!', titleEn: 'Charge', textEn: 'The boss lowers its head and charges: step aside or jump over. Stomp it once it tires!' },
  dive: { id: 'boss:dive', title: 'Dalış', text: 'Önce gölgesi yere düşer, sonra dalar: gölgeden çekil. Yorulunca üstüne bas!', titleEn: 'Dive', textEn: 'Its shadow lands first, then it dives: leave the shadow. Stomp it once it tires!' },
  hop: { id: 'boss:hop', title: 'Sıçrayış', text: 'Üst üste sıçrar, inişte yer sarsılır: inişlerinden uzak dur, dalgayı atla.', titleEn: 'Hops', textEn: 'It hops again and again and the ground shakes where it lands: keep clear and jump the wave.' },
  burrow: { id: 'boss:burrow', title: 'Toprağa Dalış', text: 'Yere gömülür, toprağın kabardığı yerden çıkar: kabaran yerden uzak dur.', titleEn: 'Burrow', textEn: 'It sinks into the ground and bursts out where the earth swells: stay away from the swelling.' },
  throw: { id: 'boss:throw', title: 'Atış', text: 'Kavisli atışlar yerde büyüyen gölgeye düşer: gölgeden çekil.', titleEn: 'Throw', textEn: 'Its arcing shots fall onto the growing shadow on the ground: step off it.' },
  sweep: { id: 'boss:sweep', title: 'Yer Dalgası', text: 'Yere vurur, iki yana dalga gider: üstünden atla.', titleEn: 'Ground Wave', textEn: 'It slams the ground and a wave runs out both ways: jump over it.' },
  rain: { id: 'boss:rain', title: 'Yağmur', text: 'Yerde parlayan sütunlara gökten düşer: işaretlerin arasına çekil.', titleEn: 'Rain', textEn: 'Things fall from the sky onto the glowing columns: stand between the marks.' },
  volley: { id: 'boss:volley', title: 'Üçlü Atış', text: 'Üç mermi yerdeki halkalara iner: halkaların arasında dur.', titleEn: 'Volley', textEn: 'Three shots land on the rings on the ground: stand between the rings.' },
  shield: { id: 'boss:shield', title: 'Kalkan', text: 'Kalkan açıkken boss’a basılmaz. Uzak uçta yanan plakaya bas: kalkan kırılır, boss yanına düşer, üstüne bas!', titleEn: 'Shield', textEn: 'You cannot stomp it while the shield is up. Step on the plate glowing at the far end: the shield breaks and the boss drops beside you, stomp it!' },
  summon: { id: 'boss:summon', title: 'Yürüyen Yardımcılar', text: 'Yardımcılar uzak uçtan sıra hâlinde yürür: üstlerinden atla. Sıra bitince boss yorulur, üstüne bas!', titleEn: 'Marching Minions', textEn: 'Its minions march across from the far end in a line: jump over them. When the line is gone the boss tires, stomp it!' },
  quake: { id: 'boss:quake', title: 'Çöken Zemin', text: 'Çatlayan zemin parçaları dikenlenir: aradaki boşlukta dur ya da sahanlığa çık.', titleEn: 'Quake', textEn: 'The cracked floor tiles turn to spikes: stand in the gaps or climb the ledge.' },
  teleport: { id: 'boss:teleport', title: 'Işınlanma', text: 'Boss işaretli halkaya çıkar ve iner: halkadan çekil, yana giden dalgayı atla.', titleEn: 'Teleport', textEn: 'The boss reappears on the marked ring and lands: leave the ring, then jump the wave.' },
  lunge: { id: 'boss:lunge', title: 'Sıçrama Saldırısı', text: 'Çömelir ve yerdeki halkaya sıçrar: halkadan çekil ya da alçak yayın altından geç.', titleEn: 'Pounce', textEn: 'It crouches and pounces onto the ring: leave the ring or run under its low arc.' },
  pull: { id: 'boss:pull', title: 'Çekim', text: 'Boss seni kendine çeker, sonra iki yanını ısırır: ters yöne koş, kırmızı bölgeden çekil ya da üstünden atla.', titleEn: 'Pull', textEn: 'The boss drags you in, then bites both sides: run the other way, leave the red zone or jump over it.' },
  swipe: { id: 'boss:swipe', title: 'Savurma', text: 'Yerde kırmızı bölge yanar, sonra savurur; son savuruş iki yana birden: bölgeden çekil ya da üstünden atla.', titleEn: 'Swipe', textEn: 'A red zone lights up, then it swipes; the last swing hits both sides: leave the zone or jump over it.' },
  crush: { id: 'boss:crush', title: 'Çöküş', text: 'Yere çöker, iki yanında çatlak şeritler açılır: şeritlerin arasındaki boşlukta dur.', titleEn: 'Crush', textEn: 'It slams down and cracked strips open on both sides: stand in the gaps between them.' },
}

const MECH_BY_CHAR = new Map<string, MechTip>()
for (const t of MECH_TIPS) for (const c of t.chars) MECH_BY_CHAR.set(c, t)

const ALL_IDS = new Set([...MECH_TIPS.map((t) => t.id), ...Object.values(BOSS_TIPS).map((t) => t.id)])
export const isTipId = (id: unknown): id is string => typeof id === 'string' && ALL_IDS.has(id)

export interface View {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Şu an gösterilecek ilk karşılaşma kartı (yoksa null). Önce başlayan boss hamlesi (en çok gereken an), sonra görüş alanına
 * giren mekanik. Görüş alanı karo cinsinden taranır (yaklaşık 40 × 25 karo: ucuz).
 */
export function nextTip(w: World, view: View, seen: ReadonlySet<string>): Tip | null {
  for (const b of [w.boss, w.boss2]) {
    if (!b || b.hidden || (b.state !== 'warn' && b.state !== 'attack')) continue
    const t = BOSS_TIPS[b.move]
    if (t && !seen.has(t.id)) return t
  }
  const map = w.level.map
  const x0 = Math.max(0, Math.floor(view.x / 16))
  const x1 = Math.min(w.cols - 1, Math.floor((view.x + view.w) / 16))
  const y0 = Math.max(0, Math.floor(view.y / 16))
  const y1 = Math.min(map.length - 1, Math.floor((view.y + view.h) / 16))
  for (let x = x0; x <= x1; x++)
    for (let y = y0; y <= y1; y++) {
      const t = MECH_BY_CHAR.get(map[y][x] ?? ' ')
      if (t && !seen.has(t.id)) return t
    }
  return null
}

/** kartın ekranda kalma süresi (ms): okunacak kadar, uzun metin daha uzun */
export const tipMs = (t: Tip, en: boolean) => Math.min(7500, Math.max(4500, 1400 + (en ? t.textEn : t.text).length * 45))
