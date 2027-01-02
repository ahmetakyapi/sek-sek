import { BOSSES, bossPull, bounceOrb, kickMinion, makeBoss, popTwin, resetBoss, touchBoss, updateBoss, type Boss, type BossDef } from './boss'
import { T as TILE, type GameEvent, type Input, type LevelDef } from './types'
import { chimeGroups, type ChimeCell } from './chimes'
import { BAR, barGap, PILLAR, POOL, SLACK, buildBuoys, buildDuzenek, buoyBeside, buoyY, packDuzenek, plankOn, resetDuzenek, saveDuzenek, stepDuzenek, climbPillar, strikePillar, treadBridge, unpackDuzenek, type Duzenek, type DuzenekSave } from './contraptions'
import { SPORT_GATE, buildSpor, packSpor, resetSpor, sekSolid, sporDash, stepSpor, unpackSpor, type Spor, type SporSave } from './sports'
import { GOLD, MARVEL, UMBRELLA, bowPlatforms, buildMarvel, marvelTile, moveArrow, moveMarvel, packMarvel, resetMarvel, saveMarvel, stepMarvel, unpackMarvel, type Marvel, type MarvelSave } from './marvels'
import { FLAME, VANE, PAINT_WALL, TWIN_GATE, bubbleSaves, buildHarika, floatsOn, moveHarika, moveSail, tickFlame, packHarika, resetHarika, saveHarika, slideIce, stepHarika, strikeIce, timeHolds, unpackHarika, type Harika, type HarikaSave } from './wonders'
import { FREEZE, MAGNET, SMALL, echoGates, echoNow, stateGates, type EchoGate, type EchoPlate, type StateGate } from './states'

/** karo boyu yerel sabit: fizik onu karede binlerce kez okur, modül erişimcisinden okumak çözücünün ve testlerin süresine ~%20 ekliyordu */
const T = TILE

/* ── Tile kodları ───────────────────────────────────────────── */
export const EMPTY = 0
export const SOLID = 1
export const ONEWAY = 2
export const SPIKE_UP = 3
export const ICE = 4
export const CRUMBLE = 5
export const WATER = 6
export const SPIKE_DOWN = 7
export const TURRET = 8
export const DOOR = 9
export const FAKE = 10
export const BLOCK_A = 11
export const BLOCK_B = 12
/** meydan kapısı: boss yenilene dek kapalı */
export const BOSS_GATE = 13
/** ıslak taş: buz kadar değil ama kaygan (yağmurlu şehirler) */
export const WET = 14
/** halat (L): havadayken değince tutunulur; yukarı/aşağı tırmanılır, zıplayınca bırakılır */
export const ROPE = 15
/** teleferik halatı (R): altından asılınır, sağa sola elle ilerlenir; zıplayınca ya da aşağıya basınca bırakılır */
export const CABLE = 16
/** derin su (W): yüzülür; zıplama kulaç atar, yüzeyde atılan kulaç sudan çıkarır. Öldüren ~ suyundan ayrıdır */
export const SWIM = 17
/** ritim blokları: saate bağlı, iki takım sırayla belirip kaybolur (`{` önce, `}` sonra) */
export const RHYTHM_A = 18
export const RHYTHM_B = 19
/**
 * gelgit suyu (A, Mersin): saate bağlı yükselip alçalır. Su altında kalan karesi derin su (`SWIM`: yüzülür, nefes
 * kuralı geçerli), açıkta kalan karesi boş havadır. tile() bu karoyu o anki hâline çevirir; ham hâli isTide() söyler.
 */
export const TIDE = 20
/**
 * donan su (Z, Elazığ'ın Buzluk Mağarası ve Hazar Gölü): saate bağlı, bir yarı buz (üstünde yürünür, kaygan), bir yarı
 * derin su (yüzülür, nefes kuralı geçerli). tile() karonun o anki hâlini verir (ICE ya da SWIM); ham hâli isFrost().
 */
export const FROST = 21
/** yükselen hava (V, Balıkesir'in termalleri): geçilir; gövdesinin ortası içinde olan oyuncuyu yukarı taşır */
export const LIFT = 22
/**
 * şelale (`;`, Kastamonu'nun Ilgarini ve Horma kanyonu şelaleleri): geçilir; gövdesinin ortası içinde olan oyuncuyu aşağı
 * iter (FALLS). Islak kaya: içindeyken duvara tutunulmaz, duvardan sekilmez. Saate bağlı değildir. Dibinde genellikle havuz (W).
 */
export const WATERFALL = 23
/**
 * gizli köprü taşı (`6`): hazine sandığı (`5`) açılana dek fizikte boşluktur (soluk hayalet çizgiyle görünür); sandık
 * açılınca haritadaki bütün `6` belirir ve katı olur. Belirdiği an oyuncunun içinde kalan taş oyuncu çıkana dek boş kalır.
 */
export const BRIDGE = 24
/**
 * Evren Kapısı (`0`): fizikte boşluktur. Oyuncunun gövde ortası kapının karesine girince dünya öbür evrene geçer: Gün Evreni
 * (realm 0, `(` güneş taşları katı) ile Gölge Evreni (realm 1, `)` gölge taşları katı) yer değiştirir; ekranın tonu da döner.
 * Gövde ortası kapıdan çıkmadan yeniden çevirmez (`Player.realmLock`). Geçişte oyuncunun içine katı taş gelecekse geçiş olmaz
 * (kimse sıkışmaz; ses yine çalar). Bayrak alındığı andaki evren saklanır, ölünce o evrende doğulur. Haritanın ilk evreni Gün.
 *
 * Evren taşları: `(` güneş taşı yalnız Gün Evreni'nde (realm 0), `)` gölge taşı yalnız Gölge Evreni'nde (realm 1) katıdır;
 * öbür evrende soluk bir hayalettir, içinden geçilir. Evren Kapısı (`0`) evreni değiştirir (`World.realm`).
 */
export const REALM_SUN = 25
export const REALM_SHADE = 26
/**
 * Açılır köprü (`,`, Amsterdam'ın kanal köprüleri, Prag): bir satırdaki bitişik `,` karoları tek köprüdür. Saate bağlı
 * (DRAW_CYCLE): inikken katı taş gibi yürünür, kalkınca boşluk olur (iki ucunda dikilmiş kanatlar çizilir). Oyuncu köprünün
 * üstündeyken (ya da 3 karo üstünde zıplarken) köprü kalkmaz, o inene dek bekler; inerken oyuncunun içine gelecekse oyuncu
 * çıkana dek açık kalır (kimse sıkışmaz). Altı su (W) ya da sığ çukurdur: düşen yüzüp ya da yürüyüp çıkar, ölmez.
 * tile() ham karoyu verir; katılığını isSolid köprünün o anki hâlinden verir (`World.drawSpans`).
 */
export const DRAWBRIDGE = 27
/**
 * Yangın merdiveni (`` ` ``, New York'un tuğla apartmanları): bir sütundaki bitişik `` ` `` karoları tek merdivendir; tepesi
 * sahanlığa (yangın merdiveni balkonu) asılıdır. Toplanıkken yalnız üst `FIRE_ESCAPE.fold` karosu inik (halat gibi tutunulur),
 * altı boşluktur. Oyuncu (ya da eş) merdivenin sütununda ya da bir yanındaki sütunda, merdivenin tepesinin altında durunca
 * merdiven önce `warn` sn tıngırdar, sonra aşağı kayar (`drop` px/sn): inen karolar halat gibidir (havadayken değince tutunulur,
 * ↑↓ tırmanılır, zıplayınca bırakılır). Yanında kimse kalmayınca `stay` sn sonra yavaşça (`rise` px/sn) yeniden toplanır;
 * toplanmadan `rattle` sn önce tıngırdar. Yanında biri varken (asılı olan da yanındadır) toplanmaz: kimse sıkışmaz, düşmez.
 * tile() karonun o anki hâlini verir (ROPE ya da EMPTY); ham hâli raw().
 */
export const LADDER = 28
/**
 * Light beam (19 Dec 2026): `Ş` lamp (beam goes right), `Ğ` lamp (goes left), `ñ` mirror "/", `Ñ` mirror "\", `Ü` receiver,
 * `Ä` gate. Lamp, mirror and receiver are solid blocks. A mirror turns 90 degrees when someone lands on top of it (see BEAM).
 * Gates are solid while their receiver is dark and open while it is lit (the beam passes through gates).
 */
export const BEAM_LAMP = 29
export const BEAM_MIRROR = 30
export const BEAM_RECEIVER = 31
export const BEAM_GATE = 32
/**
 * Seesaw (19 Dec 2026): `ï` / `Ï` pivot (solid fulcrum; `ï`: the left half starts low, `Ï`: the right half starts low) with
 * `ë` plank cells on both sides in the same row (see SEESAW). A low half is a one-way platform in the written row, a high
 * half one in the row above. SEE_RAISED is the reserved empty cell above a plank cell (its surface while the half is high).
 */
export const SEE_PIVOT = 33
export const SEE_PLANK = 34
export const SEE_RAISED = 35
/**
 * Nöbet Taşı (`é` A, `É` B; 21 Aralık 2026): saat yok, tek bit dünya durumu (`World.guardB`). Başta A katı, B yalnız çerçevedir;
 * oyuncunun (co-op'ta ikisinin de) HER zıplayışı ikisini değiştirir: yerden (ve kenar payıyla), duvardan, baca sekmesi, kanat halkası ya da
 * Kanatlı kuralı, hava adımı, halattan / uçurtmadan / sarkaçtan zıplayarak bırakış. Saymayanlar: sudaki kulaç, yay, bambu
 * fırlatması, tahterevalli, teleferikten bırakış, dash, düşmana basış, omuz sekmesi. Değişim zıplamanın ilk adımındadır: üstünden
 * zıplanan taş ayağın altından çerçeveye döner. Katılaşan karo bir gövdenin (oyuncu, eş, sandık) içindeyse o çıkana dek boş
 * kalır (`guardHold`). Doğunca ve meydan kapısından geçince A katı başlar (bayrakta saklanmaz: doğan oyuncu hep aynı sayıdan başlar).
 */
export const GUARD_A = 36
export const GUARD_B = 37
/**
 * Çan kapısı (`Š`): panosunun (`ø`) çanları (`ß`) doğru sırayla çalınana dek katı, sonra bölüm boyunca açık (ölünce de).
 * Çan ve pano fizikte boşluktur. Kurulum kuralları `chimes.ts`, dokunma kuralı `World.chimeBody`.
 */
export const CHIME_GATE = 38
/** Yankı kapısı (`Á`): bağlı plakanın (`á`) `ECHO.delay` saniye önceki hâline göre açık ya da katı */
export const ECHO_GATE = 39
/** Fare deliği (`ó`): büyüğe katı taş, küçülmüş yolcuya boşluk */
export const MOUSE_HOLE = 40
/** Yaprak köprü (`Ó`): yalnız küçülmüş yolcuyu taşıyan tek yönlü platform; büyüğe boşluk */
export const LEAF = 41
/** Mıknatıs taşı, kırmızı (`ì`) ve mavi (`Ì`): katı taş; kutuplu yolcuyu yukarı ve aşağı `MAGNET.range` karo içinde iter ya da çeker */
export const MAGNET_RED = 42
export const MAGNET_BLUE = 43
/** Hafıza taşı: gerçek (`ê`, katı) ve sahte (`Ê`, boşluk). İkisi aynı görünür; `MEMORY.show` boyunca yalnız gerçekler parlar */
export const MEM_REAL = 44
export const MEM_FAKE = 45

/** nefes bacasının sol (`û`) ve sağ (`Û`) yüzü: saatle açılıp kapanan taş (BREATH); açıkken boşluk, kapalıyken katı */
export const BREATH_L = 56
export const BREATH_R = 57

/* ── Fizik sabitleri (dünya pikseli / saniye) ───────────────── */
/** dash halkası harcandıktan sonra yeniden dolma süresi (sn) */
export const CRYSTAL_RECHARGE = 2.5
/**
 * Nitro tüpü (T): alınınca kısa süre hızlı koşu. Hız yürüyüşün ~1,55 katı; atlayış da hızla uzar (zıplama gücü aynı).
 * İsteğe bağlı kestirmedir: hiçbir yol nitrosuz geçilemez hâle getirilmez. Tüp birkaç saniyede yeniden dolar.
 */
export const NITRO = { time: 3, speed: 1.55, recharge: 4 }
/**
 * Nefes (derin su `W`): başı su altındayken nefes azalır, başı sudan çıkınca hemen dolar; biterse boğulur.
 * 6 sn: haritalardaki en uzun havasız su tüneli (Rize) 1,7 sn'de geçilir, havuz dibine inip çıkmak da sığar.
 * Son `warn` saniyede kabarcık göstergesi kızarır.
 */
export const AIR = { max: 6, warn: 2.5 }
/** Ay Yerçekimi (zor mod): oyuncunun yerçekimi ve en büyük düşüş hızı bu oranlarla çarpılır */
export const MOON = { gravity: 0.55, fall: 0.6 }
/** Ağır Yerçekimi (zor mod): yerçekimi bu kadar katıdır (zıplama ~%20 alçalır, düşüş hızı değişmez) */
export const HEAVY = { gravity: 1.25 }
/** Kısa Dash (zor mod): dash süresi bu oranla çarpılır (kat edilen yol aynı oranda kısalır) */
export const SHORT_DASH = { time: 0.7 }
/**
 * Hızlı Koşu (yetenek kuralı, LevelDef.fastRun): yalnız oyuncunun koşu hızı bu katla artar (130 px/sn), dünya normal hızda akar.
 * Nitrodan (×1,55) yavaş: tüp yine bir adım öne geçirir. Bant (60) eklense de 190 px/sn, dash hızının (285) altında kalır:
 * hile önleme alt sınırı (`lib/antiCheat.ts` VMAX_X = dash hızı) bu kuralda da geçerlidir.
 */
export const FAST_RUN = { speed: 1.3 }
/**
 * Süzülüş (yetenek kuralı, LevelDef.glide): havada zıplama basılı tutulunca `time` sn'lik güç harcanır. Harcamanın ilk `lift`
 * saniyesinde en çok `rise` px/sn yükselinir (zıplamanın kendi yükselişi önce söner), sonra düşüş en çok `fall` px/sn'dir.
 * Güç yere, halata ya da suya değince dolar (duvar doldurmaz). Ölçü: tepeye ~1 karo eklenir, koşarken atlayış ~6 karo uzar.
 * Uçuş tüyü (FLIGHT) açıkken tüy kazanır.
 */
export const GLIDE = { time: 1.2, lift: 0.25, rise: 80, accel: 900, fall: 60 }
/** Af Yok (zor mod): kenardan düştükten sonra zıplama payı yok, zıplama tamponu bir adım (sn) */
export const NO_MERCY = { coyote: 0, buffer: 0.02 }

/**
 * Baca sekmesi (15 Aralık 2026, kullanıcı: yan yana duvarlarda üst üste zıplamaya basınca sağdan sola parkurla çıksın).
 * İki duvarın arası en çok `gap` px olan dar geçitte havadayken zıplama basılırsa duvara değmeden de yakın duvardan
 * sekilir; yalnız o duvar `reach` px içindeyse. Zamanlama budur: karşı duvara yaklaşırken bas (tampon tuşu tutar).
 * Yön tuşu gerekmez, her sekme karşı duvara gider. Değen duvar sekmesi de bacada parkur sayılır (`Player.hop`).
 * Ağızda (duvarın üstü ayaktan en çok `lip` px yukarıda, yön o duvara basılı) sekme karşıya değil o duvarın üstüne taşır:
 * elle oynanan Cartagena'da son sekme gidilmek istenen kenardan uzaklaştırıp geri düşürüyordu.
 */
export const CHIMNEY = { gap: 4 * 16, vy: 300, lip: 32 }
/**
 * Flow chain (parkour combo, 18 Dec 2026): every airborne move (wall jump, chimney hop, dash, swing or kite release,
 * funicular jump, bounce, wing jump) adds one link; standing on ground or in water for more than `grace` seconds ends
 * the chain. Read-only bookkeeping for the rising chime and the gold speed lines: it never touches physics and shows no text. `tiers` are the chain lengths that raise a milestone.
 */
export const FLOW = { grace: 0.25, tiers: [3, 5, 8] as readonly number[] }
export type FlowKind = '' | 'wall' | 'chimney' | 'dash' | 'swing' | 'kite' | 'funi' | 'bounce' | 'wing'
/** Fırtına (zor mod): rüzgâr sin(süre × freq) ile yön değiştirir (~4,5 sn'de bir döner) */
export const STORM = { freq: 0.7 }
/**
 * Ritim blokları: her `half` saniyede bir takım değişir; kaybolmadan `warn` saniye önce yanıp söner (render).
 * Belirecek blok oyuncunun içindeyse oyuncu çıkana dek boş kalır: kimse taşın içinde sıkışmaz.
 */
export const RHYTHM = { half: 1.6, warn: 0.45 }
/**
 * Gelgit (A karoları): `period` saniyelik döngü, saatten. Yüksekte `hold` saniye durur,
 * `move` saniyede iner, alçakta `hold` saniye durur, `move` saniyede yükselir. Değişimden `warn` saniye önce suyun
 * varacağı çizgide köpük yanıp söner (render). Birbirine değen gelgit kareleri bir havuzdur: havuzun suyu düz durur,
 * yüksekte en üst karesine dek dolar, alçakta tamamen çekilir (kalıcı su isteniyorsa altına `W` konur).
 */
export const TIDE_CYCLE = { period: 8, hold: 2.6, move: 1.4, warn: 0.9 }

/** gelgitin doluluğu (0: alçak, 1: yüksek) verilen saatte; yumuşak (kosinüs) iniş çıkış */
export function tideFill(clock: number): number {
  const { period, hold, move } = TIDE_CYCLE
  const ph = ((clock % period) + period) % period
  if (ph < hold) return 1
  if (ph < hold + move) return 0.5 + 0.5 * Math.cos((Math.PI * (ph - hold)) / move)
  if (ph < hold * 2 + move) return 0
  return 0.5 - 0.5 * Math.cos((Math.PI * (ph - hold * 2 - move)) / move)
}

/** gelgitin evresi: yüksek, iniyor, alçak, yükseliyor; `next` o evrenin bitmesine kalan saniye */
export function tidePhase(clock: number): { phase: 'high' | 'ebb' | 'low' | 'flood'; next: number } {
  const { period, hold, move } = TIDE_CYCLE
  const ph = ((clock % period) + period) % period
  if (ph < hold) return { phase: 'high', next: hold - ph }
  if (ph < hold + move) return { phase: 'ebb', next: hold + move - ph }
  if (ph < hold * 2 + move) return { phase: 'low', next: hold * 2 + move - ph }
  return { phase: 'flood', next: period - ph }
}

/**
 * Donan su: her `half` saniyede bir buz ile su yer değiştirir (saat 0'da buz). Değişmeden `warn` saniye önce buz çatlar,
 * su buğulanır (render). Donacak karo oyuncunun içindeyse oyuncu çıkana dek su kalır (kimse buzun içinde sıkışmaz).
 * Buzun altında kalan oyuncu en çok `half` saniye bekler: nefesten (AIR.max) kısa, buz altında boğulma tuzağı yok.
 */
export const FROST_CYCLE = { half: 2.4, warn: 0.7 }
/** buz mu (true) su mu, verilen saatte */
export const frozenAt = (clock: number) => Math.floor(clock / FROST_CYCLE.half) % 2 === 0

/**
 * Yükselen hava (termal): içindeyken yerçekimi yerine `accel` ile yukarı itilir, en çok `rise` px/sn yükselir. Sütunun
 * tepesine varan oyuncu hız kaybedip geri süzülür: tepede asılı kalır, oradan yana atlar. Aşağı basılıyken itmez (inilir).
 */
export const THERMAL = { rise: 170, accel: 1500 }

/**
 * Işınlanma kapısı (`1` `2` `3`, aynı rakamdan haritada tam iki tane: bir çift). Fizikte boşluktur. Oyuncunun gövde ortası
 * bir kapının karesine girince çiftinin karesine ışınlanır (gövde karenin ortasına konur); hızı ve yönü korunur. Varılan
 * kapıdan gövde ortası çıkmadan yeniden ışınlanmaz (`Player.warpLock`): iki kapı arasında sonsuz döngü yok. Çiftsiz
 * rakam (tek kapı) ışınlamaz. Renk: 1 turkuaz, 2 mercan, 3 altın; renk körü için içinde rakam kadar nokta (render).
 */
export const PORTAL_PAIRS = '123'

/**
 * Uçuş tüyü (`4`): alınınca `time` saniye uçuş. Alınınca hemen havalanır (dikey hız en az `rise` yukarı). Zıplama basılıyken yerçekimi yerine `accel` ile yukarı itilir, en çok
 * `rise` px/sn yükselir (yerden zıplayan önce normal zıplamasını yaşar, sonra `rise`a iner); bırakınca süzülür (düşüş en çok
 * `glide` px/sn). Dash ve duvar sekmesi uçuşta da çalışır; suda ve termalde uçuş itmez. Bitmeden `warn` saniye önce
 * oyuncunun çevresinde halka nabız gibi soluklaşır (render) ve bir kez `flyWarn` sesi çalar. Tüy `recharge` saniyede yeniden dolar.
 * Ölçü: tam uçuşta en çok ~300 px (~18 karo) yükselinir, bırakınca 2,5 sn süzülüşte ~250 px yatay yol alınır.
 */
export const FLIGHT = { time: 2.5, rise: 120, accel: 900, glide: 70, warn: 0.6, recharge: 5, kick: 0.5, ceil: -16 }

/**
 * Yürüyen bant (`7` sağa, `8` sola): katı zemindir (her yönden taş gibi). Üstünde duran oyuncu (gövde ortasının altındaki
 * karo bant) `speed` px/sn ile bandın yönüne taşınır: koşu 100 px/sn olduğundan banda karşı yürüyen 40 px/sn ilerler, bantla
 * giden 160 px/sn. Banttan zıplayan, bandın hızının `carry` katını yatay hız olarak alır (bant atlayışı uzatır ya da kısaltır).
 * Saate bağlı değildir. Dash ve havada bant etkisizdir.
 */
export const BELT = { speed: 60, carry: 0.8 }

/**
 * Kanat halkası (`9`): içinden geçen (havada ya da yerde) oyuncuya bir kez havada zıplama hakkı verir (`Player.wing`);
 * hak zıplama basılınca harcanır (yer, coyote ve duvar sekmesi önce gelir), oyuncu yere ya da halata değince söner.
 * Halka `recharge` saniyede yeniden dolar. Havadaki zıplama yerdeki zıplamayla aynı hızdadır (~50 px yükselir).
 * Ölçü: halkadan halkaya zincirde aynı yükseklikte iki halka arası en çok 4 karo yatay (ikincisi alçaksa 5), 3 karo yukarı.
 */
export const WING = { recharge: 2.5 }

/** Özel parkur gücü harcanınca oyuncudaki ışığın sönme süresi (sn). */
export const POWER_PULSE = 0.32

/**
 * Şelale (`;`): yükselen havanın tersi. Gövdenin ortası içindeyken yerçekimi `gravity` katı, yukarı giderken `up` katıdır
 * (zıplama yüksekliği ~yarıya iner: 312²/(2·980·2) ≈ 25 px, dışarıda ~50 px), düşüş hızı `fallMax` katına dek çıkar.
 * Duvar sekmesi ve duvarda kayma yok (ıslak kaya). Yatay hareket ve dash serbest: yatay dash dikey hızı sıfırlar, şelale
 * dash süresince itmez. Doğru cevap şelaleyi yatay dash'le ya da üstünden atlayarak geçmek ya da dibindeki havuza inmektir.
 * Ölçü: üstünden koşarak atlanan 3 karoluk şelale ~33 px'te yere iner; altı öldüren boşluksa en çok 2 karo genişlik.
 */
export const FALLS = { gravity: 1.8, up: 2, fallMax: 1.6 }

/**
 * Havuz Teyzesi (`"`, Afyon'un termal oteli): sıcak suda durur, saate bağlı `turn` saniyede bir yön değiştirir; dönmeden
 * `warn` saniye önce "Hı?" diye kıpırdar (işaret). Baktığı yönde `sight` piksel içinde, `rows` piksel yükseklik farkıyla ve
 * arada katı bir şey yokken oyuncuyu görürse "Aaaa!" diye çığlık atar ve oyuncunun durduğu yere kavisli bir havlu fırlatır
 * (`towel`: yatay hız, yerçekimi); havlu değen oyuncu bayraktan doğar, havlu suya ya da taşa düşünce söner. Bağırdıktan sonra
 * `shriek` saniye soluklanır (yeniden fırlatmaz). Başı su altındaki oyuncuyu görmez (dalarak geçilir); sırtı dönükken yanından
 * geçilir; ona değen yakalanır. Ezilmez, dash'le geçilmez.
 */
export const AUNT = { turn: 2.8, warn: 0.7, sight: 9 * 16, rows: 3 * 16, shriek: 0.9, towel: { speed: 185, g: 520, w: 10, h: 6 } }
/** teyzenin verilen saatte baktığı yön ve dönmeye ne kaldığı (ofset haritadaki sütundan) */
export function auntFacing(clock: number, offset: number): { dir: 1 | -1; left: number } {
  const t = clock + offset
  const k = Math.floor(t / AUNT.turn)
  return { dir: k % 2 === 0 ? 1 : -1, left: AUNT.turn - (t - k * AUNT.turn) }
}

/**
 * Yüzen ada (`+`, Bingöl'ün Solhan'daki yüzen adaları): suyun yüzünde duran sazlık ada. Üstünde duran oyuncuyla `rate` px/sn
 * batar; `depth` piksel batınca suya gömülür (`under` saniye üstüne basılmaz, oyuncu suya düşer), sonra `rise` px/sn ile yüzeye
 * çıkar. Kimse yokken yavaşça yerine döner. Yani bir adada en çok `depth / rate` saniye durulur: adadan adaya durmadan geçilir.
 * Batmaya başlayınca sallanır, gömülmeden önce kabarcık çıkar (render).
 */
export const SINK = { rate: 11, depth: 11, under: 1.5, rise: 26 }

/**
 * Binilen araç (`-` kanal teknesi: su üstünde, Amsterdam ve Paris'in Seine kıyısı; `/` tramvay: sokakta rayda, Prag ve
 * Viyana). İki görünüm, aynı fizik: bir satırdaki bitişik karolar tek araçtır (3 karo), üstüne yalnız yukarıdan inilen bir
 * tahtadır (yandan itmez, ezmez). Hattı aracın satırında iki yana `|` işaretine ya da katı bir karoya dek uzanır; araç hattın
 * bir ucunda durur ve öbür ucuna (uzun yana; eşitse sağa) gider. Biniş: üstüne inen oyuncuyla `board`
 * saniye sonra `speed` px/sn ile yola çıkar, hattın sonunda durur ve en az `rest` saniye bekler. Üstünde kimse kalmayınca
 * (indi, düştü, zıpladı ve dönmedi) `lonely` saniye sonra `back` px/sn ile durağına döner, `ring` saniye kala çan çalar; dönen araca durak
 * yanından binen ileri, karşı yandan binen durağa gider. Ölünce (bayraktan doğuşta) bütün araçlar durağına döner. Fizik sabit; tekne çizimde sallanır.
 * Ölçü: hat en çok `maxRun` karo (en uzun yolculuk ~7,5 sn, dönüş ~5 sn); güvertenin üstünde hattın boyunca en az 2 karo boşluk.
 * Biniş kolaylığı (17 Aralık 2026, kullanıcı: "araca atlama deneyimi daha iyi olsun"): düşen oyuncu güvertenin kenarını `assist` px
 * ıskalasa da güverteye alınır (gidilen yöne bakmadan aracın ortasına doğru); araçtan zıplayan aracın hızının `carry` katını yanına alır
 * (hareketli tekneden dümdüz yukarı zıplayıp geride kalmaz).
 */
export const VEHICLE = { speed: 64, back: 96, board: 0.4, rest: 1, lonely: 2.5, ring: 0.9, maxRun: 30, assist: 10, carry: 0.6 }
/** aracın hattını bitiren karolar (aracın satırında): duvar, ray sonu ve öbür katı karolar */
const VEHICLE_STOP = '#|IiX=78ş()[]{}D%G6,-/^vûÛ'
/** aracı öbürlerinden hızlı bölümler (id ile; aynı temalı topluluk haritası etkilenmez): Shanghai'nin maglev'i koşan yolcudan hızlıdır (elle oynandı: tramvay hızında 6 sn bekletiyordu), Tokyo'nun Shinkansen'i de öyle */
const VEHICLE_SPEED: Readonly<Record<string, number>> = { sanghay: 120, tokyo: 120 }

/**
 * Açılır köprü döngüsü (saate bağlı, `period` = down + up = 6 sn): saat 0'da iner; `down` saniye iner (yürünür), `up` saniye
 * kalkık (boşluk). Kalkmadan `warn` saniye önce zil çalar ve köprü başlarında sarı ışık yanıp söner. Kalkış ve iniş çizimde
 * `swing` saniye sürer; iniş kalkık sürenin son `swing` saniyesinde çizilir, fizikte köprü ancak inince katılaşır.
 */
export const DRAW_CYCLE = { down: 3.6, up: 2.4, warn: 0.7, swing: 0.35 }
/** açılır köprünün verilen saatteki evresi: kalkık olmalı mı, uyarı mı, evre içindeki saniye */
export function drawPhase(clock: number): { up: boolean; warn: boolean; ph: number } {
  const period = DRAW_CYCLE.down + DRAW_CYCLE.up
  const ph = ((clock % period) + period) % period
  return { up: ph >= DRAW_CYCLE.down, warn: ph >= DRAW_CYCLE.down - DRAW_CYCLE.warn && ph < DRAW_CYCLE.down, ph }
}

/**
 * Dönen saat dişlisi (`ç`, Prag'ın Orloj'u; 12 Aralık 2026): bir satırdaki bitişik `ç` tek dişlidir (karo fizikte boşluk).
 * Göbek karoların ortasında, göbek satırının alt kenarında (yürüme yüzeyi) durur; dört kolun ucunda birer tepsi (`ç` sayısı kadar
 * geniş: 2 yaz) `r` piksel yarıçapla saat yönünde döner ve hep yatay kalır. Saate bağlı döngü (`rest + turn` = 2,8 sn, saat 0'da
 * durur): kollar 12, 3, 6, 9'da `rest` sn bekler (tepedeki tepsi tepede kısa bekler), sonra `turn` sn'de çeyrek tur döner
 * (yumuşak kalkış ve duruş). Dururken tepsiler karo kafesine oturur: 9 ve 3'teki tepsinin üstü göbeğin yürüme yüzeyiyle, tepedeki
 * 4 karo yukarıyla, dipteki 4 karo aşağıyla aynı hizada; 2 karoluk göbekte 9'daki tepsinin sol ucu göbeğin sol karosundan 4 karo,
 * 3'tekinin sağ ucu sağ karosundan 4 karo ötede (9 ile 3'ün dış uçları arası 10 karo: dash'li zıplayış aşamaz). Dönmeden `warn` sn
 * önce göbekteki çekiç zile vurur, mücevher yanıp söner (render) ve yakındaki (14 karo) oyuncuya tik-tak (`gearTick`). Tepsi
 * üstündekini taşır; taşırken oyuncu taşa girecekse tepsiden düşer (kimse sıkışmaz).
 */
export const GEAR = { r: 4 * T, rest: 1.4, turn: 1.4, warn: 0.45 }
/** dişlinin verilen saatteki dönüşü (radyan, saat yönünde artar), evre içindeki saniye, uyarı anı mı, dönüyor mu */
export function gearPhase(clock: number): { turned: number; ph: number; warn: boolean; moving: boolean } {
  const period = GEAR.rest + GEAR.turn
  const k = Math.floor(clock / period)
  const ph = clock - k * period
  const u = ph <= GEAR.rest ? 0 : (ph - GEAR.rest) / GEAR.turn
  const ease = (1 - Math.cos(Math.PI * u)) / 2
  return { turned: (k + ease) * (Math.PI / 2), ph, warn: ph >= GEAR.rest - GEAR.warn && ph < GEAR.rest, moving: ph > GEAR.rest }
}

/**
 * Vals pisti (`ş`, Viyana'nın balo salonu; 12 Aralık 2026): yürüyen bandın (`7` `8`) üç vuruşluk akrabası. Fizikte tam katı taş
 * (`World.waltz` karoları ayrı tutar); üstünde duran bandın hızıyla (`BELT.speed`) taşınır, pistten zıplayan hızın `BELT.carry`
 * katını yanına alır (bantla aynı). Yönü saate bağlı: ölçü `beat` sn'lik üç vuruştur (BİR-iki-üç); çift ölçüde sağa, tek ölçüde
 * sola iter (saat 0'da sağa). Bütün pistler aynı anda döner. Ölçünün üçüncü vuruşu uyarıdır: kakma lambaları ve oklar yanıp söner,
 * gelecek yönün oku belirir (render), yakındaki (14 karo) oyuncuya iki yumuşak çan (`waltzTurn`).
 * Ölçü: bir ölçüde duran oyuncu `BELT.speed * 3 * beat` = 108 px (~6,75 karo) kayar.
 */
export const WALTZ = { beat: 0.6 }
/** vals pistinin verilen saatteki yönü, ölçünün kaçıncı vuruşu (0: BİR), uyarı vuruşu mu ve vuruş içindeki pay (0..1) */
export function waltzPhase(clock: number): { dir: 1 | -1; beat: number; warn: boolean; u: number } {
  const n = Math.floor(clock / WALTZ.beat)
  const bar = Math.floor(n / 3)
  const beat = ((n % 3) + 3) % 3
  const dir = bar % 2 === 0 ? 1 : -1
  return { dir, beat, warn: beat === 2, u: clock / WALTZ.beat - n }
}

/**
 * Yangın merdiveni (LADDER): toplanıkken inik kalan üst karo sayısı, inmeden önce tıngırdama (sn), iniş hızı (px/sn),
 * yanında kimse kalmayınca toplanmadan önce bekleme (sn), toplanma uyarısı (sn, beklemenin sonunda), toplanma hızı (px/sn).
 * Ölçü (`levels.md`): inik merdivenin alt ucu yürüme satırının en çok 2 karo üstünde (zıplayan tutunur), toplanık
 * hâlinin alt ucu en az 4 karo üstünde (merdiven inmeden tutunulmaz). Sütunu boyunca katı karo yok.
 */
export const FIRE_ESCAPE = { fold: 2, warn: 0.25, drop: 240, stay: 2.5, rattle: 0.6, rise: 80 }

/**
 * Bambu yayı (`ı` sağa fırlatır: sola eğik dikilmiş; `ğ` sola fırlatır: sağa eğik dikilmiş; Tokyo, Kyoto; 12 Aralık 2026): yayın
 * yönlü akrabası. Karo bambunun tepesidir: üstünde tek karoluk, yalnız yukarıdan basılan bir sal (Platform axis `k`; gövde
 * fizikte boşluk, içinden geçilir). Üstünde duran (oyuncu ya da eş) bambuyu eğer: eğilme `charge` sn'de dolar (0 → 1), sal
 * eğildiği yana `sway` px kayar ve `sink` px iner (yumuşak). Dolunca bambu gerilir: titrer, gıcırdar (`bambooCreak`, uyarı) ve
 * `hold` sn sonra kendiliğinden fırlatır. Üstündeyken zıplayan o anki eğilmeyle fırlar: dikey hız `upLo` → `upHi`, yatay hız
 * (eğildiği yönün tersine) `sideLo` → `sideHi` (eğilmeyle doğrusal). Gerilmişken (titrerken) zıplayan "tam zamanında" fırlar:
 * iki hız `perfect` katı. Fırlayan `keep` sn boyunca havada yön tuşuyla az döner (FLING_CONTROL) ve zıplama tuşunu bıraksa da
 * kısa zıplamaya düşmez: atış yayı oyuncunun elinden çok bambunun. Üstünden yürüyerek inen fırlamaz; bambu `back` sn'de doğrulur.
 * Ölçüler `levels.md`'de (`tests/mechanics*.test.ts` "bambu yayı" ölçer).
 */
export const BAMBOO = { charge: 0.75, hold: 0.5, back: 0.12, sink: 10, sway: 6, upLo: 340, upHi: 450, sideLo: 120, sideHi: 230, perfect: 1.08, keep: 0.5 }
/** dash bittikten sonra düşmanı ezmeyi sürdürdüğü pay (sn): yaklaşık yarım karo */
export const DASH_WAKE = 0.07
/** bambudan fırlayan ya da uçurtmadan bırakan oyuncunun `Player.fling` süresince havadaki ivme katı (atış yayı korunur) */
export const FLING_CONTROL = 0.15

/**
 * Uçurtma ipi (`ü`, Pekin; 12 Aralık 2026): halatın havadaki akrabası. Karo uçurtmanın ipinin ucundaki tutamaktır (karonun
 * tepesine yakın, `y0`); uçurtma ipin üstünde süzülür (çizim). Havadaki oyuncunun gövdesinin üstü tutamağa değince tutunur
 * (`Player.hang` 3), altında asılı kalır. Hattı tutamağın satırında, uçurtmanın gideceği yöne `|` işaretine ya da katı bir karoya
 * dek uzanır (en çok `maxRun` karo). Yönü rüzgârdan: haritanın rüzgârı (`level.wind`) varsa onun estiği yöne, yoksa hattın uzun
 * yanına (eşitse sağa). Tutunulunca `accel` ile hızlanıp `speed` px/sn ile hattın sonuna gider; rüzgâr
 * gidiş yönünde estikçe (esinti dalgasıyla) `gust` katı kadar hızlanır. Yol boyunca süzülerek yükselip alçalır: tutamak
 * hattın ortasında `swell` px yukarıda, iki ucunda kendi satırında (sinüs yayı). Hattın sonunda yolcusunu tutup havada bekler.
 * Zıplayınca bırakılır: oyuncu uçurtmanın hızını yanına alır (momentum) ve `keep` sn havada az döner (FLING_CONTROL); dash da
 * bırakır. Taşırken oyuncu taşa girecekse elinden kayar (kimse sıkışmaz). Bırakılan uçurtma olduğu yerde `lonely` sn bekler, sonra
 * `back` px/sn ile evine döner; yolda (dönerken de) tutunan onu yeniden hattın sonuna götürür. Ölünce uçurtmalar evine döner.
 */
export const KITE = { speed: 72, accel: 260, gust: 0.25, back: 96, lonely: 2, swell: 2 * T, keep: 0.45, maxRun: 30, hang: 1, reachX: 13, reachUp: 16, reachDown: 14 }

/** uçurtma: ev (tutamağın x'i), hattın sonu, satır (tutamağın y'si), yön; anlık yer, hız (hat boyunca, px/sn), durum, boş süre */
export interface Kite {
  home: number
  end: number
  y0: number
  dir: 1 | -1
  x: number
  y: number
  /** hat boyunca hız (px/sn, gidiş yönünde artı) */
  v: number
  /** 0 evde · 1 yolcuyla gidiyor (sonda bekliyor) · 2 bırakıldı, bekliyor · 3 evine dönüyor */
  s: 0 | 1 | 2 | 3
  /** yolcusuz geçen süre (sn; en çok KITE.lonely) */
  lonely: number
}

/**
 * Fünikülerler (`Ç` kabin, `İ` hat sonu; Valparaíso'nun ascensor'ları, Québec'in Funiculaire'i; 18 Aralık 2026): 45° (1 karo yatay : 1 karo
 * dikey) eğimli rayda giden, hep yatay duran kabin. Bir satırdaki bitişik `Ç` karoları tek kabindir (2-4 karo). Karo kabinin yeridir:
 * güverte karonun ALT kenarındadır (alttaki katı karonun üstüyle aynı hizada: istasyon zeminden yürünerek binilir). Hat köşegen boyunca
 * kabinin GERİDEKİ karosundan (sağa giderken sol, sola giderken sağ karo) `İ` karosuna dek uzanır (sırayla sağ-yukarı, sol-yukarı, sağ-aşağı, sol-aşağı köşegende ilk `İ`; arada
 * katı karo ya da `maxRun` karodan uzak olamaz). `İ` o geri karonun varacağı karodur. Kabin üstüne binen oyuncuyla `board` sn
 * sonra (üstünde biri kalmazsa sayaç sıfırlanır) her eksende `speed` px/sn (köşegende ~90) hattın sonuna gider, en az `rest` sn bekler;
 * yolcusuz `lonely` sn sonra `back` px/sn ile evine döner (dönen kabine binen durakta yeniden kalkar). Üstünden zıplayan kabinin
 * yatay hızının `carry` katını alır (yukarı giderken ayrıca platform kuralı: dikey hızın yarısı). Üstündekini taşa sokmaz (tavana
 * sürülürse kabinden düşer). Ölünce kabinler evine döner. Ölçü ve harita yazımı: `.claude/rules/levels.md`.
 */
export const FUNI = { speed: 64, back: 96, board: 0.8, rest: 1, lonely: 2.5, maxRun: 16, carry: 0.6 }

/**
 * Light beam (`Ş` `Ğ` lamp, `ñ` `Ñ` mirror, `Ü` receiver, `Ä` gate). The beam leaves the lamp along its row, turns 90 degrees at every
 * mirror and ends at an opaque block (solid, ice, wet stone, door, boss gate, lamp, pivot) or at a receiver, which it lights.
 * It passes everything else (gates, crates, blocks, water). The path is traced once and again only when a mirror turns:
 * it is at most `maxLen` tiles long in total. Landing on top of a mirror turns it (walking from one mirror onto the next counts;
 * jumping in place on one turns it again each landing). A gate belongs to the NEAREST receiver (Manhattan tiles, ties: the
 * one further left, then higher up) and is open while that receiver is lit; a gate someone stands in stays open until they
 * leave (nobody is crushed). A gate without any receiver stays shut. Mirror states are saved at flags like the plates.
 */
export const BEAM = { maxLen: 72 }

/**
 * Seesaw (`ï` `Ï` pivot, `ë` plank). One half is low (surface = the written row, flush with the pivot top), the other high
 * (surface one tile above the written row). Both halves are one-way platforms. Weight on the HIGH half tips it:
 * - hard landing (fall speed >= `hard`, a drop of about 3 tiles or more, also a falling crate): tips at once; the lander is
 *   thrown toward the far end (the first landing on that far half never tips it: `Player.seeSkip`) (`launchX`, `launchY`: 4.3 tiles across at the same height, apex 3.4 tiles (measured); the jump-key cut and most air steering are off for `keep` s) and whoever stands on the far half
 *   (which rises one tile) is thrown up with `popY`; a crate there is only lifted;
 * - soft standing (walking or jumping on, fall speed under `hard`): it creaks for `creak` s and then tips; leaving first cancels
 *   it. A crate on the LOW half is heavier and blocks this soft tip (a hard landing still tips it).
 * Whoever stands on the rising half is lifted one tile (never into a solid: then the tip waits). State is the low side (0 left, 1 right).
 */
export const SEESAW = { hard: 280, creak: 0.6, launchX: 125, launchY: 330, popY: 300, keep: 0.5, maxHalf: 4 }

/**
 * Sarkaç halat / salıncak (`ö`, `Ö`; Kopenhag Tivoli'nin salıncakları, Cartagena limanının gemi halatları; 18 Aralık 2026): tavandaki bir
 * noktaya asılı, saate bağlı sallanan halat. Bir sütundaki üst üste `ö` (ya da `Ö`) karoları tek halattır: en üstteki karonun tepesinin
 * 2 px altı askı noktası, en alttaki karonun tepesinin 2 px altı tutamağın dinlenme yeridir (uzunluk = (karo sayısı - 1) × 16 px, en az 3
 * karo, en çok 12). `ö` saat 0'da dikten sağa doğru, `Ö` ters evrede (sola doğru) başlar. Açı yalnız
 * saatten: θ = `amp` · sin(ω · clock + evre), ω = √(`grav` / uzunluk) (gerçek sarkaç gibi uzun halat yavaş). Havadaki oyuncunun gövdesinin
 * üstü tutamağa değince (`reachX/reachUp/reachDown`, uçurtmadan cömert) tutunur (`Player.hang` 4) ve altında asılı sallanır. Zıplayınca
 * (ya da ↓) halatın o anki teğetsel hızını (L · θ' · (cosθ, -sinθ)) alarak bırakır; zıplamada ayrıca `boost` px/sn yukarı itilir ve
 * `keep` sn havada az döner (FLING_CONTROL), basılan yön ±40 px/sn. Dash da bırakır (hızsız). Bırakılan halat `lock` sn yeniden tutmaz (Nazca'da dört kez geri yakaladı). Taşırken taşa girecekse elinden kayar.
 */
export const SWING = { amp: 0.95, grav: 560, minLen: 3, maxLen: 12, reachX: 14, reachUp: 18, reachDown: 16, hang: 1, boost: 140, keep: 0.45, lock: 0.6 }

/** sarkaç halat: askı noktası, uzunluk, ω, evre, işaret; anlık açı ve tutamağın yeri / hızı (saatten türer, anlık görüntüye girmez) */
export interface Swing {
  /** askı noktası (dünya pikseli) */
  x: number
  y: number
  len: number
  omega: number
  phase: number
  /** anlık açı (rad, dikten sağa artı) */
  ang: number
  /** tutamağın yeri */
  hx: number
  hy: number
  /** tutamağın teğetsel hızı (px/sn) */
  vx: number
  vy: number
}

/** beam lamp: tile and direction (0 right, 1 down, 2 left, 3 up) */
export interface BeamLamp {
  tx: number
  ty: number
  dir: 0 | 1 | 2 | 3
}

/** çan bulmacası (chimes.ts): `progress` doğru çalınan çan sayısı, `solved` kapı açıldı; `openAt` yalnız çizim (açılış saati) */
export interface ChimePuzzle {
  x0: number
  x1: number
  ty: number
  bells: number[]
  gates: ChimeCell[]
  order: readonly number[]
  progress: number
  solved: boolean
  openAt: number
  /** panonun altındaki zemine uzaklık (karo; en çok 6, yoksa 0): ayakları çizilir */
  feet: number
}

/** çan: karesi, bulmacası (-1 panosuz), kimliği (0 daire, 1 kare, 2 üçgen, 3 yıldız); `ring` / `wrong` yalnız çizim (1 -> 0 sallanma) */
export interface ChimeBell extends ChimeCell {
  puzzle: number
  kind: number
  ring: number
  wrong: boolean
  /** ipin asıldığı taşa uzaklık (karo; en çok 8, yoksa 0: kendi askısı), yalnız çizim */
  cord: number
}

/** rotating mirror: `slash` true is "/", false "\\"; `slash0` the state written in the map; `turn` is visual only (0..1 after a turn) */
export interface BeamMirror {
  tx: number
  ty: number
  slash: boolean
  slash0: boolean
  turn: number
}

/** one traced beam: flat [x0, y0, x1, y1, ...] pixel points (lamp mouth, every mirror centre, the end) */
export type BeamPath = number[]

/**
 * seesaw: pivot column and written row, the plank cell columns of each half (left half, right half), which half is low
 * (state 0 left, 1 right; `state0` the written one) and the soft-tip creak timer. `kick` and `shake` are visual only.
 */
export interface Seesaw {
  px: number
  ty: number
  halves: [number[], number[]]
  state: 0 | 1
  state0: 0 | 1
  creak: number
  kick: number
}

/**
 * Ok tuzağı: atış aralığı (sn). Hattının ilk `reach` karosuna, `high`-`far` karo yukarıdan inecek yolcu varken `hold`dan önce atmaz:
 * dibi görünmeyen kuyunun sonunda ok karşılıyordu (Şiraz, elle oynandı; altı şehirde aynı iniş var).
 * Ok `run` karo uçup söner: Manila'da yüz karo öteden, ekranda görünmeyen tuzağın oku konuşan yolcuyu vuruyordu.
 */
export const ARROW_TRAP = { every: 2.1, hold: 0.9, reach: 7, high: 5, far: 18, run: 28, fade: 0.3 }
const aboveLine = (t: Turret, b: Box) => {
  const ahead = ((b.x + b.w / 2) / T - t.tx - 0.5) * t.dir
  const up = t.ty + 1 - (b.y + b.h) / T
  return ahead > 0 && ahead <= ARROW_TRAP.reach && up >= ARROW_TRAP.high && up <= ARROW_TRAP.far
}

/**
 * Terazi (`â`, 21 Aralık 2026): zincirle birbirine bağlı iki kefe. Bir satırdaki bitişik `â` karoları tek kefedir; aynı satırdaki
 * kefeler asıl haritada soldan sağa ikişer ikişer eşleşir (araları en çok `reach` karo; eşi olmayan kefe kımıldamaz). Kefe yalnız
 * yukarıdan basılan bir tahtadır (yandan itmez, ezmez). Üstünde duran (oyuncu ya da eş) kefeyi `sink` px/sn indirir, eşi aynı kadar
 * çıkar; en çok `travel` px, altındaki zemine ya da üstündeki tavana (yolcuya yer kalacak kadar) gelince ikisi birden durur. İki
 * kefe de boşken (ya da ikisi de doluyken) `back` px/sn ile dengeye döner (tam inmiş kefe ~5 sn). Sona `creak` px kala zincir gıcırdar
 * ve kefe titrer (`scaleCreak`). Bütün durum tek sayıdır: `Scale.d` (px; artı: ilk kefe aşağıda). Ölünce denge kurulur.
 */
export const SCALE = { travel: 4 * T, sink: 40, back: 13, creak: 20, reach: 20 }
export interface Scale {
  /** kefelerin platforms sırası (asıl haritada soldaki önce) */
  a: number
  b: number
  /** dengedeki kefe üstü (dünya pikseli) */
  y0: number
  d: number
  min: number
  max: number
  /** makaraların yüksekliği (yalnız çizim) */
  beam: number
}

/**
 * Nefes bacası (`û` sol yüz, `Û` sağ yüz; 21 Aralık 2026): bacanın duvarlarından çıkan taş yüzler saatle nefes alır. `half` saniye
 * açık (yüzler duvarın içinde, karoları boşluk), `half` saniye kapalı (karoları katı). Aralarında 3 boş karo varsa (önerilen) açıklık
 * 5 ↔ 3: kapalıyken baca sekmesi (CHIMNEY, en çok 4 karo) her basışta çalışır, açıkken yalnız duvara değince sekilir. 2 boş karoyla
 * açıklık 4 ↔ 2: iki hâlde de her basış sekme (kolay hâli). Faz, sol yüzün asıl haritadaki sütunundan: (sütun mod 4) çeyrek döngü ileri; bir satırda `û` ile sağındaki ilk `Û`
 * (en çok `span` karo ötede) hep birlikte kapanır. Kapanmadan `warn` saniye önce yüzler titrer, ışıldar ve ses verir (`breathIn`).
 * Kimseyi ezmez: içinde biri varken karo boş kalır ve onu `push` px/sn ile bacanın ortasına iter; çıkınca katılaşır.
 */
export const BREATH = { half: 2, warn: 0.7, push: 90, span: 6, slide: 0.25 }
/** verilen saatte (faz kayması `off` sn) kapalı mı, değişmesine kalan süre ve değiştiğinden beri geçen süre (sn) */
export function breathPhase(clock: number, off: number): { shut: boolean; left: number; since: number } {
  const ph = (clock + off) % (BREATH.half * 2)
  const since = ph % BREATH.half
  return { shut: ph >= BREATH.half, left: BREATH.half - since, since }
}

/** `t` anındaki sarkaç durumu (clock-based: oyuncu, çizim ve çözücü aynı işi görür) */
export function swingAt(s: Pick<Swing, 'x' | 'y' | 'len' | 'omega' | 'phase'>, clock: number) {
  const a = s.omega * clock + s.phase
  const ang = SWING.amp * Math.sin(a)
  const av = SWING.amp * s.omega * Math.cos(a)
  return { ang, hx: s.x + s.len * Math.sin(ang), hy: s.y + s.len * Math.cos(ang), vx: s.len * av * Math.cos(ang), vy: -s.len * av * Math.sin(ang) }
}

/** tam zamanında yay: yaya inerken zıplama basılıysa (tampon içinde) sekiş bu kat güçlü */
export const PERFECT_SPRING = 1.22

/**
 * Kovalamaca: köpek doğuşta `wait` sn bekler, sonra izini `speed` px/sn ile koşar (oyuncunun koşusu 100); hızı saniyede
 * `ramp` artar, en çok `top`. En çok `maxLag` sn'lik yol (en yüksek hızla) geride kalır. İz halkası `trail` örnek, `sample`
 * pikselde bir (mesafeyle; yerinde durmak izi doldurmaz).
 */
export const CHASE = { wait: 1.6, speed: 78, ramp: 0.25, top: 94, maxLag: 4, trail: 600, sample: 2 }

export interface Chaser {
  /** ayak tabanı ortası (dünya px) */
  x: number
  y: number
  /** bir önceki adımdaki yer: çizim ara değerler */
  px: number
  py: number
  facing: number
  state: 'wait' | 'run' | 'bite'
  /** son doğuştan beri geçen süre (sn): hız bununla artar */
  since: number
  /** köpeğin iz boyunca aldığı yol (px) */
  arc: number
  /** köpeğin yetişmesine kalan süre (sn): göstergede ve havlamada */
  gap: number
  /** bu yaklaşmada hırladı mı */
  growled: boolean
  /** oyuncu hareketli bir şeyin başında bekliyor: köpek oturur */
  calm: boolean
  /** oyuncunun izi: [x, ayak y, yön, o ana dek alınan yol] dörtlüleri, halka tampon */
  trail: Float32Array
  head: number
  count: number
}

/** omuz sekmesinin gücü (zıplama hızına oran): tam zıplamadan yüksek, yaydan alçak */
export const SHOULDER_BOOST = 1.2
/** Eşi Fırlat: alttaki de aynı anda zıplarsa üsttekinin sekişi (çarpan) */
export const THROW_BOOST = 1.6
/** Kurtarma: düşen eşin balonunun ömrü (sn) ve değme mesafesi (px) */
export const RESCUE_TIME = 3
export const RESCUE_REACH = 28
/** Co-op işaretleri: ekranda kalma süresi (sn) */
export const PING_LIFE = 2.5
export type PingKind = 'here' | 'wait' | 'danger' | 'nice'
export interface Ping {
  who: 0 | 1
  kind: PingKind
  /** kalan ömür (sn) */
  t: number
}
/** düşen eşin kurtarma balonu: son sağlam yeri, kalan süre */
export interface Downed {
  who: 0 | 1
  x: number
  y: number
  t: number
}

/** haritanın üstünde oyuncunun çıkabildiği gök payı (karo); üstü tavandır. Kamera da bu kadar yukarıyı gösterir. */
export const SKY_ROWS = 4

/** dash'ten sonra yönün hâlâ düzeltilebildiği süre (sn) */
const DASH_AIM = 0.05

export const PHYS = {
  gravity: 980,
  fallMax: 300,
  wallSlideMax: 58,
  run: 100,
  accelGround: 950,
  decelGround: 1200,
  accelAir: 680,
  dragAir: 300,
  accelIce: 240,
  decelIce: 70,
  accelWet: 520,
  decelWet: 300,
  /** sandığı iterken en yüksek hız */
  push: 46,
  jumpV: 312,
  lowJumpMul: 1.9,
  coyote: 0.12,
  buffer: 0.16,
  /** kenar yardımı: kıl payı kaçırılan zemine yatayda bu kadar piksel çekilir */
  ledgeAssist: 4,
  /** taşın yan yüzüne üst kenarın bu kadar altından çarpan oyuncu taşın üstüne alınır (px): kenara "az kala" düşülmez */
  stepUp: 5,
  /** tavan köşesine kafa sürtünce bu kadar piksel yana kayar */
  cornerAssist: 4,
  wallJumpVX: 150,
  wallJumpVY: 292,
  /** duvardan ayrıldıktan sonra sekmenin geçerli kaldığı süre (sn) ve duvara en çok uzaklık (px) */
  wallCoyote: 0.1,
  wallCoyoteReach: 5,
  wallLock: 0.14,
  /** rüzgârın hedef hıza katkısı (sn): havada ve yerde yürürken; Bayburt'un tam esintisi (-210) havada -21 px/sn */
  windAir: 0.1,
  windGround: 0.05,
  dashSpeed: 285,
  dashTime: 0.14,
  /** iki dash arası en az bu kadar (sn, dash başından): art arda spam olmaz; dash halkası bekletmez */
  dashCooldown: 0.3,
  /** bekleme bitmeden basılan dash yutulmaz, bu kadar önceden basılırsa süre dolunca atılır */
  dashBuffer: 0.12,
  springV: 470,
  stompV: 270,
  /** halatta tırmanma, teleferikte elle ilerleme hızı (px/sn) */
  ropeClimb: 72,
  cableMove: 70,
  /** halattan bırakınca aynı halatı yeniden tutmadan önce (sn) */
  regrab: 0.22,
  /** suda: yerçekimi, batma hızı, kulaç, yüzeyden çıkış, yüzme hızı */
  swimGravity: 320,
  swimSink: 70,
  swimStroke: 170,
  /** kıyıya tırmanış (yalnız kenarın dibinde) ve açık suda yüzeyde kalma itişi */
  swimLeap: 300,
  swimFloat: 90,
  swimRun: 76,
  strokeCool: 0.18,
  /** suda aşağı basılıyken dalış: yerçekimi çarpanı ve en büyük dalış hızı (çözücü aşağı basmaz; yalnız kolaylık) */
  swimDiveG: 3,
  swimDive: 150,
  /** suda yan yüze çarpınca geçidin ağzına kayma payı (px): su altı geçidine girerken baş ya da ayak taşa takılmasın */
  swimAssist: 8,
  /** suda aşağı basılıyken dipteki dar ağzın ortasına kayma hızı (px/sn; bir karo içindeki ağza) */
  diveFunnel: 140,
} as const

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Bütün kutuların biçimi baştan kesirli kurulur (29 Aralık 2026). Haritadaki sabit kutular tam sayıyla doğuyor, yolcunun kesirli
 * kutusu gelince V8 ortak biçimi eskitiyor ve o kutulara her bakışta hızlı kodu atıp yeniden derliyordu: dostu ve
 * sabit kutusu çok şehirde (İstanbul) çözücünün süresinin yarısından çoğu buraya gidiyordu; küçük haritada fark yoktur. Dünyadan önce, dosya yüklenirken kurulmalı ve kullanımda kalmalı.
 */
const BOX_SHAPE: Box = { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }

export interface Player extends Box {
  vx: number
  vy: number
  facing: 1 | -1
  grounded: boolean
  coyote: number
  buffer: number
  dashTime: number
  dashDir: [number, number]
  canDash: boolean
  /** sonraki dash'e kalan bekleme (sn) */
  dashCool: number
  /** bekleme sırasında basılmış dash (sn) */
  dashQueued: number
  /** Özel parkurun tek kullanımlık hava hakkı. Yalnız zemine inişte yenilenir. */
  powerReady: boolean
  /** Güç kullanıldığında POWER_PULSE değerinden sıfıra iner (sn). */
  powerPulse: number
  powerX: number
  powerY: number
  wallDir: -1 | 0 | 1
  /** az önce ayrıldığı duvarın yönü × kalan sekme payı (sn); 0 yok */
  wallCo: number
  wallLock: number
  /** bacadaki sekmelerin sayacı (yalnız artar): çizim her artışta parkur hamlesini oynatır */
  hop: number
  dropTimer: number
  onPlatform: Platform | null
  onIce: boolean
  onWet: boolean
  dead: boolean
  deadTimer: number
  runTime: number
  landTimer: number
  /** 0: serbest · 1: halatta · 2: teleferikte · 3: uçurtmada (KITE) · 4: sarkaç halatta (SWING) · 5: jimnastik çubuğunda (contraptions.ts BAR) */
  hang: 0 | 1 | 2 | 3 | 4 | 5
  /** tutunulan uçurtmanın sırası (World.kites); -1 yok */
  kite: number
  /** tutunulan ya da son bırakılan sarkaç halatın sırası (World.swings; -1 yok) ve aynı halatın kilidi (sn) */
  swing: number
  swingLock: number
  /** dash biteli çok olmadıysa kalan süre: düşmana değiş hâlâ dash sayılır (DASH_WAKE) */
  dashWake: number
  /** tutunulan ya da son bırakılan jimnastik çubuğu (Duzenek.bars; -1 yok), çevresindeki açı (0 altında, + sağa), dönüş yönü ve aynı çubuğun kilidi (sn) */
  bar: number
  barAng: number
  barSpin: 1 | -1
  barLock: number
  /** gövdesinin değdiği çan (World.chimeBells), -1 yok: ayrılmadan aynı çan yeniden sayılmaz */
  chimeOn: number
  /** mirror (World.mirrors) the player is standing on, -1 none: landing on a new one turns it (BEAM) */
  mirrorOn: number
  /** seesaw half (seesaw * 2 + half) the player is standing on, -1 none; seeFall: last airborne fall speed (SEESAW hard landing) */
  seeOn: number
  seeFall: number
  /** the far half a thrown player flies to (seesaw * 2 + half): the first landing there never tips it; -1 none */
  seeSkip: number
  /** bambudan fırlayınca ya da uçurtmadan bırakınca kalan süre (sn): havada yön tuşu az döndürür (FLING_CONTROL) */
  fling: number
  /** halattan bırakıldıktan sonra yeniden tutma beklemesi */
  regrab: number
  /** suyun içinde (gövdenin ortası W karosunda) */
  swim: boolean
  strokeCool: number
  /** nitronun kalan süresi (sn); 0 ise normal koşu */
  nitro: number
  /** kalan nefes (sn): derin suda başı su altındayken azalır */
  air: number
  /** yükselen havanın içinde (gövdenin ortası V karosunda): yukarı taşınıyor */
  lift: boolean
  /** şelalenin içinde (gövdenin ortası `;` karosunda): aşağı itiliyor, duvardan sekilmez */
  falls: boolean
  /** uçuş tüyünün kalan süresi (sn); 0 ise uçmuyor */
  fly: number
  /** ışınlanınca varılan kapının sırası (World.portals): gövde ortası oradan çıkana dek yeniden ışınlanmaz; -1 yok */
  warpLock: number
  /** yürüyen bandın üstünde: 1 sağa, -1 sola taşınıyor, 0 bantta değil */
  belt: -1 | 0 | 1
  /** kanat halkasından alınmış havada zıplama hakkı */
  wing: boolean
  /** Kanatlı kuralı (LevelDef.wingAlways): bu havada kullanılmamış zıplama hakkı; yere, halata, suya değince ve duvardan sekince dolar */
  airJump: boolean
  /** Süzülüş kuralı (LevelDef.glide): kalan süzülme gücü (sn); yere, halata, suya değince dolar */
  glide: number
  /** Süzülüş kuralında şu an süzülüyor (çizim pozu için) */
  gliding: boolean
  /** içinden geçilen evren kapısının sırası (World.realmGates): gövde ortası çıkana dek yeniden çevirmez; -1 yok */
  realmLock: number
  /** yerçekimi ters: gövde tavanda yürür (states.ts) */
  inv: boolean
  /** küçülmüş (SMALL): fare deliğinden geçer, yaprak köprü onu taşır, plakaya basamaz */
  small: boolean
  /** mıknatıs kutbu: 0 yok, 1 kırmızı, -1 mavi */
  pole: -1 | 0 | 1
  /** mıknatıs taşının şu anki etkisi, gövdenin kendi yönünde: 1 kaldırıyor, -1 bastırıyor */
  mag: -1 | 0 | 1
  /** içinden geçilen hâl kapısının sırası (World.stateGates); gövde ortası çıkana dek yeniden çevirmez; -1 yok */
  gateLock: number
  /** wonders.ts RIDE: 0 yok · 1 ray · 2 topun içinde · 3 toptan uçuyor · 4 baloncukta · 5 kancada · 6 balonda · 7 mochide (marvels.ts); taşıyanın sırası, süresi, raydaki hızı */
  ride: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7
  rideI: number
  rideT: number
  rideV: number
  /** son taşıyanın türü ve aynısının yeniden tutma beklemesi (sn) */
  rideWas: number
  rideLock: number
  /** patlayan baloncuğun koruması (sn) */
  safe: number
  /** üstündeki boya (1 kırmızı, 2 sarı, 4 mavi; karışınca toplamı) */
  paint: number
  /** taşıdığı ateşin kalan süresi (sn) */
  flame: number
  /** değdiği rüzgâr gülü (-1 yok): ayrılmadan yeniden çevirmez */
  vaneOn: number
  /** şemsiyenin kalan süresi (sn) ve şu an açık mı (marvels.ts) */
  brolly: number
  canopy: boolean
  /** altın taşıyor: alçak zıplar, plakayı çökertir */
  load: boolean
  /** hızlı düşüşte alınan yol (px): kilit taşını kıran */
  drop: number
  /** değdiği takas yıldızı (-1 yok): ayrılmadan yeniden değiştirmez */
  starOn: number
}

/** ışınlanma kapısı: karesi (dünya pikseli), çiftinin sırası (-1: çiftsiz) ve rakamı (1-3) */
export interface Portal extends Box {
  to: number
  pair: number
}

export interface Platform extends Box {
  /** x/y: gidip gelir · o: çember çizer (sema) · b: binince yükselen balon · h: horon halkası (ritimle zıplar) · f: yüzen ada (basınca batar) ·
   *  v: binilen araç · g: saat dişlisinin tepsisi (GEAR; cx, cy, r, a0: kolun açısı) ·
   *  k: bambu yayının salı (BAMBOO; cx, cy: dik duruşta salın yeri, dir: fırlatma yönü, bend, bt; vt: son fırlatmadan beri sn) ·
   *  t: terazinin kefesi (SCALE; yeri World.scales'ten) · w: havuzun şamandırası (contraptions.ts; pool, min ve max: güvertenin gidebildiği yer) ·
   *  n: fünikülerin kabini (FUNI; home/hy: evin x ve güverte y'si, dir: yatay yön, rise: dikey yön (-1 yukarı), run: hat uzunluğu (her eksende px);
   *  durum vs/vt/vl araçtaki gibi) ·
   *  s: yelkenli taş (wonders.ts; home: ilk x) · l: dilek feneri (vs: 0 sönük, 1 yükseliyor, 2 tepede, 3 iniyor; vt: tepedeki süre) ·
   *  a: yayın oku (marvels.ts; vs: 0 yok, 1 uçuyor, 2 saplı) */
  axis: 'x' | 'y' | 'o' | 'b' | 'h' | 'f' | 'v' | 'g' | 'k' | 'n' | 't' | 'w' | 's' | 'l' | 'a'
  /** şamandıranın havuzu (Duzenek.pools) */
  pool?: number
  /** okun yayı (Marvel.bows) */
  bow?: number
  /** fünikülerin evi (güverte y'si), dikey yönü ve hattın uzunluğu */
  hy?: number
  rise?: 1 | -1
  run?: number
  /** bambu yayı: eğilme (0..1) ve gerili (dolu) kaldığı süre (sn) */
  bend?: number
  bt?: number
  /** yüzen ada: suyun altında kalacağı süre (sn); 0 ise yüzeyde (üstüne basılır) */
  under?: number
  /** binilen araç (v, VEHICLE): görünüm, durak (x), durum (0 durakta, 1 binildi, 2 gidiyor, 3 hattın sonunda, 4 dönüyor),
   *  durumun sayacı (sn) ve üstünde kimsenin olmadığı süre (sn; en çok VEHICLE.lonely) */
  look?: 'boat' | 'tram'
  home?: number
  vs?: 0 | 1 | 2 | 3 | 4
  vt?: number
  vl?: number
  /** çember için merkez, yarıçap, başlangıç açısı */
  cx?: number
  cy?: number
  r?: number
  a0?: number
  /** horon halkası mı, koçari mi (koçari daha ağır ve yavaş vurur) */
  dance?: 'horon' | 'kocari'
  min: number
  max: number
  dir: 1 | -1
  speed: number
  dx: number
  dy: number
}

export type EnemyKind = 'ground' | 'fly' | 'hopper' | 'charger' | 'bat' | 'spiky' | 'magpie' | 'shark' | 'piranha' | 'aunt'

export interface Enemy extends Box {
  kind: EnemyKind
  ox: number
  oy: number
  dir: 1 | -1
  alive: boolean
  phase: number
  vx: number
  vy: number
  /** idle · windup (uyarı) · charge · stun · air */
  state: 'idle' | 'windup' | 'charge' | 'stun' | 'air'
  timer: number
  /** bu adımdan önceki tepe (basma kuralı: oyuncu üstten mi geldi) */
  py?: number
  /** havuz teyzesi: dönüş saatinin ofseti */
  phase0?: number
}

export interface Crystal extends Box {
  active: boolean
  timer: number
}

/** İtilebilen sandık: dinlenirken üstü zemin, yanı duvardır. */
export interface Crate extends Box {
  vy: number
  ox: number
  oy: number
  /** suya ya da boşluğa düştükten sonra yerine dönene dek geçen süre */
  sunk: number
  /** döneceği yer: son alınan bayraktaki konumu (ölünce ve suya düşünce buraya döner; ilk hâli başlangıç yeri) */
  rx: number
  ry: number
  /** buz bloğu (wonders.ts): itilmez, dash ile kayar; kayma hızı ve haritadaki yeri */
  ice?: boolean
  vx?: number
  hx?: number
  hy?: number
}

export interface Plate extends Box {
  pressed: boolean
}

/** Bakırcı tokmağı: tavandan iner, yere vurur, yavaşça kalkar. Konumu saatin fonksiyonu. */
export interface Hammer {
  x: number
  top: number
  bottom: number
  offset: number
}

/** horon halkası: zıplama yüksekliği (px) ve ritim (rad/s); |sin| periyodu ≈ 0,87 sn */
export const HORON = { lift: 20, beat: 3.6 }
/** koçari: daha ağır, yavaş ve alçak; yere vuruş uzun sürer */
export const KOCARI = { lift: 26, beat: 2.2 }

export const HAMMER = { rest: 1.1, warn: 0.4, fall: 0.16, hold: 0.45, rise: 1.0 }
export const HAMMER_CYCLE = HAMMER.rest + HAMMER.warn + HAMMER.fall + HAMMER.hold + HAMMER.rise

/** 0: yukarıda bekler, 1: titrer (uyarı), 2: iner, 3: yerde, 4: kalkar — ve başın üst kenarı */
export function hammerState(h: Hammer, clock: number): { phase: 0 | 1 | 2 | 3 | 4; y: number } {
  let t = (clock + h.offset) % HAMMER_CYCLE
  const span = h.bottom - h.top
  if (t < HAMMER.rest) return { phase: 0, y: h.top }
  t -= HAMMER.rest
  if (t < HAMMER.warn) return { phase: 1, y: h.top }
  t -= HAMMER.warn
  if (t < HAMMER.fall) return { phase: 2, y: h.top + span * (t / HAMMER.fall) ** 2 }
  t -= HAMMER.fall
  if (t < HAMMER.hold) return { phase: 3, y: h.bottom }
  t -= HAMMER.hold
  return { phase: 4, y: h.bottom - span * (t / HAMMER.rise) }
}

export interface Turret {
  tx: number
  ty: number
  dir: 1 | -1
  timer: number
}

export interface Projectile extends Box {
  vx: number
  /** kavisli atış (boss): dikey hız ve yerçekimi */
  vy?: number
  g?: number
  /** havuz teyzesinin havlusu: suya değince söner (dalan oyuncuya ulaşmaz) */
  towel?: boolean
  /** boss atışının düşeceği yer (gövde ortası x) ve zemin: yerde büyüyen gölge çizilir, düşünce toz kalkar */
  land?: number
  floor?: number
  /** boss'un yer dalgası (`sweep`) ya da gökten düşen yağmur nesnesi (`rain`): yalnız çizim için (fizik aynı mermi) */
  kind?: 'wave' | 'rain' | 'minion' | 'quake' | 'low' | 'high' | 'trap' | 'orb' | 'back' | 'thrown'
  /** kalan ömür (sn): bitince silinir (boss yardımcısı, sarsıntı dikeni) */
  life?: number
  /** şok dalgası yerde kabarıyor (kalan sn): bu sırada durur ve yakmaz */
  rise?: number
}

export interface Pickup extends Box {
  index: number
  taken: boolean
}

export interface Checkpoint extends Box {
  index: number
  active: boolean
}

export interface Spring extends Box {
  squash: number
}

export interface Sign extends Box {
  index: number
}

export interface Decor {
  tx: number
  ty: number
  ch: string
}

interface CrumbleState {
  t: number
  broken: boolean
  respawn: number
}

// sprite gövdesiyle aynı genişlik: ayak görünürde zemindeyse fizikte de zeminde
const PW = 12
const enemy = (kind: EnemyKind, x: number, y: number, w: number, h: number): Enemy => ({ kind, x, y, w, h, ox: x, oy: y, dir: -1, alive: true, phase: x * 0.05, vx: 0, vy: 0, state: 'idle', timer: 1 + ((x / 16) % 5) * 0.2 })
const PH = 14

/** yürüyen düşmanın doğuş yerinden uzak durduğu pay (px, 2,5 karo) */
const SPAWN_CLEAR = 40

export class World {
  readonly level: LevelDef
  readonly cols: number
  readonly rows: number
  readonly tiles: Uint8Array
  readonly player: Player
  readonly platforms: Platform[] = []
  readonly hammers: Hammer[] = []
  /** bölüm açıldığından beri geçen süre (oyuncu başlamasa da akar): saat tabanlı tuzaklar için */
  clock = 0
  readonly enemies: Enemy[] = []
  readonly turrets: Turret[] = []
  projectiles: Projectile[] = []
  readonly pickups: Pickup[] = []
  readonly checkpoints: Checkpoint[] = []
  readonly springs: Spring[] = []
  readonly signs: Sign[] = []
  readonly npcs: Sign[] = []
  readonly crystals: Crystal[] = []
  /** nitro tüpleri: dash halkası gibi alınır ve yeniden dolar */
  readonly nitros: Crystal[] = []
  /** uçuş tüyleri: nitro gibi alınır ve yeniden dolar */
  readonly feathers: Crystal[] = []
  /** kanat halkaları: içinden geçilir, havada bir zıplama verir, yeniden dolar */
  readonly wings: Crystal[] = []
  /** yürüyen bant karoları (y * cols + x → yön); karo fizikte SOLID'dir */
  readonly belts = new Map<number, 1 | -1>()
  /** ışınlanma kapıları (çiftler `to` ile bağlı) */
  readonly portals: Portal[] = []
  /** hazine sandığı (`5`): anahtarla açılır, açılınca gizli köprü taşları (`6`) katılaşır */
  chestBox: Box | null = null
  chestOpen = false
  /** kilitli kapı anahtarla açıldı mı: yalnız sandıklı haritada anahtar kapıda harcanır (sandıksız haritada anahtar kapıları açık tutar) */
  doorOpen = false
  /** gizli köprü taşlarının karo sırası (y * cols + x) */
  readonly bridges: number[] = []
  /** sandık açıldığı an oyuncunun içinde kalan köprü taşları: oyuncu çıkana dek boş */
  readonly bridgeHold = new Set<number>()
  readonly plates: Plate[] = []
  /** itilebilen sandıklar: yandan itilir, üstüne çıkılır, boşluğa düşer; ölünce yerine döner */
  readonly crates: Crate[] = []
  /** sandık adımı hesaplanıyor: fare deliği sandığa, yolcu küçükken de katıdır */
  private crateTurn = false
  /** bu adımda basılan yatay yön: sandığı yalnız ona doğru basan iter (kayma, rüzgâr, bant itmez) */
  private pushIx = 0
  keyBox: Box | null = null
  stampBox: Box | null = null
  /** her bölümde bir tane saklı nazar boncuğu */
  charmBox: Box | null = null
  charmTaken = false
  hasKey = false
  stampTaken = false
  /** false: [ blokları katı · true: ] blokları katı */
  switchOn = false
  readonly decor: Decor[] = []
  /** şehrin dost hayvanları: dokununca sevinir, zarar vermez */
  readonly friends: Array<Box & { cool: number }> = []
  readonly exit: Box
  /** meydan kapısı: dokununca oyuncuyu bölümün finaline (varış noktasına) geçirir */
  warp: Box | null = null
  arrival: { x: number; y: number } | null = null
  /** şehrin boss’u (yoksa null; çözücü de null yapar: kapı açık sayılır) */
  boss: Boss | null = null
  /** Co-op Boss Kapışması'nda ikinci boss (LevelDef.bossOf2) */
  boss2: Boss | null = null
  /** Kovalamaca'nın Kangal'ı (LevelDef.chaser); yoksa null */
  chaser: Chaser | null = null
  /** Kovalamaca: köpeğin beklediği yerler (hareketli şeylerin yolu ve çevresi) */
  chaseCalm: Box[] = []
  /** bayrak alındığındaki düğme durumu: ölünce buna dönülür, bloklar yanlış tarafta kalmaz */
  private cpSwitch = false
  get checkpointSwitch() {
    return this.cpSwitch
  }
  set checkpointSwitch(v: boolean) {
    this.cpSwitch = v
  }
  readonly start: { x: number; y: number }
  readonly crumbles = new Map<number, CrumbleState>()
  /** haritada ritim bloğu var mı (yoksa her adımda aranmaz) */
  hasRhythm = false
  /** belirdiği an oyuncunun içinde kalan ritim blokları: oyuncu çıkana dek boş */
  readonly rhythmHold = new Set<number>()
  rhythmLast = -1
  /** haritada gelgit suyu var mı */
  hasTide = false
  /** gelgit karosunun havuzu (y * cols + x → havuz sırası; -1: gelgit değil) */
  tideOf: Int16Array = new Int16Array(0)
  /** havuzlar: en üst karesinin üstü ve en alt karesinin altı (dünya pikseli), sütun aralığı */
  readonly tidePools: Array<{ top: number; bottom: number; x0: number; x1: number }> = []
  private tideClock = -1
  private tideNow = 1
  /** haritada donan su var mı */
  hasFrost = false
  /** haritada yükselen hava var mı */
  hasLift = false
  /** haritada şelale var mı */
  hasFalls = false
  /** haritada yüzen ada var mı */
  hasFloat = false
  /** haritada ışınlanma kapısı / uçuş tüyü / gizli köprü taşı var mı */
  hasPortal = false
  hasFeather = false
  hasBridge = false
  /** haritada yürüyen bant / kanat halkası var mı */
  hasBelt = false
  hasWing = false
  /** evren kapıları (karesi) ve şu anki evren: 0 Gün, 1 Gölge */
  readonly realmGates: Box[] = []
  realm: 0 | 1 = 0
  /** bayrak alındığı andaki evren (ölünce o evrende doğulur) */
  cpRealm: 0 | 1 = 0
  hasRealm = false
  /** haritada binilen araç (tekne, tramvay) var mı */
  hasVehicle = false
  /** açılır köprüler: satırı, sütun aralığı, şu an kalkık mı, son değiştiği saat (çizimde kalkış/iniş için) */
  readonly drawSpans: Array<{ ty: number; x0: number; x1: number; up: boolean; at: number }> = []
  /** açılır köprü karosunun köprüsü (y * cols + x → drawSpans sırası) */
  private readonly drawOf = new Map<number, number>()
  hasDraw = false
  /** saat dişlileri (GEAR): göbeğin merkezi, yarıçap, tepsi genişliği, dönüş yönü (1: saat yönü); tepsiler platforms'ta (axis 'g') */
  readonly gears: Array<{ cx: number; cy: number; r: number; w: number; dir: 1 | -1 }> = []
  hasGear = false
  /** vals pisti karoları (y * cols + x; WALTZ): fizikte SOLID, yönü saatten */
  readonly waltz = new Set<number>()
  hasWaltz = false
  /**
   * yangın merdivenleri: sütunu, tepe ve dip satırı, inik uzunluğu (px, tepeden), yanında kimse yokken geçen süre (sn),
   * inmeden önceki tıngırdama süresi (sn)
   */
  readonly ladders: Array<{ tx: number; top: number; bottom: number; ext: number; idle: number; shake: number }> = []
  /** yangın merdiveni karosunun merdiveni (y * cols + x → ladders sırası) */
  private readonly ladderOf = new Map<number, number>()
  hasLadder = false
  /** bambu yayları: salları platforms'ta (axis 'k') */
  hasBamboo = false
  /** uçurtmalar (KITE) */
  readonly kites: Kite[] = []
  hasKite = false
  /** sarkaç halatlar (SWING) */
  readonly swings: Swing[] = []
  hasSwing = false
  /** light beam (BEAM): lamps, mirrors, receivers, gates; traced paths, lit receivers, open gate groups (one per receiver) */
  readonly lamps: BeamLamp[] = []
  readonly mirrors: BeamMirror[] = []
  readonly receivers: Array<{ tx: number; ty: number }> = []
  readonly beams: BeamPath[] = []
  hasBeam = false
  /** per receiver: lit by a beam now */
  lit: boolean[] = []
  /** per receiver: its gates are open (lit, or someone stands in the gate) */
  gateOpen: boolean[] = []
  /** per receiver: gate cells (tile indices) of its group */
  readonly gateCells: number[][] = []
  /** y * cols + x of a mirror / a gate -> mirror index / receiver index of its group */
  private readonly mirrorAt = new Map<number, number>()
  private readonly gateOf = new Map<number, number>()
  /** hâl kapıları (ters yerçekimi, boy, kutup), yankı plakaları ve kapıları, kum saatleri (states.ts) */
  stateGates: StateGate[] = []
  echoPlates: EchoPlate[] = []
  echoGates: EchoGate[] = []
  private readonly echoOf = new Map<number, EchoGate>()
  hourglasses: (Box & { active: boolean; timer: number })[] = []
  /** dünya durmuşken kalan süre (sn): saat, platformlar, düşmanlar ve oklar bekler, yolcu yürür */
  freeze = 0
  /** haritada fare deliği, yaprak, mıknatıs, hafıza taşı ya da hâl kapısı, yankı, kum saati var (çizim kısa yolu) */
  hasHallerTiles = false
  hasHaller = false
  hasMagnet = false
  hasMemory = false
  /** hafıza taşı: basılmış gerçek taşlar ve içinden düşülmüş sahteler (yalnız çizim; ölünce de hatırlanır) */
  readonly memSeen = new Set<number>()
  /** updatePlayer ters yerçekiminde haritayı baş aşağı okur (yalnız adımın içinde true) */
  private flip = false
  private flipJumped = false
  /** bayrak alındığındaki boy ve kutup */
  cpSmall = false
  cpPole: -1 | 0 | 1 = 0
  /** mirror states at the last flag */
  cpMirrors: boolean[] = []
  /** nöbet taşları (GUARD_A / GUARD_B): haritada var mı, hangi takım katı (true: B), son değişimin saati (yalnız çizim) */
  hasGuard = false
  guardB = false
  guardAt = -9
  /** katılaştığı an bir gövdenin içinde kalan nöbet taşları: gövde çıkana dek boş */
  readonly guardHold = new Set<number>()
  /** Eşin adımında `player` geçici olarak eştir; asıl oyuncu burada durur (nöbet taşı bütün gövdeleri korur) */
  private lead: Player | null = null
  /** çan bulmacaları ve çanlar (chimes.ts) */
  readonly chimes: ChimePuzzle[] = []
  readonly chimeBells: ChimeBell[] = []
  hasChime = false
  /** çan kapısı karosunun bulmacası (y * cols + x) */
  private readonly chimeGateOf = new Map<number, number>()
  /** seesaws (SEESAW): see[idx] -> [seesaw, half] for plank cells and their raised cells */
  readonly seesaws: Seesaw[] = []
  hasSeesaw = false
  private readonly seeOf = new Map<number, [number, 0 | 1]>()
  /** seesaw states (0 left low, 1 right low) at the last flag */
  cpSee: Array<0 | 1> = []
  /** hard landings on a seesaw this step: [seesaw, half, lander (null: crate)] */
  private seeHits: Array<[number, 0 | 1, Player | null]> = []
  /** teraziler (SCALE): kefeleri platforms'ta (axis 't') */
  readonly scales: Scale[] = []
  hasScale = false
  /** nefes bacası yüzleri (BREATH): y * cols + x → faz kayması (sn) */
  readonly breaths = new Map<number, number>()
  /** haritadaki farklı faz kaymaları (en çok dört) */
  private breathOffs: number[] = []
  hasBreath = false
  /** içinde biri ya da bir sandık olan yüzler: çıkana dek boş. Her adımın başında konumlardan yeniden kurulur (saklanmaz) */
  readonly breathHold = new Set<number>()
  /** fünikülerler (FUNI): kabinler platforms'ta (axis 'n') */
  hasFuni = false
  /** halat köprüler, jimnastik çubukları, havuzlar ve devrilen sütunlar (contraptions.ts); haritada yoksa null */
  readonly duzenek: Duzenek | null
  /** spor sınavları: top, hedef, tabela, kapı (sports.ts); haritada yoksa null */
  readonly spor: Spor | null
  /** on şehrin mekanikleri (wonders.ts); haritada yoksa null */
  readonly harika: Harika | null
  /** on şehrin mekanikleri (marvels.ts); haritada yoksa null */
  readonly marvel: Marvel | null
  /** donduğu an oyuncunun içinde kalan donan su karoları: oyuncu çıkana dek su */
  readonly frostHold = new Set<number>()
  frostLast = -1
  /** zehirli su karoları (y * cols + x): fizikte öldüren su, çizimde yeşil */
  readonly poison = new Set<number>()

  spawn: { x: number; y: number }
  checkpointIndex = -1
  time = 0
  deaths = 0
  /**
   * Flow chain of the main player: `n` links so far, `kind` of the last move ('' when no chain), `t` seconds spent on
   * ground or in water since the last airborne link (the chain ends once it passes FLOW.grace). Mutated in place.
   */
  readonly flow: { n: number; kind: FlowKind; t: number } = { n: 0, kind: '', t: 0 }
  complete = false
  /** süre ilk hareketle başlar (madalya adaletli olsun) */
  started = false
  /** oyuncunun bu adımdan önceki ayak hizası (basma kuralı) */
  prevFeet = 0
  /** boss basışı düşüş yüksekliğini bu yer çekimiyle hesaplar (Ay ve Ağır kuralları) */
  get fallK() {
    return this.level.lowGravity ? MOON.gravity : this.level.heavy ? HEAVY.gravity : 1
  }
  private prevDown = false
  /** down is held this step (the talk bubble turns its page with it) */
  get downHeld() {
    return this.prevDown
  }
  /**
   * Co-op: ikinci oyuncu (eş). Aynı dünyayı paylaşır (toplananlar, düğmeler, bayraklar, boss ortak); düşen eş
   * partnerinin yanında doğar, dünya sıfırlanmaz. Yalnız oyuncu (player) düşünce bölüm bayraktan yeniden kurulur.
   */
  partner: Player | null = null
  /** co-op Kurtarma kuralı: düşen eş birkaç saniye balonda bekler, öbürü değerse kalkar (bayrağa dönülmez) */
  rescue = false
  downed: Downed | null = null
  /** co-op işaretleri: oyuncu başına en çok bir tane */
  pings: Ping[] = []
  /** her oyuncunun en son yerde durduğu nokta (balonun yeri) */
  private lastSafe: { x: number; y: number }[] = [{ x: 0, y: 0 }, { x: 0, y: 0 }]
  private partnerPrevDown = false
  windNow = 0
  nearSign = -1
  nearNpc = -1
  events: GameEvent[] = []

  constructor(level: LevelDef) {
    this.level = level
    const map = level.map
    this.rows = map.length
    this.cols = Math.max(...map.map((r) => r.length))
    this.tiles = new Uint8Array(this.cols * this.rows)
    let start = { x: 32, y: 32 }
    let exit: Box = { ...BOX_SHAPE, x: 0, y: 0, w: 0, h: 0 }
    let pickupIdx = 0
    let cpIdx = 0
    let signIdx = 0

    for (let ty = 0; ty < this.rows; ty++) {
      const row = map[ty]
      for (let tx = 0; tx < this.cols; tx++) {
        const ch = row[tx] ?? ' '
        const px = tx * T
        const py = ty * T
        switch (ch) {
          case '#':
            this.set(tx, ty, SOLID)
            break
          case '=':
            this.set(tx, ty, ONEWAY)
            break
          case '^':
            this.set(tx, ty, SPIKE_UP)
            break
          case 'v':
            this.set(tx, ty, SPIKE_DOWN)
            break
          case 'I':
            this.set(tx, ty, ICE)
            break
          case 'i':
            this.set(tx, ty, WET)
            break
          case '{':
            this.set(tx, ty, RHYTHM_A)
            this.hasRhythm = true
            break
          case '}':
            this.set(tx, ty, RHYTHM_B)
            this.hasRhythm = true
            break
          case 'p':
            this.crates.push({ x: px, y: py, w: T, h: T, vy: 0, ox: px, oy: py, sunk: 0, rx: px, ry: py })
            break
          case 'X':
            this.set(tx, ty, CRUMBLE)
            break
          case '~':
            this.set(tx, ty, WATER)
            break
          case 'L':
            this.set(tx, ty, ROPE)
            break
          case '`':
            // yangın merdiveni: merdivenler (sütundaki bitişik karolar) harita kurulunca toplanır
            this.set(tx, ty, LADDER)
            this.hasLadder = true
            break
          case 'R':
            this.set(tx, ty, CABLE)
            break
          case 'A':
            this.set(tx, ty, TIDE)
            this.hasTide = true
            break
          case 'Z':
            this.set(tx, ty, FROST)
            this.hasFrost = true
            break
          case 'û':
          case 'Û':
            this.set(tx, ty, ch === 'û' ? BREATH_L : BREATH_R)
            this.hasBreath = true
            break
          case 'â': {
            // terazinin kefesi: bitişik karolar tek kefe; kefeler harita kurulunca eşleşir (buildScales)
            if (row[tx - 1] === ch) break
            let n = 1
            while (row[tx + n] === ch) n++
            this.platforms.push({ x: px, y: py, w: n * T, h: 6, axis: 't', min: py, max: py, dir: 1, speed: 0, dx: 0, dy: 0 })
            this.hasScale = true
            break
          }
          case 'V':
            this.set(tx, ty, LIFT)
            this.hasLift = true
            break
          case ';':
            this.set(tx, ty, WATERFALL)
            this.hasFalls = true
            break
          case 'W':
          case 'y':
          case 'U':
          case '"':
            // suda yüzen düşmanların (ve havuz teyzesinin) karesi de derin sudur. Düşmanlar burada kurulur: switch'te
            // ikinci bir `case 'y'` hiç çalışmaz (ilk eşleşen kazanır; 24 Kasım 2026'ya dek Esoli ve pirana hiç doğmuyordu)
            this.set(tx, ty, SWIM)
            // Esoli (köpekbalığı): suda devriye, yüzeni görünce titreyip uyarır, sonra hamle yapar; ezilmez, kaçılır
            if (ch === 'y') this.enemies.push({ ...enemy('shark', px - 6, py + 2, 28, 12), timer: 1 })
            // pirana: kısa mesafede çevik gidip gelir; basılır ya da dash'le vurulur
            else if (ch === 'U') this.enemies.push({ ...enemy('piranha', px + 3, py + 4, 10, 8), phase: tx * 1.3 })
            // havuz teyzesi: suyun içinde durur, saatle sağa sola bakar
            else if (ch === '"') this.enemies.push({ ...enemy('aunt', px, py - 4, 16, 18), phase0: (tx * 0.71) % AUNT.turn })
            break
          case '>':
          case '<':
            this.set(tx, ty, TURRET)
            this.turrets.push({ tx, ty, dir: ch === '>' ? 1 : -1, timer: 0.6 + ((tx * 7 + ty * 3) % 10) / 10 })
            break
          case 'P':
            start = { x: px + (T - PW) / 2, y: py + T - PH }
            break
          case 'E':
            exit = { x: px, y: py - T, w: T, h: T * 2 }
            break
          case 'C':
            this.pickups.push({ x: px + 3, y: py + 3, w: 10, h: 10, index: pickupIdx++, taken: false })
            break
          case 'F':
            this.checkpoints.push({ x: px, y: py - T, w: T, h: T * 2, index: cpIdx++, active: false })
            break
          case 'S':
            this.springs.push({ x: px + 1, y: py + 8, w: 14, h: 8, squash: 0 })
            break
          case 'e':
            this.enemies.push(enemy('ground', px + 2, py + 6, 12, 10))
            break
          case 'f':
            this.enemies.push({ ...enemy('fly', px + 2, py + 4, 12, 8), phase: tx * 0.7 })
            break
          case 'h':
            this.enemies.push(enemy('hopper', px + 2, py + 6, 12, 10))
            break
          case 'c':
            this.enemies.push(enemy('charger', px + 1, py + 4, 14, 12))
            break
          case 'u':
            this.enemies.push({ ...enemy('bat', px + 2, py + 4, 12, 8), phase: tx * 0.9 })
            break
          case 'x':
            this.enemies.push(enemy('spiky', px + 2, py + 7, 12, 9))
            break
          case 'j':
            // Ordu saksağanı: dalda bekler, altından geçene dalar
            this.enemies.push({ ...enemy('magpie', px + 2, py + 6, 12, 9), timer: 0.4 })
            break
          case '*':
            this.crystals.push({ x: px + 3, y: py + 3, w: 10, h: 10, active: true, timer: 0 })
            break
          case 'T':
            this.nitros.push({ x: px + 3, y: py + 2, w: 10, h: 14, active: true, timer: 0 })
            break
          case 'K':
            this.keyBox = { x: px + 3, y: py + 3, w: 10, h: 10 }
            break
          case '1':
          case '2':
          case '3':
            this.portals.push({ x: px, y: py, w: T, h: T, to: -1, pair: Number(ch) })
            this.hasPortal = true
            break
          case '4':
            this.feathers.push({ x: px + 3, y: py + 2, w: 10, h: 12, active: true, timer: 0 })
            this.hasFeather = true
            break
          case '7':
          case '8':
            // yürüyen bant: fizikte taş; yönü ayrı tutulur (üstünde duranı updatePlayer taşır)
            this.set(tx, ty, SOLID)
            this.belts.set(ty * this.cols + tx, ch === '7' ? 1 : -1)
            this.hasBelt = true
            break
          case 'ı':
          case 'ğ': {
            // bambu yayı: karo bambunun tepesi; üstünde yalnız yukarıdan basılan sal (gövde boşluk). ı sağa, ğ sola fırlatır
            const dir: 1 | -1 = ch === 'ı' ? 1 : -1
            this.platforms.push({ x: px, y: py, w: T, h: 6, axis: 'k', min: 0, max: 0, dir, speed: 0, dx: 0, dy: 0, cx: px, cy: py, bend: 0, bt: 0, vt: 9 })
            this.hasBamboo = true
            break
          }
          case 'ü':
            // uçurtma ipi: karo tutamağın yeri; hattı satırın boyunca rüzgârın estiği yöne
            this.kites.push(this.makeKite(row, tx, ty))
            this.hasKite = true
            break
          case 'Ç': {
            // funicular cabin: adjacent cells in a row are one cabin; the line runs along a diagonal to the first `İ` (FUNI)
            if (row[tx - 1] === ch) break
            let n = 1
            while (row[tx + n] === ch) n++
            this.platforms.push(this.makeFunicular(map, tx, ty, n))
            this.hasFuni = true
            break
          }
          case 'Ş':
          case 'Ğ':
            // beam lamp: a solid block that shoots a beam along its row (Ş right, Ğ left)
            this.set(tx, ty, BEAM_LAMP)
            this.lamps.push({ tx, ty, dir: ch === 'Ş' ? 0 : 2 })
            this.hasBeam = true
            break
          case 'ñ':
          case 'Ñ':
            this.set(tx, ty, BEAM_MIRROR)
            this.mirrorAt.set(ty * this.cols + tx, this.mirrors.length)
            this.mirrors.push({ tx, ty, slash: ch === 'ñ', slash0: ch === 'ñ', turn: 0 })
            this.hasBeam = true
            break
          case 'Ü':
            this.set(tx, ty, BEAM_RECEIVER)
            this.receivers.push({ tx, ty })
            this.hasBeam = true
            break
          case 'Ä':
            this.set(tx, ty, BEAM_GATE)
            this.hasBeam = true
            break
          case 'á':
            this.echoPlates.push({ x: px + 1, y: py + 12, w: 14, h: 4, pressed: false, log: [[0, false]] })
            break
          case 'Á':
            this.set(tx, ty, ECHO_GATE)
            break
          case 'ó':
            this.set(tx, ty, MOUSE_HOLE)
            break
          case 'Ó':
            this.set(tx, ty, LEAF)
            break
          case 'ì':
          case 'Ì':
            this.set(tx, ty, ch === 'ì' ? MAGNET_RED : MAGNET_BLUE)
            this.hasMagnet = true
            break
          case 'ô':
            this.hourglasses.push({ x: px + 2, y: py + 2, w: 12, h: 12, active: true, timer: 0 })
            break
          case 'ê':
          case 'Ê':
            this.set(tx, ty, ch === 'ê' ? MEM_REAL : MEM_FAKE)
            this.hasMemory = true
            break
          case 'é':
          case 'É':
            this.set(tx, ty, ch === 'é' ? GUARD_A : GUARD_B)
            this.hasGuard = true
            break
          case 'Š':
            this.set(tx, ty, CHIME_GATE)
            this.hasChime = true
            break
          case 'ß':
          case 'ø':
            // çan ve pano: fizikte boşluk; taramadan sonra bulmacalara toplanır (buildChimes)
            this.hasChime = true
            break
          case 'ë':
            this.set(tx, ty, SEE_PLANK)
            break
          case 'ï':
          case 'Ï':
            // seesaw pivot; the plank cells beside it are collected after the scan
            this.set(tx, ty, SEE_PIVOT)
            this.seesaws.push({ px: tx, ty, halves: [[], []], state: ch === 'ï' ? 0 : 1, state0: ch === 'ï' ? 0 : 1, creak: 0, kick: 0 })
            this.hasSeesaw = true
            break
          case 'ö':
          case 'Ö': {
            // swinging rope: a column of identical cells is one rope; the top cell is the anchor (SWING)
            if (map[ty - 1]?.[tx] === ch) break
            let n = 1
            while (map[ty + n]?.[tx] === ch) n++
            const len = Math.min(SWING.maxLen, Math.max(SWING.minLen, n) - 1) * T
            const omega = Math.sqrt(SWING.grav / len)
            this.swings.push({ x: px + T / 2, y: py + 2, len, omega, phase: ch === 'Ö' ? Math.PI : 0, ang: 0, hx: 0, hy: 0, vx: 0, vy: 0 })
            this.hasSwing = true
            break
          }
          case 'ş':
            // vals pisti: fizikte taş; yönü saatten (üstünde duranı updatePlayer bant gibi taşır)
            this.set(tx, ty, SOLID)
            this.waltz.add(ty * this.cols + tx)
            this.hasWaltz = true
            break
          case 'ç': {
            // saat dişlisi: bitişik karolar tek dişli; karo boşluk kalır, dört tepsi göbeğin çevresinde döner
            if (row[tx - 1] === ch) break
            let n = 1
            while (row[tx + n] === ch) n++
            this.makeGear(tx, ty, n)
            break
          }
          case '0':
            this.realmGates.push({ x: px, y: py, w: T, h: T })
            this.hasRealm = true
            break
          case '(':
          case ')':
            this.set(tx, ty, ch === '(' ? REALM_SUN : REALM_SHADE)
            this.hasRealm = true
            break
          case '9':
            this.wings.push({ x: px + 2, y: py + 2, w: 12, h: 12, active: true, timer: 0 })
            this.hasWing = true
            break
          case '5':
            // hazine sandığı yerde durur (katı değil): anahtar taşıyan dokununca açılır
            this.chestBox = { x: px + 1, y: py + 4, w: 14, h: 12 }
            break
          case '6':
            this.set(tx, ty, BRIDGE)
            this.bridges.push(ty * this.cols + tx)
            this.hasBridge = true
            break
          case '$':
            this.stampBox = { x: px + 2, y: py + 2, w: 12, h: 12 }
            break
          case '!':
            this.charmBox = { x: px + 3, y: py + 3, w: 10, h: 10 }
            break
          case 'D':
            this.set(tx, ty, DOOR)
            break
          case '%':
            this.set(tx, ty, FAKE)
            break
          case '[':
            this.set(tx, ty, BLOCK_A)
            break
          case ']':
            this.set(tx, ty, BLOCK_B)
            break
          case 'G':
            this.set(tx, ty, BOSS_GATE)
            break
          case '@':
            this.warp = { x: px, y: py - T, w: T, h: T * 2 }
            break
          case '&':
            this.arrival = { x: px + (T - PW) / 2, y: py + T - PH }
            break
          case 'Q': {
            // arena sınırları: boss’un satırında | ya da duvara kadar
            const boost = (d: BossDef): BossDef => (level.bossBoost ? { ...d, tier: Math.max(d.tier, level.bossBoost.tier) as 1 | 2 | 3, speed: d.speed * level.bossBoost.speed, hp: d.hp + (level.bossBoost.hp ?? 0), bonus: level.bossBoost.hp || undefined } : d)
            const def = boost(BOSSES[level.bossOf ?? level.city])
            const stop = (c: string | undefined) => c === undefined || c === '|' || c === '#' || c === 'G'
            let l = tx - 1
            while (l >= 0 && !stop(row[l])) l--
            let r = tx + 1
            while (r < this.cols && !stop(row[r])) r++
            this.boss = makeBoss(def, px, (ty + 1) * T, (l + 1) * T, r * T - def.w)
            const deck = (map[ty - 2] ?? '').slice(l + 1, r)
            if (deck.includes('=')) this.boss.perch = [(l + 1 + deck.indexOf('=')) * T, (l + 2 + deck.lastIndexOf('=')) * T]
            if (level.bossOf2) {
              // ikinci boss arenanın öbür ucundan: birinin aynası
              const def2 = boost(BOSSES[level.bossOf2])
              this.boss2 = makeBoss(def2, (l + 1) * T + (r * T - def2.w) - px, (ty + 1) * T, (l + 1) * T, r * T - def2.w)
              this.boss2.dir = 1
              this.boss2.perch = this.boss.perch
            }
            break
          }
          case 'õ':
            this.set(tx, ty, SLACK)
            break
          case 'þ':
            this.set(tx, ty, PILLAR)
            break
          case 'Ð':
            this.set(tx, ty, SPORT_GATE)
            break
          case 'Ĭ':
            this.set(tx, ty, TWIN_GATE)
            break
          case 'Ō':
            this.crates.push({ x: px, y: py, w: T, h: T, vy: 0, ox: px, oy: py, sunk: 0, rx: px, ry: py, ice: true, vx: 0, hx: px, hy: py })
            break
          case 'Ŵ':
          case 'Ŋ': {
            if (row[tx - 1] === ch) break
            let n = 1
            while (row[tx + n] === ch) n++
            this.platforms.push(this.makePlatform(map, tx, ty, n, ch === 'Ŵ' ? 's' : 'l'))
            break
          }
          case 'œ':
            // sek sek karesi: yerde taş, havada tek yönlü tahta (tebeşir çizgisini sporDraw çizer)
            this.set(tx, ty, sekSolid(map, tx, ty) ? SOLID : ONEWAY)
            break
          case '_':
            this.plates.push({ x: px + 1, y: py + 12, w: 14, h: 4, pressed: false })
            break
          case '?':
            this.signs.push({ x: px, y: py, w: T, h: T, index: signIdx++ })
            break
          case 'n':
            this.npcs.push({ x: px, y: py, w: T, h: T, index: 0 })
            break
          case ',':
            // açılır köprü: köprüler (bitişik karolar) satır taranınca kurulur
            this.set(tx, ty, DRAWBRIDGE)
            this.hasDraw = true
            break
          case '-':
          case '/': {
            // binilen araç: kanal teknesi (-) ya da tramvay (/); bitişik karolar tek araç
            if (row[tx - 1] === ch) break
            let n = 1
            while (row[tx + n] === ch) n++
            const car = this.makeVehicle(row, tx, ty, n, ch === '-' ? 'boat' : 'tram')
            // tekne suyun en üst satırında yüzer: altı suysa aracın (ve hattın ucundaki ray sonunun) karoları da sudur
            for (const k of [...Array.from({ length: n }, (_, i) => tx + i), car.min / T - 1, (car.max + car.w) / T]) {
              if (k < 0 || k >= this.cols || (k !== tx && (k < tx || k >= tx + n) && row[k] !== '|')) continue
              const below = map[ty + 1]?.[k] ?? ''
              if (below === 'W') this.set(k, ty, SWIM)
              else if (below === '~') this.set(k, ty, WATER)
            }
            this.platforms.push(car)
            this.hasVehicle = true
            break
          }
          case '+':
            this.hasFloat = true
          // falls through
          case 'M':
          case 'N':
          case 'O':
          case 'B':
          case 'H':
          case 'J': {
            if (row[tx - 1] === ch) break // aynı platformun devamı
            let n = 1
            while (row[tx + n] === ch) n++
            const plat = this.makePlatform(map, tx, ty, n, ch === 'M' ? 'x' : ch === 'N' ? 'y' : ch === 'O' ? 'o' : ch === 'H' || ch === 'J' ? 'h' : ch === '+' ? 'f' : 'b')
            // yüzen ada suyun içinde yüzer: altındaki satır suysa adanın karoları da sudur (gölün yüzü adayla aynı satırda)
            if (ch === '+') for (let k = 0; k < n; k++) if ('W'.includes(map[ty + 1]?.[tx + k] ?? '')) this.set(tx + k, ty, SWIM)
            if (ch === 'J') {
              plat.dance = 'kocari'
              plat.min = plat.max - KOCARI.lift
            } else if (ch === 'H') plat.dance = 'horon'
            this.platforms.push(plat)
            break
          }
          case 'Y': {
            let d = ty + 1
            while (d < map.length && !'#I=X78ş'.includes(map[d][tx] ?? ' ')) d++
            this.hammers.push({ x: px, top: py, bottom: (d - 1) * T, offset: (tx * 0.37) % HAMMER_CYCLE })
            break
          }
          case 'a':
          case 'b':
          case 'd':
          case 'g':
          case 'k':
          case 'l':
          case 'o':
          case 'r':
          case 's':
          case 'm':
          case 't':
          case 'w':
          case 'z':
          case 'q':
            this.decor.push({ tx, ty, ch })
            if (ch === 'k') this.friends.push({ x: px - 2, y: py + 4, w: 20, h: 12, cool: 0 })
            break
          default:
            break
        }
      }
    }
    // satır satır tarandı; soldan sağa sırala (ipucu ve bayrak sırası buna bağlı)
    const byX = <A extends { x: number; y: number; index: number }>(arr: A[]) => {
      arr.sort((a, b) => a.x - b.x || a.y - b.y)
      arr.forEach((a, i) => (a.index = i))
    }
    byX(this.pickups)
    byX(this.checkpoints)
    byX(this.signs)
    byX(this.npcs)
    this.duzenek = buildDuzenek(map, this.cols)
    if (this.duzenek) {
      for (const k of this.duzenek.poolOf.keys()) this.tiles[k] = POOL
      this.platforms.push(...buildBuoys(this.duzenek, map, this.cols))
    }
    this.spor = buildSpor(map, this.cols)
    this.harika = buildHarika(map, this.cols)
    if (this.harika) for (const k of this.harika.walls.keys()) this.tiles[k] = PAINT_WALL
    this.marvel = buildMarvel(map, this.cols, (tx, ty) => this.isSolid(tx, ty))
    if (this.marvel) {
      for (const k of this.marvel.cells.keys()) this.tiles[k] = MARVEL
      this.platforms.push(...bowPlatforms(this.marvel))
    }
    if (this.hasSwing) this.updateSwings()
    if (this.hasSeesaw) this.buildSeesaws()
    if (this.hasScale) this.buildScales()
    if (this.hasBreath) this.buildBreaths()
    if (this.hasBeam) this.buildBeams()
    if (this.hasChime) this.buildChimes()
    this.stateGates = stateGates(map, T)
    this.echoGates = echoGates(map, this.echoPlates.map((q) => ({ tx: Math.floor(q.x / T), ty: Math.floor(q.y / T) })))
    this.hasHallerTiles = this.tiles.some((t) => t > ECHO_GATE && t <= MEM_FAKE)
    this.hasHaller = this.hasHallerTiles || this.stateGates.length + this.echoPlates.length + this.echoGates.length + this.hourglasses.length > 0
    for (const g of this.echoGates) for (const c of g.cells) this.echoOf.set(c.ty * this.cols + c.tx, g)
    this.start = start
    this.spawn = { ...start }
    this.exit = exit
    // derin suyun içine konan toplanabilir (hatıra, pul, nazar, anahtar) karosunu kuru boşluğa çevirmesin: çevresinin en az
    // ikisi yüzülen suysa o karo da sudur (hatıra derenin dibinde suyun içinde durur)
    for (const b of [...this.pickups, this.stampBox, this.charmBox, this.keyBox]) {
      if (!b) continue
      const tx = Math.floor((b.x + b.w / 2) / T)
      const ty = Math.floor((b.y + b.h / 2) / T)
      if (this.tile(tx, ty) !== EMPTY) continue
      const around = [this.raw(tx - 1, ty), this.raw(tx + 1, ty), this.raw(tx, ty - 1), this.raw(tx, ty + 1)]
      if (around.filter((t) => t === SWIM).length >= 2) this.set(tx, ty, SWIM)
      else if (around.filter((t) => t === TIDE).length >= 2) {
        this.set(tx, ty, TIDE)
        this.hasTide = true
      }
    }
    if (this.hasTide) this.buildTidePools()
    if (this.hasDraw) {
      // bir satırdaki bitişik açılır köprü karoları tek köprüdür: birlikte kalkar, birlikte iner (saat 0'da inik)
      for (let ty = 0; ty < this.rows; ty++)
        for (let tx = 0; tx < this.cols; tx++) {
          if (this.raw(tx, ty) !== DRAWBRIDGE || this.raw(tx - 1, ty) === DRAWBRIDGE) continue
          let x1 = tx
          while (this.raw(x1 + 1, ty) === DRAWBRIDGE) x1++
          for (let x = tx; x <= x1; x++) this.drawOf.set(ty * this.cols + x, this.drawSpans.length)
          this.drawSpans.push({ ty, x0: tx, x1, up: false, at: -1 })
        }
    }
    if (this.hasLadder) {
      // bir sütundaki bitişik yangın merdiveni karoları tek merdivendir; toplanık başlar
      for (let tx = 0; tx < this.cols; tx++)
        for (let ty = 0; ty < this.rows; ty++) {
          if (this.raw(tx, ty) !== LADDER || this.raw(tx, ty - 1) === LADDER) continue
          let y1 = ty
          while (this.raw(tx, y1 + 1) === LADDER) y1++
          for (let y = ty; y <= y1; y++) this.ladderOf.set(y * this.cols + tx, this.ladders.length)
          this.ladders.push({ tx, top: ty, bottom: y1, ext: Math.min(FIRE_ESCAPE.fold, y1 - ty + 1) * T, idle: 0, shake: 0 })
        }
    }
    if (this.hasPortal) {
      // aynı rakamdan tam iki kapı bir çifttir; tek kalan kapı ışınlamaz
      for (const d of PORTAL_PAIRS) {
        const ids = this.portals.flatMap((q, i) => (q.pair === Number(d) ? [i] : []))
        if (ids.length !== 2) continue
        this.portals[ids[0]].to = ids[1]
        this.portals[ids[1]].to = ids[0]
      }
    }
    if (level.poison) this.poisonPits()
    if (level.crumbleAll) this.crumbleSurfaces()
    this.player = this.freshPlayer(start.x, start.y)
    if (level.chaser) {
      this.buildChaseCalm()
      this.chaser = { x: 0, y: 0, px: 0, py: 0, facing: 1, state: 'wait', since: 0, arc: 0, gap: 9, growled: false, calm: false, trail: new Float32Array(CHASE.trail * 4), head: 0, count: 0 }
      this.resetChaser()
    }
  }

  /**
   * Zehirli şehirlerde iki yanı ve altı katı duvarla kapalı, üstü boş diken sırası zehirli suya döner. Yalnız çukurun
   * dibindeki dikenler değişir: düz yoldaki ya da tavandaki diken aynı kalır, haritanın ölçüleri değişmez.
   */
  private poisonPits() {
    const wall = (tx: number, ty: number) => {
      const t = this.tile(tx, ty)
      return t === SOLID || t === ICE || t === WET
    }
    for (let ty = 1; ty < this.rows - 1; ty++) {
      for (let tx = 1; tx < this.cols; tx++) {
        if (this.tile(tx, ty) !== SPIKE_UP || this.tile(tx - 1, ty) === SPIKE_UP) continue
        let end = tx
        while (this.tile(end + 1, ty) === SPIKE_UP) end++
        let closed = wall(tx - 1, ty) && wall(end + 1, ty)
        for (let x = tx; x <= end && closed; x++) closed = wall(x, ty + 1) && this.tile(x, ty - 1) === EMPTY
        if (!closed) continue
        for (let x = tx; x <= end; x++) {
          this.set(x, ty, WATER)
          this.poison.add(ty * this.cols + x)
        }
      }
    }
  }

  /**
   * Çöken Dünya: üstü boş her katı yüzey karosu çatlak taşa döner. Başlangıcın, bayrakların, çıkışın, meydan kapısının
   * ve varış yerinin iki karo çevresi ile boss arenası sağlam kalır: oyuncu doğduğu yerde düşmez, boss'u bekleyerek yener.
   */
  private crumbleSurfaces() {
    const safe: Array<{ x: number; y: number }> = [this.start, this.exit, ...this.checkpoints]
    if (this.warp) safe.push(this.warp)
    if (this.arrival) safe.push(this.arrival)
    const near = (tx: number, ty: number) => safe.some((b) => Math.abs(Math.floor(b.x / T) - tx) <= 2 && Math.abs(Math.floor(b.y / T) - ty) <= 3)
    const arena = (tx: number) => this.boss !== null && tx * T >= this.boss.min - 2 * T && tx * T <= this.boss.max + this.boss.w + 2 * T
    for (let ty = 1; ty < this.rows; ty++)
      for (let tx = 0; tx < this.cols; tx++) {
        if (this.tile(tx, ty) !== SOLID || this.tile(tx, ty - 1) !== EMPTY) continue
        if (near(tx, ty) || arena(tx)) continue
        this.set(tx, ty, CRUMBLE)
      }
  }

  /**
   * Saat dişlisi (GEAR): göbek karoların ortasında, satırın alt kenarında; dört tepsi 12, 3, 6, 9'dan başlar.
   */
  private makeGear(tx: number, ty: number, n: number) {
    const w = n * T
    const cx = tx * T + w / 2
    const cy = (ty + 1) * T
    this.gears.push({ cx, cy, r: GEAR.r, w, dir: 1 })
    for (let i = 0; i < 4; i++) {
      const a0 = (i * Math.PI) / 2
      const a = a0 - Math.PI / 2
      this.platforms.push({ x: cx + Math.cos(a) * GEAR.r - w / 2, y: cy + Math.sin(a) * GEAR.r, w, h: 6, axis: 'g', min: 0, max: 0, dir: 1, speed: 0, dx: 0, dy: 0, cx, cy, r: GEAR.r, a0 })
    }
    this.hasGear = true
  }

  private makePlatform(map: string[], tx: number, ty: number, n: number, axis: Platform['axis']): Platform {
    const w = n * T
    const x = tx * T
    const y = ty * T
    let min: number
    let max: number
    if (axis === 'o') {
      // merkez yerleştirilen yerde; 2 karo yarıçapla döner, komşular ters yönde
      const cx = x + w / 2
      const cy = y + 4
      const a0 = (tx % 2) * Math.PI
      const dir = tx % 4 < 2 ? 1 : -1
      const r = 2 * T
      return { x: cx + Math.cos(a0) * r - w / 2, y: cy + Math.sin(a0) * r, w, h: 6, axis, min: 0, max: 0, dir, speed: 1.35, dx: 0, dy: 0, cx, cy, r, a0 }
    }
    if (axis === 'h') {
      // horon: kol kola oyuncuların elleri; hepsi aynı ritimde zıplar
      return { x, y, w, h: 6, axis, min: y - HORON.lift, max: y, dir: 1, speed: 0, dx: 0, dy: 0 }
    }
    if (axis === 'f') {
      // yüzen ada: karonun üst kenarından 4 px aşağıda yüzer (su yüzüyle aynı hizada), basınca batar
      return { x, y: y + 4, w, h: 8, axis, min: y + 4, max: y + 4 + SINK.depth, dir: 1, speed: SINK.rate, dx: 0, dy: 0, under: 0 }
    }
    if (axis === 'b') {
      let u = ty - 1
      while (u >= 0 && map[u][tx] !== ':' && !'#X'.includes(map[u][tx])) u--
      // tavanla arasında oyuncuya yer kalsın
      min = Math.min(y, (u + 1) * T + (map[u]?.[tx] === ':' ? 0 : 2 * T))
      return { x, y, w, h: 6, axis, min, max: y, dir: 1, speed: 34, dx: 0, dy: 0 }
    }
    if (axis === 'l') {
      // dilek feneri: üstündeki `:` işaretine (yoksa FLAME.climb karo) dek yükselir
      let u = ty - 1
      while (u > ty - FLAME.climb && map[u]?.[tx] !== ':') u--
      return { x, y, w, h: 8, axis, min: Math.max(0, u) * T, max: y, dir: 1, speed: 0, dx: 0, dy: 0, vs: 0, vt: 0 }
    }
    if (axis === 'x' || axis === 's') {
      let l = tx - 1
      while (l >= 0 && map[ty][l] !== '|' && map[ty][l] !== '#') l--
      let r = tx + n
      while (r < map[ty].length && map[ty][r] !== '|' && map[ty][r] !== '#') r++
      min = (l + 1) * T
      max = r * T - w
    } else {
      let u = ty - 1
      while (u >= 0 && map[u][tx] !== ':' && map[u][tx] !== '#') u--
      let d = ty + 1
      while (d < map.length && map[d][tx] !== ':' && map[d][tx] !== '#') d++
      min = (u + 1) * T
      max = (d - 1) * T
    }
    if (axis === 's') return { x, y, w, h: 6, axis, min, max, dir: 1, speed: 0, dx: 0, dy: 0, home: x }
    return { x, y, w, h: 6, axis, min, max, dir: 1, speed: axis === 'x' ? 42 : 36, dx: 0, dy: 0 }
  }

  /**
   * Binilen aracın hattı: aracın satırında iki yana `|` ya da katı karoya dek. Araç uzun yana gider (eşitse sağa). Güverte: teknede su yüzünün 3 px üstü (su yüzü karonun 4 px altında), tramvayda sokağın 10 px üstü.
   */
  private makeVehicle(row: string, tx: number, ty: number, n: number, look: 'boat' | 'tram'): Platform {
    const w = n * T
    const x = tx * T
    const stop = (c: string | undefined) => c === undefined || VEHICLE_STOP.includes(c)
    let l = tx - 1
    while (l >= 0 && !stop(row[l])) l--
    let r = tx + n
    while (r < this.cols && !stop(row[r])) r++
    const min = (l + 1) * T
    const max = r * T - w
    const left = x - min
    const right = max - x
    const dir: 1 | -1 = right >= left ? 1 : -1
    const y = ty * T + (look === 'boat' ? 1 : 6)
    return { x, y, w, h: 6, axis: 'v', min, max, dir, speed: VEHICLE_SPEED[this.level.id] ?? VEHICLE.speed, dx: 0, dy: 0, look, home: x, vs: 0, vt: 0, vl: VEHICLE.lonely }
  }

  /**
   * Uçurtma (KITE): hattı tutamağın satırında, gideceği yöne durak karosuna (VEHICLE_STOP: `|`, duvar, öbür katı karolar) dek.
   * Yön haritanın rüzgârından; rüzgârsız haritada uzun yana (eşitse sağa).
   */
  private makeKite(row: string, tx: number, ty: number): Kite {
    const stop = (c: string | undefined) => c === undefined || VEHICLE_STOP.includes(c)
    const run = (d: 1 | -1) => {
      let n = 0
      while (n < KITE.maxRun && !stop(row[tx + d * (n + 1)])) n++
      return n
    }
    const right = run(1)
    const left = run(-1)
    const wind = this.level.wind ?? 0
    const dir: 1 | -1 = wind > 0 ? 1 : wind < 0 ? -1 : right >= left ? 1 : -1
    const home = tx * T + T / 2
    const y0 = ty * T + 2
    return { home, end: home + dir * (dir > 0 ? right : left) * T, y0, dir, x: home, y: y0, v: 0, s: 0, lonely: KITE.lonely }
  }

  /**
   * Funicular (FUNI): the deck sits on the bottom edge of the cabin cell; the line runs along the first diagonal (up-right, up-left,
   * down-right, down-left) that reaches an `İ` cell before a solid tile or `maxRun` cells. No `İ` found: a parked, inert cabin.
   */
  private makeFunicular(map: string[], tx: number, ty: number, n: number): Platform {
    const stop = (c: string | undefined) => c === undefined || VEHICLE_STOP.includes(c)
    let dir: 1 | -1 = 1
    let rise: 1 | -1 = -1
    let steps = 0
    search: for (const [dx, dy] of [[1, -1], [-1, -1], [1, 1], [-1, 1]] as const) {
      for (let k = 1; k <= FUNI.maxRun; k++) {
        // the origin is the cabin's trailing cell (left cell going right, right cell going left): mirror-symmetric
        const c = map[ty + dy * k]?.[(dx > 0 ? tx : tx + n - 1) + dx * k]
        if (c === 'İ') {
          dir = dx
          rise = dy
          steps = k
          break search
        }
        if (stop(c)) break
      }
    }
    const x = tx * T
    const y = (ty + 1) * T
    const run = steps * T
    const far = x + dir * run
    return { x, y, w: n * T, h: 6, axis: 'n', min: Math.min(x, far), max: Math.max(x, far), dir, speed: FUNI.speed, dx: 0, dy: 0, home: x, hy: y, rise, run, vs: 0, vt: 0, vl: FUNI.lonely }
  }

  /** Funicular step (FUNI): waits at home, leaves `board` s after someone boards (the count resets if they step off), rests at the end, returns when empty. */
  private updateFuni(pl: Platform, dt: number) {
    const p = this.player
    const ridden = this.ridden(pl)
    pl.vl = ridden ? 0 : Math.min(FUNI.lonely, pl.vl! + dt)
    const run = pl.run!
    let s = Math.abs(pl.x - pl.home!)
    const mid = pl.x + pl.w / 2
    switch (pl.vs) {
      case 0:
        if (ridden && run > 0) {
          pl.vs = 1
          pl.vt = FUNI.board
          this.events.push({ type: 'funiBell', x: mid, y: pl.y })
        }
        break
      case 1:
        if (!ridden) {
          pl.vs = 0
          pl.vt = 0
        } else {
          pl.vt = Math.max(0, pl.vt! - dt)
          if (pl.vt <= 0) {
            pl.vs = 2
            this.events.push({ type: 'funiGo', x: mid, y: pl.y })
          }
        }
        break
      case 2:
        s = Math.min(run, s + FUNI.speed * dt)
        if (s >= run) {
          pl.vs = 3
          pl.vt = FUNI.rest
        } else if (pl.vl >= FUNI.lonely) pl.vs = 4
        break
      case 3:
        pl.vt = Math.max(0, pl.vt! - dt)
        if (pl.vt <= 0 && pl.vl >= FUNI.lonely) pl.vs = 4
        break
      case 4:
        s = Math.max(0, s - FUNI.back * dt)
        if (s <= 0) pl.vs = 0
        break
    }
    const nx = pl.home! + pl.dir * s
    const ny = pl.hy! + pl.rise! * s
    pl.dx = nx - pl.x
    pl.dy = ny - pl.y
    pl.x = nx
    pl.y = ny
    if (!p.dead && p.onPlatform === pl) {
      if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
      // nobody is crushed: a ceiling in the cabin's path drops the rider
      if (this.boxHitsSolid(p.x, pl.y - p.h, p.w, p.h)) {
        p.onPlatform = null
        p.grounded = false
      } else p.y = pl.y - p.h
    }
  }

  /** Terazi (SCALE): aynı satırdaki kefeleri eşler, iki kefenin gidebileceği yolu ölçer */
  private buildScales() {
    const ids = this.platforms.flatMap((pl, i) => (pl.axis === 't' ? [i] : []))
    ids.sort((i, j) => this.platforms[i].y - this.platforms[j].y || this.platforms[i].x - this.platforms[j].x)
    const open = (tx: number, ty: number) => {
      const t = this.raw(tx, ty)
      return t === EMPTY || t === ONEWAY || t === ROPE || t === CABLE || t === LADDER || t === LIFT || t === WATERFALL
    }
    /** kefenin gidebileceği yol (px): aşağı (altındaki ilk dolu karoya değene dek) ve yukarı (tavanla arasında bir gövde kalana dek) */
    const room = (pl: Platform): [number, number] => {
      const row = pl.y / T
      let down: number = SCALE.travel
      let up: number = SCALE.travel
      for (let tx = pl.x / T; tx < (pl.x + pl.w) / T; tx++) {
        for (let k = 1; k * T - pl.h < down && row + k < this.rows; k++) if (!open(tx, row + k)) down = k * T - pl.h
        for (let k = 1; (k - 1) * T < up + T && row - k >= 0; k++) if (!open(tx, row - k)) up = Math.max(0, Math.min(up, (k - 2) * T))
      }
      return [down, up]
    }
    for (let i = 0; i + 1 < ids.length; i++) {
      const [a, b] = [this.platforms[ids[i]], this.platforms[ids[i + 1]]]
      if (a.y !== b.y || Math.abs(a.x - b.x) - (a.x < b.x ? a.w : b.w) > SCALE.reach * T) continue
      const [da, ua] = room(a)
      const [db, ub] = room(b)
      const [max, up] = [Math.min(da, ub), Math.min(db, ua)]
      a.min = a.y - up
      a.max = a.y + max
      b.min = b.y - max
      b.max = b.y + up
      this.scales.push({ a: ids[i], b: ids[i + 1], y0: a.y, d: 0, min: -up, max, beam: a.y - Math.max(max, up) - 2.6 * T })
      i++
    }
  }

  /** Terazi (SCALE): yükü olan kefe iner, eşi çıkar; yük yokken (ya da eşitken) denge. Yükselen kefe yolcuyu tavana sıkıştırmaz: durur. */
  private updateScales(dt: number) {
    const load = (pl: Platform, b: Player | null) => (b && !b.dead && b.grounded && b.onPlatform === pl ? 1 : 0)
    for (const s of this.scales) {
      const pans = [this.platforms[s.a], this.platforms[s.b]]
      const net = Math.sign(load(pans[0], this.player) + load(pans[0], this.partner) - load(pans[1], this.player) - load(pans[1], this.partner))
      let d = s.d
      if (net > 0) d = Math.min(s.max, d + SCALE.sink * dt)
      else if (net < 0) d = Math.max(s.min, d - SCALE.sink * dt)
      else d = d > 0 ? Math.max(0, d - SCALE.back * dt) : Math.min(0, d + SCALE.back * dt)
      const blocked = pans.some((pl, i) => {
        const ny = s.y0 + (i === 0 ? d : -d)
        return ny < pl.y && [this.player, this.partner].some((b) => b && load(pl, b) && this.boxHitsSolid(b.x, ny - b.h, b.w, b.h))
      })
      if (blocked) d = s.d
      const heavy = net > 0 ? pans[0] : pans[1]
      const left = (v: number) => (net > 0 ? s.max - v : v - s.min)
      if (net !== 0 && d !== s.d) {
        if (left(s.d) > SCALE.creak && left(d) <= SCALE.creak) this.events.push({ type: 'scaleCreak', x: heavy.x + heavy.w / 2, y: heavy.y })
        if (left(d) === 0) this.events.push({ type: 'scaleStop', x: heavy.x + heavy.w / 2, y: heavy.y })
      }
      s.d = d
      pans.forEach((pl, i) => {
        const ny = s.y0 + (i === 0 ? d : -d)
        pl.dy = ny - pl.y
        pl.y = ny
        const p = this.player
        if (p.dead || p.onPlatform !== pl) return
        // kefe inerken yarısı kenardaki taşın üstünde duran yolcu taşta kalır
        if (this.boxHitsSolid(p.x, pl.y - p.h, p.w, p.h)) p.onPlatform = null
        else p.y = pl.y - p.h
      })
    }
  }

  /** Nefes bacası (BREATH): her yüzün faz kayması sol yüzün sütunundan; eşi olmayan yüz kendi sütunundan */
  private buildBreaths() {
    const put = (tx: number, ty: number, col: number) => this.breaths.set(ty * this.cols + tx, ((col % 4) * BREATH.half) / 2)
    for (let ty = 0; ty < this.rows; ty++)
      for (let tx = 0; tx < this.cols; tx++) {
        const t = this.raw(tx, ty)
        if (t === BREATH_R && !this.breaths.has(ty * this.cols + tx)) put(tx, ty, tx)
        if (t !== BREATH_L) continue
        let r = tx + 1
        while (r - tx <= BREATH.span && this.raw(r, ty) !== BREATH_R && this.raw(r, ty) !== BREATH_L) r++
        const pair = this.raw(r, ty) === BREATH_R
        put(tx, ty, tx)
        if (pair) put(r, ty, tx)
      }
    this.breathOffs = [...new Set(this.breaths.values())]
  }

  /** nefes yüzü şu an kapalı (dışarı çıkmış) mı; içinde biri olsa da saatin dediği */
  breathShut(tx: number, ty: number): boolean {
    return breathPhase(this.clock, this.breaths.get(ty * this.cols + tx) ?? 0).shut
  }

  /**
   * Nefes bacası: içinde gövde ya da sandık olan yüzler boş tutulur (kapanan da, bayraktan içinde doğulan da) ve kapalıyken gövdeyi
   * bacanın ortasına iter. Kapanmadan `warn` saniye önce ve açılınca yakındaki oyuncuya ses.
   */
  private updateBreath(clock0: number) {
    const hold = this.breathHold
    hold.clear()
    const dt = this.clock - clock0
    const cover = (b: Box, body: boolean) => {
      let push = 0
      for (let ty = Math.floor(b.y / T); ty <= Math.floor((b.y + b.h - 0.001) / T); ty++)
        for (let tx = Math.floor(b.x / T); tx <= Math.floor((b.x + b.w - 0.001) / T); tx++) {
          // haritanın üstünde duvar göğe uzanır: ilk satırın yüzü tutulur
          const row = Math.max(0, ty)
          const t = this.raw(tx, row)
          if (t !== BREATH_L && t !== BREATH_R) continue
          hold.add(row * this.cols + tx)
          if (this.breathShut(tx, row)) push = t === BREATH_L ? 1 : -1
        }
      if (body && push) {
        const nx = b.x + push * BREATH.push * dt
        if (!this.boxHitsSolid(nx, b.y, b.w, b.h)) b.x = nx
      }
    }
    if (!this.player.dead) cover(this.player, true)
    if (this.partner && !this.partner.dead) cover(this.partner, true)
    for (const c of this.crates) if (c.sunk <= 0) cover(c, false)
    for (const off of this.breathOffs) {
      const a = breathPhase(clock0, off)
      const b = breathPhase(this.clock, off)
      const closing = !b.shut && a.left > BREATH.warn && b.left <= BREATH.warn
      if ((closing || (a.shut && !b.shut)) && this.breathNear(off)) this.events.push({ type: closing ? 'breathIn' : 'breathOut' })
    }
  }

  /** oyuncunun 12 karo yanında, 9 karo dikeyinde bu fazda nefes yüzü var mı */
  private breathNear(off: number): boolean {
    const cx = this.player.x / T
    const cy = this.player.y / T
    for (const [k, o] of this.breaths) if (o === off && Math.abs((k % this.cols) - cx) <= 12 && Math.abs(Math.floor(k / this.cols) - cy) <= 9) return true
    return false
  }

  /** Seesaws: collect the plank cells on both sides of every pivot and reserve the empty cell above each (its high surface). */
  private buildSeesaws() {
    this.cpSee = this.seesaws.map((q) => q.state)
    for (let i = 0; i < this.seesaws.length; i++) {
      const see = this.seesaws[i]
      for (const half of [0, 1] as const) {
        const dir = half === 0 ? -1 : 1
        for (let n = 1; n <= SEESAW.maxHalf; n++) {
          const tx = see.px + dir * n
          if (this.raw(tx, see.ty) !== SEE_PLANK || this.seeOf.has(see.ty * this.cols + tx)) break
          see.halves[half].push(tx)
          this.seeOf.set(see.ty * this.cols + tx, [i, half])
          // the cell above is the high surface: reserved, must be empty in the map
          if (see.ty > 0 && this.raw(tx, see.ty - 1) === EMPTY) {
            this.set(tx, see.ty - 1, SEE_RAISED)
            this.seeOf.set((see.ty - 1) * this.cols + tx, [i, half])
          }
        }
      }
    }
  }

  /** is this seesaw half the low one */
  private seeLow(i: number, half: 0 | 1) {
    return this.seesaws[i].state === half
  }

  /** the surface row of a seesaw half right now: the written row when low, one above when high */
  private seeSurface(i: number, half: 0 | 1) {
    const see = this.seesaws[i]
    return see.state === half ? see.ty : see.ty - 1
  }

  /** seesaw half under the feet at pixel point (x, bottom), as seesaw * 2 + half; -1 when not standing on one */
  seeUnder(x: number, bottom: number): number {
    const tx = Math.floor(x / T)
    const ty = Math.floor((bottom + 0.5) / T)
    const e = this.seeOf.get(ty * this.cols + tx)
    if (!e || this.seeSurface(e[0], e[1]) !== ty) return -1
    return e[0] * 2 + e[1]
  }

  /**
   * Tip a seesaw so that `half` becomes the low one. Whoever stands on the rising half is lifted one tile (hard: players are
   * thrown up). Returns false (nothing changes) when someone could not be lifted without entering a solid.
   */
  private seeTip(i: number, half: 0 | 1, hard: boolean, lander: Player | null): boolean {
    const see = this.seesaws[i]
    if (see.state === half) return false
    const rising = (half === 0 ? 1 : 0) as 0 | 1
    const risers: Array<Player | Crate> = []
    for (const b of [this.player, this.partner]) {
      if (b && !b.dead && b.grounded && this.seeUnder(b.x + b.w / 2, b.y + b.h) === i * 2 + rising) risers.push(b)
    }
    for (const c of this.crates) if (c.sunk <= 0 && c.vy === 0 && this.seeUnder(c.x + c.w / 2, c.y + c.h) === i * 2 + rising) risers.push(c)
    for (const b of risers) if (this.boxHitsSolid(b.x, b.y - T, b.w, b.h)) return false
    see.state = half
    see.creak = 0
    see.kick = 0.4
    for (const b of risers) {
      b.y -= T
      if (hard && 'facing' in b) {
        b.vy = -SEESAW.popY
        b.grounded = false
        b.coyote = 0
        b.fling = SEESAW.keep
      }
    }
    if (hard && lander) {
      // the lander is thrown toward the far end
      lander.vx = (half === 0 ? 1 : -1) * SEESAW.launchX
      lander.vy = -SEESAW.launchY
      lander.fling = SEESAW.keep
      lander.grounded = false
      lander.coyote = 0
      lander.canDash = true
      lander.seeOn = -1
      lander.seeSkip = i * 2 + rising
    }
    this.events.push({ type: 'seesaw', x: see.px * T + T / 2, y: see.ty * T, hard })
    return true
  }

  /**
   * Per body, after its step: remember which seesaw half it stands on and queue a hard landing on a high half (fall speed of
   * the airborne steps before touching down >= SEESAW.hard).
   */
  private seeBody(p: Player) {
    if (p.dead) {
      p.seeOn = -1
      return
    }
    const on = p.grounded && !p.hang && !p.swim ? this.seeUnder(p.x + p.w / 2, p.y + p.h) : -1
    if (on >= 0 && p.seeOn !== on) {
      const i = on >> 1
      const half = (on & 1) as 0 | 1
      if (!this.seeLow(i, half) && p.seeFall >= SEESAW.hard && p.seeSkip !== on) this.seeHits.push([i, half, p])
    }
    if (p.grounded) p.seeSkip = -1
    p.seeOn = on
    p.seeFall = p.grounded ? 0 : Math.max(p.vy, 0)
  }

  /** Seesaws, once per step after the bodies: queued hard landings tip at once, weight standing on a high half creaks and tips. */
  private updateSeesaws(dt: number) {
    for (const [i, half, who] of this.seeHits) this.seeTip(i, half, true, who)
    this.seeHits.length = 0
    for (let i = 0; i < this.seesaws.length; i++) {
      const see = this.seesaws[i]
      if (see.kick > 0) see.kick = Math.max(0, see.kick - dt)
      const high = (see.state === 0 ? 1 : 0) as 0 | 1
      const low = see.state
      let load = false
      for (const b of [this.player, this.partner]) if (b && !b.dead && b.grounded && this.seeUnder(b.x + b.w / 2, b.y + b.h) === i * 2 + high) load = true
      let heavy = false
      for (const c of this.crates) {
        if (c.sunk > 0 || c.vy !== 0) continue
        const u = this.seeUnder(c.x + c.w / 2, c.y + c.h)
        if (u === i * 2 + high) load = true
        else if (u === i * 2 + low) heavy = true
      }
      if (!load || heavy) {
        see.creak = 0
        continue
      }
      if (see.creak === 0) this.events.push({ type: 'seesawCreak', x: see.px * T + T / 2, y: see.ty * T })
      see.creak += dt
      if (see.creak >= SEESAW.creak) {
        if (!this.seeTip(i, high, false, null)) see.creak = SEESAW.creak
      }
    }
  }

  /** a crate that touched down on a seesaw half at fall speed `vy`: queue the hard landing when it is the high half */
  private seeCrate(c: Crate, vy: number) {
    if (vy < SEESAW.hard) return
    const u = this.seeUnder(c.x + c.w / 2, c.y + c.h)
    if (u < 0) return
    const i = u >> 1
    const half = (u & 1) as 0 | 1
    if (!this.seeLow(i, half)) this.seeHits.push([i, half, null])
  }

  /**
   * Beams: gate groups by nearest receiver, then the first trace. Receivers and gates are matched once here; mirrors turn later.
   */
  private buildBeams() {
    this.receivers.sort((a, b) => a.tx - b.tx || a.ty - b.ty)
    this.lit = this.receivers.map(() => false)
    this.gateOpen = this.receivers.map(() => false)
    this.gateCells.length = 0
    for (let r = 0; r < this.receivers.length; r++) this.gateCells.push([])
    for (let ty = 0; ty < this.rows; ty++)
      for (let tx = 0; tx < this.cols; tx++) {
        if (this.tiles[ty * this.cols + tx] !== BEAM_GATE) continue
        let best = -1
        let bestD = Infinity
        this.receivers.forEach((q, r) => {
          const d = Math.abs(q.tx - tx) + Math.abs(q.ty - ty)
          if (d < bestD) {
            bestD = d
            best = r
          }
        })
        if (best < 0) continue
        this.gateOf.set(ty * this.cols + tx, best)
        this.gateCells[best].push(ty * this.cols + tx)
      }
    this.cpMirrors = this.mirrors.map((m) => m.slash)
    this.traceBeams()
  }

  /** is the beam stopped by this raw tile */
  private beamOpaque(t: number) {
    return t === SOLID || t === ICE || t === WET || t === DOOR || t === BOSS_GATE || t === TURRET || t === BEAM_LAMP || t === SEE_PIVOT
  }

  /** Trace every lamp's beam (precomputed path: run again only when a mirror turns); updates `lit` and the gate groups. */
  traceBeams() {
    this.beams.length = 0
    const lit = this.receivers.map(() => false)
    const DX = [1, 0, -1, 0]
    const DY = [0, 1, 0, -1]
    for (const lamp of this.lamps) {
      let dir: number = lamp.dir
      let tx = lamp.tx
      let ty = lamp.ty
      const path: BeamPath = [tx * T + T / 2 + DX[dir] * (T / 2), ty * T + T / 2 + DY[dir] * (T / 2)]
      for (let n = 0; n < BEAM.maxLen; n++) {
        tx += DX[dir]
        ty += DY[dir]
        if (tx < 0 || tx >= this.cols || ty < 0 || ty >= this.rows) {
          path.push(tx * T + T / 2 - DX[dir] * (T / 2), ty * T + T / 2 - DY[dir] * (T / 2))
          break
        }
        const t = this.tiles[ty * this.cols + tx]
        if (t === BEAM_MIRROR) {
          const m = this.mirrors[this.mirrorAt.get(ty * this.cols + tx)!]
          path.push(tx * T + T / 2, ty * T + T / 2)
          dir = m.slash ? 3 - dir : dir ^ 1
          continue
        }
        if (t === BEAM_RECEIVER) {
          path.push(tx * T + T / 2 - DX[dir] * (T / 2), ty * T + T / 2 - DY[dir] * (T / 2))
          const r = this.receivers.findIndex((q) => q.tx === tx && q.ty === ty)
          if (r >= 0) lit[r] = true
          break
        }
        if (this.beamOpaque(t)) {
          path.push(tx * T + T / 2 - DX[dir] * (T / 2), ty * T + T / 2 - DY[dir] * (T / 2))
          break
        }
        if (n === BEAM.maxLen - 1) path.push(tx * T + T / 2, ty * T + T / 2)
      }
      this.beams.push(path)
    }
    this.lit = lit
    this.settleGates()
  }

  /** open the gates of lit receivers; a dark receiver's gates close only when nobody (player, partner, crate) stands in them */
  private settleGates() {
    for (let r = 0; r < this.receivers.length; r++) {
      const was = this.gateOpen[r]
      let open = this.lit[r]
      if (!open && was) {
        for (const k of this.gateCells[r]) {
          const box = { x: (k % this.cols) * T, y: Math.floor(k / this.cols) * T, w: T, h: T }
          if ([this.player, this.partner].some((b) => b && !b.dead && overlap(b, box)) || this.crates.some((c) => c.sunk <= 0 && overlap(c, box))) {
            open = true
            break
          }
        }
      }
      this.gateOpen[r] = open
      if (open !== was) this.events.push({ type: open ? 'beamOn' : 'beamOff', x: this.receivers[r].tx * T + T / 2, y: this.receivers[r].ty * T + T / 2 })
    }
  }

  /** back to the written state (fresh: also forget the flag copy) or to the states at the last flag */
  private resetBeamSee(fresh: boolean) {
    if (this.hasBeam) {
      this.mirrors.forEach((m, i) => {
        m.slash = fresh ? m.slash0 : (this.cpMirrors[i] ?? m.slash0)
        m.turn = 0
      })
      if (fresh) this.cpMirrors = this.mirrors.map((m) => m.slash)
      this.gateOpen = this.receivers.map(() => false)
      this.traceBeams()
    }
    if (this.hasSeesaw) {
      this.seesaws.forEach((q, i) => {
        q.state = fresh ? q.state0 : (this.cpSee[i] ?? q.state0)
        q.creak = 0
        q.kick = 0
      })
      if (fresh) this.cpSee = this.seesaws.map((q) => q.state)
      this.seeHits.length = 0
    }
  }

  /** Per body, after its step: landing on a new mirror turns it. */
  private beamBody(p: Player) {
    let on = -1
    if (!p.dead && p.grounded && !p.hang && !p.swim) {
      const ty = Math.floor((p.y + p.h + 0.5) / T)
      const at = (x: number) => this.mirrorAt.get(ty * this.cols + Math.floor(x / T)) ?? -1
      const feet = [at(p.x + 0.5), at(p.x + p.w - 0.5)]
      on = at(p.x + p.w / 2)
      // aynanın ucunda duran gövdenin ortası boştadır: taşıyan yine aynadır, o da sayılır (elle oynandı: basıp dönmeyen ayna)
      const mid = Math.floor((p.x + p.w / 2) / T)
      if (on < 0 && !this.isSolid(mid, ty) && this.tile(mid, ty) !== ONEWAY) on = Math.max(...feet)
      // ortası yan taşa geçse de ayağı aynadayken aynı basış sürer: yandaki çatlak taş kırılınca ayna kendiliğinden bir daha dönmesin
      if (on < 0 && feet.includes(p.mirrorOn)) on = p.mirrorOn
    }
    if (on >= 0 && p.mirrorOn !== on) this.turnMirror(on)
    p.mirrorOn = on
  }

  turnMirror(i: number) {
    const m = this.mirrors[i]
    m.slash = !m.slash
    m.turn = 1
    this.events.push({ type: 'beamTurn', x: m.tx * T + T / 2, y: m.ty * T + T / 2 })
    this.traceBeams()
  }

  /** Zıplayış: nöbet taşlarının katı takımı değişir (GUARD_A). Katılaşan karoda kalan gövde (oyuncu, eş, sandık) çıkana dek karo boştur. */
  private guardFlip() {
    if (!this.hasGuard) return
    if (this.flip) {
      // ters yürüyenin zıplayışı adımın sonunda, haritanın kendi yönünde sayılır
      this.flipJumped = true
      return
    }
    this.guardB = !this.guardB
    this.guardAt = this.clock
    // bütün gövdeler hemen korunur: eş aynı karede yürürse katılaşan taş onu yana itmesin
    for (const b of this.guardBodies()) this.holdGuard(b)
    const cx = Math.floor((this.player.x + PW / 2) / T)
    const cy = Math.floor(this.player.y / T)
    for (let ty = cy - 9; ty <= cy + 9; ty++)
      for (let tx = cx - 14; tx <= cx + 14; tx++) {
        const t = this.raw(tx, ty)
        if (t === GUARD_A || t === GUARD_B) {
          this.events.push({ type: 'guardFlip', b: this.guardB })
          return
        }
      }
  }

  private holdGuard(b: Box) {
    const on = this.guardB ? GUARD_B : GUARD_A
    for (let ty = Math.floor(b.y / T); ty <= Math.floor((b.y + b.h - 0.001) / T); ty++)
      for (let tx = Math.floor(b.x / T); tx <= Math.floor((b.x + b.w - 0.001) / T); tx++) {
        // a column that reaches the top row goes on into the open sky (see `tile`)
        const row = Math.max(0, ty)
        if (this.raw(tx, row) === on) this.guardHold.add(row * this.cols + tx)
      }
  }

  private guardBodies(): Box[] {
    return [...this.bodies(), ...this.crates]
  }

  private updateGuardHold() {
    const bodies = this.guardBodies()
    for (const k of this.guardHold) {
      const row = Math.floor(k / this.cols)
      const up = row ? 0 : SKY_ROWS * T
      const cell = { x: (k % this.cols) * T, y: row * T - up, w: T, h: T + up }
      if (!bodies.some((b) => overlap(b, cell))) this.guardHold.delete(k)
    }
  }

  private buildChimes() {
    /** (tx, ty)den `dir` yönünde ilk durulan taşa dek boş karo sayısı + 1; `max` içinde yoksa 0 (yalnız çizim) */
    const reachTo = (tx: number, ty: number, dir: 1 | -1, max: number) => {
      for (let n = 1; n <= max; n++) if ([SOLID, ICE, WET, ONEWAY].includes(this.raw(tx, ty + dir * n))) return n
      return 0
    }
    chimeGroups(this.level.map).forEach((g, i) => {
      const bells = g.bells.map((c, kind) => this.chimeBells.push({ ...c, puzzle: i, kind, ring: 0, wrong: false, cord: Math.max(0, reachTo(c.tx, c.ty, -1, 8) - 1) }) - 1)
      for (const c of g.gates) this.chimeGateOf.set(c.ty * this.cols + c.tx, i)
      this.chimes.push({ x0: g.x0, x1: g.x1, ty: g.ty, bells, gates: g.gates, order: g.order, progress: 0, solved: false, openAt: -9, feet: reachTo(Math.floor((g.x0 + g.x1) / 2), g.ty, 1, 6) })
    })
  }

  /** Gövde başına, adımın sonunda: yeni değilen çan çalar. Çanın karesinden 2 px çıkmadan aynı (ya da bitişik) çan yeniden sayılmaz. */
  private chimeBody(p: Player) {
    const body = reach(p)
    const at = (b: ChimeBell, pad: number) => overlap(body, { x: b.tx * T - pad, y: b.ty * T - pad, w: T + pad * 2, h: T + pad * 2 })
    if (p.chimeOn >= 0) {
      if (!p.dead && at(this.chimeBells[p.chimeOn], 2)) return
      p.chimeOn = -1
    }
    if (p.dead) return
    const i = this.chimeBells.findIndex((b) => at(b, -2))
    if (i < 0) return
    p.chimeOn = i
    this.ringChime(i)
  }

  /**
   * Çan çaldı: sıradaki çansa ilerler, sıranın dışındaysa ilerleme sıfırlanır. Zaten yanan çan (doğru çalınmış ya da bulmaca çözülmüş)
   * yalnız çınlar: altından zıplayıp aynı çanın içinden geri düşen cezalanmaz.
   */
  ringChime(i: number) {
    const b = this.chimeBells[i]
    const g = this.chimes[b.puzzle]
    const x = b.tx * T + T / 2
    const y = b.ty * T + T / 2
    b.ring = 1
    b.wrong = false
    if (g.solved || g.order.indexOf(b.kind) < g.progress) this.events.push({ type: 'chimeHit', x, y, kind: b.kind, again: true })
    else if (g.order[g.progress] === b.kind) {
      g.progress++
      this.events.push({ type: 'chimeHit', x, y, kind: b.kind, again: false })
      if (g.progress === g.order.length) {
        g.solved = true
        g.openAt = this.clock
        const c = g.gates[Math.floor(g.gates.length / 2)]
        this.events.push({ type: 'chimeOpen', x: c ? c.tx * T + T / 2 : x, y: c ? c.ty * T + T / 2 : y })
      }
    } else {
      g.progress = 0
      b.wrong = true
      this.events.push({ type: 'chimeWrong', x, y })
    }
  }

  /** doğuş ve meydan kapısı: nöbet A'dan başlar, yarım kalan çan dizisi sıfırlanır; çözülmüş çan kapısı açık kalır */
  private resetGuardChime() {
    this.guardB = false
    this.guardHold.clear()
    for (const g of this.chimes) if (!g.solved) g.progress = 0
    for (const b of this.chimeBells) b.ring = 0
  }

  /** doğuş ve meydan kapısı: yankı susar, dünya yeniden akar, kum saatleri dolar */
  private resetEcho() {
    for (const q of this.echoPlates) Object.assign(q, { pressed: false, log: [[this.clock, false]] })
    for (const g of this.echoGates) Object.assign(g, { open: false, slide: 0 })
    for (const h of this.hourglasses) Object.assign(h, { active: true, timer: 0 })
    this.freeze = 0
  }

  /** Swinging ropes (SWING): angle, handle position and tangential velocity from the shared clock only. */
  private updateSwings() {
    for (const s of this.swings) Object.assign(s, swingAt(s, this.clock))
  }

  /** haritanın o anki rüzgârı (px/sn; esinti dalgası ve Fırtına dahil): oyuncunun hedef hızına ve uçurtmanın hızına katılır */
  private windAt(): number {
    const L = this.level
    if (this.harika?.vane) return this.harika.vane * VANE.push
    return !L.wind ? 0 : L.storm ? L.wind * Math.sin(this.time * STORM.freq) : L.wind * (0.55 + 0.45 * Math.sin(this.time * 1.1))
  }

  /**
   * Uçurtmalar (KITE): yolcusu varken hattın sonuna gider (rüzgâr gidiş yönünde estikçe hızlanır), sonda bekler; bırakılınca
   * olduğu yerde `lonely` sn bekler, sonra evine döner. Tutamağın yüksekliği hattaki yerinden (sinüs yayı). Yolcuyu taşımak
   * oyuncunun adımında (updateHang): o, tutamağın altına asılır.
   */
  private updateKites(dt: number) {
    const bodies = this.bodies()
    this.kites.forEach((k, i) => {
      const ridden = bodies.some((b) => b.hang === 3 && b.kite === i)
      k.lonely = ridden ? 0 : Math.min(KITE.lonely, k.lonely + dt)
      const along = (k.x - k.home) * k.dir
      const span = Math.abs(k.end - k.home)
      let a = along
      if (ridden) {
        k.s = 1
        const top = KITE.speed + KITE.gust * Math.max(0, this.windAt() * k.dir)
        k.v = Math.min(top, k.v + KITE.accel * dt)
        a = Math.min(span, along + k.v * dt)
        if (a >= span) k.v = 0
      } else {
        if (k.s === 1) k.s = 2
        if (k.s === 2 && k.lonely >= KITE.lonely) k.s = 3
        if (k.s === 3) {
          a = Math.max(0, along - KITE.back * dt)
          if (a <= 0) k.s = 0
        }
        k.v = 0
      }
      k.x = k.home + a * k.dir
      k.y = k.y0 - KITE.swell * (span > 0 ? Math.sin((Math.PI * a) / span) : 0)
    })
  }

  /** Ayaktaki yolcular: 1. oyuncu ve co-op'ta eş; eşin adımında da ikisi. "Biri içinde mi, basıyor mu" soruları buradan sorulur. */
  bodies(): Player[] {
    const q = this.partner
    if (!q) return this.player.dead ? [] : [this.player]
    return [this.lead ?? this.player, q].filter((b) => !b.dead)
  }

  /** gövde taşın içinde mi; fare deliği bakılan yolcunun kendi boyuna göre (`isSolid` this.player'a bakar) */
  inSolid(b: Player): boolean {
    const self = this as { player: Player }
    const me = self.player
    self.player = b
    const hit = this.boxHitsSolid(b.x, b.y, b.w, b.h)
    self.player = me
    return hit
  }

  /** platformun üstünde biri (oyuncu ya da eş) var mı */
  private ridden(pl: Platform): boolean {
    const p = this.player
    const q = this.partner
    return (!p.dead && p.onPlatform === pl) || (!!q && !q.dead && q.onPlatform === pl)
  }

  /** binilen aracın bir adımı (VEHICLE): durakta bekler, binilince kalkar, hattın sonunda durur, kimse kalmayınca döner */
  private updateVehicle(pl: Platform, dt: number) {
    const p = this.player
    const ridden = this.ridden(pl)
    // güvertesinin tamamı tünelde olan araca binilemez: bekleyiş sayılmaz (Mumbai'de yolcusunu bırakan tren tünelden çıkarken geri kaçıyordu).
    // Yalnız yolda: hattın sonu taşın altındaysa (Montreal) araç yine durağa döner
    const row = Math.floor(pl.y / T) - 1
    const tunnel = !ridden && pl.vs === 2 && [0, 0.5, 1].every((k) => this.isSolid(Math.floor((pl.x + (pl.w - 1) * k) / T), row))
    const left = pl.vl!
    pl.vl = ridden ? 0 : tunnel ? left : Math.min(VEHICLE.lonely, left + dt)
    // boş araç dönmeden önce çanını bir kez çalar (çizimde de titrer)
    const ring = VEHICLE.lonely - VEHICLE.ring
    if ((pl.vs === 2 || pl.vs === 3) && left < ring && pl.vl >= ring) this.events.push({ type: pl.look === 'tram' ? 'tram' : 'boat', x: pl.x + pl.w / 2, y: pl.y })
    const end = pl.dir > 0 ? pl.max : pl.min
    const toward = (to: number, v: number) => (pl.x < to ? Math.min(to, pl.x + v * dt) : Math.max(to, pl.x - v * dt))
    let nx = pl.x
    switch (pl.vs) {
      case 0:
        if (ridden) {
          pl.vs = 1
          pl.vt = VEHICLE.board
          this.events.push({ type: pl.look === 'tram' ? 'tram' : 'boat', x: pl.x + pl.w / 2, y: pl.y })
        }
        break
      case 1:
        pl.vt = Math.max(0, pl.vt! - dt)
        if (pl.vl >= VEHICLE.lonely) pl.vs = 4
        else if (pl.vt <= 0) pl.vs = 2
        break
      case 2:
        nx = toward(end, pl.speed)
        if (nx === end) {
          pl.vs = 3
          pl.vt = VEHICLE.rest
        } else if (pl.vl >= VEHICLE.lonely) pl.vs = 4
        break
      case 3:
        pl.vt = Math.max(0, pl.vt! - dt)
        if (pl.vt <= 0 && pl.vl >= VEHICLE.lonely) pl.vs = 4
        break
      case 4:
        // dönerken binilen araç durur ve yolcusunu ileri götürür: Valletta'da kayığa düzgün inen yolcuyu geri, dalgakıranın altına
        // sürüp suya atıyordu (elle oynandı, 27 Aralık 2026)
        // Karşıdan geri binen (geride hatıra bırakmış) yolcu ise durağa döner: yönü binerken gittiği yan söyler, düz inişte aracın yeri.
        // `vt` 1: bu biniş dönüş yolculuğudur
        if (!ridden) pl.vt = 0
        else if (pl.vt === 0) {
          const b = p.onPlatform === pl ? p : this.partner!
          const ahead = Math.sign(end - pl.home!)
          // durağa dönen yolda tünel varsa yolcu tavana sürtünüp düşerdi: araç ileri gider
          const step = -ahead * T
          let open = true
          for (let x = b.x; open && Math.abs(x - b.x) <= Math.abs(pl.x - pl.home!); x += step) open = !this.boxHitsSolid(x, pl.y - b.h - 1, b.w, b.h)
          if (!open || (Math.abs(b.vx) > VEHICLE.back / 4 ? b.vx * ahead > 0 : Math.abs(pl.x - pl.home!) < Math.abs(end - pl.x))) {
            pl.vs = 1
            pl.vt = VEHICLE.board
            break
          }
          pl.vt = 1
        }
        nx = toward(pl.home!, VEHICLE.back)
        if (nx === pl.home) pl.vs = 0
        break
    }
    pl.dx = nx - pl.x
    pl.dy = 0
    pl.x = nx
    if (!p.dead && p.onPlatform === pl) {
      // taşı: yatayda duvara çarpmasın (çarpacaksa oyuncu yerinde kalır, araçtan kayar; ezilmez)
      if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
      p.y = pl.y - p.h
    }
  }

  /**
   * Saate bağlı uyarı sesleri: dişli dönmeden önce tik-tak (`gearTick`), vals pisti yön değiştirmeden önce (ölçünün üçüncü
   * vuruşu) iki çan (`waltzTurn`). Yalnız yakındaki (14 karo yan, 10 karo dikey) oyuncuya.
   */
  private clockCues(clock0: number) {
    const p = this.player
    if (p.dead) return
    const px = (p.x + p.w / 2) / T
    const py = p.y / T
    if (this.hasGear && gearPhase(this.clock).warn && !gearPhase(clock0).warn) {
      if (this.gears.some((g) => Math.abs(g.cx / T - px) < 14 + g.r / T && Math.abs(g.cy / T - py) < 10 + g.r / T)) this.events.push({ type: 'gearTick' })
    }
    if (this.hasWaltz && waltzPhase(this.clock).warn && !waltzPhase(clock0).warn) {
      const cx = Math.floor(px)
      const cy = Math.floor(py)
      let near = false
      for (let ty = cy - 10; ty <= cy + 10 && !near; ty++) for (let tx = cx - 14; tx <= cx + 14 && !near; tx++) if (tx >= 0 && tx < this.cols && this.waltz.has(ty * this.cols + tx)) near = true
      if (near) this.events.push({ type: 'waltzTurn' })
    }
  }

  /** yangın merdiveninin bu karosu inik mi: karonun ortası merdivenin inik ucunun üstünde */
  private ladderOut(tx: number, ty: number): boolean {
    const l = this.ladders[this.ladderOf.get(ty * this.cols + tx) ?? -1]
    return l !== undefined && (ty - l.top) * T + T / 2 < l.ext
  }

  /**
   * Yangın merdivenleri (FIRE_ESCAPE): sütununda ya da bir yanındaki sütunda, tepesinin altında biri (oyuncu ya da eş) varsa
   * tıngırdar ve iner; kimse kalmayınca bekler, tıngırdar, toplanır. Yanında biri varken toplanmaz (asılı olan da yanındadır).
   */
  private updateLadders(dt: number) {
    const p = this.player
    const bodies = this.bodies()
    const F = FIRE_ESCAPE
    for (const l of this.ladders) {
      const fold = Math.min(F.fold, l.bottom - l.top + 1) * T
      const full = (l.bottom - l.top + 1) * T
      const x0 = (l.tx - 1) * T
      const x1 = (l.tx + 2) * T
      const near = bodies.some((q) => {
        const cx = q.x + q.w / 2
        return cx >= x0 && cx < x1 && q.y + q.h > l.top * T && q.y < (l.bottom + 4) * T
      })
      const heard = Math.abs((p.x + p.w / 2) / T - l.tx) < 16 && Math.abs(p.y / T - l.top) < 14
      if (near) {
        l.idle = 0
        if (l.ext >= full) {
          l.shake = 0
          continue
        }
        if (l.shake < F.warn) {
          if (l.shake === 0 && heard) this.events.push({ type: 'ladderRattle' })
          l.shake += dt
          continue
        }
        if (l.ext <= fold + 0.01 && heard) this.events.push({ type: 'ladderDrop' })
        l.ext = Math.min(full, l.ext + F.drop * dt)
        continue
      }
      l.shake = 0
      if (l.ext <= fold) {
        l.idle = 0
        continue
      }
      const before = l.idle
      l.idle += dt
      if (before < F.stay - F.rattle && l.idle >= F.stay - F.rattle && heard) this.events.push({ type: 'ladderRattle' })
      if (l.idle >= F.stay) l.ext = Math.max(fold, l.ext - F.rise * dt)
    }
  }

  /** açılır köprü kalkık mı (fizikte boşluk) */
  private drawUp(tx: number, ty: number): boolean {
    return this.drawSpans[this.drawOf.get(ty * this.cols + tx) ?? -1]?.up ?? false
  }

  /**
   * Açılır köprüler (DRAW_CYCLE): saat "kalk" deyince köprü üstünde ya da 3 karo yukarısında kimse yoksa kalkar (varsa
   * bekler); saat "in" deyince köprünün karolarında kimse yoksa iner (varsa açık kalır). Uyarı anında yakındaki oyuncuya zil.
   */
  private updateDraw(clock0: number) {
    const a = drawPhase(clock0)
    const b = drawPhase(this.clock)
    const p = this.player
    const near = (s: { ty: number; x0: number; x1: number }, n: number) => {
      const cx = (p.x + p.w / 2) / T
      return cx > s.x0 - n && cx < s.x1 + 1 + n && Math.abs(p.y / T - s.ty) < 10
    }
    if (b.warn && !a.warn && this.drawSpans.some((s) => near(s, 14))) this.events.push({ type: 'bridgeBell' })
    const bodies = this.bodies()
    let moved = false
    for (const s of this.drawSpans) {
      const top = s.ty * T
      const x0 = s.x0 * T
      const x1 = (s.x1 + 1) * T
      const inX = (q: Box) => q.x + q.w > x0 && q.x < x1
      if (b.up && !s.up) {
        // üstünde (ya da üstünde zıplayan) varsa kalkmaz: o inene dek bekler
        if (bodies.some((q) => inX(q) && q.y + q.h >= top - 3 * T && q.y < top + T)) continue
        s.up = true
        s.at = this.clock
        if (near(s, 18)) moved = true
      } else if (!b.up && s.up) {
        // inecek köprü oyuncunun içine gelecekse oyuncu çıkana dek açık kalır
        if (bodies.some((q) => inX(q) && q.y + q.h > top && q.y < top + T)) continue
        s.up = false
        s.at = this.clock
        if (near(s, 18)) moved = true
      }
    }
    if (moved) this.events.push({ type: 'bridgeMove' })
  }

  private freshPlayer(x: number, y: number): Player {
    return {
      x,
      y,
      w: PW,
      h: PH,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      coyote: 0,
      buffer: 0,
      dashTime: 0,
      dashDir: [1, 0],
      canDash: true,
      dashCool: 0,
      dashQueued: 0,
      powerReady: !!this.level.power,
      powerPulse: 0,
      powerX: 0,
      powerY: 0,
      wallDir: 0,
      wallCo: 0,
      wallLock: 0,
      hop: 0,
      dropTimer: 0,
      onPlatform: null,
      onIce: false,
      onWet: false,
      dead: false,
      deadTimer: 0,
      runTime: 0,
      landTimer: 0,
      hang: 0,
      regrab: 0,
      swim: false,
      strokeCool: 0,
      nitro: 0,
      air: AIR.max,
      lift: false,
      falls: false,
      fly: 0,
      warpLock: -1,
      belt: 0,
      wing: false,
      airJump: false,
      glide: GLIDE.time,
      gliding: false,
      realmLock: -1,
      kite: -1,
      swing: -1,
      swingLock: 0,
      dashWake: 0,
      bar: -1,
      barAng: 0,
      barSpin: 1,
      barLock: 0,
      chimeOn: -1,
      mirrorOn: -1,
      seeOn: -1,
      seeFall: 0,
      seeSkip: -1,
      fling: 0,
      inv: false,
      small: false,
      pole: 0,
      mag: 0,
      gateLock: -1,
      ride: 0,
      rideI: -1,
      rideT: 0,
      rideV: 0,
      rideWas: 0,
      rideLock: 0,
      safe: 0,
      paint: 0,
      flame: 0,
      vaneOn: -1,
      brolly: 0,
      canopy: false,
      load: false,
      drop: 0,
      starOn: -1,
    }
  }

  /* ── Tile erişimi ─────────────────────────────────────────── */
  set(tx: number, ty: number, v: number) {
    this.tiles[ty * this.cols + tx] = v
  }

  /** baş aşağı okunan karo: satırlar aynalı; taş olmayan her şey (su, halat, tek yönlü platform) ters yürüyene boşluktur */
  private tileFlipped(tx: number, ty: number): number {
    if (ty < 0) return ty < -SKY_ROWS || this.isSolid(tx, 0) ? SOLID : EMPTY
    if (ty >= this.rows) return EMPTY
    this.flip = false
    const t = this.tile(tx, this.rows - 1 - ty)
    const solid = this.isSolid(tx, this.rows - 1 - ty)
    this.flip = true
    return solid ? t : EMPTY
  }

  tile(tx: number, ty: number): number {
    if (tx < 0 || tx >= this.cols) return SOLID
    if (this.flip) return this.tileFlipped(tx, ty)
    // tepeye dayanan duvar göğe kadar sürer: üstünden tırmanıp aşılmaz. Haritanın SKY_ROWS karo üstü tavandır:
    // duvar dibinde sekerek sonsuza (ekranın dışına) tırmanılmaz, oyuncu görünür bir yükseklikte durur
    // evren taşından duvar da (o evrende katıysa) göğe uzanır: tepeye dayanan evren duvarı yanlış evrende aşılmaz
    // düğmeli blok, ritim bloğu, kapı da (o an katıysa) göğe uzanır (11 Aralık 2026, kullanıcı: Manisa'da altın sütunun
    // tepesinden tırmanıp haritanın üstüne çıkılıyor, bulmaca atlanıyordu)
    if (ty < 0) return ty < -SKY_ROWS || this.isSolid(tx, 0) ? SOLID : EMPTY
    if (ty >= this.rows) return EMPTY
    const t = this.tiles[ty * this.cols + tx]
    // boşluk ve taş (karoların çoğu) aşağıdaki listeye girmez: oradaki modül sabitleri testte her okumada erişimciden geçer
    if (t === EMPTY || t === SOLID) return t
    // gelgit karosu o anki hâlidir: su altındaysa derin su, açıktaysa boşluk
    if (t === TIDE) return this.tideCovers(tx, ty) ? SWIM : EMPTY
    // donan su: buzken buz, erimişken derin su (donduğu an oyuncunun içindeki karo çıkana dek su kalır)
    if (t === FROST) return this.frozen && !this.frostHold.has(ty * this.cols + tx) ? ICE : SWIM
    // yangın merdiveni: inik karosu halat gibi tutunulur, toplanık karosu boşluk
    if (t === LADDER) return this.ladderOut(tx, ty) ? ROPE : EMPTY
    // yükselen hava fizikte boşluktur (itişi updatePlayer verir)
    if (t === LIFT) return EMPTY
    // şelale de fizikte boşluktur (aşağı itişi updatePlayer verir)
    if (t === WATERFALL) return EMPTY
    // seesaw: a plank cell is a one-way platform while its half is low, its cell above while the half is high
    if (t === SEE_PLANK || t === SEE_RAISED) {
      const e = this.seeOf.get(ty * this.cols + tx)
      return e && this.seeSurface(e[0], e[1]) === ty ? ONEWAY : EMPTY
    }
    // yaprak köprü yalnız küçülmüş yolcuyu taşır
    if (t === LEAF) return this.player.small ? ONEWAY : EMPTY
    // düzenekler (contraptions.ts): örülü kalas tahta, havuz o anki seviyesine göre su; sütunun katılığını isSolid verir
    if (this.duzenek) {
      if (t === SLACK) return plankOn(this.duzenek.bridgeOf.get(ty * this.cols + tx)!, tx) ? ONEWAY : EMPTY
      if (t === POOL) return ty * T + T / 2 > this.duzenek.pools[this.duzenek.poolOf.get(ty * this.cols + tx)!].y ? SWIM : EMPTY
      if (t === PILLAR) return EMPTY
    }
    if (t === MARVEL) return marvelTile(this.marvel!, ty * this.cols + tx, this.cols, this.clock)
    // gizli köprü taşı ham kalır: katılığını isSolid sandığa göre verir
    return t
  }

  /** anahtar sandıkta ya da kapıda harcandı mı (yerine yeniden çıkmaz, yeniden alınmaz) */
  get keySpent(): boolean {
    return this.chestOpen || this.doorOpen
  }

  /** kilitli kapılar açık mı: anahtar elde ya da (sandıklı haritada) anahtar kapıda harcandı */
  get doorPassable(): boolean {
    return this.hasKey || this.doorOpen
  }

  /** donan su şu an buz mu */
  get frozen(): boolean {
    return frozenAt(this.clock)
  }

  isFrost(tx: number, ty: number): boolean {
    return this.raw(tx, ty) === FROST
  }

  isLift(tx: number, ty: number): boolean {
    return this.raw(tx, ty) === LIFT
  }

  /** termal burada kaldırır mı; altı ve üstü termal olan sönmüş ritim taşı da kaldırır (kapağın altında bekleyen yolcu arada asılı kalıyordu) */
  private inLift(tx: number, ty: number): boolean {
    const here = this.raw(tx, ty)
    return here === LIFT || ((here === RHYTHM_A || here === RHYTHM_B) && this.isLift(tx, ty - 1) && this.isLift(tx, ty + 1))
  }

  isFalls(tx: number, ty: number): boolean {
    return this.raw(tx, ty) === WATERFALL
  }

  /** haritadaki ham karo (gelgit karosu TIDE olarak kalır) */
  raw(tx: number, ty: number): number {
    if (tx < 0 || tx >= this.cols || ty < 0 || ty >= this.rows) return EMPTY
    return this.tiles[(this.flip ? this.rows - 1 - ty : ty) * this.cols + tx]
  }

  isTide(tx: number, ty: number): boolean {
    return this.raw(tx, ty) === TIDE
  }

  /** gelgitin şu anki doluluğu (0..1); saat değişmedikçe yeniden hesaplanmaz */
  get tideFill(): number {
    if (this.tideClock !== this.clock) {
      this.tideClock = this.clock
      this.tideNow = tideFill(this.clock)
    }
    return this.tideNow
  }

  /**
   * Gelgit değişmeden `warn` saniye önce (yüksekte ya da alçakta beklerken) oyuncu bir havuzun yakınındaysa tideUp / tideDown:
   * ses uyarısı (görsel uyarı render'da). Saate bağlı, her Hz'de aynı anda.
   */
  private tideCue(clock0: number) {
    const a = tidePhase(clock0)
    const b = tidePhase(this.clock)
    if (a.phase !== b.phase || (b.phase !== 'high' && b.phase !== 'low') || a.next <= TIDE_CYCLE.warn || b.next > TIDE_CYCLE.warn) return
    const p = this.player
    const tx = (p.x + p.w / 2) / T
    if (!this.tidePools.some((q) => tx > q.x0 - 14 && tx < q.x1 + 15)) return
    this.events.push({ type: b.phase === 'low' ? 'tideUp' : 'tideDown' })
  }

  /** havuzun su yüzü (dünya pikseli y); fill verilmezse şu anki doluluk */
  tideSurface(pool: number, fill = this.tideFill): number {
    const q = this.tidePools[pool]
    return q.bottom - (q.bottom - q.top) * fill
  }

  /** gelgit karesi su altında mı: karenin ortası su yüzünün altındaysa */
  private tideCovers(tx: number, ty: number): boolean {
    const pool = this.tideOf[ty * this.cols + tx]
    if (pool === undefined || pool < 0) return false
    return ty * T + T / 2 > this.tideSurface(pool)
  }

  /** birbirine (dört yönden) değen gelgit kareleri bir havuzdur: suyu düz durur */
  private buildTidePools() {
    this.tideOf = new Int16Array(this.cols * this.rows).fill(-1)
    for (let i = 0; i < this.tiles.length; i++) {
      if (this.tiles[i] !== TIDE || this.tideOf[i] >= 0) continue
      const id = this.tidePools.length
      const pool = { top: Infinity, bottom: -Infinity, x0: Infinity, x1: -Infinity }
      const stack = [i]
      this.tideOf[i] = id
      while (stack.length) {
        const k = stack.pop()!
        const tx = k % this.cols
        const ty = Math.floor(k / this.cols)
        pool.top = Math.min(pool.top, ty * T)
        pool.bottom = Math.max(pool.bottom, ty * T + T)
        pool.x0 = Math.min(pool.x0, tx)
        pool.x1 = Math.max(pool.x1, tx)
        for (const [nx, ny] of [[tx - 1, ty], [tx + 1, ty], [tx, ty - 1], [tx, ty + 1]]) {
          if (nx < 0 || ny < 0 || nx >= this.cols || ny >= this.rows) continue
          const n = ny * this.cols + nx
          if (this.tiles[n] === TIDE && this.tideOf[n] < 0) {
            this.tideOf[n] = id
            stack.push(n)
          }
        }
      }
      this.tidePools.push(pool)
    }
  }

  isSolid(tx: number, ty: number): boolean {
    if (this.flip && ty >= 0 && ty < this.rows) {
      this.flip = false
      const solid = this.isSolid(tx, this.rows - 1 - ty)
      this.flip = true
      return solid
    }
    if (this.duzenek && this.pillarAt(tx, ty)) return true
    const t = this.tile(tx, ty)
    if (t === EMPTY) return false
    if (t === SOLID || t === ICE || t === WET || t === TURRET) return true
    if (t === MAGNET_RED || t === MAGNET_BLUE || t === MEM_REAL) return true
    if (t === ECHO_GATE) return !this.echoOf.get(ty * this.cols + tx)?.open
    if (t === MOUSE_HOLE) return this.crateTurn || !this.player.small
    if (t === CRUMBLE) return !this.crumbles.get(ty * this.cols + tx)?.broken
    if (t === DOOR) return !this.doorPassable
    if (t === BRIDGE) return this.chestOpen && !this.bridgeHold.has(ty * this.cols + tx)
    if (t === DRAWBRIDGE) return !this.drawUp(tx, ty)
    if (t === REALM_SUN) return this.realm === 0
    if (t === REALM_SHADE) return this.realm === 1
    if (t === BLOCK_A) return !this.switchOn
    if (t === BLOCK_B) return this.switchOn
    if (t === BEAM_LAMP || t === BEAM_MIRROR || t === BEAM_RECEIVER || t === SEE_PIVOT) return true
    if (t === BEAM_GATE) return !this.gateOpen[this.gateOf.get(ty * this.cols + tx) ?? -1]
    if (t === RHYTHM_A || t === RHYTHM_B) return this.rhythmOn(t) && !this.rhythmHold.has(ty * this.cols + tx)
    if (t === BREATH_L || t === BREATH_R) return this.breathShut(tx, Math.max(0, ty)) && !this.breathHold.has(Math.max(0, ty) * this.cols + tx)
    if (t === GUARD_A || t === GUARD_B) return (t === GUARD_B) === this.guardB && !this.guardHold.has(Math.max(0, ty) * this.cols + tx)
    if (t === CHIME_GATE) return !this.chimes[this.chimeGateOf.get(ty * this.cols + tx) ?? -1]?.solved
    if (t === PAINT_WALL) return this.crateTurn || this.harika!.walls.get(ty * this.cols + tx) !== this.player.paint
    if (t === TWIN_GATE) return !this.harika?.twins[this.harika.gateOf.get(ty * this.cols + tx) ?? -1]?.done
    if (this.spor && t === SPORT_GATE) return !this.spor.sinavlar[this.spor.gateOf.get(ty * this.cols + tx) ?? -1]?.done
    if (t === BOSS_GATE) return (this.boss !== null && this.boss.state !== 'down') || (this.boss2 !== null && this.boss2.state !== 'down')
    return false
  }

  /** ayakta ya da yatık bir sütunun (contraptions.ts) şu an katı karosu mu */
  pillarAt(tx: number, ty: number) {
    const d = this.duzenek!
    const k = ty * this.cols + tx
    return d.solid.size > 0 && tx >= 0 && tx < this.cols && ty >= 0 && d.solid.has(k) && !d.hold.has(k)
  }

  /** boxHitsSolid gibi, ama sütunun cilalı yüzünü saymaz: orada kayılmaz, duvar ve baca sekmesi olmaz (sütun tırmanılıp aşılmasın) */
  private boxHitsWall(x: number, y: number, w: number, h: number): boolean {
    if (!this.duzenek?.pillars.length) return this.boxHitsSolid(x, y, w, h)
    for (let ty = Math.floor(y / T); ty <= Math.floor((y + h - 0.001) / T); ty++)
      for (let tx = Math.floor(x / T); tx <= Math.floor((x + w - 0.001) / T); tx++) if (this.isSolid(tx, ty) && !this.pillarAt(tx, this.flip ? this.rows - 1 - ty : ty)) return true
    return false
  }

  /** Oyuncunun iki yanındaki duvarlara uzaklık [sol, sağ] (px); ikisi birden CHIMNEY.gap içinde değilse null.
   * Gövdenin 6 px üstüne dek bakılır: duvarın başladığı ya da bittiği satırda baca bir an kopmaz (18 Aralık 2026, kullanıcı:
   * bacada sekme tutarsız, bazen basınca hiçbir şey olmuyor). */
  private chimneyWalls(p: Player): [number, number] | null {
    const y = p.y - 4
    const h = p.h + 2
    const room = CHIMNEY.gap - p.w
    let dl = -1
    let dr = -1
    for (let d = 0; d <= room && (dl < 0 || dr < 0); d++) {
      if (dl < 0 && this.boxHitsWall(p.x - 1 - d, y, 1, h)) dl = d
      if (dr < 0 && this.boxHitsWall(p.x + p.w + d, y, 1, h)) dr = d
    }
    return dl >= 0 && dr >= 0 && dl + dr <= room ? [dl, dr] : null
  }

  /** Bacanın ağzı: `side` yanındaki duvarın üstü ayaktan en çok CHIMNEY.lip yukarıda ve oraya çıkan yol boş */
  private chimneyLip(p: Player, side: number): boolean {
    const d = this.chimneyWalls(p)
    // altın yükü sekmeyi alçaltır: ağızda üste taşımaya yetmez, hep karşıya sekilir (Bogotá)
    if (!d || p.load) return false
    const { lip } = CHIMNEY
    const reach = d[side > 0 ? 1 : 0] + T
    return !this.boxHitsWall(p.x, p.y - lip, p.w, lip) && !this.boxHitsWall(side > 0 ? p.x + p.w : p.x - reach, p.y - lip, reach, p.h)
  }

  /** Bacada sekilecek yön: yakın duvarın ters yönü (-1 yakın duvar solda, 1 sağda); baca değilse 0. Aralıkta her yerde çalışır:
   * ortadayken de basış karşıya sektirir, hiçbir basış yutulmaz. Tam ortada gidiş yönünün ters yanı yakın sayılır. */
  private chimneySide(p: Player): -1 | 0 | 1 {
    const d = this.chimneyWalls(p)
    if (!d) return 0
    if (d[0] === d[1]) return p.vx >= 0 ? 1 : -1
    return d[0] < d[1] ? -1 : 1
  }

  /** Suda yüzeyde: iki karo yakında yüzeyin üstüne çıkan katı kenar (kıyı, iskele, kaya) var mı? Duvara değmeden
   * önce tırmanış başlasın: değince duvar sekmesi araya girip oyuncuyu geri iterdi. */
  private shoreBeside(p: Player) {
    const top = p.y - 2 * T
    const h = 2 * T + p.h / 2
    return this.boxHitsSolid(p.x - 2 * T, top, 2 * T, h) || this.boxHitsSolid(p.x + p.w, top, 2 * T, h)
  }

  boxHitsSolid(x: number, y: number, w: number, h: number): boolean {
    const x0 = Math.floor(x / T)
    const x1 = Math.floor((x + w - 0.001) / T)
    const y0 = Math.floor(y / T)
    const y1 = Math.floor((y + h - 0.001) / T)
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.isSolid(tx, ty)) return true
    return false
  }

  /* ── Ana adım ─────────────────────────────────────────────── */
  step(dt: number, input: Input) {
    const p = this.player
    if (this.complete) return
    if (!this.started && (input.left || input.right || input.jump || input.jumpPressed || input.dashPressed || input.up || input.down)) this.started = true
    if (this.started) this.time += dt

    const clock0 = this.clock
    // kum saati: dünya durur (saat işlemez, platform, köprü, taş, düşman ve ok bekler); yolcu, sandık ve boss sürer
    // izafiyet bölgesinde duran yolcuyu bekler (wonders.ts)
    const wdt = this.freeze > 0 || (this.harika?.zones.length && timeHolds(this.harika, this.bodies())) ? 0 : dt
    if (this.freeze > 0) {
      const before = this.freeze
      this.freeze = Math.max(0, this.freeze - dt)
      if (this.freeze === 0) this.events.push({ type: 'timeGo' })
      else if (before > FREEZE.warn && this.freeze <= FREEZE.warn) this.events.push({ type: 'timeWarn' })
    }
    // havuzun seviyesi şamandıradan önce ilerler (updatePlatforms taşır)
    if (this.duzenek) stepDuzenek(this, this.duzenek, wdt)
    this.updatePlatforms(wdt)
    if (this.hasTide) this.tideCue(clock0)
    if (this.hasDraw) this.updateDraw(clock0)
    if (this.hasGear || this.hasWaltz) this.clockCues(clock0)
    if (this.hasLadder) this.updateLadders(wdt)
    if (this.hasKite) this.updateKites(wdt)
    if (this.hasSwing) this.updateSwings()
    this.updateCrumbles(wdt)
    this.updateRhythm()
    if (this.hasFrost) this.updateFrost()
    if (this.hasBreath) this.updateBreath(clock0)
    if (this.crates.length) this.updateCrates(dt)
    if (this.bridgeHold.size) this.updateBridgeHold()
    if (this.guardHold.size) this.updateGuardHold()
    if (this.echoPlates.length) this.updateEcho(dt)

    if (p.dead) {
      p.deadTimer -= dt
      // co-op dahil: düşünce bölüm son bayraktan kurulur, eş de oraya gelir (kural ikisine aynı)
      if (p.deadTimer <= 0) this.respawn()
      // eş ayaktaysa (kurtarma balonu) halkalar dolmayı, plakalar ona uymayı sürdürür
      else if (this.partner && !this.partner.dead) {
        this.updateObjects(dt)
        if (this.spor) stepSpor(this, this.spor, dt, wdt)
        if (this.harika) stepHarika(this, this.harika, wdt)
        if (this.marvel) stepMarvel(this, this.marvel, wdt)
        if (this.hasBeam) this.settleGates()
        this.fadeTurns(dt)
        if (this.hasSeesaw) this.updateSeesaws(dt)
      }
      for (const e of this.enemies) e.py = e.y
      if (wdt > 0) this.updateEnemies(dt)
      if (this.boss) updateBoss(this.boss, this, dt, this.boss2)
      if (this.boss2) updateBoss(this.boss2, this, dt, this.boss)
      if (wdt > 0) this.updateTurrets(dt)
      if (this.chaser) this.updateChaser(dt)
      return
    }

    this.prevFeet = p.y + p.h
    this.updatePlayer(dt, input)
    this.updateObjects(dt)
    for (const e of this.enemies) e.py = e.y
    if (wdt > 0) this.updateEnemies(dt)
    if (this.boss) updateBoss(this.boss, this, dt, this.boss2)
    if (this.boss2) updateBoss(this.boss2, this, dt, this.boss)
    if (wdt > 0) this.updateTurrets(dt)
    this.interactions()
    if (this.spor) stepSpor(this, this.spor, dt, wdt)
    if (this.harika) stepHarika(this, this.harika, wdt)
    if (this.marvel) stepMarvel(this, this.marvel, wdt)
    if (this.hasMemory) this.memoryBody(p)
    if (this.hasBeam) {
      this.beamBody(p)
      this.settleGates()
    }
    if (this.hasChime) this.chimeBody(p)
    this.fadeTurns(dt)
    if (this.hasSeesaw) {
      this.seeBody(p)
      this.updateSeesaws(dt)
    }
    if (this.chaser) this.updateChaser(dt)
  }

  /** yalnız görünüm: dönen aynanın ve çalan çanın hareketi söner (1. oyuncu balondayken de) */
  private fadeTurns(dt: number) {
    for (const m of this.mirrors) if (m.turn > 0) m.turn = Math.max(0, m.turn - dt * 5)
    for (const b of this.chimeBells) if (b.ring > 0) b.ring = Math.max(0, b.ring - dt * 1.4)
  }

  /**
   * Kovalamaca: Kangal oyuncunun izini sürer (aynı yoldan: tırmandığın duvarı tırmanır, yüzdüğün suyu yüzer). İz boyunca
   * sabit hızla koşar: sen koştukça ve dash attıkça arayı açarsın, durunca o pay erir; pay bitince yetişir ve ısırır.
   * Doğuşta biraz bekler; hızı ara uzadıkça artar; en çok `maxLag` saniyelik iz geride kalır (sınırsız pay biriktirilmez).
   * Boss uyanınca arenanın kapısında oturur: boss kavgası köpeksiz.
   */
  private updateChaser(dt: number) {
    const c = this.chaser!
    const p = this.player
    c.px = c.x
    c.py = c.y
    const bossAwake = (this.boss && this.boss.state !== 'sleep') || (this.boss2 && this.boss2.state !== 'sleep')
    if (p.dead || !this.started || bossAwake) {
      if (bossAwake) c.state = 'wait'
      return
    }
    // iz: oyuncunun ayak noktası ve o ana dek aldığı yolun boyu; mesafeyle örneklenir (yerinde durmak izi doldurmaz).
    // İz her zaman kaydedilir, beklemede de: köpek oyuncunun gerçekten geçtiği yoldan gelir, düz çizgiden değil
    const n = CHASE.trail
    const t = c.trail
    const fx = p.x + p.w / 2
    const fy = p.y + p.h
    const last = c.count ? (c.head - 1 + n) % n : -1
    const stepLen = last < 0 ? 0 : Math.hypot(fx - t[last * 4], fy - t[last * 4 + 1])
    const arc = last < 0 ? 0 : t[last * 4 + 3] + stepLen
    if (last < 0 || stepLen >= CHASE.sample) {
      const o = c.head * 4
      t[o] = fx
      t[o + 1] = fy
      t[o + 2] = p.facing
      t[o + 3] = arc
      c.head = (c.head + 1) % n
      c.count++
    }
    // hareketli şeylerin başında (raylı platform, asansör, tokmak, ritim, gelgit, plaka) beklemek zorunludur: köpek oturup
    // soluklanır; oyuncu oradan ayrılınca kaldığı yerden, izin üstünden sürer
    if (p.onPlatform || p.fly > 0 || this.chaseCalm.some((z) => overlap(p, z))) {
      c.state = 'wait'
      c.calm = true
      return
    }
    c.calm = false
    c.since += dt
    if (c.since < CHASE.wait) {
      c.state = 'wait'
      return
    }
    // köpek iz üzerinde ilerler; oyuncudan en çok maxLag saniyelik yol (en yüksek hızıyla) geride kalabilir
    const speed = Math.min(CHASE.top, CHASE.speed + (c.since - CHASE.wait) * CHASE.ramp)
    const kept = Math.min(c.count, n)
    const head = (c.head - 1 + n) % n
    const oldest = t[((c.head - kept) % n + n) % n * 4 + 3]
    c.arc = Math.min(arc, Math.max(c.arc + speed * dt, arc - CHASE.maxLag * CHASE.top, oldest))
    if (c.arc >= t[head * 4 + 3]) {
      // son örnekle oyuncunun şimdiki yeri arasında
      const a0 = t[head * 4 + 3]
      const u = arc > a0 ? (c.arc - a0) / (arc - a0) : 1
      c.x = t[head * 4] + (fx - t[head * 4]) * u
      c.y = t[head * 4 + 1] + (fy - t[head * 4 + 1]) * u
      c.facing = p.facing < 0 ? -1 : 1
    } else {
      // köpeğin yayına denk gelen iz noktasını sondan geriye ara (köpek hep izin son birkaç yüz pikselinde)
      let k = head
      for (let i = 0; i < kept - 1; i++) {
        const q = (k - 1 + n) % n
        if (t[q * 4 + 3] <= c.arc) {
          const a0 = t[q * 4 + 3]
          const a1 = t[k * 4 + 3]
          const u = a1 > a0 ? (c.arc - a0) / (a1 - a0) : 1
          c.x = t[q * 4] + (t[k * 4] - t[q * 4]) * u
          c.y = t[q * 4 + 1] + (t[k * 4 + 1] - t[q * 4 + 1]) * u
          c.facing = t[k * 4 + 2] < 0 ? -1 : 1
          break
        }
        k = q
      }
    }
    const gap = (arc - c.arc) / speed
    // yetişmesine bir saniye kala bir kez hırlar (uzaklaşınca yeniden kurulur)
    if (gap < 1 && c.gap >= 1 && !c.growled) {
      c.growled = true
      this.events.push({ type: 'growl' })
    }
    if (gap > 1.8) c.growled = false
    c.gap = gap
    c.state = gap < 0.6 ? 'bite' : 'run'
    // ısırık: köpeğin ağzı (önünde) oyuncunun gövdesine değerse
    const mouth = { x: c.x + c.facing * 6 - 7, y: c.y - 12, w: 14, h: 10 }
    if (gap < 0.2 && overlap(shrink(p, 2), mouth)) {
      this.events.push({ type: 'bite', x: c.x, y: c.y - 8 })
      this.kill()
    }
  }

  /**
   * Köpeğin beklediği yerler: hareketli platformun bütün yolu (yatayda 3, yukarıda 4, aşağıda 2 karo payla), tokmakların
   * çevresi, plakalar (5 karo), ritim blokları, gelgit havuzları, donan su, yükselen hava ve şelale (3 karo payla). Bunlar zamanlama ya da geri dönüş ister;
   * köpek orada bekleyeni cezalandırmaz.
   */
  private buildChaseCalm() {
    const z = this.chaseCalm
    const pad = (x0: number, y0: number, x1: number, y1: number, sx = 3 * T, up = 4 * T, down = 2 * T) => z.push({ x: x0 - sx, y: y0 - up, w: x1 - x0 + 2 * sx, h: y1 - y0 + up + down })
    if (this.duzenek) {
      // köprünün yeniden örülmesi, havuzun dolması, sütunun kalkması beklenir; çubukta yer yoktur
      const { bridges, bars, valves, pools, pillars } = this.duzenek
      for (const b of bridges) pad(b.x0 * T, b.ty * T, b.x1 * T + T, b.ty * T + T, 3 * T, 4 * T, 4 * T)
      for (const b of bars) pad(b.x - T, b.y - T, b.x + T, b.y + T, 5 * T, 5 * T, 5 * T)
      for (const v of valves) pad(v.x, v.y, v.x + v.w, v.y + v.h, 5 * T, 5 * T, 2 * T)
      for (const q of pools) pad(q.x0 * T, q.top, q.x1 * T + T, q.bottom, 3 * T, 4 * T, T)
      for (const q of pillars) pad((q.tx - q.n) * T, (q.ty - q.n) * T, (q.tx + q.n + 1) * T, q.ty * T + T, 3 * T, 2 * T, 2 * T)
    }
    // spor sınavı: top, pota ve tabela arasında durup nişan alınır
    for (const b of this.spor?.toplar ?? []) pad(b.hx, b.hy, b.hx, b.hy, 14 * T, 10 * T, 6 * T)
    for (const s of this.spor?.sinavlar ?? []) for (const h of s.hedefler) pad(h.mx, h.my, h.mx, h.my, 14 * T, 8 * T, 12 * T)
    for (const pl of this.platforms) {
      if (pl.axis === 't' || pl.axis === 'w') continue
      if (pl.axis === 'x') pad(pl.min, pl.y, pl.max + pl.w, pl.y + pl.h)
      else if (pl.axis === 'y') pad(pl.x, pl.min, pl.x + pl.w, pl.max + pl.h)
      else if (pl.axis === 'o' && pl.cx !== undefined && pl.cy !== undefined && pl.r !== undefined) pad(pl.cx - pl.r, pl.cy - pl.r, pl.cx + pl.r + pl.w, pl.cy + pl.r + pl.h)
      else if (pl.axis === 'f') pad(pl.x, pl.min, pl.x + pl.w, pl.max + pl.h, 3 * T, 4 * T, 3 * T)
      else if (pl.axis === 'v') pad(pl.min, pl.y, pl.max + pl.w, pl.y + pl.h, 3 * T, 4 * T, 3 * T)
      else if (pl.axis === 'n') pad(pl.min, Math.min(pl.hy!, pl.hy! + pl.rise! * pl.run!), pl.max + pl.w, Math.max(pl.hy!, pl.hy! + pl.rise! * pl.run!) + pl.h, 3 * T, 4 * T, 3 * T)
      else if (pl.axis === 'g') pad(pl.cx! - pl.r! - pl.w / 2, pl.cy! - pl.r!, pl.cx! + pl.r! + pl.w / 2, pl.cy! + pl.r! + pl.h)
      else pad(pl.x, pl.y - HORON.lift - 6 * T, pl.x + pl.w, pl.y + pl.h)
    }
    for (const h of this.hammers) pad(h.x - T, h.top, h.x + 2 * T, h.bottom, 2 * T, T, 2 * T)
    // yankı plakası beklemek ister, kapısı yankıyı bekletir; kum saatinde dünya durur
    for (const q of this.echoPlates) pad(q.x, q.y - T, q.x + T, q.y + T, 5 * T, 6 * T, T)
    for (const g of this.echoGates) pad(g.cells[0].tx * T, g.cells[0].ty * T, (g.cells[0].tx + 1) * T, (g.cells[g.cells.length - 1].ty + 1) * T, 5 * T, 3 * T, T)
    for (const h of this.hourglasses) pad(h.x, h.y, h.x + T, h.y + T, 5 * T, 5 * T, 3 * T)
    // plaka bulmacası: basıp geri dönmek gerekir
    for (const pl of this.plates) pad(pl.x, pl.y - T, pl.x + pl.w, pl.y + pl.h, 5 * T, 6 * T, T)
    for (let ty = 0; ty < this.rows; ty++)
      for (let tx = 0; tx < this.cols; tx++) {
        const t = this.tiles[ty * this.cols + tx]
        if (t === RHYTHM_A || t === RHYTHM_B) pad(tx * T, ty * T, tx * T + T, ty * T + T, 3 * T, 3 * T, 3 * T)
      }
    for (const q of this.tidePools) pad(q.x0 * T, q.top, q.x1 * T + T, q.bottom, 3 * T, 4 * T, T)
    // donan su (bekleyip geçilir), yükselen hava (köpek uçamaz) ve şelale (iten su; dibindeki havuzdan yüzüp çıkan
    // cezalanmasın): çevresinde köpek oturur
    for (let ty = 0; ty < this.rows; ty++)
      for (let tx = 0; tx < this.cols; tx++) {
        const t = this.tiles[ty * this.cols + tx]
        if (t === FROST) pad(tx * T, ty * T, tx * T + T, ty * T + T, 3 * T, 4 * T, 2 * T)
        else if (t === LIFT || t === WATERFALL) pad(tx * T, ty * T, tx * T + T, ty * T + T, 3 * T, 4 * T, 3 * T)
      }
    // açılır köprü: kalkmasını beklemek zorunlu, altındaki sudan yüzüp çıkan cezalanmasın
    for (const s of this.drawSpans) pad(s.x0 * T, s.ty * T, s.x1 * T + T, s.ty * T + T, 3 * T, 4 * T, 4 * T)
    // nöbet taşı ve çan sırası: düşünmek, saymak, panoya dönmek zorunlu; köpek oralarda bekler
    if (this.hasGuard)
      for (let ty = 0; ty < this.rows; ty++)
        for (let tx = 0; tx < this.cols; tx++) {
          const t = this.tiles[ty * this.cols + tx]
          if (t === GUARD_A || t === GUARD_B) pad(tx * T, ty * T, tx * T + T, ty * T + T, 3 * T, 4 * T, 3 * T)
        }
    // hafıza taşı: parlamasını beklemek zorunlu
    if (this.hasMemory)
      for (let ty = 0; ty < this.rows; ty++)
        for (let tx = 0; tx < this.cols; tx++) if (this.tiles[ty * this.cols + tx] === MEM_REAL) pad(tx * T, ty * T, tx * T + T, ty * T + T, 6 * T, 5 * T, 4 * T)
    for (const b of this.chimeBells) pad(b.tx * T, b.ty * T, b.tx * T + T, b.ty * T + T, 6 * T, 6 * T, 6 * T)
    for (const g of this.chimes) pad(g.x0 * T, g.ty * T, g.x1 * T + T, g.ty * T + T, 6 * T, 6 * T, 6 * T)
    // vals pisti: doğru ölçüyü beklemek zorunlu (satırdaki bitişik karolar tek kutu)
    for (let ty = 0; ty < this.rows; ty++)
      for (let tx = 0; tx < this.cols; tx++) {
        if (!this.waltz.has(ty * this.cols + tx) || this.waltz.has(ty * this.cols + tx - 1)) continue
        let x1 = tx
        while (x1 + 1 < this.cols && this.waltz.has(ty * this.cols + x1 + 1)) x1++
        pad(tx * T, ty * T, x1 * T + T, ty * T + T, 3 * T, 4 * T, T)
      }
    // yangın merdiveni: köpek merdivenin dibinde, oyuncu inmesini bekleyip tırmanırken oturur
    for (const l of this.ladders) pad(l.tx * T, l.top * T, l.tx * T + T, (l.bottom + 3) * T, 3 * T, 3 * T, 3 * T)
    // uçurtma: köpek uçamaz; hattın boyunca ve altında oturur (bambu salı platformların genel kutusunda)
    // terazi: kefenin inmesi beklenir; nefes bacası: yüzlerin açılıp kapanması beklenir
    for (const s of this.scales) for (const i of [s.a, s.b]) {
      const pl = this.platforms[i]
      pad(pl.x, pl.min, pl.x + pl.w, pl.max + pl.h, 4 * T, 4 * T, 3 * T)
    }
    for (const k of this.breaths.keys()) pad((k % this.cols) * T, Math.floor(k / this.cols) * T, (k % this.cols) * T + T, Math.floor(k / this.cols) * T + T, 3 * T, 3 * T, 3 * T)
    for (const s of this.swings) pad(s.x - s.len - T, s.y, s.x + s.len + T, s.y + s.len + T, 3 * T, 3 * T, 3 * T)
    for (const k of this.kites) pad(Math.min(k.home, k.end) - T, k.y0 - KITE.swell, Math.max(k.home, k.end) + T, k.y0 + 2 * T, 3 * T, 3 * T, 4 * T)
  }

  /** köpeği yeniden doğuş yerine (ya da verilen ayak noktasına) koyar: iz silinir, bekler */
  resetChaser(x = this.spawn.x + PW / 2, y = this.spawn.y + PH) {
    const c = this.chaser
    if (!c) return
    c.head = 0
    c.count = 0
    c.since = 0
    c.arc = 0
    c.gap = 9
    c.growled = false
    c.x = c.px = x
    c.y = c.py = y
    c.state = 'wait'
  }

  private updatePlatforms(dt: number) {
    const p = this.player
    this.clock += dt
    if (this.hasScale) this.updateScales(dt)
    for (const pl of this.platforms) {
      if (pl.axis === 't') continue
      if (pl.axis === 'v') {
        this.updateVehicle(pl, dt)
        continue
      }
      if (pl.axis === 'n') {
        this.updateFuni(pl, dt)
        continue
      }
      if (pl.axis === 'w') {
        // şamandıra: su yüzüyle yükselir ve iner; yolcusunu taşa sokmaz (yolcu düşer)
        const y = buoyY(pl, this.duzenek!)
        pl.dx = 0
        pl.dy = y - pl.y
        pl.y = y
        if (p.dead || p.onPlatform !== pl) continue
        if (this.boxHitsSolid(p.x, y - p.h, p.w, p.h)) p.onPlatform = null
        else p.y = y - p.h
        continue
      }
      if (pl.axis === 'f') {
        // yüzen ada: basılıyken batar, gömülünce bir süre suyun altında kalır, sonra çıkar
        const ridden = this.ridden(pl)
        let ny = pl.y
        if (pl.under! > 0) {
          pl.under = Math.max(0, pl.under! - dt)
          ny = pl.max
        } else if (ridden) {
          ny = Math.min(pl.max, pl.y + SINK.rate * dt)
          if (ny >= pl.max) {
            pl.under = SINK.under
            for (const b of this.bodies()) if (b.onPlatform === pl) Object.assign(b, { onPlatform: null, grounded: false })
            this.events.push({ type: 'sink', x: pl.x + pl.w / 2, y: pl.y })
          }
        } else ny = Math.max(pl.min, pl.y - SINK.rise * dt)
        pl.dx = 0
        pl.dy = ny - pl.y
        pl.y = ny
        if (!p.dead && p.onPlatform === pl) p.y = pl.y - p.h
        continue
      }
      if (pl.axis === 'k') {
        this.updateBamboo(pl, dt)
        continue
      }
      if (pl.axis === 'a') {
        const [nx, ny] = moveArrow(this, this.marvel!, pl)
        // ok yayına döner: yolcusu düşer, ışınlanmaz
        const gone = ny !== pl.y
        pl.dx = gone ? 0 : nx - pl.x
        pl.x = nx
        pl.y = ny
        if (gone) for (const b of this.bodies()) if (b.onPlatform === pl) Object.assign(b, { onPlatform: null, grounded: false })
        if (p.dead || p.onPlatform !== pl) continue
        if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
        continue
      }
      if (pl.axis === 's' || pl.axis === 'l') {
        const [nx, ny] = moveSail(this, this.harika!, pl, dt)
        pl.dx = nx - pl.x
        pl.dy = ny - pl.y
        pl.x = nx
        pl.y = ny
        if (p.dead || p.onPlatform !== pl) continue
        if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
        // yolcusunu tavana sokmaz: yolcu düşer
        if (this.boxHitsSolid(p.x, ny - p.h, p.w, p.h)) Object.assign(p, { onPlatform: null, grounded: false, dropTimer: 0.22 })
        else p.y = ny - p.h
        continue
      }
      if (pl.axis === 'g') {
        // saat dişlisinin tepsisi: konumu saatten (GEAR), hep yatay; taşırken oyuncu taşa girecekse tepsiden düşer
        const a = pl.a0! + pl.dir * gearPhase(this.clock).turned - Math.PI / 2
        const nx = pl.cx! + Math.cos(a) * pl.r! - pl.w / 2
        const ny = pl.cy! + Math.sin(a) * pl.r!
        pl.dx = nx - pl.x
        pl.dy = ny - pl.y
        pl.x = nx
        pl.y = ny
        if (!p.dead && p.onPlatform === pl) {
          if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
          if (this.boxHitsSolid(p.x, pl.y - p.h, p.w, p.h)) {
            p.onPlatform = null
            p.grounded = false
          } else p.y = pl.y - p.h
        }
        continue
      }
      if (pl.axis === 'o' || pl.axis === 'b' || pl.axis === 'h') {
        let nx = pl.x
        let ny = pl.y
        if (pl.axis === 'h') {
          const d = pl.dance === 'kocari' ? KOCARI : HORON
          ny = pl.max - Math.abs(Math.sin(this.clock * d.beat)) * d.lift
        } else if (pl.axis === 'o') {
          const a = pl.a0! + pl.dir * pl.speed * this.clock
          nx = pl.cx! + Math.cos(a) * pl.r! - pl.w / 2
          ny = pl.cy! + Math.sin(a) * pl.r!
        } else {
          ny = this.ridden(pl) ? Math.max(pl.min, pl.y - pl.speed * dt) : Math.min(pl.max, pl.y + 22 * dt)
        }
        pl.dx = nx - pl.x
        pl.dy = ny - pl.y
        pl.x = nx
        pl.y = ny
        if (!p.dead && p.onPlatform === pl) {
          if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
          p.y = pl.y - p.h
        }
        continue
      }
      const before = pl.axis === 'x' ? pl.x : pl.y
      let next = before + pl.dir * pl.speed * dt
      if (next >= pl.max) {
        next = pl.max
        pl.dir = -1
      } else if (next <= pl.min) {
        next = pl.min
        pl.dir = 1
      }
      if (pl.axis === 'x') {
        pl.dx = next - pl.x
        pl.dy = 0
        pl.x = next
      } else {
        pl.dy = next - pl.y
        pl.dx = 0
        pl.y = next
      }
      if (!p.dead && p.onPlatform === pl) {
        // taşı: yatayda duvara çarpmasın
        if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
        p.y = pl.y - p.h
      }
    }
  }

  /**
   * Bambu yayı (BAMBOO): üstünde duran (oyuncu ya da eş) eğer; dolunca gerilir (uyarı), `hold` sn sonra kendiliğinden fırlatır.
   * Kimse yokken `back` sn'de doğrulur. Salın yeri eğilmeden: eğildiği yana kayar, iner; üstündekini taşır.
   */
  private updateBamboo(pl: Platform, dt: number) {
    const riders = this.bodies().filter((b) => b.grounded && b.onPlatform === pl)
    pl.vt = Math.min(9, pl.vt! + dt)
    if (riders.length) {
      const before = pl.bend!
      pl.bend = Math.min(1, before + dt / BAMBOO.charge)
      if (pl.bend >= 1) {
        if (before < 1) this.events.push({ type: 'bambooCreak', x: pl.x + pl.w / 2, y: pl.y })
        pl.bt = pl.bt! + dt
        if (pl.bt >= BAMBOO.hold) for (const r of riders) this.flingFrom(r, pl, false)
      }
    } else {
      pl.bend = Math.max(0, pl.bend! - dt / BAMBOO.back)
      pl.bt = 0
    }
    const e = pl.bend! * pl.bend! * (3 - 2 * pl.bend!)
    const nx = pl.cx! - pl.dir * BAMBOO.sway * e
    const ny = pl.cy! + BAMBOO.sink * e
    pl.dx = nx - pl.x
    pl.dy = ny - pl.y
    pl.x = nx
    pl.y = ny
    const p = this.player
    if (!p.dead && p.onPlatform === pl) {
      if (pl.dx !== 0 && !this.boxHitsSolid(p.x + pl.dx, p.y, p.w, p.h)) p.x += pl.dx
      p.y = pl.y - p.h
    }
  }

  /**
   * Bambudan fırlatma: o anki eğilmeyle (BAMBOO upLo..upHi, sideLo..sideHi), fırlatma yönüne; zıplayan gerilmişken basarsa tam
   * zamanında (`perfect` katı). Bambu fırlatınca boşalır (doğrulması updateBamboo'da).
   */
  private flingFrom(q: Player, pl: Platform, jumped: boolean) {
    const c = pl.bend!
    const perfect = jumped && pl.bt! > 0
    const k = perfect ? BAMBOO.perfect : 1
    q.vy = -(BAMBOO.upLo + (BAMBOO.upHi - BAMBOO.upLo) * c) * k
    q.vx = pl.dir * (BAMBOO.sideLo + (BAMBOO.sideHi - BAMBOO.sideLo) * c) * k
    q.y = pl.y - q.h
    q.facing = pl.dir
    q.fling = BAMBOO.keep
    q.grounded = false
    q.onPlatform = null
    q.coyote = 0
    q.buffer = 0
    q.canDash = true
    q.dashTime = 0
    pl.bt = 0
    pl.vt = 0
    if (perfect) this.events.push({ type: 'perfect' })
    this.events.push({ type: 'bambooFling', x: pl.x + pl.w / 2, y: pl.y, power: c })
  }

  /** ritim takımı şu an katı mı (saatten) */
  rhythmOn(t: number): boolean {
    const phase = Math.floor(this.clock / RHYTHM.half) % 2
    return t === RHYTHM_A ? phase === 0 : phase === 1
  }

  /** ritim değişiminde oyuncunun (ve eşin) içindeki bloklar beklemeye alınır; çıkılan bloklar beklemeden düşer */
  private updateRhythm() {
    if (!this.hasRhythm) return
    const phase = Math.floor(this.clock / RHYTHM.half) % 2
    const bodies = this.bodies()
    const covered = new Set<number>()
    for (const b of bodies)
      for (let ty = Math.floor(b.y / T); ty <= Math.floor((b.y + b.h - 0.001) / T); ty++)
        for (let tx = Math.floor(b.x / T); tx <= Math.floor((b.x + b.w - 0.001) / T); tx++) {
          const t = this.tile(tx, ty)
          if (t === RHYTHM_A || t === RHYTHM_B) covered.add(ty * this.cols + tx)
        }
    if (phase !== this.rhythmLast) {
      if (this.rhythmLast >= 0 && this.nearPlayer(RHYTHM_A, RHYTHM_B)) this.events.push({ type: 'beat' })
      this.rhythmLast = phase
      for (const k of covered) this.rhythmHold.add(k)
    }
    for (const k of [...this.rhythmHold]) if (!covered.has(k)) this.rhythmHold.delete(k)
  }

  /** donma anında oyuncunun (ve eşin) içindeki donan su karoları beklemeye alınır; çıkılan karo hemen donar. Yüzeyde yüzen
   *  buzun üstüne kaldırılır: havada asılı ince şeritte buzun içinde kalıp dibinden dikene düşüyordu (elle oynanan Ulaanbaatar) */
  private updateFrost() {
    const phase = this.frozen ? 1 : 0
    const bodies = this.bodies()
    // kaldırılan gövdenin karosu tutulmaz, hemen donar: yoksa aynı adımda yine suya batar
    if (phase && this.frostLast === 0) for (const b of bodies) this.liftOnIce(b)
    const covered = new Set<number>()
    for (const b of bodies)
      for (let ty = Math.floor(b.y / T); ty <= Math.floor((b.y + b.h - 0.001) / T); ty++)
        for (let tx = Math.floor(b.x / T); tx <= Math.floor((b.x + b.w - 0.001) / T); tx++) if (this.raw(tx, ty) === FROST) covered.add(ty * this.cols + tx)
    if (phase !== this.frostLast) {
      if (this.frostLast >= 0 && this.nearPlayer(FROST)) this.events.push({ type: phase ? 'freeze' : 'thaw' })
      this.frostLast = phase
      if (phase) for (const k of covered) this.frostHold.add(k)
    }
    for (const k of [...this.frostHold]) if (!covered.has(k)) this.frostHold.delete(k)
  }

  private liftOnIce(b: Player) {
    const x0 = Math.floor(b.x / T)
    const x1 = Math.floor((b.x + b.w - 0.001) / T)
    // gövdenin ortası suda olmasa da ayağı suda olan (kulacın tepesinde, ya da tam donarken düşen) da kaldırılır
    for (const at of [b.y + b.h / 2, b.y + b.h - 0.001]) {
      const ty = Math.floor(at / T)
      let wet = false
      let open = true
      for (let tx = x0; tx <= x1; tx++) {
        wet ||= this.raw(tx, ty) === FROST
        open &&= this.tile(tx, ty - 1) === EMPTY && !this.isSolid(tx, ty - 1)
      }
      if (!wet || !open) continue
      b.y = ty * T - b.h
      b.vy = Math.min(b.vy, 0)
      return
    }
  }

  /** oyuncunun 14 karo çevresinde bu karolardan var mı (ses uyarısı yalnız yakındayken) */
  private nearPlayer(a: number, b = a) {
    const cx = Math.floor((this.player.x + PW / 2) / T)
    const cy = Math.floor(this.player.y / T)
    for (let ty = cy - 9; ty <= cy + 9; ty++)
      for (let tx = cx - 14; tx <= cx + 14; tx++) {
        const c = this.raw(tx, ty)
        if (c === a || c === b) return true
      }
    return false
  }

    private updateCrumbles(dt: number) {
    for (const [idx, c] of this.crumbles) {
      if (!c.broken) {
        c.t += dt
        if (c.t >= 0.42) {
          c.broken = true
          c.respawn = 2.6
          this.events.push({ type: 'crumble' })
        }
      } else {
        c.respawn -= dt
        if (c.respawn <= 0) {
          // taş birinin (oyuncu ya da eş) içinde katılaşmaz: o çıkınca geri gelir
          const cell = { x: (idx % this.cols) * T, y: Math.floor(idx / this.cols) * T, w: T, h: T }
          if (!this.bodies().some((b) => overlap(b, cell))) this.crumbles.delete(idx)
        }
      }
    }
  }

  /** koşu hızının katı: nitro tüpü, yoksa Hızlı Koşu kuralı (ikisi çarpılmaz, büyüğü) */
  private runMul(p: Player) {
    return (p.nitro > 0 ? NITRO.speed : this.level.fastRun ? FAST_RUN.speed : 1) * (p.load ? GOLD.run : 1)
  }

  /** yere, halata ya da suya değince yetenek kurallarının hakları dolar (Kanatlı: havada zıplama, Süzülüş: güç) */
  private refillAir(p: Player) {
    if (this.level.wingAlways) p.airJump = true
    if (this.level.glide) p.glide = GLIDE.time
    p.gliding = false
  }

  /** Dash tuşu, atkı ve fizik aynı hakkı gösterir. Suya giriş anında p.swim bir adım geride kalabilir. */
  private hasEcho(p: Player) {
    return !p.canDash && p.powerReady && this.level.power === 'echo' && !p.grounded
      && this.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T)) !== SWIM
  }

  dashReady(p = this.player) {
    return p.dashCool <= 0 && p.dashTime <= 0 && (p.canDash || this.hasEcho(p))
  }

  private spendPower(p: Player) {
    p.powerReady = false
    p.powerPulse = POWER_PULSE
    p.powerX = p.x + p.w / 2
    p.powerY = p.y + p.h
  }

  /**
   * Duvar coyote'si: duvardan az önce ayrılan yolcu bastığında duvar hâlâ yanındaysa gövde duvara döner ve oradan seker. Duvardan
   * sekiyormuş gibi başladığı için menzil ve tırmanış uzamaz; duvarın tepesi geçildiyse sekme yoktur.
   */
  private backToWall(p: Player) {
    const dir = p.wallCo > 0 ? 1 : -1
    p.wallCo = 0
    if (this.level.noMercy) return
    for (let d = 1; d <= PHYS.wallCoyoteReach; d++) {
      if (!this.boxHitsWall(dir > 0 ? p.x + p.w + d - 1 : p.x - d, p.y + 2, 1, p.h - 4)) continue
      const x = dir > 0 ? Math.floor((p.x + p.w + d) / T) * T - p.w : Math.ceil((p.x - d) / T) * T
      if (Math.abs(x - p.x) > PHYS.wallCoyoteReach || this.boxHitsSolid(x, p.y, p.w, p.h)) return
      p.x = x
      p.wallDir = dir
      return
    }
  }

  /** dash bitince kalan yatay hız: koşunun biraz üstü */
  private afterDash(p: Player, vx: number) {
    return Math.sign(vx) * Math.min(Math.abs(vx), this.dashExit(p))
  }

  private dashExit(p: Player) {
    return PHYS.run * Math.max(this.runMul(p), 1.15)
  }

  /**
   * Yer dash'i sürerken basılan zıplama dash'i keser ve hemen zıplatır (dash'in sonunu bekleyince 142 ms gecikiyor, kenarda kayboluyordu).
   * Yalnız yatay dash'te, ayak altı zeminken ya da kenar koşanın coyote'de aldığı yoldan (~14 px) fazla geçilmemişken: atlayış uzamaz.
   * Dash hakkı yenilenmez, yere inmeden ikinci dash yoktur. Dash ile aynı anda basılan (`fresh` değil) zıplama dash'in sonunu bekler,
   * zemin biterse kenarda keser.
   */
  private cutDash(p: Player, fresh: boolean, dt: number) {
    if (p.dashDir[1] !== 0 || this.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T)) === SWIM) return
    const feet = p.y + p.h
    const floor = this.landingAt(p.x, p.y + 1, feet)
    if (floor) {
      if (!fresh) return
      p.grounded = true
      p.onPlatform = floor.plat
    } else {
      const past = (this.level.noMercy ? NO_MERCY.coyote : PHYS.coyote) * this.dashExit(p)
      if (!this.landingAt(p.x - p.dashDir[0] * past, p.y + 1, feet)) return
      p.coyote = dt
    }
    p.dashTime = 0
    p.vx = this.afterDash(p, p.dashDir[0] * PHYS.dashSpeed)
    p.vy = 0
  }

  /** İlk adımda ayaklar yerde olabilir. İniş ve yay sekmesi hareketten sonra çözülür, basışı onlara bırak. */
  private landingJump(p: Player, dt: number, gravity: number) {
    if (p.vy < 0) return false
    const feet = p.y + p.h
    if (this.landingAt(p.x, p.y + p.vy * dt, feet)) return true
    for (const s of this.springs) {
      const gap = s.y - feet
      if (gap < -4 || gap > p.buffer * (p.vy + gravity * p.buffer / 2)) continue
      // Zıplama tamponu içinde yaya inecekse “tam zamanında” sekmesi, yanından geçiyorsa hava adımı.
      const t = gap <= 0 ? dt : Math.max(dt, (Math.sqrt(p.vy * p.vy + 2 * gravity * gap) - p.vy) / gravity)
      const x = p.x + p.vx * t
      if (x < s.x + s.w && x + p.w > s.x) return true
    }
    return false
  }

  /** gövdeyi (yer, hız, dash yönü) harita yüksekliğine göre baş aşağı çevirir; iki kez çevirmek aynısıdır */
  private mirrorBody(p: Player) {
    p.y = this.rows * T - p.y - p.h
    p.vy = -p.vy
    p.dashDir[1] = -p.dashDir[1]
    p.powerY = this.rows * T - p.powerY
  }

  /**
   * Yolcunun adımı. Ters yerçekiminde aynı fizik baş aşağı okunan haritada koşar (`flip`): gövde aynalanır, adım atılır, geri
   * aynalanır; böylece tavanda koşmak, duvardan ve bacadan sekmek yerdekiyle birebir aynı ölçülerdedir. Göğe düşen, çukura düşen
   * gibi kaybolur. Platform, sandık, halat, su ve yay ters yürüyene yoktur.
   */
  private updatePlayer(dt: number, input: Input) {
    const p = this.player
    if (p.inv) {
      const n = this.events.length
      const bottom = this.rows * T
      this.mirrorBody(p)
      this.flip = true
      try {
        this.movePlayer(dt, { ...input, up: input.down, down: input.up })
      } finally {
        this.flip = false
        this.mirrorBody(p)
      }
      for (const e of this.events.slice(n)) if ('y' in e && typeof e.y === 'number') e.y = bottom - e.y
      if (this.flipJumped) {
        this.flipJumped = false
        this.guardFlip()
      }
    } else this.movePlayer(dt, input)
    if (p.dead) return
    if (p.inv && this.hasPortal) this.tryPortal()
    if (p.inv && this.realmGates.length) this.tryRealm()
    if (this.stateGates.length) this.tryStateGate()
  }

  /** Hâl kapısı (states.ts): gövde ortası kapıya girince bir kez çevirir. Büyürken gövdeye taş gelecekse hâl değişmez. */
  private tryStateGate() {
    const p = this.player
    const cx = p.x + p.w / 2
    const cy = p.y + p.h / 2
    const inside = (q: Box) => cx >= q.x && cx < q.x + q.w && cy >= q.y && cy < q.y + q.h
    if (p.gateLock >= 0 && !inside(this.stateGates[p.gateLock])) p.gateLock = -1
    if (p.gateLock >= 0) return
    const i = this.stateGates.findIndex(inside)
    if (i < 0) return
    p.gateLock = i
    const kind = this.stateGates[i].kind
    let blocked = false
    if (kind === 'flip') {
      p.inv = !p.inv
      p.grounded = false
      p.coyote = 0
      p.onPlatform = null
      p.hang = 0
      p.lift = p.falls = p.swim = p.gliding = false
      this.prevFeet = p.y + p.h
    } else if (kind === 'size') blocked = !this.resize(p, !p.small)
    else {
      const pole = kind === 'red' ? 1 : -1
      if (p.pole === pole) return
      p.pole = pole
    }
    this.events.push({ type: 'stateGate', kind, x: cx, y: cy, on: kind === 'flip' ? p.inv : kind === 'size' ? p.small : true, blocked })
  }

  /** boy değiştirir: ayaklar (ters yürürken baş ucu) yerinde kalır; büyüyen gövde sığmıyorsa yana en çok 6 px kayar, yine sığmazsa değişmez */
  private resize(p: Player, small: boolean): boolean {
    const [w, h] = small ? [SMALL.w, SMALL.h] : [PW, PH]
    const y = p.inv ? p.y : p.y + p.h - h
    const x0 = p.x + (p.w - w) / 2
    const was = p.small
    p.small = small
    for (const dx of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6])
      if (!this.boxHitsSolid(x0 + dx, y, w, h)) {
        Object.assign(p, { x: x0 + dx, y, w, h })
        return true
      }
    p.small = was
    return false
  }

  /** Mıknatıs taşı: gövdenin sütununda, yukarıda ve aşağıda ilk katıya dek bakar. Aynı kutup iter, zıt kutup çeker. */
  private magnetPull(p: Player): -1 | 0 | 1 {
    const tx = Math.floor((p.x + p.w / 2) / T)
    const look = (from: number, dir: 1 | -1) => {
      for (let k = 0; k < MAGNET.range; k++) {
        const t = this.raw(tx, from + dir * k)
        if (t === MAGNET_RED || t === MAGNET_BLUE) return (t === MAGNET_RED ? 1 : -1) * p.pole
        if (this.isSolid(tx, from + dir * k)) return 0
      }
      return 0
    }
    // aşağıdaki taş iterse yukarı (+), çekerse aşağı; yukarıdaki tersine
    const up = look(Math.floor((p.y - 0.5) / T), -1)
    const down = look(Math.floor((p.y + p.h + 0.5) / T), 1)
    return Math.sign(down - up) as -1 | 0 | 1
  }

  /** Yankı: plaka kaydı ve kapılar. Kapı, yankı plakadayken açılır; içinde biri (ya da sandık) varken kapanmaz. */
  private updateEcho(dt: number) {
    const bodies = this.bodies()
    for (const q of this.echoPlates) {
      const on = bodies.some((b) => b.grounded && !b.inv && !b.small && overlap({ x: b.x, y: b.y + 2, w: b.w, h: b.h }, q))
      const last = q.log[q.log.length - 1]
      if (on !== last[1]) {
        q.log.push([this.clock, on])
        if (on) this.events.push({ type: 'echoPress', x: q.x + q.w / 2, y: q.y })
      }
      q.pressed = on
    }
    const on = this.echoPlates.map((q) => echoNow(q, this.clock))
    for (const g of this.echoGates) {
      const want = g.plate >= 0 && on[g.plate]
      const held = g.open && !want && g.cells.some((c) => [...bodies, ...this.crates].some((b) => overlap(b, { x: c.tx * T, y: c.ty * T, w: T, h: T })))
      const open = want || held
      if (open !== g.open) {
        const c = g.cells[0]
        this.events.push({ type: 'echoGate', open, x: c.tx * T + T / 2, y: c.ty * T + T / 2 })
      }
      g.open = open
      g.slide = Math.max(0, Math.min(1, g.slide + (open ? dt : -dt) * 7))
    }
  }

  /** Hafıza taşları: basılan gerçek taş yanık kalır, içinden geçilen sahte kırılır (yalnız çizim ve ses; fizik değişmez) */
  private memoryBody(p: Player) {
    if (p.dead) return
    const x0 = Math.floor(p.x / T)
    const x1 = Math.floor((p.x + p.w - 0.001) / T)
    const y0 = Math.floor((p.y - 1) / T)
    const y1 = Math.floor((p.y + p.h + 1) / T)
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        const t = this.raw(tx, ty)
        if (t !== MEM_REAL && t !== MEM_FAKE) continue
        const k = ty * this.cols + tx
        if (this.memSeen.has(k)) continue
        const real = t === MEM_REAL
        if (real ? !p.grounded : !overlap(p, { x: tx * T, y: ty * T, w: T, h: T })) continue
        this.memSeen.add(k)
        this.events.push({ type: 'memory', real, x: tx * T + T / 2, y: ty * T + T / 2 })
      }
  }

  private movePlayer(dt: number, input: Input) {
    const p = this.player
    const wasGrounded = p.grounded
    // elinde top olanın dash tuşu topu atar, masa tenisinde gelen topa vurur (sports.ts)
    if (input.dashPressed && this.spor && !this.flip && sporDash(this, p)) input = { ...input, dashPressed: false }

    // zamanlayıcılar
    p.coyote = p.grounded ? (this.level.noMercy ? NO_MERCY.coyote : PHYS.coyote) : Math.max(0, p.coyote - dt)
    p.buffer = input.jumpPressed ? (this.level.noMercy ? NO_MERCY.buffer : PHYS.buffer) : Math.max(0, p.buffer - dt)
    p.wallLock = Math.max(0, p.wallLock - dt)
    p.dropTimer = Math.max(0, p.dropTimer - dt)
    p.landTimer = Math.max(0, p.landTimer - dt)
    if (p.powerPulse > 0) p.powerPulse = Math.max(0, p.powerPulse - dt)
    p.fling = Math.max(0, p.fling - dt)
    // uçuş tüyü: süre her durumda akar; bitmesine `warn` kala bir kez uyarı sesi (halka render'da nabız gibi soluklaşır)
    if (p.fly > 0) {
      const before = p.fly
      p.fly = Math.max(0, p.fly - dt)
      if (before > FLIGHT.warn && p.fly <= FLIGHT.warn) this.events.push({ type: 'flyWarn' })
    }
    // nefes: baş derin suyun içindeyse azalır, dışındaysa hemen dolar
    if (this.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + 2) / T)) === SWIM) {
      const before = p.air
      p.air -= dt
      // son üç saniyede her saniye bir uyarı: ses, titreşim ve kabarcık (render, Game)
      for (const left of [3, 2, 1]) if (before >= left && p.air < left) this.events.push({ type: 'breath', left })
      if (p.air <= 0) {
        p.air = 0
        this.events.push({ type: 'drown' })
        return this.kill()
      }
    } else p.air = AIR.max

    const ix = (input.right ? 1 : 0) - (input.left ? 1 : 0)
    this.pushIx = ix
    const iy = (input.down ? 1 : 0) - (input.up ? 1 : 0)
    if (ix !== 0 && p.dashTime <= 0) p.facing = ix > 0 ? 1 : -1

    if (this.harika && p.ride >= 6) tickFlame(this, p, dt, input)
    else if (this.harika && !this.flip && moveHarika(this, this.harika, p, dt, input, ix, iy)) {
      this.prevDown = input.down
      this.refillAir(p)
      return
    }

    if (this.marvel && !this.flip && moveMarvel(this, this.marvel, p, dt, input, ix, iy)) {
      this.prevDown = input.down
      this.refillAir(p)
      return
    }

    // halat ve teleferik: tutunurken yerçekimi yok, kendi hareketi var
    p.regrab = Math.max(0, p.regrab - dt)
    if (p.swingLock > 0) p.swingLock = Math.max(0, p.swingLock - dt)
    if (p.barLock > 0) p.barLock = Math.max(0, p.barLock - dt)
    p.strokeCool = Math.max(0, p.strokeCool - dt)
    if (p.hang === 0 && p.regrab <= 0 && !p.grounded && p.dashTime <= 0 && !this.flip) this.tryGrab()
    if (p.hang !== 0) {
      p.wing = false
      p.fling = 0
      this.refillAir(p)
      if (this.updateHang(dt, input, ix, iy)) {
        // halatta tırmanırken de evren kapısından geçilir
        if (this.realmGates.length) this.tryRealm()
        return
      }
    }

    // aşağıya basınca tek yönlü platformdan in (eski "aşağı + zıpla" da çalışır)
    const downPressed = input.down && !this.prevDown
    this.prevDown = input.down
    if ((downPressed || (input.down && input.jumpPressed)) && p.grounded && this.standingOnOneway()) {
      p.dropTimer = 0.22
      p.buffer = 0
      p.grounded = false
      p.onPlatform = null
      p.y += 1
    }

    // dash: art arda basışta kısa bekleme; beklemenin sonuna doğru basılan dash sırada bekler
    p.dashCool = Math.max(0, p.dashCool - dt)
    const dashing = p.dashTime > 0
    p.dashWake = dashing ? DASH_WAKE : Math.max(0, p.dashWake - dt)
    const echo = (input.dashPressed || p.dashQueued > 0) && this.hasEcho(p)
    // yalnız dash hakkı varken ya da bekleme sırasında basılan sıraya girer (hakkı yokken basılan yere inince patlamaz)
    p.dashQueued = input.dashPressed && (p.canDash || echo || p.dashCool > 0) ? PHYS.dashBuffer : Math.max(0, p.dashQueued - dt)
    if (p.dashQueued > 0 && (p.canDash || echo) && p.dashTime <= 0 && p.dashCool <= 0) {
      if (echo) this.spendPower(p)
      p.dashQueued = 0
      p.dashCool = PHYS.dashCooldown
      let dx = ix
      let dy = iy
      if (dx === 0 && dy === 0) dx = p.facing
      // yerdeyken aşağı dash anlamsız: yataya çevir
      if (p.grounded && dy > 0) dy = 0
      if (dx === 0 && dy === 0) dx = p.facing
      const len = Math.hypot(dx, dy)
      p.dashDir = [dx / len, dy / len]
      p.dashTime = PHYS.dashTime * (this.level.shortDash ? SHORT_DASH.time : 1)
      p.canDash = false
      p.gliding = false
      p.fling = 0
      p.wallCo = 0
      p.grounded = false
      p.onPlatform = null
      this.flowMove('dash')
      this.events.push({ type: 'dash' })
    } else if (input.aim && p.dashTime > 0) {
      // geç gelen yön: dash tuşundan sonraki DASH_AIM sn içinde basılan yön dash'i baştan yönlendirir
      const full = PHYS.dashTime * (this.level.shortDash ? SHORT_DASH.time : 1)
      const [ax] = input.aim
      const ay = input.aim[1] > 0 && this.boxHitsSolid(p.x, p.y + 1, p.w, p.h) ? 0 : input.aim[1]
      if (full - p.dashTime <= DASH_AIM && (ax !== 0 || ay !== 0)) {
        const len = Math.hypot(ax, ay)
        // ters yöne dönen baştan atılır; aynı yana kıvrılan kalan yolunu gider (dash'in menzili uzamaz)
        if (ax * p.dashDir[0] + ay * p.dashDir[1] < 0) p.dashTime = full
        p.dashDir = [ax / len, ay / len]
        if (ax !== 0) p.facing = ax > 0 ? 1 : -1
      }
    }

    // altın taşıyanı rüzgâr oynatmaz, açık şemsiyeyi daha çok iter
    const wind = p.load ? 0 : this.windAt() * (p.canopy ? UMBRELLA.wind : 1)
    this.windNow = wind

    if (dashing && p.buffer > 0) this.cutDash(p, input.jumpPressed, dt)
    if (p.dashTime > 0) {
      p.dashTime -= dt
      p.vx = p.dashDir[0] * PHYS.dashSpeed
      p.vy = p.dashDir[1] * PHYS.dashSpeed
      if (p.dashTime <= 0) {
        p.vx = this.afterDash(p, p.vx)
        if (p.vy < 0) p.vy *= 0.45
      }
    } else {
      // yatay kontrol. Rüzgâr hedef hızı kaydırır (hıza eklenen ivme, hedefe kırpılınca siliniyordu): havada her zaman,
      // yerde yalnız yürürken; dururken itmez ki dar taşta kaydırmasın. Esinti güçlüyken atlayış belirgin uzar ya da kısalır
      const wasSwim = p.swim
      p.swim = this.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T)) === SWIM
      // suya dalış: yalnız çizim ve ses için (yüzeyde halka, yumuşak "blop"); fiziği değiştirmez
      if (p.swim && !wasSwim && p.vy > 30) this.events.push({ type: 'dip', x: p.x + p.w / 2, y: p.y + p.h / 2 })
      // yükselen hava: gövdenin ortası termalde ve aşağı basılmıyorsa (aşağı basan termalden süzülüp iner)
      p.lift = this.hasLift && !this.flip && !p.swim && !p.load && iy <= 0 && this.inLift(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T))
      // şelale: gövdenin ortası şelalede (suda değilken); girişte bir kez su sıçrar
      const inFalls = this.hasFalls && !this.flip && !p.swim && this.raw(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T)) === WATERFALL
      if (inFalls && !p.falls) this.events.push({ type: 'splash', x: p.x + p.w / 2, y: p.y + p.h / 2 })
      p.falls = inFalls
      // mıknatıs: aşağı basan yolcu kaldırılmaz (tavandan bırakır)
      p.mag = this.hasMagnet && p.pole !== 0 && !p.swim ? this.magnetPull(p) : 0
      const raised = p.mag > 0 && iy <= 0
      if (p.nitro > 0) p.nitro = Math.max(0, p.nitro - dt)
      const run = PHYS.run * this.runMul(p)
      const target = p.swim ? ix * PHYS.swimRun : ix * run + wind * (p.grounded ? (ix !== 0 ? PHYS.windGround : 0) : PHYS.windAir)
      let accel: number
      if (p.grounded) {
        if (p.onIce) accel = ix !== 0 ? PHYS.accelIce : PHYS.decelIce
        else if (p.onWet) accel = ix !== 0 ? PHYS.accelWet : PHYS.decelWet
        else accel = ix !== 0 ? PHYS.accelGround : PHYS.decelGround
      } else accel = ix !== 0 ? PHYS.accelAir : PHYS.dragAir
      if (p.swim) accel = 520
      if (p.wallLock > 0) accel *= 0.25
      // bambudan fırlayan, uçurtmadan bırakan: atış yayı korunur, yön tuşu az döndürür
      if (p.fling > 0 && !p.grounded) accel *= FLING_CONTROL
      if (p.vx < target) p.vx = Math.min(target, p.vx + accel * dt)
      else if (p.vx > target) p.vx = Math.max(target, p.vx - accel * dt)

      // yerçekimi (suda yavaş batar; dash suda da yenilenir)
      // aşağı basan dalar (9 Aralık 2026, kullanıcı: su altı geçitlerine girmek zordu; yalnız batarak iniliyordu)
      const dive = p.swim && iy > 0
      let g = p.swim ? PHYS.swimGravity * (dive ? PHYS.swimDiveG : 1) : PHYS.gravity
      if (p.vy < 0 && !input.jump && !p.swim && p.fling <= 0) g *= PHYS.lowJumpMul
      const moon = this.level.lowGravity && !p.swim
      if (moon) g *= MOON.gravity
      if (this.level.heavy && !p.swim) g *= HEAVY.gravity
      // şelale aşağı iter: yukarı hız hızla söner, düşüş daha hızlıdır
      if (p.falls) g *= p.vy < 0 ? FALLS.up : FALLS.gravity
      if (p.mag < 0) g *= MAGNET.heavy
      if (p.small && p.vy > 0 && !p.swim) g *= SMALL.gravity
      const jumpMul = (p.small ? SMALL.jump : 1) * (p.load ? GOLD.jump : 1)
      // uçuş tüyü: zıplama basılıyken yavaş yükselir (zıplamanın hızlı yükselişi önce kendi söner), bırakınca süzülür
      const flying = p.fly > 0 && !p.swim && !p.lift
      // Süzülüş kuralı: havada zıplama basılıyken güç harcanır; önce kısa yükseliş, sonra yavaş süzülüş (yerde dolar)
      p.gliding = !!this.level.glide && !flying && !p.lift && !p.swim && !p.grounded && input.jump && p.glide > 0 && p.vy >= -GLIDE.rise
      if (p.gliding) {
        const rising = GLIDE.time - p.glide < GLIDE.lift
        p.glide = Math.max(0, p.glide - dt)
        if (rising) p.vy = Math.max(-GLIDE.rise, p.vy - GLIDE.accel * dt)
        else if (p.vy > GLIDE.fall) p.vy = Math.max(GLIDE.fall, p.vy - GLIDE.accel * dt)
        else p.vy = Math.min(GLIDE.fall, p.vy + g * dt)
      } else if (raised) p.vy = Math.max(-MAGNET.rise, p.vy - MAGNET.accel * dt)
      else if (p.lift) p.vy = Math.max(-THERMAL.rise, p.vy - THERMAL.accel * dt)
      // tüy alındıktan sonraki ilk FLIGHT.kick saniye zıplama basılı olmasa da yükselir: uçuş alınır alınmaz başlar
      // (11 Aralık 2026, kullanıcı: uçma kısmı direkt aldığımız gibi başlasın); sonra basılıyken yükselir, bırakınca süzülür
      // uçuş haritanın tepesinden bir karo yukarıda (FLIGHT.ceil) itmeyi keser, oradan süzülür (11 Aralık 2026, kullanıcı:
      // Şırnak'ta tüyle haritanın çok üstüne çıkılıyordu)
      else if (flying && (input.jump || p.fly > FLIGHT.time - FLIGHT.kick) && p.y > FLIGHT.ceil) {
        if (p.vy >= -FLIGHT.rise) p.vy = Math.max(-FLIGHT.rise, p.vy - FLIGHT.accel * dt)
        else p.vy = Math.min(PHYS.fallMax, p.vy + g * dt)
      } else if (flying && p.vy > FLIGHT.glide) p.vy = Math.max(FLIGHT.glide, p.vy - FLIGHT.accel * dt)
      else if (flying) p.vy = Math.min(FLIGHT.glide, p.vy + g * dt)
      else if (p.canopy) p.vy = p.vy > UMBRELLA.fall ? Math.max(UMBRELLA.fall, p.vy - UMBRELLA.accel * dt) : Math.min(UMBRELLA.fall, p.vy + g * dt)
      else p.vy = Math.min(p.swim ? (dive ? PHYS.swimDive : PHYS.swimSink) : PHYS.fallMax * (moon ? MOON.fall : 1) * (p.falls ? FALLS.fallMax : 1) * (p.small && p.mag >= 0 ? SMALL.fall : 1), p.vy + g * dt)
      if (p.swim) {
        p.canDash = true
        p.wing = false
        p.fling = 0
        this.refillAir(p)
        // kulaç: her zıplama basışı yukarı yüzdürür. Suda zıplanmaz (16 Aralık 2026, kullanıcı): başı yüzeydeyken yalnız
        // kıyının dibinde kenara tırmanılır (`shoreBeside`); açık suda yüzeyde basmak yalnız su üstünde tutar.
        if (p.buffer > 0 && p.strokeCool <= 0) {
          const head = this.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y - 3) / T))
          p.vy = head === SWIM ? -PHYS.swimStroke : this.shoreBeside(p) || (this.duzenek && buoyBeside(this, p)) ? -PHYS.swimLeap : -PHYS.swimFloat
          p.buffer = 0
          p.strokeCool = PHYS.strokeCool
          this.events.push({ type: 'swim' })
        }
      }

      // duvar
      p.wallDir = 0
      // şelalede ıslak kaya: duvara tutunulmaz, duvardan sekilmez
      if (!p.grounded && !p.falls) {
        if (this.boxHitsWall(p.x - 1, p.y + 2, 1, p.h - 4)) p.wallDir = -1
        else if (this.boxHitsWall(p.x + p.w, p.y + 2, 1, p.h - 4)) p.wallDir = 1
        if (p.wallDir !== 0 && ix === p.wallDir && p.vy > PHYS.wallSlideMax) p.vy = PHYS.wallSlideMax
      }
      if (p.wallDir !== 0) p.wallCo = p.wallDir * PHYS.wallCoyote
      else if (p.wallCo !== 0) p.wallCo = p.grounded || p.falls ? 0 : Math.sign(p.wallCo) * Math.max(0, Math.abs(p.wallCo) - dt)

      // baca: havada, duvara değmeden, iki yakın duvarın arasında (yalnız basılı tuş varken bakılır)
      const chim = p.buffer > 0 && !p.swim && !flying && !p.lift && !p.falls && !p.grounded && p.coyote <= 0 && p.wallDir === 0 && p.wallLock <= 0 && !p.onPlatform ? this.chimneySide(p) : 0

      if (p.buffer > 0 && p.wallCo !== 0 && p.wallDir === 0 && chim === 0 && !p.swim && !p.grounded && p.coyote <= 0 && p.wallLock <= 0) this.backToWall(p)

      // zıplama
      if (p.buffer > 0 && !p.swim) {
        if (p.grounded && p.onPlatform?.axis === 'k') {
          // bambu yayının salından zıplayan bambunun eğilmesiyle fırlar (BAMBOO)
          this.flingFrom(p, p.onPlatform, true)
          this.events.push({ type: 'jump' })
        } else if (p.grounded || p.coyote > 0) {
          p.vy = -PHYS.jumpV * jumpMul
          p.buffer = 0
          p.coyote = 0
          p.grounded = false
          if (p.onPlatform && p.onPlatform.dy < 0) p.vy += p.onPlatform.dy / dt * 0.5
          // giden araçtan zıplayan aracın hızından pay alır (tekne, tramvay, otobüs; VEHICLE.carry)
          if (p.onPlatform?.axis === 'v' || p.onPlatform?.axis === 'a') p.vx += (p.onPlatform.dx / dt) * VEHICLE.carry
          if (p.onPlatform?.axis === 'n') {
            p.vx += (p.onPlatform.dx / dt) * FUNI.carry
            this.flowMove('funi')
          }
          p.onPlatform = null
          // banttan zıplayan bandın hızının bir kısmını yanına alır
          if (p.belt) p.vx += p.belt * BELT.speed * BELT.carry
          this.guardFlip()
          this.events.push({ type: 'jump' })
        } else if (p.wallDir !== 0) {
          // duvara doğru basılıyken "tırmanma sekmesi": daha dik, aynı duvara geri döner (bacada yalnız ağızda: baca karşıya sektirir)
          const inChimney = this.chimneyWalls(p) !== null
          const climb = ix === p.wallDir && (!inChimney || this.chimneyLip(p, p.wallDir))
          p.vx = -p.wallDir * (climb ? PHYS.wallJumpVX * 0.62 : PHYS.wallJumpVX)
          // bacada duvara değerken de baca sekmesiyle aynı itiş (21 Aralık 2026, kullanıcı: "sağ solda üst üste zıplama daha akıcı
          // olsun, bazen saçmalıyor"): eskiden değen sekme 292, değmeyen 300 px/sn yükseliyordu; sekişler 2,4 ve 2,5 karo arasında
          // sırayla değişiyor, ritim bir duvarda kısa bir duvarda uzun kalıyordu
          p.vy = (inChimney ? -CHIMNEY.vy : -PHYS.wallJumpVY * (climb ? 1.04 : 1)) * jumpMul
          p.facing = p.wallDir > 0 ? -1 : 1
          p.wallCo = 0
          p.wallLock = climb ? PHYS.wallLock * 0.7 : PHYS.wallLock
          p.buffer = 0
          if (this.level.wingAlways) p.airJump = true
          if (inChimney) p.hop++
          this.guardFlip()
          this.flowMove(inChimney ? 'chimney' : 'wall')
          this.events.push({ type: 'walljump' })
        } else if (chim !== 0) {
          // baca sekmesi: yakın duvardan karşı duvara (bkz. CHIMNEY)
          const out = ix === chim && this.chimneyLip(p, chim)
          p.vx = -chim * PHYS.wallJumpVX * (out ? 0.62 : 1)
          p.vy = -CHIMNEY.vy * jumpMul
          p.facing = chim > 0 ? -1 : 1
          p.wallLock = PHYS.wallLock * (out ? 0.7 : 1)
          p.buffer = 0
          p.hop++
          if (this.level.wingAlways) p.airJump = true
          this.guardFlip()
          this.flowMove('chimney')
          this.events.push({ type: 'walljump' })
        } else if (p.wing) {
          // kanat halkasının verdiği havada zıplama
          p.wing = false
          p.vy = -PHYS.jumpV * jumpMul
          p.buffer = 0
          this.guardFlip()
          this.flowMove('wing')
          this.events.push({ type: 'wingJump', x: p.x + p.w / 2, y: p.y + p.h, partner: p === this.partner })
        } else if (this.level.wingAlways && p.airJump && !(p.vy >= 0 && this.landingAt(p.x, p.y + p.vy * dt, p.y + p.h))) {
          // Kanatlı kuralı: kanat halkasının havadaki zıplaması her havada bir kez (yerdekiyle aynı hız). Bu adımda yere
          // değecekse (yer dash'inin sonu) hak harcanmaz: basış yerdeki zıplamayı bekler
          p.airJump = false
          p.vy = -PHYS.jumpV * jumpMul
          p.buffer = 0
          this.guardFlip()
          this.flowMove('wing')
          this.events.push({ type: 'wingJump', x: p.x + p.w / 2, y: p.y + p.h, partner: p === this.partner })
        } else if (input.jumpPressed && p.powerReady && this.level.power === 'step' && !flying && !p.lift && !this.landingJump(p, dt, g)) {
          // Yalnız yeni basış. Dash veya kulaç sırasında beklemiş bir tuş hava hakkını harcamasın.
          this.spendPower(p)
          p.vy = -PHYS.jumpV * jumpMul
          p.buffer = 0
          this.guardFlip()
          p.gliding = false
          // Dash → hava adımı → dash. Normal bekleme sürer, adımdan önceki dash komutu taşınmaz.
          p.canDash = true
          if (!input.dashPressed) p.dashQueued = 0
          this.events.push({ type: 'jump' })
        }
      }
    }

    // ── X hareketi
    this.moveX(p.vx * dt)
    // boss'un içine çekmesi (`pull`): çarpışmalı sürükleme; sığınak: sahanlık, duvar, menzil dışı
    for (const bs of [this.boss, this.boss2]) {
      const pv = bs && !this.flip ? bossPull(bs, p, p.grounded) : 0
      if (pv) this.moveX(pv * dt)
    }
    // suda aşağı basan dipteki dar ağza (su altı ışınlanma kapısı, tek karoluk geçit) çekilir (11 Aralık 2026, kullanıcı:
    // Tunceli'de suyun dibindeki kapıya aşağı okla inilemiyordu; 12 px gövdeyi 16 px ağza tam hizalamak gerekiyordu)
    const diving = p.swim && iy > 0 && p.dashTime <= 0
    if (diving) this.diveFunnel(dt)
    // ── Y hareketi
    p.grounded = false
    p.onIce = false
    p.onWet = false
    p.belt = 0
    const prevBottom = p.y + p.h
    this.moveY(p.vy * dt, prevBottom, diving)

    if (p.grounded) {
      p.wing = false
      p.fling = 0
      if (this.level.power) p.powerReady = true
      this.refillAir(p)
      // yürüyen bant üstündekini taşır (yatay hızına dokunmadan; duvara dayanınca durur)
      if (p.belt && p.dashTime <= 0) this.moveX(p.belt * BELT.speed * dt)
      if (p.dashTime <= 0) p.canDash = true
      if (!wasGrounded) {
        p.landTimer = 0.12
        this.events.push({ type: 'land' })
      }
      this.touchCrumbles()
      if (this.duzenek && !this.flip) treadBridge(this, this.duzenek, p)
    }

    this.flowTick(dt)

    if (p.grounded && Math.abs(p.vx) > 5) p.runTime += dt
    else p.runTime = 0

    // harita sınırları
    if (p.x < 0) {
      p.x = 0
      p.vx = 0
    }
    if (p.x + p.w > this.cols * T) {
      p.x = this.cols * T - p.w
      p.vx = 0
    }
    if (p.y > this.rows * T + 24) return this.kill()
    if (this.hasPortal && !this.flip) this.tryPortal()
    if (this.realmGates.length && !this.flip) this.tryRealm()
  }

  /** Evren kapısı: gövde ortası kapının karesine girince evren döner (kapıdan çıkana dek bir kez). */
  private tryRealm() {
    const p = this.player
    const cx = p.x + p.w / 2
    const cy = p.y + p.h / 2
    const inside = (q: Box) => cx >= q.x && cx < q.x + q.w && cy >= q.y && cy < q.y + q.h
    if (p.realmLock >= 0 && !inside(this.realmGates[p.realmLock])) p.realmLock = -1
    if (p.realmLock >= 0) return
    const i = this.realmGates.findIndex(inside)
    if (i < 0) return
    p.realmLock = i
    this.realm = this.realm === 0 ? 1 : 0
    const bodies = this.bodies()
    // geçişte birinin içine taş gelecekse evren dönmez (kimse sıkışmaz)
    const stuck = bodies.some((b) => this.inSolid(b))
    if (stuck) this.realm = this.realm === 0 ? 1 : 0
    this.events.push({ type: 'realm', x: cx, y: cy, realm: this.realm, blocked: stuck })
  }

  /**
   * Işınlanma: gövde ortası çifti olan bir kapının karesindeyse oyuncu çiftinin karesine konur, hız ve yön korunur.
   * Varılan kapıdan gövde ortası çıkana dek (`warpLock`) yeniden ışınlanmaz. Co-op'ta eş için de aynı yol (player geçici eş).
   */
  private tryPortal() {
    const p = this.player
    const cx = p.x + p.w / 2
    const cy = p.y + p.h / 2
    const inside = (q: Box) => cx >= q.x && cx < q.x + q.w && cy >= q.y && cy < q.y + q.h
    if (p.warpLock >= 0 && !inside(this.portals[p.warpLock])) p.warpLock = -1
    if (p.warpLock >= 0) return
    for (const q of this.portals) {
      if (q.to < 0 || !inside(q)) continue
      const d = this.portals[q.to]
      const nx = d.x + (T - p.w) / 2
      const ny = d.y + (T - p.h) / 2
      if (this.boxHitsSolid(nx, ny, p.w, p.h)) return
      const partner = p === this.partner
      this.events.push({ type: 'portal', x: cx, y: cy, tx: nx + p.w / 2, ty: ny + p.h / 2, partner })
      p.x = nx
      p.y = ny
      p.warpLock = q.to
      p.onPlatform = null
      p.grounded = false
      p.hang = 0
      // Kovalamaca: köpek de kapıdan geçer, varılan kapının başında kısa bekler (iz kapının ardından sürer)
      if (!partner) this.resetChaser(nx + p.w / 2, ny + p.h)
      return
    }
  }

  /** Havadayken gövdenin değdiği halat ya da teleferik: tutunulur. Halatta oyuncu halatın ortasına çekilir. */
  private tryGrab() {
    const p = this.player
    const cx = Math.floor((p.x + p.w / 2) / T)
    const y0 = Math.floor((p.y + 2) / T)
    const y1 = Math.floor((p.y + p.h - 2) / T)
    for (let ty = y0; ty <= y1; ty++) {
      if (this.tile(cx, ty) !== ROPE) continue
      const nx = cx * T + (T - p.w) / 2
      if (this.boxHitsSolid(nx, p.y, p.w, p.h)) return
      p.x = nx
      p.hang = 1
      break
    }
    // teleferik: halat başın hizasında (gövdenin üst yarısı halat karosunda)
    if (!p.hang && p.vy > -120) {
      const ty = Math.floor((p.y + 1) / T)
      if (this.tile(cx, ty) === CABLE) {
        const ny = ty * T + 7
        if (!this.boxHitsSolid(p.x, ny, p.w, p.h)) {
          p.y = ny
          p.hang = 2
        }
      }
    }
    // uçurtma: gövdenin üstü (eller) tutamağa değince; tutamağın altına asılır
    if (!p.hang && this.hasKite) {
      const cx = p.x + p.w / 2
      const i = this.kites.findIndex((k) => Math.abs(k.x - cx) <= KITE.reachX && p.y >= k.y - KITE.reachUp && p.y <= k.y + KITE.reachDown)
      if (i >= 0) {
        const k = this.kites[i]
        const nx = k.x - p.w / 2
        const ny = k.y + KITE.hang
        if (!this.boxHitsSolid(nx, ny, p.w, p.h)) {
          p.x = nx
          p.y = ny
          p.hang = 3
          p.kite = i
          if (k.s !== 1) this.events.push({ type: 'kiteFlap', x: k.x, y: k.y })
        }
      }
    }
    // swinging rope: the top of the body touches the moving handle; hangs below it
    if (!p.hang && this.hasSwing) {
      const cx = p.x + p.w / 2
      const i = this.swings.findIndex((s, k) => !(k === p.swing && p.swingLock > 0) && Math.abs(s.hx - cx) <= SWING.reachX && p.y >= s.hy - SWING.reachUp && p.y <= s.hy + SWING.reachDown)
      if (i >= 0) {
        const s = this.swings[i]
        const nx = s.hx - p.w / 2
        const ny = s.hy + SWING.hang
        if (!this.boxHitsSolid(nx, ny, p.w, p.h)) {
          p.x = nx
          p.y = ny
          p.hang = 4
          p.swing = i
          this.events.push({ type: 'swingGrab', x: s.hx, y: s.hy })
        }
      }
    }
    // jimnastik çubuğu: gövde ya da uzanan eller çubuğa yakınsa, geldiği yönde dönmeye başlar (contraptions.ts BAR)
    if (!p.hang && this.duzenek) {
      const cx = p.x + p.w / 2
      const cy = p.y + p.h / 2
      const i = this.duzenek.bars.findIndex((b, k) => !(k === p.bar && p.barLock > 0) && barGap(b, cx, cy) <= BAR.reach)
      const b = this.duzenek.bars[i]
      const ang = b ? Math.atan2(cx - b.x, cy - b.y) : 0
      if (b && !this.boxHitsSolid(b.x + Math.sin(ang) * BAR.radius - p.w / 2, b.y + Math.cos(ang) * BAR.radius - p.h / 2, p.w, p.h)) {
        const dir = Math.abs(p.vx) > 10 ? Math.sign(p.vx) : p.facing
        Object.assign(p, { hang: 5, bar: i, barAng: ang, barSpin: Math.cos(ang) >= 0 ? dir : -dir, buffer: 0 })
        this.events.push({ type: 'barGrab', x: b.x, y: b.y })
      }
    }
    if (p.hang) {
      p.vx = 0
      p.vy = 0
      p.canDash = true
      p.dashQueued = 0
      p.wallDir = p.wallCo = 0
      this.events.push({ type: 'grab' })
    }
  }

  /** Tutunurken hareket; serbest kaldıysa false döner (normal fizik sürer). */
  private updateHang(dt: number, input: Input, ix: number, iy: number): boolean {
    const p = this.player
    const cx = Math.floor((p.x + p.w / 2) / T)
    const release = (vy: number, vx: number) => {
      p.hang = 0
      p.regrab = PHYS.regrab
      p.vy = vy
      p.vx = vx
      p.buffer = 0
    }
    if (input.dashPressed) {
      // dash atınca bırakır, dash normal yoldan atılır
      if (p.hang === 4) p.swingLock = SWING.lock
      p.hang = 0
      p.kite = -1
      p.regrab = PHYS.regrab
      p.barLock = BAR.lock
      return false
    }
    if (p.hang === 5) {
      // jimnastik çubuğu: sabit açısal hızla döner; zıplayınca teğet yönünde çıkar, aşağı basınca düz düşer
      const b = this.duzenek!.bars[p.bar]
      const letGo = (vx: number, vy: number) => {
        release(vy, vx)
        p.regrab = BAR.regrab
        p.barLock = BAR.lock
      }
      if (p.buffer > 0) {
        this.flowMove('swing')
        letGo(p.barSpin * Math.cos(p.barAng) * BAR.launch, -p.barSpin * Math.sin(p.barAng) * BAR.launch)
        p.fling = BAR.keep
        if (Math.abs(p.vx) > 10) p.facing = p.vx > 0 ? 1 : -1
        this.guardFlip()
        this.events.push({ type: 'barLaunch', x: b.x, y: b.y })
        return false
      }
      if (input.down && iy > 0) {
        letGo(0, 0)
        return false
      }
      const ang = p.barAng + (p.barSpin * Math.PI * 2 * dt) / BAR.period
      const nx = b.x + Math.sin(ang) * BAR.radius - p.w / 2
      const ny = b.y + Math.cos(ang) * BAR.radius - p.h / 2
      // taşa çarpacaksa elinden kayar
      if (this.boxHitsSolid(nx, ny, p.w, p.h)) {
        letGo(0, 0)
        return false
      }
      p.barAng = ang > Math.PI ? ang - Math.PI * 2 : ang < -Math.PI ? ang + Math.PI * 2 : ang
      p.x = nx
      p.y = ny
    } else if (p.hang === 4) {
      // swinging rope: hangs below the handle; jump (or down) lets go with the rope's tangential velocity
      const s = this.swings[p.swing]
      const letGo = (vy: number) => {
        release(vy, s.vx)
        p.swingLock = SWING.lock
        p.fling = SWING.keep
      }
      if (p.buffer > 0) {
        this.flowMove('swing')
        letGo(s.vy - SWING.boost)
        this.guardFlip()
        if (ix !== 0) p.vx += ix * PHYS.run * 0.4
        this.events.push({ type: 'jump' })
        return false
      }
      if (input.down && iy > 0) {
        this.flowMove('swing')
        letGo(s.vy)
        return false
      }
      if (ix !== 0) p.facing = ix > 0 ? 1 : -1
      const nx = s.hx - p.w / 2
      const ny = s.hy + SWING.hang
      // never carried into rock: the rider slips off instead
      if (this.boxHitsSolid(nx, ny, p.w, p.h)) {
        letGo(Math.max(0, s.vy))
        return false
      }
      p.x = nx
      p.y = ny
    } else if (p.hang === 3) {
      // uçurtma: tutamağın altında asılı gider; zıplayınca (ya da aşağı basınca) uçurtmanın hızıyla bırakır
      const k = this.kites[p.kite]
      const kvx = k.v * k.dir
      // tutamağın dikey hızı: yayın eğimi × hat boyunca hız (yükselirken eksi)
      const span = Math.abs(k.end - k.home)
      const kvy = span > 0 ? ((-KITE.swell * Math.PI) / span) * Math.cos((Math.PI * (k.x - k.home) * k.dir) / span) * k.v : 0
      const letGo = (vy: number) => {
        release(vy, kvx)
        p.kite = -1
        p.fling = KITE.keep
      }
      if (p.buffer > 0) {
        this.flowMove('kite')
        letGo(-PHYS.jumpV * 0.92 + Math.min(0, kvy))
        this.guardFlip()
        if (ix !== 0) p.vx += ix * PHYS.run * 0.4
        this.events.push({ type: 'jump' })
        return false
      }
      if (input.down && iy > 0) {
        this.flowMove('kite')
        letGo(Math.max(0, kvy))
        return false
      }
      if (ix !== 0) p.facing = ix > 0 ? 1 : -1
      const nx = k.x - p.w / 2
      const ny = k.y + KITE.hang
      // taşa sokmaz: uçurtma yolcusunu taşın içine taşıyacaksa oyuncu elinden kayar (düşer)
      if (this.boxHitsSolid(nx, ny, p.w, p.h)) {
        letGo(0)
        return false
      }
      p.x = nx
      p.y = ny
    } else if (p.hang === 1) {
      if (p.buffer > 0) {
        release(-PHYS.jumpV * 0.92, ix * PHYS.run)
        this.guardFlip()
        this.events.push({ type: 'jump' })
        return false
      }
      // tırmanma: halatın bittiği yerde durur; aşağıda halat biterse bırakır
      if (iy !== 0) {
        const ny = p.y + iy * PHYS.ropeClimb * dt
        const probe = iy < 0 ? Math.floor((ny + 3) / T) : Math.floor((ny + p.h - 2) / T)
        // alt ucundan parmak ucuyla tutunan da tırmanır: tutunma `p.y + 2`ye, tırmanış `p.y + 3`e bakıyordu, aradaki pikselde asılı kalınıyordu
        const tip = iy < 0 && this.tile(cx, Math.floor((p.y + 2) / T)) === ROPE
        if ((tip || this.tile(cx, probe) === ROPE) && !this.boxHitsSolid(p.x, ny, p.w, p.h)) p.y = ny
        else if (iy > 0) {
          release(0, 0)
          return false
        }
      }
    } else {
      // teleferikten bırakınca düz aşağı inilir (yukarı sıçrayan, düşerken aynı teli yeniden yakalardı)
      if (p.buffer > 0 || (input.down && iy > 0)) {
        release(0, ix * PHYS.run * 0.6)
        p.regrab = 0.35
        return false
      }
      if (ix !== 0) {
        p.facing = ix > 0 ? 1 : -1
        const nx = p.x + ix * PHYS.cableMove * dt
        const ncx = Math.floor((nx + p.w / 2) / T)
        const ty = Math.floor((p.y - 7 + 1) / T)
        if (this.tile(ncx, ty) === CABLE && !this.boxHitsSolid(nx, p.y, p.w, p.h)) p.x = nx
      }
    }
    p.vx = 0
    p.vy = 0
    p.grounded = false
    p.coyote = 0
    p.runTime = 0
    return true
  }

  /** on ground that "down" drops through (the talk bubble offers no page turn there) */
  standingOnOneway(): boolean {
    const p = this.player
    if (p.onPlatform) return true
    const ty = Math.floor((p.y + p.h + 1) / T)
    const x0 = Math.floor(p.x / T)
    const x1 = Math.floor((p.x + p.w - 0.001) / T)
    let any = false
    for (let tx = x0; tx <= x1; tx++) {
      if (this.isSolid(tx, ty)) return false
      if (this.tile(tx, ty) === ONEWAY) any = true
    }
    return any
  }

  private moveX(dx: number) {
    const p = this.player
    if (dx === 0) return
    let nx = p.x + dx
    // taşın yan yüzüne, üst kenarına az kala çarptıysan üstüne çık (yerde yürürken tetiklenmez: taş 16 px)
    if (this.boxHitsSolid(nx, p.y, p.w, p.h)) {
      for (let k = 1; k <= PHYS.stepUp; k++)
        if (!this.boxHitsSolid(nx, p.y - k, p.w, p.h) && !this.boxHitsSolid(p.x, p.y - k, p.w, p.h)) {
          p.y -= k
          if (p.vy > 0) p.vy = 0
          break
        }
    }
    // suda geçit ağzı: baş ya da ayak taşın köşesine takıldıysa birkaç piksel kayıp geçide gir (yakın olan önce)
    if (p.swim && this.boxHitsSolid(nx, p.y, p.w, p.h)) {
      search: for (let k = 1; k <= PHYS.swimAssist; k++)
        for (const dir of [-1, 1]) {
          const y = p.y + dir * k
          if (!this.boxHitsSolid(nx, y, p.w, p.h) && !this.boxHitsSolid(p.x, y, p.w, p.h)) {
            p.y = y
            break search
          }
        }
    }
    const climbing = dx !== 0 && !!this.duzenek?.pillars.length && !this.flip && this.boxHitsSolid(nx, p.y, p.w, p.h) && climbPillar(this, this.duzenek, p, nx, dx > 0 ? 1 : -1, 1 / 120)
    if (this.boxHitsSolid(nx, p.y, p.w, p.h)) {
      if (dx > 0) nx = Math.floor((nx + p.w) / T) * T - p.w
      else nx = Math.floor(nx / T) * T + T
      // güvenlik: hâlâ çakışıyorsa eski konum
      if (this.boxHitsSolid(nx, p.y, p.w, p.h)) nx = p.x
      // dash değmeden biraz önce bittiyse de vuruş sayılır: gövde hâlâ koşudan hızlıdır (duvar sekmesinin hızı dash sayılmaz)
      if (((p.dashTime > 0 && p.dashDir[0] !== 0) || (p.dashCool > 0 && Math.abs(p.vx) > PHYS.run * 1.15)) && this.duzenek?.pillars.length && !this.flip) strikePillar(this, this.duzenek, { ...p, x: nx }, dx > 0 ? 1 : -1)
      if (p.dashTime > 0 && p.dashDir[1] === 0 && !climbing) p.dashTime = 0
      if (!climbing) p.vx = 0
    }
    // sandık: yandan çarpınca itilir; itilemiyorsa duvar gibi durdurur. Yalnız ona doğru yürüyen ve o yöne basan iter
    // (11 Aralık 2026, kullanıcı: Amasya'da yanına gelince sandık kendiliğinden itiliyordu); duran ya da uzaklaşan oyuncu
    // sandığa değse de onu kımıldatmaz
    for (const c of this.flip ? [] : this.crates) {
      if (c.vy !== 0 || c.sunk > 0 || dx === 0) continue
      const dir = dx > 0 ? 1 : -1
      if (dir !== Math.sign(c.x + c.w / 2 - (p.x + p.w / 2))) continue
      if (nx < c.x + c.w && nx + p.w > c.x && p.y < c.y + c.h && p.y + p.h > c.y + 0.5) {
        // oyuncu sandığın öbür yanından içine girmediyse (üstünden kayıp düşme hariç) it
        const want = dir > 0 ? nx + p.w - c.x : nx - (c.x + c.w)
        const step = Math.sign(want) * Math.min(Math.abs(want), PHYS.push * (1 / 120))
        const cx = c.x + step
        this.crateTurn = true
        const walled = this.boxHitsSolid(cx, c.y, c.w, c.h)
        this.crateTurn = false
        const free = !walled && !this.crates.some((o) => o !== c && o.sunk <= 0 && cx < o.x + o.w && cx + c.w > o.x && c.y < o.y + o.h && c.y + c.h > o.y) && cx >= 0 && cx + c.w <= this.cols * T
        const shove = free && !c.ice && p.dashTime <= 0 && this.pushIx === dir
        if (c.ice && free && !c.vx && p.dashTime > 0 && p.dashDir[0] !== 0) strikeIce(this, c, dir)
        if (shove) c.x = cx
        nx = dir > 0 ? c.x - p.w : c.x + c.w
        if (p.dashTime > 0 && p.dashDir[1] === 0) p.dashTime = 0
        p.vx = shove ? dir * PHYS.push : 0
      }
    }
    p.x = nx
  }

  /** Sandıklar: altı boşsa düşer; katı zemine, tek yönlü platforma ya da başka sandığa oturur; suya ya da boşluğa düşen yerine döner. */
  private updateCrates(dt: number) {
    this.crateTurn = true
    for (const c of this.crates) {
      if (c.sunk > 0) {
        c.sunk -= dt
        if (c.sunk <= 0) {
          c.x = c.rx
          c.y = c.ry
          c.vy = 0
        }
        continue
      }
      // buz önce kayar, altına SONRA bakılır: yoksa dolu bir yuvanın üstünden geçen blok eski sütuna geri çekilip takılır
      if (c.ice) slideIce(this, c, dt)
      // ağırlık merkezinin altı boşsa düşer: bir karoluk boşluğa da tam oturur (sütuna hizalanır)
      const ctx = Math.floor((c.x + c.w / 2) / T)
      const below = Math.floor((c.y + c.h + 0.001) / T)
      const ground = (tx: number, ty: number) => this.isSolid(tx, ty) || this.tile(tx, ty) === ONEWAY || (!!c.ice && floatsOn(this, tx, ty))
      const onCrate = (y: number) => this.crates.find((o) => o !== c && o.sunk <= 0 && o.vy === 0 && Math.abs(o.x - c.x) < c.w / 2 && Math.abs(o.y - y) < 0.5)
      if (c.vy === 0 && (ground(ctx, below) || onCrate(c.y + c.h))) continue
      if (c.vy === 0) {
        c.x = ctx * T
        if (c.ice) c.vx = 0
      }
      c.vy = Math.min(PHYS.fallMax, c.vy + PHYS.gravity * dt)
      let ny = c.y + c.vy * dt
      const row = Math.floor((ny + c.h) / T)
      let land: number | null = null
      if (ground(ctx, row) && c.y + c.h <= row * T + 0.5) land = row * T - c.h
      for (const o of this.crates) if (o !== c && o.sunk <= 0 && o.vy === 0 && Math.abs(o.x - c.x) < c.w / 2 && c.y + c.h <= o.y + 0.5 && ny + c.h >= o.y) land = o.y - c.h
      let hit = 0
      if (land !== null && ny >= land) {
        ny = land
        hit = c.vy
        c.vy = 0
        this.events.push({ type: 'land' })
      }
      c.y = ny
      if (hit > 0 && this.hasSeesaw) this.seeCrate(c, hit)
      // su ya da harita dışı: kaybolur, biraz sonra yerinde belirir
      const mid = this.tile(Math.floor((c.x + c.w / 2) / T), Math.floor((c.y + c.h / 2) / T))
      if ((!c.ice && (mid === WATER || mid === SWIM)) || c.y > this.rows * T + 16) {
        c.sunk = 1.4
        c.vy = 0
      }
    }
    this.crateTurn = false
  }

  /** o yüksekliğe inen gövde tek yönlü bir şeye basar mı (balon yolcusu) */
  landsOn(x: number, ny: number, prevBottom: number): boolean {
    return this.landingAt(x, ny, prevBottom) !== null
  }

  /** Verilen x için iniş noktası (katı zemin, tek yönlü tile, hareketli platform) */
  private landingAt(x: number, ny: number, prevBottom: number): { y: number; plat: Platform | null } | null {
    const p = this.player
    const bottom = ny + p.h
    let landY: number | null = null
    let landPlat: Platform | null = null
    if (this.boxHitsSolid(x, ny, p.w, p.h)) {
      const cand = Math.floor(bottom / T) * T - p.h
      // yalnızca tepesine düşülen zemin sayılır (yandan çarpma iniş değildir)
      if (cand + p.h >= prevBottom - 0.5 && !this.boxHitsSolid(x, cand, p.w, p.h)) landY = cand
      else if (x === p.x) landY = this.boxHitsSolid(x, cand, p.w, p.h) ? p.y : cand
    }
    if (p.dropTimer <= 0 && !this.flip) {
      const x0 = Math.floor(x / T)
      const x1 = Math.floor((x + p.w - 0.001) / T)
      const tyB = Math.floor((bottom - 0.001) / T)
      for (let tx = x0; tx <= x1; tx++) {
        if (this.tile(tx, tyB) === ONEWAY) {
          const top = tyB * T
          if (prevBottom <= top + 0.5 && bottom >= top) {
            const cand = top - p.h
            if (landY === null || cand < landY) landY = cand
          }
        }
      }
      for (const c of this.crates) {
        if (c.vy !== 0 || c.sunk > 0 || x + p.w <= c.x || x >= c.x + c.w) continue
        if (prevBottom <= c.y + 0.5 && bottom >= c.y) {
          const cand = c.y - p.h
          if (landY === null || cand < landY) {
            landY = cand
            landPlat = null
          }
        }
      }
      for (const pl of this.platforms) {
        if (x + p.w <= pl.x || x >= pl.x + pl.w) continue
        // suya gömülmüş yüzen adaya basılmaz
        if (pl.under) continue
        // saat dişlisinin tepsisi taşa yaklaşırken üstündekini taşa sokmaz: o an basılmaz (düşen düşer)
        if (pl.axis === 'g' && this.boxHitsSolid(x, pl.y - p.h, p.w, p.h)) continue
        const top = pl.y
        if (prevBottom <= top + Math.max(1, Math.abs(pl.dy) + 1) && bottom >= top) {
          const cand = top - p.h
          if (landY === null || cand <= landY) {
            landY = cand
            landPlat = pl
          }
        }
      }
    }
    return landY === null ? null : { y: landY, plat: landPlat }
  }

  /**
   * Dalış hunisi: suda aşağı basan oyuncunun ayağının altı kısmen taşsa ve yakında (bir karo içinde) altı açık bir sütun
   * varsa gövde o sütunun ortasına kayar; dar ağza (su altı kapısı, tek karoluk geçit) aşağı okla girilir.
   */
  private diveFunnel(dt: number) {
    const p = this.player
    const below = Math.floor((p.y + p.h + 1) / T)
    const x0 = Math.floor(p.x / T)
    const x1 = Math.floor((p.x + p.w - 0.001) / T)
    let blocked = false
    for (let tx = x0; tx <= x1; tx++) if (this.isSolid(tx, below)) blocked = true
    if (!blocked) return
    const cx = p.x + p.w / 2
    let target: number | null = null
    for (let tx = Math.floor((cx - T) / T); tx <= Math.floor((cx + T) / T); tx++) {
      if (this.isSolid(tx, below)) continue
      const x = tx * T + (T - p.w) / 2
      if (Math.abs(x - p.x) > T) continue
      if (target === null || Math.abs(x - p.x) < Math.abs(target - p.x)) target = x
    }
    if (target === null || target === p.x) return
    const nx = p.x + Math.sign(target - p.x) * Math.min(Math.abs(target - p.x), PHYS.diveFunnel * dt)
    if (!this.boxHitsSolid(nx, p.y, p.w, p.h)) p.x = nx
  }

  private moveY(dy: number, prevBottom: number, diving = false) {
    const p = this.player
    let ny = p.y + dy
    if (dy < 0) {
      // sandığın altına kafa atılmaz
      for (const c of this.flip ? [] : this.crates) {
        if (c.vy === 0 && c.sunk <= 0 && p.x < c.x + c.w && p.x + p.w > c.x && p.y >= c.y + c.h - 0.5 && ny < c.y + c.h) {
          ny = c.y + c.h
          p.vy = 0
          if (p.dashTime > 0) p.dashTime = 0
        }
      }
      if (this.boxHitsSolid(p.x, ny, p.w, p.h)) {
        // köşe düzeltmesi: kafa yalnızca tavanın köşesine değiyorsa yana kay, yükselmeye devam et
        let slid = false
        for (let n = 1; n <= PHYS.cornerAssist && !slid; n++) {
          for (const dir of [1, -1]) {
            if (!this.boxHitsSolid(p.x + dir * n, ny, p.w, p.h) && !this.boxHitsSolid(p.x + dir * n, p.y, p.w, p.h)) {
              p.x += dir * n
              slid = true
              break
            }
          }
        }
        if (!slid) {
          ny = Math.floor(ny / T) * T + T
          if (this.boxHitsSolid(p.x, ny, p.w, p.h)) ny = p.y
          p.vy = 0
          if (p.dashTime > 0) p.dashTime = 0
        }
      }
      p.y = ny
      p.onPlatform = null
      return
    }

    let hit = this.landingAt(p.x, ny, prevBottom)
    // kenar yardımı: düşerken zemini birkaç piksel ıskaladıysan üstüne al
    // yalnızca belirgin düşüşte ve gidilen yöne doğru: kenardan bilerek inen geri çekilmez
    // dalan oyuncu kenara çekilmez: dipteki dar ağza inmek istiyor (diveFunnel)
    // binilen araç: güverteyi kenardan ıskalayan düşen oyuncu, aracın ortasına doğru VEHICLE.assist px içinde güverteye alınır
    if (!hit && p.vy > 60 && p.dashTime <= 0 && !diving && !this.flip && (this.hasVehicle || this.hasFuni)) {
      for (const pl of this.platforms) {
        if ((pl.axis !== 'v' && pl.axis !== 'n') || pl.under) continue
        const gap = p.x + p.w <= pl.x ? pl.x - (p.x + p.w) : p.x >= pl.x + pl.w ? p.x - (pl.x + pl.w) : 0
        if (gap <= 0 || gap > VEHICLE.assist) continue
        const nx = p.x + (p.x + p.w <= pl.x ? gap + 1 : -(gap + 1))
        if (this.boxHitsSolid(nx, p.y, p.w, p.h)) continue
        const h = this.landingAt(nx, ny, prevBottom)
        if (h && h.plat === pl) {
          p.x = nx
          hit = h
          break
        }
      }
    }
    if (!hit && p.vy > 60 && p.dashTime <= 0 && !diving) {
      const dir = Math.abs(p.vx) > 5 ? Math.sign(p.vx) : p.facing
      for (let n = 1; n <= PHYS.ledgeAssist; n++) {
        const nx = p.x + dir * n
        if (this.boxHitsSolid(nx, p.y, p.w, p.h)) break
        const h = this.landingAt(nx, ny, prevBottom)
        if (h) {
          p.x = nx
          hit = h
          break
        }
      }
    }

    if (hit) {
      p.y = hit.y
      p.vy = 0
      p.grounded = true
      p.onPlatform = hit.plat
      if (p.dashTime > 0 && p.dashDir[1] > 0) p.dashTime = 0
      if (!hit.plat) {
        const ty = Math.floor((p.y + p.h + 1) / T)
        const cx = Math.floor((p.x + p.w / 2) / T)
        p.onIce = this.tile(cx, ty) === ICE || !!this.level.slippery
        p.onWet = this.tile(cx, ty) === WET
        if (this.hasBelt && !this.flip) p.belt = this.belts.get(ty * this.cols + cx) ?? 0
        // vals pisti bant gibi taşır; yönü ölçüden (WALTZ)
        if (this.hasWaltz && !this.flip && this.waltz.has(ty * this.cols + cx)) p.belt = waltzPhase(this.clock).dir
      }
    } else {
      p.y = ny
      p.onPlatform = null
    }
  }

  private touchCrumbles() {
    const p = this.player
    if (p.onPlatform) return
    const ty = Math.floor((p.y + p.h + 1) / T)
    const x0 = Math.floor(p.x / T)
    const x1 = Math.floor((p.x + p.w - 0.001) / T)
    for (let tx = x0; tx <= x1; tx++) {
      if (this.tile(tx, ty) === CRUMBLE) {
        const idx = (this.flip ? this.rows - 1 - ty : ty) * this.cols + tx
        if (!this.crumbles.has(idx)) this.crumbles.set(idx, { t: 0, broken: false, respawn: 0 })
      }
    }
  }

  private groundAhead(x: number, y: number, h: number) {
    const ty = Math.floor((y + h + 2) / T)
    const tx = Math.floor(x / T)
    return this.isSolid(tx, ty) || this.tile(tx, ty) === ONEWAY
  }

  private updateEnemies(dt: number) {
    const p = this.player
    for (const e of this.enemies) {
      if (!e.alive) continue
      e.phase += dt
      switch (e.kind) {
        case 'ground':
        case 'spiky': {
          const speed = e.kind === 'spiky' ? 20 : 30
          const nx = e.x + e.dir * speed * dt
          const frontX = e.dir > 0 ? nx + e.w : nx
          const midTy = Math.floor((e.y + e.h / 2) / T)
          const ftx = Math.floor(frontX / T)
          const wall = this.isSolid(ftx, midTy) || this.tile(ftx, midTy) === SPIKE_UP
          e.timer = Math.max(0, e.timer - dt)
          // doğuş yerinin dibine girmez: orada düşen, doğar doğmaz yine ölürdü. Dönüş payı dar yerde titremeyi önler
          const gap = nx + e.w / 2 - (this.spawn.x + p.w / 2)
          if (Math.abs(gap) < SPAWN_CLEAR && Math.abs(e.y - this.spawn.y) < SPAWN_CLEAR && gap * e.dir < 0) {
            if (e.timer > 0) break
            e.dir = e.dir > 0 ? -1 : 1
            e.timer = 0.6
          } else if (wall || !this.groundAhead(frontX, e.y, e.h)) e.dir = e.dir > 0 ? -1 : 1
          else e.x = nx
          break
        }
        case 'fly': {
          const nx = e.x + e.dir * 38 * dt
          const frontX = e.dir > 0 ? nx + e.w : nx
          const blocked = this.isSolid(Math.floor(frontX / T), Math.floor((e.y + e.h / 2) / T))
          if (blocked || Math.abs(nx - e.ox) > T * 4) e.dir = e.dir > 0 ? -1 : 1
          else e.x = nx
          e.y = e.oy + Math.sin(e.phase * 3) * 5
          break
        }
        case 'shark': {
          // Esoli: devriye (suyun içinde kalır) → yüzen oyuncu önünde ve aynı derinlikteyse uyarı (titreme) → hamle → soluklanma
          const inWater = (x: number) => this.tile(Math.floor(x / T), Math.floor((e.y + e.h / 2) / T)) === SWIM
          const dx = p.x + p.w / 2 - (e.x + e.w / 2)
          const dy = p.y + p.h / 2 - (e.y + e.h / 2)
          if (e.state === 'idle') {
            const nx = e.x + e.dir * 34 * dt
            if (!inWater(e.dir > 0 ? nx + e.w : nx)) e.dir = e.dir > 0 ? -1 : 1
            else e.x = nx
            e.y = e.oy + Math.sin(e.phase * 1.6) * 2
            e.timer -= dt
            if (!p.dead && p.swim && e.timer <= 0 && Math.abs(dx) < T * 6 && Math.abs(dy) < T * 1.5) {
              e.state = 'windup'
              e.timer = 0.7
              e.dir = dx > 0 ? 1 : -1
            }
          } else if (e.state === 'windup') {
            e.timer -= dt
            if (e.timer <= 0) {
              e.state = 'charge'
              e.timer = 1
            }
          } else if (e.state === 'charge') {
            const nx = e.x + e.dir * 120 * dt
            e.timer -= dt
            if (!inWater(e.dir > 0 ? nx + e.w : nx) || e.timer <= 0) {
              e.state = 'stun'
              e.timer = 1.2
            } else e.x = nx
          } else {
            e.timer -= dt
            if (e.timer <= 0) {
              e.state = 'idle'
              e.timer = 1.2
            }
          }
          break
        }
        case 'aunt': {
          // yönü ve "Hı?" işareti saatten; çığlıktan sonra bir süre bağırır (çizim), kural değişmez
          const f = auntFacing(this.clock, e.phase0 ?? 0)
          e.dir = f.dir
          if (e.state === 'charge') {
            e.timer -= dt
            if (e.timer <= 0) e.state = 'idle'
            break
          }
          e.state = f.left < AUNT.warn ? 'windup' : 'idle'
          if (!p.dead && this.auntSees(e)) this.throwTowel(e)
          break
        }
        case 'piranha': {
          // kısa mesafede çevik gidip gelir (2,5 karo), hafif dalgalanır; suyun dışına çıkmaz
          const nx = e.ox + Math.sin(e.phase * 2.4) * T * 2.5
          if (this.tile(Math.floor((nx + e.w / 2) / T), Math.floor((e.y + e.h / 2) / T)) === SWIM) {
            e.dir = nx > e.x ? 1 : -1
            e.x = nx
          }
          e.y = e.oy + Math.sin(e.phase * 5) * 2
          break
        }
        case 'bat': {
          // dikey dalga + yavaş yatay sürüklenme
          e.y = e.oy + Math.sin(e.phase * 2.2) * T * 1.6
          const nx = e.ox + Math.sin(e.phase * 0.7) * T * 1.5
          e.dir = nx > e.x ? 1 : -1
          e.x = nx
          break
        }
        case 'magpie': {
          // tünek → kanat çırpıp uyarır → kavis çizerek dalar, 6 karo ötedeki yeni tüneğe konar → dinlenir
          const D = T * 6
          if (e.state === 'idle') {
            e.y = e.oy + Math.round(Math.sin(e.phase * 2) * 0.6)
            e.timer -= dt
            const dx = p.x + p.w / 2 - (e.x + e.w / 2)
            if (!p.dead && e.timer <= 0 && Math.abs(dx) < T * 5 && p.y > e.y + T) {
              e.state = 'windup'
              e.timer = 0.5
              e.dir = dx > 0 ? 1 : -1
              // dalış derinliği oyuncunun yüksekliğine göre, 2–6 karo
              e.vy = Math.max(T * 2, Math.min(T * 6, p.y + p.h / 2 - e.oy))
            }
          } else if (e.state === 'windup') {
            e.timer -= dt
            if (e.timer <= 0) {
              e.state = 'charge'
              e.timer = 0
            }
          } else if (e.state === 'charge') {
            e.timer += dt / 1.1
            const k = Math.min(1, e.timer)
            e.x = e.ox + e.dir * D * k
            e.y = e.oy + e.vy * 4 * k * (1 - k)
            if (k >= 1) {
              e.ox = e.x
              e.state = 'stun'
              e.timer = 1.4
            }
          } else {
            e.timer -= dt
            if (e.timer <= 0) {
              e.state = 'idle'
              e.timer = 0.6
            }
          }
          break
        }
        case 'hopper': {
          // çömel (uyarı) → oyuncuya doğru sıçra → kon
          if (e.state === 'air') {
            e.vy = Math.min(PHYS.fallMax, e.vy + PHYS.gravity * dt)
            const nx = e.x + e.vx * dt
            if (!this.boxHitsSolid(nx, e.y, e.w, e.h)) e.x = nx
            else e.vx = 0
            const ny = e.y + e.vy * dt
            if (e.vy > 0 && this.boxHitsSolid(e.x, ny, e.w, e.h)) {
              e.y = Math.floor((ny + e.h) / T) * T - e.h
              e.vy = 0
              e.state = 'idle'
              e.timer = 1.1
            } else if (e.vy < 0 && this.boxHitsSolid(e.x, ny, e.w, e.h)) e.vy = 0
            else e.y = ny
            if (e.y > this.rows * T + 32) {
              e.alive = false
            }
          } else if (e.state === 'windup') {
            e.timer -= dt
            if (e.timer <= 0) {
              e.state = 'air'
              e.vy = -290
              e.dir = p.x + p.w / 2 > e.x + e.w / 2 ? 1 : -1
              e.vx = e.dir * 55
            }
          } else {
            e.timer -= dt
            if (e.timer <= 0 && Math.abs(p.x - e.x) < T * 9) {
              e.state = 'windup'
              e.timer = 0.4
            }
          }
          break
        }
        case 'charger': {
          // devriye → oyuncuyu görünce ünlem → hücum → duvara çarpınca sersem
          const sameRow = Math.abs(p.y + p.h - (e.y + e.h)) < 20
          const ahead = (p.x - e.x) * e.dir > 0 && Math.abs(p.x - e.x) < T * 7
          if (e.state === 'idle') {
            const nx = e.x + e.dir * 22 * dt
            const frontX = e.dir > 0 ? nx + e.w : nx
            const ftx = Math.floor(frontX / T)
            const midTy = Math.floor((e.y + e.h / 2) / T)
            if (this.isSolid(ftx, midTy) || !this.groundAhead(frontX, e.y, e.h)) e.dir = e.dir > 0 ? -1 : 1
            else e.x = nx
            if (!p.dead && sameRow && ahead) {
              e.state = 'windup'
              e.timer = 0.5
            }
          } else if (e.state === 'windup') {
            e.timer -= dt
            if (e.timer <= 0) e.state = 'charge'
          } else if (e.state === 'charge') {
            const nx = e.x + e.dir * 165 * dt
            const frontX = e.dir > 0 ? nx + e.w : nx
            const ftx = Math.floor(frontX / T)
            const midTy = Math.floor((e.y + e.h / 2) / T)
            if (this.isSolid(ftx, midTy) || !this.groundAhead(frontX, e.y, e.h)) {
              e.state = 'stun'
              e.timer = 0.9
              this.events.push({ type: 'thud', x: e.x + e.w / 2 + (e.dir * e.w) / 2, y: e.y + e.h })
            } else e.x = nx
          } else if (e.state === 'stun') {
            e.timer -= dt
            if (e.timer <= 0) {
              e.state = 'idle'
              e.dir = e.dir > 0 ? -1 : 1
            }
          }
          break
        }
      }
    }
  }

  /** sandık açıldığında oyuncunun içinde kalan köprü taşı, kimse içinde kalmayınca katılaşır */
  private updateBridgeHold() {
    const bodies = this.bodies()
    for (const k of this.bridgeHold) {
      const tx = k % this.cols
      const ty = Math.floor(k / this.cols)
      if (!bodies.some((b) => overlap(b, { x: tx * T, y: ty * T, w: T, h: T }))) this.bridgeHold.delete(k)
    }
  }

  /**
   * Uçuş tüyü, hazine sandığı ve (sandıklı haritada) anahtarın kapıda harcanması: iki oyuncu için de (co-op'ta eş de alır).
   * Anahtar tektir: sandıklı haritada kapıya ya da sandığa, hangisine önce dokunulursa orada harcanır.
   */
  private updateKeepers(dt: number) {
    for (const r of this.wings) {
      if (!r.active) {
        r.timer -= dt
        if (r.timer <= 0) r.active = true
      }
    }
    for (const f of this.feathers) {
      if (!f.active) {
        f.timer -= dt
        if (f.timer <= 0) f.active = true
      }
    }
    const bodies = this.bodies()
    for (const b of bodies) {
      for (const r of this.wings) {
        if (!r.active || b.wing || b.hang || !overlap(b, r)) continue
        r.active = false
        r.timer = WING.recharge
        b.wing = true
        this.events.push({ type: 'wing', x: r.x + r.w / 2, y: r.y + r.h / 2, partner: b === this.partner })
      }
      for (const f of this.feathers) {
        if (!f.active || !overlap(reach(b), f)) continue
        f.active = false
        f.timer = FLIGHT.recharge
        b.fly = FLIGHT.time
        // alınca hemen havalanır (9 Aralık 2026, kullanıcı: tüy alınınca uçuş zıplamaya basılana dek başlamıyor, karakter
        // yürümeye devam ediyordu): yerde ya da düşerken bir kanat çırpışıyla yükselişe geçer; zıplamanın yükselişi daha hızlıysa korunur
        if (!b.swim && !b.hang && b.vy > -FLIGHT.rise) {
          b.vy = -FLIGHT.rise
          b.grounded = false
          b.onPlatform = null
          b.coyote = 0
        }
        this.events.push({ type: 'feather', x: f.x + f.w / 2, y: f.y + f.h / 2, partner: b === this.partner })
      }
      const box = this.chestBox
      if (!box || !this.hasKey) continue
      if (!this.chestOpen && overlap(reach(b), box)) {
        this.hasKey = false
        this.chestOpen = true
        // belirecek köprü taşı birinin içindeyse o çıkana dek boş kalır
        for (const k of this.bridges) {
          const t = { x: (k % this.cols) * T, y: Math.floor(k / this.cols) * T, w: T, h: T }
          if (bodies.some((o) => overlap(o, t))) this.bridgeHold.add(k)
        }
        this.events.push({ type: 'chest', x: box.x + box.w / 2, y: box.y })
      } else if (!this.doorOpen && this.touchesDoor(b)) {
        this.hasKey = false
        this.doorOpen = true
      }
    }
  }

  private touchesDoor(b: Box) {
    const x0 = Math.floor(b.x / T)
    const x1 = Math.floor((b.x + b.w - 0.001) / T)
    const y0 = Math.floor(b.y / T)
    const y1 = Math.floor((b.y + b.h - 0.001) / T)
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.raw(tx, ty) === DOOR) return true
    return false
  }

  /** Dünyanın nesneleri: dolum sayaçları ve plakalar adım başına bir kez akar; toplayan `take*` eşin adımında da çağrılır. */
  private updateObjects(dt: number) {
    const p = this.player
    if (this.hasFeather || this.hasWing || this.chestBox) this.updateKeepers(dt)
    for (const c of this.crystals) {
      if (!c.active) {
        c.timer -= dt
        if (c.timer <= 0) c.active = true
      } else this.takeCrystal(p, c)
    }
    for (const n of this.nitros) {
      if (!n.active) {
        n.timer -= dt
        if (n.timer <= 0) n.active = true
      } else this.takeNitro(p, n)
    }
    for (const h of this.hourglasses) {
      if (!h.active) {
        h.timer -= dt
        if (h.timer <= 0) h.active = true
      } else if (this.freeze <= 0 && this.bodies().some((b) => overlap(reach(b), h))) {
        h.active = false
        h.timer = FREEZE.time + FREEZE.recharge
        this.freeze = FREEZE.time
        this.events.push({ type: 'timeStop', x: h.x + h.w / 2, y: h.y + h.h / 2 })
      }
    }
    this.takeBoxes(p)
    if (this.plates.length) this.updatePlates()
  }

  /** dash halkası: hakkı biten gövdenin dash'ini yeniler */
  private takeCrystal(p: Player, c: Crystal) {
    if (p.dead || p.canDash || !overlap(reach(p), c)) return
    c.active = false
    c.timer = CRYSTAL_RECHARGE
    p.canDash = true
    // halka dash zincirinin parçası: bekletmez
    p.dashCool = 0
    this.events.push({ type: 'crystal' })
  }

  private takeNitro(p: Player, n: Crystal) {
    if (p.dead || !overlap(reach(p), n)) return
    n.active = false
    n.timer = NITRO.recharge
    p.nitro = NITRO.time
    this.events.push({ type: 'nitro' })
  }

  /** anahtar, gizli pul ve nazar boncuğu */
  private takeBoxes(p: Player) {
    if (p.dead) return
    if (this.keyBox && !this.hasKey && !this.keySpent && overlap(reach(p), this.keyBox)) {
      this.hasKey = true
      this.events.push({ type: 'key' })
    }
    if (this.stampBox && !this.stampTaken && overlap(reach(p), this.stampBox)) {
      this.stampTaken = true
      this.events.push({ type: 'stamp' })
    }
    if (this.charmBox && !this.charmTaken && overlap(reach(p), this.charmBox)) {
      this.charmTaken = true
      this.events.push({ type: 'charm' })
    }
  }

  /** Düğme plakaları: iki yolcudan biri basınca döner. Birinin içine katı blok gelecekse dönmez; eş çekilince basılı plaka döner. */
  private updatePlates() {
    const bodies = this.bodies()
    for (const pl of this.plates) {
      const on = bodies.some((b) => b.grounded && !b.inv && !b.small && overlap({ x: b.x, y: b.y + 2, w: b.w, h: b.h }, pl))
      let waits = false
      if (on && !pl.pressed) {
        this.switchOn = !this.switchOn
        if (bodies.some((b) => this.inSolid(b))) {
          this.switchOn = !this.switchOn
          waits = !!this.partner
        } else this.events.push({ type: 'switch' })
      }
      pl.pressed = on && !waits
    }
  }

  private updateTurrets(dt: number) {
    for (const t of this.turrets) {
      t.timer -= dt
      if (t.timer < ARROW_TRAP.hold && this.bodies().some((b) => aboveLine(t, b))) t.timer = ARROW_TRAP.hold
      if (t.timer <= 0) {
        t.timer = ARROW_TRAP.every
        const x = t.dir > 0 ? (t.tx + 1) * T : t.tx * T - 6
        this.projectiles.push({ x, y: t.ty * T + 6, w: 6, h: 4, vx: t.dir * 92, life: (ARROW_TRAP.run * T) / 92 })
        // yalnız ekrandaki tuzak duyulur: uzaktakiler sürekli ses yapıp müziği kısıyordu
        if (Math.abs(x - this.player.x) < 18 * T && Math.abs(t.ty * T - this.player.y) < 10 * T) this.events.push({ type: 'shoot' })
      }
    }
    this.projectiles = this.projectiles.filter((pr) => {
      if (pr.rise) {
        pr.rise = Math.max(0, pr.rise - dt)
        return true
      }
      if (pr.life !== undefined) {
        pr.life -= dt
        if (pr.life <= 0) return false
      }
      pr.x += pr.vx * dt
      if (pr.g !== undefined) {
        pr.vy = (pr.vy ?? 0) + pr.g * dt
        pr.y += pr.vy * dt
      }
      const cx = Math.floor((pr.x + pr.w / 2) / T)
      const cy = Math.floor((pr.y + pr.h / 2) / T)
      if (cx < 0 || cx >= this.cols || cy >= this.rows + 2) return false
      if (pr.towel && this.tile(cx, cy) === SWIM) return false
      if (!this.isSolid(cx, cy)) return true
      if (pr.land !== undefined) this.events.push({ type: 'thud', x: pr.x + pr.w / 2, y: pr.floor ?? pr.y + pr.h })
      return false
    })
  }

  private interactions() {
    const p = this.player
    if (p.dead) return
    // ortak sayaçlar adım başına bir kez akar; eşin adımı 1. oyuncunun bulduğu tabelayı ve kişiyi silmez
    const own = !this.lead || this.lead.dead

    // dikenler + su (küçültülmüş kutu)
    const hx = p.x + 2
    const hw = p.w - 4
    const x0 = Math.floor(hx / T)
    const x1 = Math.floor((hx + hw - 0.001) / T)
    const y0 = Math.floor((p.y + 2) / T)
    const y1 = Math.floor((p.y + p.h - 0.001) / T)
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = this.tile(tx, ty)
        if (t === SPIKE_UP) {
          if (p.y + p.h > ty * T + 9 && (p.vy >= 0 || p.inv)) return this.kill()
        } else if (t === SPIKE_DOWN) {
          if (p.y < ty * T + 7) return this.kill()
        } else if (t === WATER) {
          if (p.y + p.h > ty * T + 6) return this.kill()
        }
      }
    }

    // bakırcı tokmakları: inerken ya da yerdeyken başın altında kalan ezilir
    for (const h of this.hammers) {
      const st = hammerState(h, this.clock)
      if (st.phase < 2) continue
      const head = { x: h.x + 1, y: st.y + 2, w: T - 2, h: T - 2 }
      if (overlap(shrink(p, 2), head)) return this.kill()
    }

    // dost hayvanlar: dokununca sevinir
    for (const f of this.friends) {
      if (own) f.cool = Math.max(0, f.cool - 1 / 120)
      if (f.cool === 0 && overlap(p, f)) {
        f.cool = 2.5
        this.events.push({ type: 'pet', x: f.x + 10, y: f.y })
      }
    }

    // yaylar
    for (const s of this.springs) {
      if (own) s.squash = Math.max(0, s.squash - 1 / 60)
      if (p.vy >= 0 && !p.inv && overlap(p, s) && p.y + p.h - p.vy / 60 <= s.y + 4) {
        // tam zamanında: inerken zıplama basılıysa (tampon) daha güçlü seker
        const perfect = p.buffer > 0
        p.vy = -PHYS.springV * (perfect ? PERFECT_SPRING : 1)
        if (perfect) {
          p.buffer = 0
          this.events.push({ type: 'perfect' })
        }
        p.y = s.y - p.h
        p.canDash = true
        p.dashTime = 0
        p.grounded = false
        p.onPlatform = null
        s.squash = 0.2
        this.flowMove('bounce')
        this.events.push({ type: 'spring' })
      }
    }

    // düşmanlar. Aynı adımda ikisine birden değen ikisini de ezer: ilk basışın sekmesi ikincinin koşulunu bozmaz
    const vy0 = p.vy
    // dash düşmanın dibinde bitse de sayılır (elle oynanan Şian: "dash ile geç" denince öldü)
    const dash0 = p.dashTime > 0 || p.dashWake > 0
    for (const e of this.enemies) {
      if (!e.alive || !overlap(shrink(p, 1), e)) continue
      // basma: oyuncu üstten geldiyse (önceki adımda ayaklar düşmanın tepesinin üstündeydi) sayılır. Uçan düşman
      // inip kalkarken ya da zıplamanın tepesinde (hız ~0) de geçerli; alttan zıplayıp çarpan ölür
      const fromAbove = this.prevFeet <= (e.py ?? e.y) + 4 && vy0 > -150
      const stomp = fromAbove || (vy0 > 0 && p.y + p.h - e.y < 10)
      // havuz teyzesine değen yakalanır (ezilmez)
      if (e.kind === 'aunt') {
        this.shriek(e)
        return
      }
      // Esoli ezilmez (kaçılır); diken sırtlı da öyle
      if (e.kind !== 'spiky' && e.kind !== 'shark' && (stomp || dash0)) {
        e.alive = false
        p.vy = -PHYS.stompV
        p.canDash = true
        if (p.dashTime > 0) p.dashTime = 0
        this.flowMove('bounce')
        this.events.push({ type: 'stomp', x: e.x + e.w / 2, y: e.y + e.h / 2 })
      } else return this.kill()
    }

    for (const pr of this.projectiles) {
      if (pr.rise || !overlap(shrink(p, 2), pr)) continue
      // yolunun sonunda sönen ok yakmaz
      if (!pr.kind && pr.life !== undefined && pr.life < ARROW_TRAP.fade) continue
      // boss yardımcısı: üstten basılır ya da dash ile ezilir; yandan değmek yakar
      if (pr.kind === 'minion' && (dash0 || (this.prevFeet <= pr.y + 4 && vy0 > -150))) {
        kickMinion(pr, this.boss2?.move === 'summon' && this.boss2.state === 'attack' ? this.boss2 : this.boss, this)
        p.vy = -PHYS.stompV
        p.canDash = true
        if (p.dashTime > 0) p.dashTime = 0
        this.flowMove('bounce')
        this.events.push({ type: 'stomp', x: pr.x + pr.w / 2, y: pr.y + pr.h / 2 })
        continue
      }
      // boss topu (`rally`): dash onu geri sektirir; dönen top oyuncuyu yakmaz
      if (pr.kind === 'back' || pr.kind === 'thrown') continue
      if (pr.kind === 'orb' && dash0) {
        bounceOrb(pr, this)
        this.flowMove('bounce')
        continue
      }
      if (!pr.towel && pr.w <= 6) this.events.push({ type: 'shot', x: pr.x, y: pr.y })
      return this.kill()
    }

    for (const b of [this.boss, this.boss2]) {
      if (!b) continue
      // İkizler: sahteye basan hafifçe seker, ceza yok (dash sürer)
      if (popTwin(b, this)) {
        p.vy = -PHYS.stompV * 0.75
        p.canDash = true
        p.grounded = false
        break
      }
      const r = touchBoss(b, this)
      if (r === 'kill') return this.kill()
      if (r === 'hit') {
        p.vy = -PHYS.stompV
        p.canDash = true
        p.dashTime = 0
        p.grounded = false
        // mermiler yalnız arenada ayakta boss kalmayınca silinir
        if ((!this.boss || this.boss.state === 'down') && (!this.boss2 || this.boss2.state === 'down')) this.projectiles = []
        break
      }
    }

    // meydan kapısı: finale geç (tek yön)
    if (this.warp && this.arrival && overlap(p, this.warp)) {
      Object.assign(p, this.freshPlayer(this.arrival.x, this.arrival.y))
      this.spawn = { ...this.arrival }
      this.resetChaser()
      // final kendi düğme düzeniyle başlar: önceki bölümden kalan durum bulmacayı bozmasın
      this.switchOn = false
      this.cpSwitch = false
      this.resetBeamSee(true)
      this.resetGuardChime()
      this.cpSmall = false
      this.cpPole = 0
      this.resetEcho()
      if (this.duzenek) resetDuzenek(this, this.duzenek, true)
      if (this.spor) resetSpor(this.spor)
      if (this.harika) resetHarika(this, this.harika, true)
      if (this.marvel) resetMarvel(this, this.marvel, true)
      this.realm = this.cpRealm = 0
      this.events.push({ type: 'warp' })
      return
    }

    // her adımda bütün hatıra ve bayraklar: kutu bir kez kurulur, karşılaştırma yerinde yapılır (çözücünün en sıcak döngüsü)
    const { x: bx, y: by, w: bw, h: bh } = reach(p)
    for (const c of this.pickups) {
      if (!c.taken && c.x < bx + bw && c.x + c.w > bx && c.y < by + bh && c.y + c.h > by) {
        c.taken = true
        this.events.push({ type: 'collect', index: c.index })
      }
    }

    // meydan bayrağının üstünden uçan da onu almış sayılır: bekçi uyandıysa dövüş oradan yeniden başlar (Oslo'nun kulesinden
    // koşarak inen bayrağa değmiyor, dövüşte düşünce bütün kuleyi yineliyordu; elle oynandı, 27 Aralık 2026)
    const b = this.boss
    let arena = -1
    // boss'un ötesine konmuş bayrak (özel harita) sayılmaz: yalnız meydana girmeden geçilen son bayrak
    if (b && !p.dead && b.state !== 'sleep' && b.state !== 'down') for (const cp of this.checkpoints) if (cp.x < b.min) arena = Math.max(arena, cp.index)
    for (const cp of this.checkpoints) {
      if (!cp.active && (cp.index === arena || (cp.x < bx + bw && cp.x + cp.w > bx && cp.y < by + bh && cp.y + cp.h > by))) {
        cp.active = true
        for (const o of this.checkpoints) if (o.index < cp.index) o.active = true
        this.checkpointIndex = cp.index
        this.spawn = { x: cp.x + (T - PW) / 2, y: cp.y + T * 2 - PH }
        this.cpSwitch = this.switchOn
        this.cpRealm = this.realm
        this.cpSmall = p.small
        this.cpPole = p.pole
        if (this.hasBeam) this.cpMirrors = this.mirrors.map((m) => m.slash)
        if (this.hasSeesaw) this.cpSee = this.seesaws.map((q) => q.state)
        if (this.duzenek) saveDuzenek(this.duzenek)
        if (this.harika) saveHarika(this.harika, p)
        if (this.marvel) saveMarvel(this.marvel, this.bodies())
        // sandıklar da bayrağı aldığın andaki yerinde kalır: ölünce geride, başka bir yerde belirmez (11 Aralık 2026, kullanıcı)
        for (const c of this.crates) if (c.sunk <= 0 && c.vy === 0 && !c.vx) Object.assign(c, { rx: c.x, ry: c.y })
        this.events.push({ type: 'checkpoint', index: cp.index })
      }
    }

    if (own) this.nearSign = this.nearNpc = -1
    // tabela ile kişi yan yanaysa yakın olan konuşur (elle oynanan Bakü: kişi, önünde durulan tabelayı susturuyordu)
    let signAt = Infinity
    for (const s of this.signs) {
      const d = Math.abs(p.x + p.w / 2 - (s.x + T / 2))
      if (d < 22 && Math.abs(p.y + p.h - (s.y + T)) < 24) {
        this.nearSign = s.index
        signAt = d
      }
    }

    for (const n of this.npcs) {
      const d = Math.abs(p.x + p.w / 2 - (n.x + T / 2))
      if (d >= 28 || d > signAt || Math.abs(p.y + p.h - (n.y + T)) >= 28) continue
      this.nearNpc = n.index
      if (signAt < Infinity) this.nearSign = -1
    }

    if (overlap(p, this.exit)) {
      this.complete = true
      this.events.push({ type: 'complete' })
    }
  }

  /** teyze oyuncuyu görüyor mu: baktığı yönde, menzilde, aynı katta, arada katı yok, oyuncunun başı su üstünde */
  private auntSees(e: Enemy): boolean {
    const p = this.player
    const ex = e.x + e.w / 2
    const ey = e.y + 4
    const px = p.x + p.w / 2
    const dx = px - ex
    if (dx * e.dir < -4 || Math.abs(dx) > AUNT.sight || Math.abs(p.y + p.h / 2 - (e.y + e.h / 2)) > AUNT.rows) return false
    if (this.tile(Math.floor(px / T), Math.floor((p.y + 2) / T)) === SWIM) return false
    const step = Math.sign(dx) * 6
    for (let x = ex; Math.abs(x - ex) < Math.abs(dx); x += step) if (this.isSolid(Math.floor(x / T), Math.floor(ey / T))) return false
    return true
  }

  /**
   * "Aaaa!": teyze çığlık atıp oyuncunun durduğu yere havlu fırlatır. Havlu sabit yatay hızla uçar; dikey hızı, oyuncunun şu anki
   * yerine varacak kavisle seçilir (öngörü yok: koşan, zıplayan ya da dalan kaçar).
   */
  private throwTowel(e: Enemy) {
    const p = this.player
    const tw = AUNT.towel
    const sx = e.x + e.w / 2 - tw.w / 2
    const sy = e.y - 2
    const dx = p.x + p.w / 2 - (sx + tw.w / 2)
    const dy = p.y + p.h / 2 - (sy + tw.h / 2)
    const time = Math.max(0.25, Math.abs(dx) / tw.speed)
    const vy = Math.max(-260, Math.min(120, (dy - 0.5 * tw.g * time * time) / time))
    e.state = 'charge'
    e.timer = AUNT.shriek
    this.projectiles.push({ x: sx, y: sy, w: tw.w, h: tw.h, vx: Math.sign(dx || e.dir) * tw.speed, vy, g: tw.g, towel: true })
    this.events.push({ type: 'shriek', x: e.x + e.w / 2, y: e.y })
  }

  /** ona değen oyuncuyu teyze yakalar: "Aaaa!" (bayraktan doğar) */
  private shriek(e: Enemy) {
    if (this.player.dead) return
    e.state = 'charge'
    e.timer = AUNT.shriek
    this.events.push({ type: 'shriek', x: e.x + e.w / 2, y: e.y })
    this.kill()
  }

  /** adds one link to the flow chain (main player only; the co-op partner has no chain) */
  private flowMove(kind: FlowKind) {
    if (this.partner && this.player === this.partner) return
    const f = this.flow
    f.n++
    f.kind = kind
    f.t = 0
    if (f.n >= 2) {
      const tiers = FLOW.tiers
      const tier = f.n >= tiers[2] ? 3 : f.n >= tiers[1] ? 2 : f.n >= tiers[0] ? 1 : 0
      this.events.push({ type: 'flow', n: f.n, kind, tier })
    }
  }

  /** ends the chain once the player has stood on ground or in water for longer than the grace time */
  private flowTick(dt: number) {
    const f = this.flow
    if (f.n === 0 || (this.partner && this.player === this.partner)) return
    const p = this.player
    if (p.grounded || p.swim) {
      f.t += dt
      if (f.t > FLOW.grace) {
        f.n = 0
        f.kind = ''
        f.t = 0
      }
    } else f.t = 0
  }

  flowReset() {
    const f = this.flow
    f.n = 0
    f.kind = ''
    f.t = 0
  }

  kill() {
    const p = this.player
    if (p.dead || this.complete) return
    if (this.harika && bubbleSaves(this, p)) return
    p.dead = true
    if (!(this.partner && p === this.partner)) this.flowReset()
    p.deadTimer = this.level.calm ? 0.3 : 0.7
    if (!this.level.calm) this.deaths++
    this.events.push({ type: 'death', x: p.x + p.w / 2, y: p.y + p.h / 2 })
  }

  /** Co-op'u açar: eş başlangıçta, oyuncunun hemen yanında */
  enableCoop() {
    this.partner = this.freshPlayer(this.player.x + 10, this.player.y)
  }

  /** Eşi oyuncunun yanına taşır (geride kaldıysa, düştüyse ya da meydan kapısından geçildiyse) */
  bringPartner(to: Player = this.player) {
    if (this.partner) this.joinAt(this.partner, to)
  }

  /**
   * Bir yolcuyu ötekinin yanına koyar (eş getirme, ip, kurtarma balonu): boyu, kutbu, boyası ve yerçekimi ötekininkidir. Büyük doğan fare
   * deliğinin taşına gömülür, düz doğan tavandaki eşinin yanından düşerdi. Yanı doluysa tam onun durduğu yere gelir.
   */
  joinAt(body: Player, to: Player) {
    const { y, w, h, small, inv, pole, paint, load } = to
    Object.assign(body, this.freshPlayer(to.x, y), { w, h, small, inv, pole, paint, load })
    // fare deliği `this.player`ın boyuna bakar: yer, yerleşen yolcunun kendi boyuyla aranır
    const self = this as { player: Player }
    const me = self.player
    self.player = body
    body.x += [-10, 10].find((d) => !this.boxHitsSolid(to.x + d, y, w, h)) ?? 0
    self.player = me
  }

  /**
   * Eşin adımı: dünyanın ortak adımından (step) sonra çağrılır. Oyuncu kaydı geçici olarak eşe çevrilir; böylece
   * hareket, çarpışma, toplama, tehlike, bayrak, boss'a basma ve çıkış kodu iki oyuncu için de aynıdır.
   */
  stepPartner(dt: number, input: Input) {
    this.stepPartnerCore(dt, input)
    this.updateCoop(dt)
  }

  /** Co-op işareti: oyuncu başına bir tane, öncekinin yerini alır */
  ping(who: 0 | 1, kind: PingKind) {
    if (!this.partner) return
    this.pings = this.pings.filter((x) => x.who !== who)
    this.pings.push({ who, kind, t: PING_LIFE })
    this.events.push({ type: 'ping', kind, who })
  }

  /** Eş dünyasının adım sonu işleri: işaret ömrü, son sağlam yer, kurtarma balonu */
  private updateCoop(dt: number) {
    const q = this.partner
    if (!q) return
    if (this.pings.length) {
      for (const x of this.pings) x.t -= dt
      this.pings = this.pings.filter((x) => x.t > 0)
    }
    const bodies = [this.player, q]
    bodies.forEach((b, i) => {
      if (!b.dead && b.grounded && !b.hang) this.lastSafe[i] = { x: b.x + b.w / 2, y: b.y + b.h / 2 }
    })
    if (!this.rescue || this.complete) {
      this.downed = null
      return
    }
    const [a, b] = bodies
    if (a.dead === b.dead) {
      // ikisi de ayakta ya da ikisi de düşmüş: balon yok, bölüm bayraktan kurulur
      this.downed = null
      return
    }
    const who: 0 | 1 = a.dead ? 0 : 1
    const body = bodies[who]
    const savior = bodies[1 - who]
    if (!this.downed || this.downed.who !== who) {
      // yeni düşen: balon son sağlam yerinde belirir, bayrağa dönmek için RESCUE_TIME bekler
      this.downed = { who, x: this.lastSafe[who].x, y: this.lastSafe[who].y, t: RESCUE_TIME }
      body.deadTimer = RESCUE_TIME
    }
    const d = this.downed
    d.t = Math.max(0, body.deadTimer)
    if (Math.abs(savior.x + savior.w / 2 - d.x) < RESCUE_REACH && Math.abs(savior.y + savior.h / 2 - d.y) < RESCUE_REACH + 6) {
      this.joinAt(body, savior)
      this.downed = null
      this.events.push({ type: 'rescue', x: d.x, y: d.y, partner: who === 1 })
    }
  }

  private stepPartnerCore(dt: number, input: Input) {
    const q = this.partner
    if (!q || this.complete) return
    // hareketli platform eşi de taşır (updatePlatforms yalnız oyuncuyu taşır)
    const pl = q.onPlatform
    if (pl && !q.dead) {
      if (pl.dx !== 0 && !this.boxHitsSolid(q.x + pl.dx, q.y, q.w, q.h)) q.x += pl.dx
      // saat dişlisi eşi de taşa sokmaz: tepsiden düşer
      if ((pl.axis === 'g' || pl.axis === 't' || pl.axis === 'w') && this.boxHitsSolid(q.x, pl.y - q.h, q.w, q.h)) q.onPlatform = null
      else if ((pl.axis === 'l' || pl.axis === 's') && this.boxHitsSolid(q.x, pl.y - q.h, q.w, q.h)) Object.assign(q, { onPlatform: null, dropTimer: 0.22 })
      else q.y = pl.y - q.h
    }
    if (q.dead) {
      q.deadTimer -= dt
      // eş düşünce de ikisi birden son bayraktan doğar: bölüm kurulur, eş oyuncunun yanına gelir.
      // oyuncu da düşmüşse onun doğuşu ('respawn' olayı) eşi getirir
      if (q.deadTimer <= 0 && !this.player.dead) {
        this.respawn()
        this.bringPartner()
      }
      return
    }
    const self = this as unknown as { player: Player }
    const p1 = this.player
    const down = this.prevDown
    const feet = this.prevFeet
    this.lead = p1
    self.player = q
    this.prevDown = this.partnerPrevDown
    this.prevFeet = q.y + q.h
    try {
      this.updatePlayer(dt, input)
      for (const c of this.crystals) if (c.active) this.takeCrystal(q, c)
      for (const n of this.nitros) if (n.active) this.takeNitro(q, n)
      this.takeBoxes(q)
      if (!q.dead) this.interactions()
      if (this.hasBeam) this.beamBody(q)
      if (this.hasChime) this.chimeBody(q)
      if (this.hasSeesaw) this.seeBody(q)
      if (this.hasMemory) this.memoryBody(q)
    } finally {
      this.partnerPrevDown = this.prevDown
      self.player = p1
      this.lead = null
      this.prevDown = down
      this.prevFeet = feet
    }
    if (!this.player.dead && !q.dead) {
      this.shoulder(this.player, q, dt)
      this.shoulder(q, this.player, dt)
    }
  }

  /**
   * Omuz sekmesi (co-op): inerken eşin başına basan seker. Zıplama basılıysa (tampon) tek başına varılamayan yüksekliğe
   * çıkar (~3,5 karo), basılı değilse yana kısa bir hop: kimse ötekinin başında takılı kalmaz. Dash yenilenir.
   */
  private shoulder(top: Player, base: Player, dt: number) {
    if (top.vy <= 0 || top.hang || top.swim || base.swim) return
    const feet = top.y + top.h
    const prevFeet = feet - top.vy * dt
    if (Math.abs(top.x + top.w / 2 - (base.x + base.w / 2)) > (top.w + base.w) / 2 - 2) return
    if (prevFeet > base.y + 3 || feet < base.y) return
    const strong = top.buffer > 0
    // alttaki de zıplıyorsa ya da zıplama basılıysa: fırlatma
    const thrown = base.buffer > 0 || base.vy < -PHYS.jumpV * 0.5
    top.y = base.y - top.h
    top.vy = -PHYS.jumpV * (strong ? (thrown ? THROW_BOOST : SHOULDER_BOOST) : thrown ? 0.9 : 0.5)
    // zıplamadan inen yana kayar: başın üstünde durmadan sekip durmaz
    if (!strong) top.vx = (Math.sign(top.x - base.x) || top.facing) * 70
    top.buffer = 0
    top.grounded = false
    top.onPlatform = null
    top.coyote = 0
    top.canDash = true
    top.dashTime = 0
    this.events.push({ type: 'shoulder', x: top.x + top.w / 2, y: base.y, partner: top === this.partner, ...(thrown ? { thrown: true } : {}) })
  }

  respawn() {
    Object.assign(this.player, this.freshPlayer(this.spawn.x, this.spawn.y), { pole: this.cpPole })
    if (this.cpSmall) this.resize(this.player, true)
    this.resetChaser()
    // düğmeler bayrağı aldığın andaki haline döner: açtığın köprü kapanmaz, kapattığın açık kalmaz
    this.switchOn = this.cpSwitch
    this.realm = this.cpRealm
    this.resetBeamSee(false)
    this.resetGuardChime()
    this.resetEcho()
    if (this.duzenek) resetDuzenek(this, this.duzenek, false)
    if (this.spor) resetSpor(this.spor)
    if (this.harika) resetHarika(this, this.harika, false)
    if (this.marvel) resetMarvel(this, this.marvel, false)
    for (const pl of this.plates) pl.pressed = false
    if (this.boss && this.boss.state !== 'down') resetBoss(this.boss)
    if (this.boss2 && this.boss2.state !== 'down') resetBoss(this.boss2)
    for (const e of this.enemies) {
      e.alive = true
      e.x = e.ox
      e.y = e.oy
      // bayrağa doğan yolcunun üstüne yürümez
      e.dir = e.x < this.spawn.x ? -1 : 1
      e.vx = 0
      e.vy = 0
      e.state = 'idle'
      e.timer = 1
    }
    for (const c of [...this.crystals, ...this.nitros, ...this.feathers, ...this.wings]) {
      c.active = true
      c.timer = 0
    }
    this.bridgeHold.clear()
    for (const pl of this.platforms) if (pl.axis === 'b') pl.y = pl.max
    // binilen araçlar durağına döner (kimse aracın hattın öbür ucunda kalmasını beklemez)
    for (const pl of this.platforms)
      if (pl.axis === 'v') Object.assign(pl, { x: pl.home, dx: 0, vs: 0, vt: 0, vl: VEHICLE.lonely })
    for (const pl of this.platforms) if (pl.axis === 'n') Object.assign(pl, { x: pl.home, y: pl.hy, dx: 0, dy: 0, vs: 0, vt: 0, vl: FUNI.lonely })
    for (const pl of this.platforms)
      if (pl.axis === 'f') {
        pl.y = pl.min
        pl.under = 0
      }
    // teraziler dengeye döner
    for (const s of this.scales) {
      s.d = 0
      for (const i of [s.a, s.b]) Object.assign(this.platforms[i], { y: s.y0, dy: 0 })
    }
    for (const c of this.crates) Object.assign(c, { x: c.rx, y: c.ry, vy: 0, sunk: 0 }, c.ice && { vx: 0 })
    // yangın merdivenleri toplanır (yanına gelen yeniden indirir)
    for (const l of this.ladders) Object.assign(l, { ext: Math.min(FIRE_ESCAPE.fold, l.bottom - l.top + 1) * T, idle: 0, shake: 0 })
    // bambular doğrulur, uçurtmalar evine döner
    for (const pl of this.platforms) if (pl.axis === 'k') Object.assign(pl, { x: pl.cx, y: pl.cy, dx: 0, dy: 0, bend: 0, bt: 0, vt: 9 })
    for (const k of this.kites) Object.assign(k, { x: k.home, y: k.y0, v: 0, s: 0, lonely: KITE.lonely })
    this.projectiles = []
    this.crumbles.clear()
    for (const t of this.turrets) t.timer = 0.9 + ((t.tx * 7 + t.ty * 3) % 10) / 10
    this.flowReset()
    this.events.push({ type: 'respawn' })
  }

  /** Pause menüsündeki "Bayraktan dön" */
  retryFromCheckpoint() {
    const p = this.player
    if (this.complete) return
    if (!p.dead) {
      this.deaths++
      p.dead = true
    }
    p.deadTimer = 0
    this.respawn()
  }
}

/**
 * Toplama kutusu: karakter ekranda çarpışma kutusunun iki katına yakın boyda çizilir (render.ts HERO_SIZE 28, kutu 14).
 * Toplanan şeyler (hatıra, pul, nazar, anahtar, dash halkası, bayrak) çizilen gövdeye değince alınır; fizik ve tehlikeler
 * dar kutuyla kalır. Böylece omuz hizasındaki hatıra yürüyerek alınır, ancak bir kademe yukarıdaki için zıplanır.
 */
const REACH_H = 26
function reach(p: Box & { inv?: boolean }): Box {
  return { x: p.x - 1, y: p.inv ? p.y : p.y + p.h - REACH_H, w: p.w + 2, h: REACH_H }
}

function overlap(a: Box, b: Box) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

function shrink(b: Box, n: number): Box {
  return { x: b.x + n, y: b.y + n, w: b.w - n * 2, h: b.h - n * 2 }
}

/* ── Anlık görüntü (çözücü ve testler için) ─────────────────── */
export interface Snapshot {
  player: Omit<Player, 'onPlatform'> & { onPlatform: number }
  platforms: Array<Pick<Platform, 'x' | 'y' | 'dir' | 'dx' | 'dy' | 'under' | 'vs' | 'vt' | 'vl' | 'bend' | 'bt'>>
  /** uçurtmalar (kites sırasıyla): yer, hız, durum, boş süre */
  kites: Array<Pick<Kite, 'x' | 'y' | 'v' | 's' | 'lonely'>>
  /** açılır köprülerin kalkık olup olmadığı (drawSpans sırasıyla) */
  draws: boolean[]
  /** yangın merdivenleri (ladders sırasıyla): inik uzunluk, boş kalma süresi, tıngırdama */
  ladders: Array<[number, number, number]>
  crumbles: Array<[number, CrumbleState]>
  time: number
  complete: boolean
  deaths: number
  spawn: { x: number; y: number }
  checkpointIndex: number
  cps: boolean[]
  picks: boolean[]
  hasKey: boolean
  switchOn: boolean
  stampTaken: boolean
  charmTaken: boolean
  crystals: Array<[boolean, number]>
  nitros: Array<[boolean, number]>
  feathers: Array<[boolean, number]>
  wings: Array<[boolean, number]>
  realm: 0 | 1
  cpRealm: 0 | 1
  chestOpen: boolean
  doorOpen: boolean
  bridgeHold: number[]
  clock: number
  cpSwitch: boolean
  crates: Array<[number, number, number, number, number, number, number?]>
  /** light beam: mirror states ("/" true), their copy at the last flag, open gate groups */
  mirrors: boolean[]
  cpMirrors: boolean[]
  gateOpen: boolean[]
  /** seesaws: [low half, creak] and the low halves at the last flag */
  seesaws: Array<[number, number]>
  cpSee: number[]
  /** teraziler (scales sırasıyla): denge farkı */
  scales: number[]
  /** nöbet taşları: B mi katı, bekletilen karolar; çan bulmacaları: çalınan çan sayısı ve çözüldü mü */
  guardB: boolean
  guardHold: number[]
  /** donan su: donarken gövdenin içinde kaldığı karolar ve son görülen evre; taşınmazsa çözücü önceki dalın buzunu görür */
  frostHold: number[]
  frostLast: number
  /** ritim: takım değişirken gövdenin içinde kaldığı bloklar ve son görülen takım; taşınmazsa çözücünün yolu oyunda takılır (Valensiya) */
  rhythmHold: number[]
  rhythmLast: number
  chimes: Array<[number, boolean]>
  /** yankı: plakaların kaydı, açık kapılar; kum saati: kalan durma süresi ve tüpler; bayraktaki boy ve kutup */
  echoLogs: [number, boolean][][]
  echoOpen: boolean[]
  freeze: number
  hourglasses: Array<[boolean, number]>
  cpSmall: boolean
  cpPole: -1 | 0 | 1
  duzenek: DuzenekSave | null
  spor: SporSave | null
  harika: HarikaSave | null
  marvel: MarvelSave | null
  boss: Boss | null
  boss2: Boss | null
  projectiles: Projectile[]
}

export function snapshot(w: World): Snapshot {
  const { onPlatform, ...rest } = w.player
  return {
    player: { ...rest, dashDir: [...rest.dashDir] as [number, number], onPlatform: onPlatform ? w.platforms.indexOf(onPlatform) : -1 },
    platforms: w.platforms.map((p) => ({ x: p.x, y: p.y, dir: p.dir, dx: p.dx, dy: p.dy, under: p.under, vs: p.vs, vt: p.vt, vl: p.vl, bend: p.bend, bt: p.bt })),
    kites: w.kites.map((k) => ({ x: k.x, y: k.y, v: k.v, s: k.s, lonely: k.lonely })),
    draws: w.drawSpans.map((s) => s.up),
    ladders: w.ladders.map((l) => [l.ext, l.idle, l.shake]),
    crumbles: [...w.crumbles].map(([k, v]) => [k, { ...v }]),
    time: w.time,
    complete: w.complete,
    deaths: w.deaths,
    spawn: { ...w.spawn },
    checkpointIndex: w.checkpointIndex,
    cps: w.checkpoints.map((c) => c.active),
    picks: w.pickups.map((c) => c.taken),
    hasKey: w.hasKey,
    switchOn: w.switchOn,
    stampTaken: w.stampTaken,
    charmTaken: w.charmTaken,
    crystals: w.crystals.map((c) => [c.active, c.timer]),
    nitros: w.nitros.map((c) => [c.active, c.timer]),
    feathers: w.feathers.map((c) => [c.active, c.timer]),
    wings: w.wings.map((c) => [c.active, c.timer]),
    realm: w.realm,
    cpRealm: w.cpRealm,
    chestOpen: w.chestOpen,
    doorOpen: w.doorOpen,
    bridgeHold: [...w.bridgeHold],
    clock: w.clock,
    cpSwitch: w.checkpointSwitch,
    crates: w.crates.map((c) => [c.x, c.y, c.vy, c.sunk, c.rx, c.ry, c.vx]),
    mirrors: w.mirrors.map((m) => m.slash),
    cpMirrors: [...w.cpMirrors],
    gateOpen: [...w.gateOpen],
    seesaws: w.seesaws.map((q) => [q.state, q.creak]),
    cpSee: [...w.cpSee],
    guardB: w.guardB,
    guardHold: [...w.guardHold],
    frostHold: [...w.frostHold],
    frostLast: w.frostLast,
    rhythmHold: [...w.rhythmHold],
    rhythmLast: w.rhythmLast,
    chimes: w.chimes.map((g) => [g.progress, g.solved]),
    scales: w.scales.map((q) => q.d),
    echoLogs: w.echoPlates.map((q) => q.log.map(([t, on]) => [t, on])),
    echoOpen: w.echoGates.map((g) => g.open),
    freeze: w.freeze,
    hourglasses: w.hourglasses.map((h) => [h.active, h.timer]),
    cpSmall: w.cpSmall,
    cpPole: w.cpPole,
    duzenek: w.duzenek && packDuzenek(w.duzenek),
    spor: w.spor && packSpor(w.spor),
    harika: w.harika && packHarika(w.harika),
    marvel: w.marvel && packMarvel(w.marvel),
    boss: w.boss ? { ...w.boss, home: { ...w.boss.home } } : null,
    boss2: w.boss2 ? { ...w.boss2, home: { ...w.boss2.home } } : null,
    projectiles: w.projectiles.map((q) => ({ ...q })),
  }
}

export function restore(w: World, s: Snapshot) {
  const { onPlatform, ...rest } = s.player
  Object.assign(w.player, rest, { dashDir: [...rest.dashDir], onPlatform: onPlatform >= 0 ? w.platforms[onPlatform] : null })
  s.platforms.forEach((p, i) => Object.assign(w.platforms[i], p))
  s.draws.forEach((up, i) => (w.drawSpans[i].up = up))
  s.kites.forEach((k, i) => Object.assign(w.kites[i], k))
  s.ladders.forEach(([ext, idle, shake], i) => Object.assign(w.ladders[i], { ext, idle, shake }))
  w.crumbles.clear()
  for (const [k, v] of s.crumbles) w.crumbles.set(k, { ...v })
  w.time = s.time
  w.complete = s.complete
  w.deaths = s.deaths
  w.spawn = { ...s.spawn }
  w.checkpointIndex = s.checkpointIndex
  s.cps.forEach((a, i) => (w.checkpoints[i].active = a))
  s.picks.forEach((a, i) => (w.pickups[i].taken = a))
  w.hasKey = s.hasKey
  w.switchOn = s.switchOn
  w.stampTaken = s.stampTaken
  w.charmTaken = s.charmTaken
  s.crystals.forEach(([a, t], i) => Object.assign(w.crystals[i], { active: a, timer: t }))
  s.nitros.forEach(([a, t], i) => Object.assign(w.nitros[i], { active: a, timer: t }))
  s.feathers.forEach(([a, t], i) => Object.assign(w.feathers[i], { active: a, timer: t }))
  s.wings.forEach(([a, t], i) => Object.assign(w.wings[i], { active: a, timer: t }))
  w.realm = s.realm
  w.cpRealm = s.cpRealm
  w.chestOpen = s.chestOpen
  w.doorOpen = s.doorOpen
  w.bridgeHold.clear()
  for (const k of s.bridgeHold) w.bridgeHold.add(k)
  w.clock = s.clock
  w.plates.forEach((pl) => (pl.pressed = false))
  w.checkpointSwitch = s.cpSwitch
  s.crates.forEach(([x, y, vy, sunk, rx, ry, vx], i) => Object.assign(w.crates[i], { x, y, vy, sunk, rx, ry }, vx !== undefined && { vx }))
  if (w.hasBeam) {
    s.mirrors.forEach((slash, i) => Object.assign(w.mirrors[i], { slash, turn: 0 }))
    w.cpMirrors = [...s.cpMirrors]
    w.traceBeams()
    w.gateOpen = [...s.gateOpen]
  }
  s.scales.forEach((d, i) => (w.scales[i].d = d))
  if (w.hasSeesaw) {
    s.seesaws.forEach(([state, creak], i) => Object.assign(w.seesaws[i], { state: state as 0 | 1, creak, kick: 0 }))
    w.cpSee = s.cpSee as Array<0 | 1>
  }
  if (w.hasGuard) {
    w.guardB = s.guardB
    w.guardHold.clear()
    for (const k of s.guardHold) w.guardHold.add(k)
  }
  if (w.hasRhythm) {
    w.rhythmLast = s.rhythmLast
    w.rhythmHold.clear()
    for (const k of s.rhythmHold) w.rhythmHold.add(k)
  }
  if (w.hasFrost) {
    w.frostLast = s.frostLast
    w.frostHold.clear()
    for (const k of s.frostHold) w.frostHold.add(k)
  }
  s.chimes.forEach(([progress, solved], i) => Object.assign(w.chimes[i], { progress, solved }))
  s.echoLogs.forEach((log, i) => Object.assign(w.echoPlates[i], { log: log.map(([t, on]) => [t, on]), pressed: log[log.length - 1][1] }))
  s.echoOpen.forEach((open, i) => Object.assign(w.echoGates[i], { open, slide: open ? 1 : 0 }))
  w.freeze = s.freeze
  s.hourglasses.forEach(([active, timer], i) => Object.assign(w.hourglasses[i], { active, timer }))
  w.cpSmall = s.cpSmall
  w.cpPole = s.cpPole
  if (w.duzenek && s.duzenek) unpackDuzenek(w.duzenek, s.duzenek, w.cols)
  if (w.spor && s.spor) unpackSpor(w.spor, s.spor)
  if (w.harika && s.harika) unpackHarika(w.harika, s.harika)
  if (w.marvel && s.marvel) unpackMarvel(w, w.marvel, s.marvel)
  if (w.boss && s.boss) Object.assign(w.boss, s.boss, { home: { ...s.boss.home } })
  if (w.boss2 && s.boss2) Object.assign(w.boss2, s.boss2, { home: { ...s.boss2.home } })
  w.projectiles = s.projectiles.map((q) => ({ ...q }))
  w.flowReset()
  w.events = []
}
