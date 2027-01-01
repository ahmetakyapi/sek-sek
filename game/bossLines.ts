import type { CityKey } from './types'
import type { BossMemo } from '../lib/bossMemory'

/**
 * Boss hafızası (5 Aralık 2026): boss oyuncuyu hatırlar. Uyanınca ve dövüşün ilk yorgunluğunda, kayıttaki ize göre
 * (`lib/bossMemory.ts`) genel bir kalıp şehrin kendi lafının yerine geçer; ilk karşılaşmada şehrin lafı kalır. Seçim
 * sayılardan türer (rastgele değil): aynı kayıt aynı lafı verir. Kalıplar kısa (balon), TR + EN; `{name}` boss'un adı.
 */
const MEMO = {
  /** bu dövüşte düşüp geri gelen oyuncu */
  back: ['Geri mi döndün?', 'Back already?'],
  tryN: ['{n}. deneme, ha?', 'Attempt {n}, huh?'],
  stubborn: ['Pes etmiyorsun, helal!', 'You never give up, huh?'],
  /** daha önce yenmiş oyuncu: rövanş */
  rematch: ['Rövanş zamanı!', 'Rematch time!'],
  lastTime: ['Geçen sefer {s} sn. Bu sefer yok!', 'Last time: {s}s. Not again!'],
  never: ['{name} unutmaz!', '{name} never forgets!'],
  wins: ['{w} kez yendin. Yeter!', 'You beat me {w} times. Enough!'],
  /** daha önce karşılaşmış ama yenememiş oyuncu */
  again: ['Yine mi sen?', 'You again?'],
  falls: ['{d} kez düştün burada!', 'You fell here {d} times!'],
  /** ilk yorgunluk */
  cheer: ['Hadi, şimdi bas!', 'Go on, stomp now!'],
  tiredAgain: ['Yine mi yoruldum?!', 'Tired again?!'],
} satisfies Record<string, [string, string]>

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''))

/** Hafızaya göre laf ya da null (şehrin kendi lafı). `tired` yalnız dövüşün ilk yorgunluğunda sorulur. */
export function memoryLine(kind: 'wake' | 'tired', m: BossMemo | null, name: string, en: boolean): string | null {
  if (!m) return null
  const i = en ? 1 : 0
  const secs = m.lastMs !== undefined ? (m.lastMs / 1000).toFixed(m.lastMs < 10000 ? 1 : 0) : ''
  const v = { n: m.now + 1, s: en ? secs : secs.replace('.', ','), name, w: m.wins, d: m.falls }
  let line: [string, string] | null = null
  if (kind === 'tired') line = m.now >= 3 ? MEMO.cheer : m.wins > 0 && m.now === 0 ? MEMO.tiredAgain : null
  else if (m.now >= 4) line = MEMO.stubborn
  else if (m.now >= 2) line = MEMO.tryN
  else if (m.now === 1) line = MEMO.back
  else if (m.wins > 0) {
    // rövanş: kalıplar karşılaşma sayısıyla döner
    const pool: [string, string][] = [MEMO.rematch, m.lastMs !== undefined ? MEMO.lastTime : MEMO.never, m.wins >= 3 ? MEMO.wins : MEMO.never]
    line = pool[m.meets % pool.length]
  } else if (m.meets > 0) line = m.falls >= 5 ? MEMO.falls : MEMO.again
  return line ? fill(line[i], v) : null
}

/** boss'un adının altındaki kısa etiket (Title Case): ilk karşılaşma, bu dövüşteki deneme, rövanş ya da kaçıncı karşılaşma */
export function memoBadge(m: BossMemo | null, en: boolean): string | null {
  if (!m) return null
  if (m.now > 0) return en ? `Attempt ${m.now + 1}` : `${m.now + 1}. Deneme`
  if (m.wins > 0) return en ? `Rematch · ${m.wins} ${m.wins === 1 ? 'Win' : 'Wins'}` : `Rövanş · ${m.wins} Galibiyet`
  if (m.meets > 0) return en ? `Encounter ${m.meets + 1}` : `${m.meets + 1}. Karşılaşma`
  return en ? 'First Encounter' : 'İlk Karşılaşma'
}

/**
 * Boss'ların lafları: arenada konuşma balonunda görünür (çizimi render.ts, drawBossHD).
 *   wake  uyanınca · tired yorulunca (üstüne basılacak an) · ouch üstüne basılınca
 * Her satır [Türkçe, İngilizce]; kısa (en çok ~28 harf), şehre özgü ve komik. Nasıl yenileceğini tabela (taunt) söyler.
 */
export const BOSS_LINES: Record<CityKey, { wake: [string, string]; tired: [string, string]; ouch: [string, string] }> = {
  istanbul: { wake: ['Simit benim!', 'The simit is mine!'], tired: ['Gagam sıkıştı!', 'My beak is stuck!'], ouch: ['Gak! Simidim!', 'Squawk! My simit!'] },
  edirne: { wake: ['Güm güm güm!', 'Boom boom boom!'], tired: ['Tokmağım nerede?', 'Where is my mallet?'], ouch: ['Derim gerildi!', 'My skin is too tight!'] },
  kocaeli: { wake: ['Tel tel dağıtırım!', 'I will pull you apart!'], tired: ['Başım döndü…', 'I am dizzy…'], ouch: ['Dağılıyorum!', 'I am unravelling!'] },
  bursa: { wake: ['Hay hak! Perde benim!', 'Ha! The screen is mine!'], tired: ['Işığı kim yaktı?', 'Who lit the lamp?'], ouch: ['Yıktın perdeyi!', 'You wrecked the screen!'] },
  canakkale: { wake: ['İçimde kimse yok. Yemin.', 'Nobody inside. I swear.'], tired: ['Tekerim çıktı!', 'I lost a wheel!'], ouch: ['Hediyeydim ben!', 'I was a gift!'] },
  izmir: { wake: ['Sekiz kolum var, bir sen.', 'Eight arms, one of you.'], tired: ['Kollarım dolandı…', 'My arms are tangled…'], ouch: ['Mürekkebim!', 'My ink!'] },
  antalya: { wake: ['Sahne benim!', 'The stage is mine!'], tired: ['Repliğimi unuttum…', 'I forgot my line…'], ouch: ['Alkış yok mu?', 'No applause?'] },
  ankara: { wake: ['Sıra numaranız?', 'Your queue number?'], tired: ['Mesai bitti…', 'Office hours are over…'], ouch: ['Dilekçeyle gel!', 'Put it in writing!'] },
  konya: { wake: ['Dön baba dönelim!', 'Round and round we go!'], tired: ['Dünya dönüyor…', 'The world is spinning…'], ouch: ['İpim koptu!', 'My string snapped!'] },
  nevsehir: { wake: ['Rezervasyonun var mı?', 'Got a reservation?'], tired: ['Havam kaçtı…', 'I am deflated…'], ouch: ['Sepetime basma!', 'Not the basket!'] },
  adana: { wake: ['Acısız mı? Yok öyle!', 'Mild? No such thing!'], tired: ['Su! Su!', 'Water! Water!'], ouch: ['Yandım anam!', 'I am on fire!'] },
  gaziantep: { wake: ['Fıstık gibiyim!', 'Fresh as a pistachio!'], tired: ['Çuvalım delinmiş…', 'My sack has a hole…'], ouch: ['Fıstıklarım!', 'My pistachios!'] },
  sanliurfa: { wake: ['On iki bin yıldır uyuyordum!', 'I slept twelve thousand years!'], tired: ['Belim tutuldu…', 'My back gave out…'], ouch: ['Taş kafalı deme!', 'Do not call me blockhead!'] },
  diyarbakir: { wake: ['Kestirmeden gelme!', 'No shortcuts!'], tired: ['Çatladım…', 'I have cracked…'], ouch: ['Çekirdeklerim!', 'My seeds!'] },
  mardin: { wake: ['Sır tutar mısın?', 'Can you keep a secret?'], tired: ['Tacım kaydı…', 'My crown slipped…'], ouch: ['Mücevherim!', 'My jewel!'] },
  malatya: { wake: ['Çekirdekten yetişmeyim!', 'Raised from the stone!'], tired: ['Kurudum…', 'I am all dried out…'], ouch: ['Sapıma dokunma!', 'Hands off my stem!'] },
  corum: { wake: ['Sıcak leblebi geliyor!', 'Hot chickpeas coming!'], tired: ['Soğudum…', 'I have gone cold…'], ouch: ['Tavam ezildi!', 'You dented me!'] },
  sinop: { wake: ['Gölge etme!', 'Out of my sun!'], tired: ['Fenerim söndü…', 'My lantern went out…'], ouch: ['Başka ihsan istemem!', 'That is all I ask!'] },
  ordu: { wake: ['Bu fındık benim!', 'This hazelnut is mine!'], tired: ['Kabuk çok sert…', 'The shell is too hard…'], ouch: ['Kırma beni!', 'Do not crack me!'] },
  trabzon: { wake: ['Ha uşağum, gel bakayım!', 'Come here, lad!'], tired: ['Karaya vurdum da!', 'I am beached!'], ouch: ['Tacım! Tacım!', 'My crown! My crown!'] },
  sivas: { wake: ['Üşüdün mü evlat?', 'Feeling cold, child?'], tired: ['Belim buz kesti…', 'My back has frozen…'], ouch: ['Sakalım!', 'My beard!'] },
  van: { wake: ['Kahvaltı hazır mı?', 'Is breakfast ready?'], tired: ['Karaya vurdum…', 'I am beached…'], ouch: ['Fotoğraf çekme!', 'No photos!'] },
  kayseri: { wake: ['Kırk kişi bir kaşıktayız!', 'Forty of us on one spoon!'], tired: ['Yoğurdum bitti…', 'Out of yoghurt…'], ouch: ['Bohçam açıldı!', 'My wrapping came undone!'] },
  hatay: { wake: ['Sıcak sıcak geliyorum!', 'Coming in hot!'], tired: ['Soğudum…', 'I have cooled down…'], ouch: ['Peynirim uzadı!', 'My cheese stretched!'] },
  eskisehir: { wake: ['Suyum kaynıyor!', 'My filling is boiling!'], tired: ['Sönüyorum…', 'Going soggy…'], ouch: ['Hamurum yırtıldı!', 'My dough tore!'] },
  erzurum: { wake: ['Yuvarlanıyoruum!', 'Here I rooooll!'], tired: ['Eriyorum…', 'I am melting…'], ouch: ['Kıtlama şekerim!', 'My sugar cube!'] },
  ardahan: { wake: ['Tısss!', 'Hisss!'], tired: ['Tüylerim döküldü…', 'I am losing feathers…'], ouch: ['Boynum!', 'My neck!'] },
  amasya: { wake: ['Dağı ben deldim!', 'I split the mountain!'], tired: ['Ucum köreldi…', 'My tip has gone blunt…'], ouch: ['Sapım çatladı!', 'My handle cracked!'] },
  mugla: { wake: ['Poyraz geliyor!', 'Here comes the north wind!'], tired: ['Rüzgârım kesildi…', 'I am out of wind…'], ouch: ['Kanadım büküldü!', 'You bent my sail!'] },
  rize: { wake: ['Çay saati geldi!', 'Tea time!'], tired: ['Suyum kaynamıyor…', 'My water won’t boil…'], ouch: ['Musluğum gevşedi!', 'My tap came loose!'] },
  artvin: { wake: ['Meydan benim!', 'The ring is mine!'], tired: ['Boynuzum saplandı…', 'My horns are stuck…'], ouch: ['Öff, sırtım!', 'Ouch, my back!'] },
  kars: { wake: ['Kıyh! Kıyh!', 'Honk! Honk!'], tired: ['Tüylerim karıştı…', 'My feathers are a mess…'], ouch: ['Gagam!', 'My beak!'] },
  bitlis: { wake: ['Nemrut uyandı!', 'Nemrut is awake!'], tired: ['Soğuyorum…', 'I am cooling down…'], ouch: ['Çatladım!', 'I cracked!'] },
  giresun: { wake: ['Bu ada benim, kimse gelemez!', 'No one comes to my island!'], tired: ['Kanatlarım ıslandı…', 'My wings are soaked…'], ouch: ['Gagam!', 'My beak!'] },
  tokat: { wake: ['Desenini basarım!', 'I will print you a pattern!'], tired: ['Boyam kurudu…', 'My dye has dried…'], ouch: ['Kalıbım çatladı!', 'My block cracked!'] },
  denizli: { wake: ['Ü-ürü-üüüü!', 'Cock-a-doodle-doooo!'], tired: ['Sesim kısıldı…', 'I have lost my voice…'], ouch: ['İbiğim!', 'My comb!'] },
  mersin: { wake: ['Üzüm ister misin?', 'Fancy some grapes?'], tired: ['Gömleğim soyuldu…', 'I am shedding…'], ouch: ['Kuyruğum düğüm oldu!', 'My tail is in a knot!'] },
  karabuk: { wake: ['Vuruş sırası bende!', 'The strike is mine!'], tired: ['Soğudum… nefesim çıkmıyor…', 'I have cooled… out of breath…'], ouch: ['Sapım gıcırdadı!', 'My handle creaked!'] },
  balikesir: { wake: ['Balık mı getirdin?', 'Did you bring fish?'], tired: ['Gagam yoruldu…', 'My beak is tired…'], ouch: ['Kesem boşaldı!', 'My pouch is empty!'] },
  adiyaman: { wake: ['Tümülüsü kim uyandırdı?', 'Who woke the tumulus?'], tired: ['Taş kanatlarım ağırlaştı…', 'My stone wings grow heavy…'], ouch: ['İki bin yıldır kimse basmamıştı!', 'No one has stepped on me in two thousand years!'] },
  kastamonu: { wake: ['Kokumu tanırsın!', 'You know my smell!'], tired: ['Dişlerim tükendi…', 'I am out of cloves…'], ouch: ['Gözüm yaşardı!', 'My eyes are watering!'] },
  bingol: { wake: ['Benim balım!', 'My honey!'], tired: ['Midem doldu…', 'I am stuffed…'], ouch: ['Arılar bile acıtmazdı!', 'Even bees did not sting this much!'] },
  afyon: { wake: ['Kese sırası sende!', 'Your turn for a scrub!'], tired: ['Of, buhar çarptı…', 'Oof, the steam got me…'], ouch: ['Terliğim gitti!', 'My slipper flew off!'] },
  elazig: { wake: ['Mevsim döndü!', 'The season has turned!'], tired: ['Eriyorum…', 'I am melting…'], ouch: ['Buzum çatladı!', 'My ice cracked!'] },
  aydin: { wake: ['Bana bakma!', 'Do not look at me!'], tired: ['Saçlarım düğüm oldu…', 'My hair is in knots…'], ouch: ['Yılanlarım!', 'My snakes!'] },
  zonguldak: { wake: ['Damarımdan uzak dur!', 'Keep away from my seam!'], tired: ['Közüm söndü…', 'My embers have gone out…'], ouch: ['Elmasım çatladı!', 'My diamond cracked!'] },
  agri: { wake: ['Yuvarlanıp geliyorum!', 'Here I come, rolling!'], tired: ['Eriyorum…', 'I am melting…'], ouch: ['Buzum çatladı!', 'My ice cracked!'] },
  bayburt: { wake: ['Gözüm üstünde!', 'I have my eye on you!'], tired: ['Gözüm döndü…', 'My eye is spinning…'], ouch: ['Gözüme basma!', 'Not the eye!'] },
  kutahya: { wake: ['Fırından yeni çıktım, hâlâ sıcağım!', 'Fresh out of the kiln, still hot!'], tired: ['Sırım çatladı…', 'My glaze is cracking…'], ouch: ['Aman, lalem kırılmasın!', 'Careful, not my tulips!'] },
  samsun: { wake: ['Deltanın çamuru benden sorulur!', 'The delta mud answers to me!'], tired: ['Bir çamur banyosu molası…', 'Time for a mud bath break…'], ouch: ['Möö! Boynuzum değil, sırtım!', 'Moo! Not the horns, the back!'] },
  isparta: { wake: ['Kazan kaynadı, gül kokusu her yerde!', 'The still is boiling, roses everywhere!'], tired: ['Buharım bitti… biraz demleneyim.', 'Out of steam… let me steep a while.'], ouch: ['Kapağım! Gül yağım döküldü!', 'My lid! I spilled my rose oil!'] },
  kahramanmaras: { wake: ['Uzarım ama kopmam!', 'I stretch, but I never snap!'], tired: ['Eriyorum… külahım nerede?', 'I am melting… where is my cone?'], ouch: ['Dövme dondurmayı bu kadar dövme!', 'Do not pound the ice cream that hard!'] },
  manisa: { wake: ['Yazı mı tura mı? Ben seçerim!', 'Heads or tails? I choose!'], tired: ['Başım döndü… çok yuvarlandım.', 'So dizzy… I rolled too much.'], ouch: ['Aslanımı ezdin, değerim düştü!', 'You squashed my lion, my value dropped!'] },
  bolu: { wake: ['Köroğlu nerede? Yolumdan çekil!', 'Where is Köroğlu? Out of my way!'], tired: ['Of… bir avuç arpa olsa…', 'Oof… a handful of barley would help…'], ouch: ['Yelemi bozdun!', 'You messed up my mane!'] },
  erzincan: { wake: ['Tulumdan kaçtım, kimse beni dürümlük yapamaz!', 'I escaped the skin bag, nobody wraps me up!'], tired: ['Havam kaçtı… biraz dinleneyim.', 'Losing air… let me rest a bit.'], ouch: ['Ufalandım! Kahvaltılık oldum!', 'I crumbled! Now I am breakfast!'] },
  tekirdag: { wake: ['Közden yeni çıktım, cızır cızırım!', 'Fresh off the coals, still sizzling!'], tired: ['Of… biraz piyaz olsa…', 'Oof… a little bean salad would help…'], ouch: ['Ezdin beni, artık hamburger oldum!', 'You squashed me flat, now I am a burger!'] },
  gumushane: { wake: ['Raylara geri dönmem, yolumdan çekil!', 'I am not going back on the rails, out of my way!'], tired: ['Gıcır… gıcır… yağ lazım…', 'Creak… creak… I need oil…'], ouch: ['Cevherlerim döküldü!', 'You spilled all my ore!'] },
  tunceli: { wake: ['Bu kayalar benim, aşağı in bakalım!', 'These rocks are mine, come on down!'], tired: ['Meee… nefesim kesildi…', 'Baaa… out of breath…'], ouch: ['Boynuzumu eğdin!', 'You bent my horns!'] },
  burdur: { wake: ['Kükrerim, çeşmenin suyu titrer!', 'I roar, and the fountain’s water trembles!'], tired: ['Taş yorulur mu? Yoruldu…', 'Can stone get tired? It did…'], ouch: ['Taş yelemi çatlattın!', 'You cracked my stone mane!'] },
  aksaray: { wake: ['Kervan durmaz, ben hiç durmam!', 'The caravan never stops, and nor do I!'], tired: ['Hörgücüm boşaldı… çökeyim biraz…', 'My hump is empty… let me kneel a while…'], ouch: ['Hörgücüme basılmaz!', 'Nobody steps on my hump!'] },
  hakkari: { wake: ['Dağda ben açarım, sen değil!', 'I am the one who blooms on this mountain, not you!'], tired: ['Boynum büküldü… bir damla daha…', 'My neck is bent… one more drop…'], ouch: ['Taç yapraklarım!', 'My petals!'] },
  sakarya: { wake: ['Dere akar, çark döner, sen kaçarsın!', 'The stream flows, the wheel turns, and you run!'], tired: ['Kovalarım boşaldı… su gelsin biraz…', 'My buckets are empty… let the water come…'], ouch: ['Göbeğime basılmaz, mil kayar!', 'Not on my hub, the axle slips!'] },
  usak: { wake: ['Hazineden çıktım, kanatlarım parlıyor!', 'I’ve left the treasure and my wings are shining!'], tired: ['Altın ağırmış… kanadım düştü…', 'Gold is heavy… my wings are drooping…'], ouch: ['Broşa basılmaz, çizilirim!', 'Don’t step on a brooch, I’ll get scratched!'] },
  nigde: { wake: ['Bu dağın tepesi benim, boynuzlarım da sivri!', 'The top of this mountain is mine, and my horns are sharp!'], tired: ['Meee… biraz soluklanayım…', 'Meeeh… let me catch my breath…'], ouch: ['Boynuzum değil, sırtım!', 'Not my horns, my back!'] },
  siirt: { wake: ['Kapağımı kaldıran közüme dokunur!', 'Whoever lifts my lid touches my embers!'], tired: ['Közüm söndü… biraz odun…', 'My embers are dying… some firewood…'], ouch: ['Kapağım!', 'My lid!'] },
  kirklareli: { wake: ['Bin yıldır damla damla büyüdüm, bir anda düşerim!', 'A thousand years I grew drop by drop, and I fall in an instant!'], tired: ['Ucum yere saplandı… biri çeksin…', 'My tip is stuck in the floor… someone pull…'], ouch: ['Başıma basma, damlam kaçar!', 'Not on my head, my drip runs off!'] },
  yozgat: { wake: ['Kabartmadan indim, iki bin beş yüz yıldır kanat çırpmadım!', 'I’ve stepped off the relief; I haven’t flapped in two and a half thousand years!'], tired: ['Kartal kanadı, aslan gövdesi… taşıyamadım…', 'Eagle wings, lion body… too much to carry…'], ouch: ['Kabartmaya basılmaz, Frigler ne der!', 'Don’t step on a relief, what would the Phrygians say!'] },
  karaman: { wake: ['Peynirimi aylarca beklettim, seni bir dakika bile bekletmem!', 'I aged cheese for months; I won’t keep you waiting a minute!'], tired: ['Ağzım kurudu… biraz serin hava…', 'My mouth’s gone dry… a little cool air…'], ouch: ['Tepeme basma, peynirler ezilir!', 'Not on my top, you’ll squash the cheese!'] },
  batman: { wake: ['Gıcık gıcık! Bu dağın petrolü bende!', 'Creak-creak! This mountain’s oil is all mine!'], tired: ['Kafam… öne düştü… biraz yağ…', 'My head… it’s drooping… some grease…'], ouch: ['Çekicim! Tam da kuyunun üstüne!', 'My hammer head! Right on the wellhead!'] },
  bilecik: { wake: ['Yedi yüz yıllık köklerimi söktüm, sıçraya sıçraya geliyorum!', 'I pulled up my seven-hundred-year-old roots; here I come, hop by hop!'], tired: ['Yapraklarım sarktı… biri bana gölge etsin.', 'My leaves are drooping… someone give me some shade.'], ouch: ['Ayvamı düşürdün!', 'You knocked my quince off!'] },
  cankiri: { wake: ['Milyonlarca yıllık tuzdan yapıldım, yaranı tuzlarım!', 'I’m made of salt millions of years old, I’ll rub it in!'], tired: ['Çatladım… biraz nem lazım…', 'I’ve cracked… I need a little damp…'], ouch: ['Tepeme basma, kristalim dağılır!', 'Not on my top, my crystals will scatter!'] },
  igdir: { wake: ['Zirveden indim, kayısılarını donduracağım!', 'I came down from the summit to freeze your apricots!'], tired: ['Bulutum seyreldi… biraz kar…', 'My cloud is thinning… some snow…'], ouch: ['Doluma bastın!', 'You stepped on my hail!'] },
  osmaniye: { wake: ['Yirmi yedi asırdır kapıda nöbetteyim, bir kere de ben kovalayayım!', 'Twenty-seven centuries on guard at the gate; let me do the chasing for once!'], tired: ['Bazalttan yele… ağırmış meğer…', 'A mane of basalt… turns out it’s heavy…'], ouch: ['Kabartmamı çizdin, Hitit ustaları ne der!', 'You scratched my relief; what would the Hittite carvers say!'] },
  duzce: { wake: ['Göç yolumun üstünde durma, kanatlarım geniş!', 'Don’t stand on my migration route, my wings are wide!'], tired: ['Gagam çamura saplandı… biri çeksin…', 'My beak is stuck in the mud… someone pull…'], ouch: ['Tüylerimi kabarttın!', 'You ruffled my feathers!'] },
  kirsehir: { wake: ['Bozlak başladı, ben de dönmeye başladım!', 'The bozlak has started, so I start spinning!'], tired: ['Başım döndü… bağlamanın akordu kaçtı…', 'I’m dizzy… my bağlama’s gone out of tune…'], ouch: ['Tozumu dağıttın, şimdi kim toplayacak!', 'You scattered my dust; who’s going to sweep it up now!'] },
  mus: { wake: ['Bu ova benim avlağım, laleye dokunan kim?', 'This plain is my hunting ground; who touched the tulip?'], tired: ['Kanatlarım… Murat’ı üç kez geçtim…', 'My wings… I’ve crossed the Murat three times…'], ouch: ['Tüylerim savruldu, ensemdeki lale düştü!', 'My feathers flew, and the tulip on my neck fell off!'] },
  kilis: { wake: ['Sekiz yüz yıldır kale bekliyorum, ilk gülle senin!', 'I’ve guarded this castle for eight centuries; the first stone ball is yours!'], tired: ['Kolum gıcırdıyor… biraz zeytinyağı…', 'My arm is creaking… a drop of olive oil…'], ouch: ['Kaşığıma basma, gülle kaçar!', 'Not on my spoon, the stone will roll off!'] },
  yalova: { wake: ['Fısss! Kim benim kurnamda ayak yıkadı?', 'Pssst! Who washed their feet in my basin?'], tired: ['Buharım bitti… biri musluğu açsın.', 'Out of steam… someone turn on the tap.'], ouch: ['Mermerim çatladı!', 'You cracked my marble!'] },
  bartin: { wake: ['Düt düüüt! Irmaktan karaya çıktım, yük var yük!', 'Toot toooot! I’ve come ashore from the river, cargo coming through!'], tired: ['Bacam söndü… biri beni limana yanaştırsın.', 'My funnel’s gone out… someone tow me to the harbour.'], ouch: ['Güvertemi çiğneme, yeni cilaladım!', 'Don’t trample my deck, I just varnished it!'] },
  kirikkale: { wake: ['Döküm saati geldi, fokur fokur kaynıyorum!', 'It’s casting time, I’m bubbling over!'], tired: ['Ateşim söndü… biri kömür atsın…', 'My fire’s gone out… someone shovel in some coal…'], ouch: ['Kapağıma basma, eriyik taşacak!', 'Don’t step on my lid, the iron will spill!'] },
  sirnak: { wake: ['Tufandan beri karadayım, biraz dalga lazım!', 'I’ve been aground since the flood, I need some waves!'], tired: ['Teknem yan yattı… kalaslarım gıcırdıyor…', 'My hull is tipping… my planks are creaking…'], ouch: ['Güverteme çamurlu ayakla basılmaz!', 'No muddy boots on my deck!'] },
  atina: { wake: ['Hu-huu! Bilgelik geceleri uyanır!', 'Hoo-hoo! Wisdom wakes at night!'], tired: ['Tüylerim kabardı… bir zeytin dalı bulayım…', 'My feathers are ruffled… let me find an olive branch…'], ouch: ['Sikkedeki yüzüme basılmaz!', 'Don’t stomp the face on my coin!'] },
  roma: { wake: ['Arenaya hoş geldin! Seyirciler bekliyor!', 'Welcome to the arena! The crowd is waiting!'], tired: ['Yelem kuma bulandı… bir yudum çeşme suyu…', 'My mane is full of sand… a sip of fountain water…'], ouch: ['Taş yeleme dokunulmaz!', 'Hands off my stone mane!'] },
  paris: { wake: ['Çatımda kim geziniyor? Çanlar seni haber verdi!', 'Who is walking on my roof? The bells gave you away!'], tired: ['Taş kanatlarım ağırlaştı… bir oluk dolusu yağmur…', 'My stone wings grow heavy… a gutterful of rain…'], ouch: ['Sekiz yüz yıllık taşa basılmaz!', 'You don’t stomp on eight-hundred-year-old stone!'] },
  amsterdam: { wake: ['Kanal benim, ringa da benim!', 'The canal is mine, and so is the herring!'], tired: ['Tek ayak üstünde dinlenmem lazım…', 'I need a rest on one leg…'], ouch: ['Tüylerimi ıslattın!', 'You got my feathers wet!'] },
  prag: { wake: ['Çatı katımda kim var? Kil gövdem kıpırdıyor!', 'Who is in my attic? My clay is stirring!'], tired: ['Alnımdaki harf sönüyor… biraz dinlen, kil…', 'The letter on my brow is fading… rest a little, clay…'], ouch: ['Kil çatlar ama dağılmaz!', 'Clay cracks, but it doesn’t crumble!'] },
  viyana: { wake: ['İki başım da seni gördü! Vals başlasın!', 'Both my heads have seen you! Let the waltz begin!'], tired: ['Bir, iki, üç… başım döndü…', 'One, two, three… my heads are spinning…'], ouch: ['Arma kartalı yere eğilmez!', 'The crest’s eagle does not bow!'] },
  barselona: { wake: ['Pullarımın her biri ayrı bir renk! Say bakalım!', 'Every one of my scales is a different colour! Go on, count them!'], tired: ['Merdiveni çok indim, biraz gölge…', 'Too many stairs, a little shade…'], ouch: ['Çinim çatladı!', 'You cracked my tile!'] },
  lizbon: { wake: ['Beş yüz yıldır bu duvarda bekledim!', 'I have waited on this wall for five hundred years!'], tired: ['Yokuşlar beni de yordu…', 'These hills tire me too…'], ouch: ['Boynuzum, boynuzum!', 'My horn, my horn!'] },
  londra: { wake: ['Kule benimle ayakta durur, bilmez misin?', 'The Tower stands because of me, did you not know?'], tired: ['Biraz çay molası…', 'Time for a spot of tea…'], ouch: ['Tüylerimi ıslattın, zaten yağmur yağıyordu!', 'You got my feathers wet, and it was raining already!'] },
  berlin: { wake: ['Üstümdeki boyaların hepsi bir hikâye! Gel bak!', 'Every stroke of paint on me is a story! Come and see!'], tired: ['Bir currywurst molası verelim mi…', 'Shall we take a currywurst break…'], ouch: ['Boyam aktı!', 'My paint is running!'] },
  venedik: { wake: ['Sekiz kolum var, sekiz de rengim! Benvenuti!', 'Eight arms and eight colours! Benvenuti!'], tired: ['Camım soğudu, biraz fırına dönsem…', 'My glass has cooled, maybe back to the furnace…'], ouch: ['Çatladım, çatladım!', 'I cracked, I cracked!'] },
  budapeste: { wake: ['Bu havuzun en eski müdavimi benim!', 'I am the oldest regular of this pool!'], tired: ['Sular çok ısındı, biraz yüzeyde soluklanayım…', 'The water got too hot, let me float a while…'], ouch: ['Bıyığım, bıyığım!', 'My whiskers, my whiskers!'] },
  newyork: { wake: ['Bip bip! Kenara çekil, acelem var!', 'Beep beep! Pull over, I’m in a hurry!'], tired: ['Benzinim bitti… taksimetre de durdu…', 'Out of gas… even the meter stopped…'], ouch: ['Tamponum, tamponum!', 'My bumper, my bumper!'] },
  meksiko: { wake: ['Piramidin basamağında bin yıl uyudum! Tüylerim kabardı!', 'I slept a thousand years on the pyramid’s steps! My feathers bristle!'], tired: ['Tüylerim ağırlaştı… biraz güneşleneyim…', 'My feathers grow heavy… let me bask a little…'], ouch: ['Tüyüm döküldü!', 'You plucked a feather!'] },
  havana: { wake: ['Malecón benim kıyım! Kıskaçlarım hazır!', 'The Malecón is my shore! My claws are ready!'], tired: ['Dalga gelsin de biraz serinleyeyim…', 'Let a wave come so I can cool off…'], ouch: ['Kabuğum, kabuğum!', 'My shell, my shell!'] },
  rio: { wake: ['Bu muz benim! Teleferikten beri gözüm üstünde!', 'This banana is mine! I’ve had my eye on it since the cable car!'], tired: ['Biraz dalda dinleneyim… kuyruğum yoruldu…', 'Let me rest on a branch… my tail is tired…'], ouch: ['Püsküllerim karıştı!', 'You ruffled my ear tufts!'] },
  buenosaires: { wake: ['Yuvam çamurdan, gagam demirden! Fırınım hazır!', 'My nest is mud, my beak is iron! My oven is ready!'], tired: ['Çamurum kurudu… biraz su lazım…', 'My mud has dried out… I need some water…'], ouch: ['Tüylerim, tüylerim!', 'My feathers, my feathers!'] },
  cusco: { wake: ['Apuların doruğundan seni gördüm, küçük yolcu!', 'From the peaks of the Apus I saw you, little traveller!'], tired: ['Bu yükseklikte benim bile soluğum kesildi…', 'Even I am out of breath in this thin air…'], ouch: ['Tüylerimi kabarttın; dağların efendisine bak!', 'You ruffled my feathers; behold the lord of the mountains!'] },
  tokyo: { wake: ['Shinjuku’nun gecesi benim! Mumum yanıyor!', 'The night of Shinjuku is mine! My candle is lit!'], tired: ['Alevim titriyor… kâğıdım buruştu…', 'My flame is flickering… my paper is all crumpled…'], ouch: ['Kâğıdımı yırtma, yaması bir dert!', 'Don’t tear my paper, patching it is such a bother!'] },
  kyoto: { wake: ['Ambarın anahtarı bende! Kuyruğumu geçemezsin!', 'The granary key is mine! You won’t get past my tail!'], tired: ['Bin kapıyı koşmak tilkiyi bile yorar…', 'Running through a thousand gates tires even a fox…'], ouch: ['Kırmızı önlüğümü buruşturdun!', 'You crumpled my red bib!'] },
  seul: { wake: ['Saray kapısı bana emanet! Kimse geçemez!', 'The palace gate is in my care! No one gets through!'], tired: ['Taş yelem ağırlaştı… biraz soluklanayım…', 'My stone mane is getting heavy… let me catch my breath…'], ouch: ['Boynuzuma dokunma!', 'Hands off my horn!'] },
  pekin: { wake: ['İpim koptu, gök artık benim! Rüzgâr bana eser!', 'My string snapped and the sky is mine now! The wind blows for me!'], tired: ['Kâğıt pullarım ıslandı… rüzgâr da kesildi…', 'My paper scales are soggy… and the wind has dropped…'], ouch: ['Bıyığıma bastın! Bambu kemiklerim!', 'You stepped on my whiskers! My bamboo bones!'] },
  bangkok: { wake: ['Bu kapıdan izinsiz kimse geçemez, küçük yolcu!', 'No one passes this gate without leave, little traveller!'], tired: ['Topuzum… iki yüz yıldır hiç bu kadar ağır gelmemişti…', 'My club… it hasn’t felt this heavy in two hundred years…'], ouch: ['Tacım! Sivri tacımı eğdin!', 'My crown! You bent my pointed crown!'] },
  semerkant: { wake: ['Sırtımdaki güneş doğdu; ceylan kaçar, sen kaçamazsın!', 'The sun on my back has risen; the deer may run, but you can’t!'], tired: ['Dört yüz yıldır bu kapıda koşuyorum, biraz soluklanayım…', 'I’ve been running on this portal for four hundred years, let me catch my breath…'], ouch: ['Çinilerim çatladı! Ustayı çağırın!', 'My tiles are cracked! Call the tile master!'] },
  sanfrancisco: { wake: ['Ding ding! Yokuş benim, ray benim!', 'Ding ding! The hill is mine, the rails are mine!'], tired: ['Tokmağım yoruldu… sis de çöktü…', 'My clapper is tired… and the fog rolled in…'], ouch: ['Gong! Kulağım çınladı!', 'Bong! My ears are ringing!'] },
  jaipur: { wake: ['Kuyruğuma bak: bin göz, hepsi seni izliyor!', 'Behold my tail: a thousand eyes, all watching you!'], tired: ['Bu kadar dans… tüylerim dağıldı…', 'So much dancing… my feathers are a mess…'], ouch: ['Tacımı eğdin! Ben şahım!', 'You bent my crest! I am royalty!'] },
  hongkong: { wake: ['Çörekler sıcak, kapağım açık: kim aç?', 'Buns are hot, my lid is open: who is hungry?'], tired: ['Buharım bitti… biraz çay lazım…', 'Out of steam… I need some tea…'], ouch: ['Ayya! Kapağım ezildi!', 'Aiyah! My lid got squashed!'] },
  chicago: { wake: ['Göl rüzgârı arkamda, gökdelenler bende parlıyor!', 'The lake wind at my back, the skyline shines on me!'], tired: ['Parlaklığım söndü… biri beni silsin…', 'My shine is gone… someone polish me…'], ouch: ['Hey! Parmak izi bıraktın!', 'Hey! You left fingerprints!'] },
  reykjavik: { wake: ['Her on dakikada bir patlarım: bugün erken geldim!', 'I blow every ten minutes: today I came early!'], tired: ['Basıncım bitti… biraz buz lazım…', 'My pressure is gone… I need some ice…'], ouch: ['Aaa! Kaynadım, bir de ezildim!', 'Ow! I boil over and get squashed too!'] },
  neworleans: { wake: ['Caz gecesi başladı, sahne benim!', 'Jazz night has begun, the stage is mine!'], tired: ['Nefesim bitti… bir nota daha yok…', 'Out of breath… not one more note…'], ouch: ['Hey! Boruyu ezdin!', 'Hey! You dented my horn!'] },
  singapur: { wake: ['Körfezin bekçisi benim: suyum taştan, dişim aslandan!', 'I guard the bay: my water is stone, my teeth are a lion’s!'], tired: ['Suyum kesildi… bir damla bile kalmadı…', 'My water has stopped… not a drop left…'], ouch: ['Ayyo! Kuyruğum ezildi!', 'Ouch! You squashed my tail!'] },
  edinburgh: { wake: ['Saat bire daha var ama ben hazırım: ateş!', 'It is not yet one, but I am ready: fire!'], tired: ['Barutum bitti… dumanım tütüyor…', 'Out of powder… I am only smoking…'], ouch: ['Hey! Namluya basılmaz!', 'Hey! Nobody steps on the barrel!'] },
  honolulu: { wake: ['Aloha, yolcu! Ama önce bir dans edelim: benim ritmimle.', 'Aloha, traveller! But first a dance: to my rhythm.'], tired: ['Boyam soldu… biraz güneş lazım…', 'My paint has faded… I need a little sun…'], ouch: ['Auu! Başımdaki tüyler dağıldı!', 'Ow! My feathers are all ruffled!'] },
  kathmandu: { wake: ['Tepeden indim, çay sıcak mı?', 'I came down from the peaks, is the tea hot?'], tired: ['Kar bitti… nefesim buz oldu…', 'The snow is gone… my breath has frozen…'], ouch: ['Hey! Tüylerimi ezme!', 'Hey! Do not crush my fur!'] },
  petra: { wake: ['Hazine benim kumumun altında: önce beni geç!', 'The Treasury lies under my sand: get past me first!'], tired: ['Kuyruğum düştü… kumum döküldü…', 'My tail has dropped… my sand has spilled…'], ouch: ['Aaa! Kıskacıma basma!', 'Ow! Do not step on my claw!'] },
  kopenhag: { wake: ['Nöbet benim: askerlerim, ileri!', 'My watch, my rules: soldiers, forward!'], tired: ['Kurşunum ısındı… dizim büküldü…', 'My lead has warmed… my knee has bent…'], ouch: ['Hey! Boyamı çizme!', 'Hey! Do not scratch my paint!'] },
  dubrovnik: { wake: ['Stradun benim, ıslak taş benim!', 'The Stradun is mine, and so is the wet stone!'], tired: ['Su bitti… ağzım kurudu…', 'The water is gone… my mouth is dry…'], ouch: ['Hey! Taş yüzüme basılmaz!', 'Hey! Nobody steps on a stone face!'] },
  sevilla: { wake: ['Yavrularım, gelin buraya!', 'Little ones, come here!'], tired: ['Şapkam düştü… soluk soluğayım…', 'My cap has fallen… I’m out of breath…'], ouch: ['Hey! Sporlarım dökülüyor!', 'Hey! My spores are spilling!'] },
  krakov: { wake: ['Hejnał çalmadan inimi terk etmem! Pullarım kalkandır.', 'I do not leave my den before the hejnał sounds! My scales are a shield.'], tired: ['Soluğum kesildi… kalkanım düştü…', 'My breath is gone… my shield has fallen…'], ouch: ['Ah! Pullarıma basma!', 'Ow! Do not step on my scales!'] },
  quebec: { wake: ['Karnaval başlasın, ufaklıklar gelsin!', 'Let the carnival begin, minis, come out!'], tired: ['Eriyorum… biraz kar ver…', 'I am melting… spare some snow…'], ouch: ['Havucum! Burnum!', 'My carrot! My nose!'] },
  cartagena: { wake: ['Sur çatlar, kalkan kalkar: dikkat!', 'Walls crack, shields rise: beware!'], tired: ['Taşlar soğudu… güneşim battı…', 'The stones have cooled… my sun has set…'], ouch: ['Hey! Kuyruğuma basılmaz!', 'Hey! Nobody steps on my tail!'] },
  valparaiso: { wake: ['Vincin tepesi benim; balığım nerede? Göz açıp kapayana kadar yanındayım!', 'The crane top is mine; where is my fish? I’ll be beside you in a blink!'], tired: ['Gagam yere saplandı… iskele tahtaları çatladı…', 'My beak is stuck… the wharf planks have cracked…'], ouch: ['Kuyruğuma basma, tüylerim ıslak!', 'Do not step on my tail, my feathers are wet!'] },
  hanoi: { wake: ['Bu sahne benim: kılıcı kim aldıysa geri versin!', 'This stage is mine: whoever took the sword, give it back!'], tired: ['İplerim dolaştı… kabuğuma çekildim…', 'My strings are tangled… I have tucked into my shell…'], ouch: ['Hey! Kabuğum çizilir!', 'Hey! You will scratch my shell!'] },
  isfahan: { wake: ['Çinilerim uyandı, kubbe kalkanım!', 'My tiles woke, the dome is my shield!'], tired: ['Tüylerim döküldü… çinim çatladı…', 'My feathers are shed… my tile cracked…'], ouch: ['Hey! Çiniye basma, kırılır!', 'Hey! Do not step on the tile, it breaks!'] },
  dubai: { wake: ['Kum burgacından çıkarım, halkayı gör!', 'I rise from the sand whirl, watch the ring!'], tired: ['Kanatlarım kum doldu…', 'My wings are full of sand…'], ouch: ['Hey! Tüylerime dikkat!', 'Hey! Mind my feathers!'] },
  floransa: { wake: ['Ustam beni yontmayı yarıda bıraktı; kalanını ben bitiririm!', 'My master left me half carved; I will finish the job myself!'], tired: ['Kolum ağırlaştı… içim mermer tozu doldu…', 'My arm is heavy… I am full of marble dust…'], ouch: ['Hey! Çatlatma beni, zor yontuldum!', 'Hey! Do not crack me, I was hard to carve!'] },
  salzburg: { wake: ['Kale burcunun boğası uyandı: org çalmadan geçemezsin!', 'The bull of the bastion has woken: you shall not pass before the organ plays!'], tired: ['Borularım tıkandı… nefesim kesildi…', 'My pipes are blocked… I am out of breath…'], ouch: ['Hey! Borularımı ezeceksin!', 'Hey! You will dent my pipes!'] },
  bergen: { wake: ['Limanın dibi bana ait: nefesimle her şey buraya akar!', 'The harbour floor is mine: with one breath everything flows my way!'], tired: ['Kollarım sarktı… tahtalar kaydı…', 'My arms droop… the planks slipped away…'], ouch: ['Hey! Ağzıma kadar ıslattın beni!', 'Hey! You soaked me to the beak!'] },
  porto: { wake: ['Yüz yıllık meşeyim, çemberlerim demir!', 'A hundred-year oak, my hoops are iron!'], tired: ['Çemberlerim gevşedi… nefesim kesildi…', 'My hoops have loosened… I am out of breath…'], ouch: ['Hey! Beni çizme, meşe yaşlıdır!', 'Hey! Do not scratch me, the oak is old!'] },
  montevideo: { wake: ['Dalgakıran benim; davullar susmasın, ben dalgayı çağırırım!', 'The breakwater is mine; let the drums play, I will call the wave!'], tired: ['Nefesim tükendi… sırtım kuruyor…', 'I am out of breath… my back is drying…'], ouch: ['Hey! Sırtım su fışkırtır!', 'Hey! My back sprays water!'] },
  oaxaca: { wake: ['Her noktam elle konuldu: ben Oaxaca’nın düşüyüm!', 'Every dot of mine was placed by hand: I am Oaxaca’s dream!'], tired: ['Kopal kokusu başımı döndürdü…', 'The copal smoke made my head spin…'], ouch: ['Hey! Boyam çıkıyor, bir haftalık işti!', 'Hey! My paint is chipping, that took a week!'] },
  vancouver: { wake: ['Kereste yığını benim: kim geçmek ister?', 'The log boom is mine: who wants to cross?'], tired: ['Pençelerim ağırlaştı… sırtım kaşınıyor…', 'My paws feel heavy… my back itches…'], ouch: ['Hey! Sırtımdaki kerestelere dikkat!', 'Hey! Mind the timber on my back!'] },
  sanghay: { wake: ['Ejder duvardan indi, kiremit pulları tınladı.', 'The dragon came down from the wall, its tiles chimed.'], tired: ['Ejder soluklandı, pulları sönüyor.', 'The dragon pauses for breath, its scales dim.'], ouch: ['Pullarım çatladı!', 'My scales cracked!'] },
  varanasi: { wake: ['Bu çatılar sürümün; uçurtmayı bırak!', 'These roofs belong to my troupe; hand over that kite!'], tired: ['Kollarım yoruldu… soluğum kesildi…', 'My arms are tired… I am out of breath…'], ouch: ['Hey! Kafaya basılmaz!', 'Hey! Not on the head!'] },
  taipei: { wake: ['Tayfun geliyor, benimle sallan!', 'The typhoon is coming, sway with me!'], tired: ['Halatlarım gevşedi… soluk al…', 'My cables went slack… breathe…'], ouch: ['Ay! Tepeme basılmaz!', 'Ouch! Not on my top!'] },
  stokholm: { wake: ['Üç yüz yıl suyun altında bekledim!', 'I waited three hundred years underwater!'], tired: ['Yaldızım döküldü…', 'My gilding is flaking off…'], ouch: ['Yeleme basma, yeni parlattılar!', 'Not the mane, they just polished it!'] },
  bruksel: { wake: ['Dokuz kürem var, hangisi seni ezsin?', 'Nine spheres! Which one shall squash you?'], tired: ['Çekirdeğim sallandı…', 'My nucleus is wobbling…'], ouch: ['Çın! Küremi göçürdün!', 'Clang! You dented my sphere!'] },
  zurih: { wake: ['Bahar mı istiyorsun? Önce beni geç!', 'You want spring? Get past me first!'], tired: ['Fitilim söndü…', 'My fuse went out…'], ouch: ['Pat! Maytaplarım!', 'Bang! My firecrackers!'] },
  kito: { wake: ['Saçaktan indim, güneşimden çekil!', 'I climbed down for the sun, move over!'], tired: ['Taş kesildim…', 'I have turned to stone…'], ouch: ['Kuyruğum çatladı!', 'You cracked my tail!'] },
  toronto: { wake: ['Gece benim, çöp de benim!', 'The night is mine, and so is the trash!'], tired: ['Karnım guruldadı…', 'My tummy is rumbling…'], ouch: ['Maskem kaydı!', 'My mask slipped!'] },
  lapaz: { wake: ['Dansıma ayak uydurabilir misin?', 'Can you keep up with my dance?'], tired: ['Nefesim kesildi… burası çok yüksek…', 'Out of breath… it is so high up here…'], ouch: ['Aynamı kırdın!', 'You broke my mirror!'] },
  osaka: { wake: ['Şişerim ha! Bak, şişiyorum!', 'I will puff up! Look, puffing!'], tired: ['Havam kaçtı… fısss…', 'I am deflating… pssst…'], ouch: ['Ay! Dikenim içime battı!', 'Ow! I pricked myself!'] },
  ulanbator: { wake: ['Auuu! Bozkırda kaçacak yer yok!', 'Awooo! Nowhere to hide on the steppe!'], tired: ['Dilim dışarıda kaldı…', 'My tongue is hanging out…'], ouch: ['Kulağıma bastın!', 'You stepped on my ear!'] },
  manila: { wake: ['Gözümden hiçbir şey kaçmaz!', 'Nothing escapes these eyes!'], tired: ['Fenerimin yağı bitti…', 'My lantern is out of oil…'], ouch: ['Işığı kim söndürdü?', 'Who put out the light?'] },
  siemreap: { wake: ['Yedi başım var, yedisi de seni görüyor!', 'Seven heads, and all of them see you!'], tired: ['Başlarım birbirine dolandı…', 'My heads are all tangled…'], ouch: ['Pullarım döküldü!', 'You shook my scales loose!'] },
  pisa: { wake: ['Eğri dururum ama devrilmem!', 'I lean, but I never fall!'], tired: ['Tokmağım durdu…', 'My clapper has stopped…'], ouch: ['Şimdi iyice eğildim!', 'Now I lean even more!'] },
  nurnberg: { wake: ['Çenem ceviz bekliyor!', 'My jaw is waiting for a walnut!'], tired: ['Zembereğim boşaldı…', 'My spring has run down…'], ouch: ['Dişim kırıldı!', 'You chipped my tooth!'] },
  cenevre: { wake: ['Geç kaldın! Tam üç saniye!', 'You are late! By three seconds!'], tired: ['Geri kalıyorum…', 'I am running slow…'], ouch: ['Yaprağımı kopardın!', 'You plucked my petal!'] },
  houston: { wake: ['Geri sayım başladı!', 'The countdown has begun!'], tired: ['Oksijen azalıyor…', 'Oxygen is running low…'], ouch: ['Camım çatladı!', 'You cracked my visor!'] },
  uyuni: { wake: ['Rayım yok ama yolum var!', 'No rails, but I know my way!'], tired: ['Kazanım soğudu…', 'My boiler has gone cold…'], ouch: ['Bacam eğrildi!', 'You bent my chimney!'] },
  nazca: { wake: ['Beni gökten tanırsın!', 'You would know me from the sky!'], tired: ['Kanadım yoruldu…', 'My wings are tired…'], ouch: ['Çizgim titredi!', 'You made my line wobble!'] },
  baku: { wake: ['Fokur fokur geliyorum!', 'Bubbling over, here I come!'], tired: ['Çamurum kurudu…', 'My mud has dried up…'], ouch: ['Kabuğum çatladı!', 'You cracked my crust!'] },
  sian: { wake: ['İki bin yıldır nöbetteyim!', 'On guard for two thousand years!'], tired: ['Toprağım ufalanıyor…', 'My clay is crumbling…'], ouch: ['Mızrağım çatladı!', 'You cracked my spear!'] },
  kanazawa: { wake: ['Hangi kapıdan geldim, bil!', 'Guess which door I came through!'], tired: ['Varağım dökülüyor…', 'My gold leaf is flaking…'], ouch: ['Parıltım kaçtı!', 'There goes my shine!'] },
  dunhuang: { wake: ['Geyik değilim, serabım!', 'No deer here, only a mirage!'], tired: ['Renklerim soluyor…', 'My colours are fading…'], ouch: ['Görüntüm dağıldı!', 'You scattered my shape!'] },
  napoli: { wake: ['Eşiğimden kim geçti?', 'Who crossed my doorstep?'], tired: ['Taşlarım gevşedi…', 'My tiles are coming loose…'], ouch: ['Tüylerim döküldü!', 'There goes my fur!'] },
  dublin: { wake: ['Ezgime ayak uydur!', 'Keep up with my tune!'], tired: ['Tellerim gevşedi…', 'My strings have gone slack…'], ouch: ['Yanlış nota!', 'Wrong note!'] },
  valensiya: { wake: ['Bu yıl yanmam!', 'Not burning this year!'], tired: ['Kartonum ıslandı…', 'My cardboard is soggy…'], ouch: ['Boyam aktı!', 'My paint is running!'] },
  losangeles: { wake: ['Sahne benim, çekil!', 'This is my stage, move over!'], tired: ['Katran ağır geldi…', 'This tar is heavy…'], ouch: ['Kürküm yapıştı!', 'My fur is all stuck!'] },
  panama: { wake: ['Halatı bağla, geliyorum!', 'Hook the cable, here I come!'], tired: ['Motorum soğusun…', 'Let my engine cool…'], ouch: ['Farım çatladı!', 'You cracked my lamp!'] },
  montreal: { wake: ['Bu kaleden pak geçmez!', 'No puck gets past me!'], tired: ['Buzum terledi…', 'My ice is sweating…'], ouch: ['Maskem kaydı!', 'My mask slipped!'] },
  chongqing: { wake: ['Acı mı, çok acı mı?', 'Spicy or extra spicy?'], tired: ['Altım söndü…', 'My flame went out…'], ouch: ['Çorbam döküldü!', 'You spilled my soup!'] },
  yogyakarta: { wake: ['Perde açılsın!', 'Raise the screen!'], tired: ['Kandilim titriyor…', 'My lamp is flickering…'], ouch: ['Çubuğum kırıldı!', 'My rod snapped!'] },
  tiflis: { wake: ['Suyum kaynıyor!', 'My water is boiling!'], tired: ['Tüylerim ıslandı…', 'My feathers are soaked…'], ouch: ['Buharım kaçtı!', 'There goes my steam!'] },
  kualalumpur: { wake: ['Boynuzuma dikkat!', 'Mind my horn!'], tired: ['Kabuğum ağırlaştı…', 'My shell feels heavy…'], ouch: ['Cilam çizildi!', 'You scratched my polish!'] },
  oslo: { wake: ['Karımı kim eritiyor?', 'Who is melting my snow?'], tired: ['Yosunum ağırlaştı…', 'My moss feels heavy…'], ouch: ['Dağ gıdıklandı!', 'That tickled the mountain!'] },
  valletta: { wake: ['Gözüm üstünde, yolcu.', 'My eyes are on you.'], tired: ['Karaya oturdum…', 'I have run aground…'], ouch: ['Boyam çizildi!', 'You scratched my paint!'] },
  bern: { wake: ['Çan çaldı, geç kaldın!', 'The bell rang. You are late!'], tired: ['Yayım boşaldı…', 'My spring ran down…'], ouch: ['Çıngırağım düştü!', 'There goes my bell!'] },
  karlovyvary: { wake: ['Bir yudum? Çok sıcak!', 'Care for a sip? Too hot!'], tired: ['Suyum soğudu…', 'I have gone cold…'], ouch: ['Kenarım çatladı!', 'You chipped my rim!'] },
  guanajuato: { wake: ['Dur, duvarın kurumadı!', 'Wait, that wall is wet!'], tired: ['Boyam bitti…', 'I am out of paint…'], ouch: ['Rengim karıştı!', 'You mixed my colours!'] },
  ushuaia: { wake: ['Barajıma kim bastı?', 'Who stepped on my dam?'], tired: ['Dişim kamaştı…', 'My teeth are numb…'], ouch: ['Kuyruğuma bastın!', 'That was my tail!'] },
  sanjose: { wake: ['Yolu aç, yokuş aşağı!', 'Clear the way, downhill!'], tired: ['Başım döndü…', 'I am so dizzy…'], ouch: ['Boyam döküldü!', 'There goes my paint!'] },
  agra: { wake: ['Suda iki kişisin, yolcu.', 'The water shows two of you.'], tired: ['Mermer ağırmış…', 'Marble is heavy…'], ouch: ['Bir çiçeğim düştü!', 'I lost a petal!'] },
  harbin: { wake: ['Buzun altı daha sıcaktı.', 'It was warmer under the ice.'], tired: ['Işığım kısıldı…', 'My light is fading…'], ouch: ['Yüzgecim çatladı!', 'You cracked my fin!'] },
  chiangmai: { wake: ['Rüzgâr beni seçti!', 'The wind chose me!'], tired: ['Kâğıdım ıslandı…', 'My paper is soaked…'], ouch: ['Bir telim kırıldı!', 'You snapped a rib!'] },
  selanik: { wake: ['Rıhtım benim, sekiz kolum dolu!', 'This quay is mine, all eight arms!'], tired: ['Kollarım birbirine dolandı…', 'My arms are in a knot…'], ouch: ['Mürekkebim döküldü!', 'You spilled my ink!'] },
  mostar: { wake: ['Dört yüz yıldır kımıldamadım!', 'I haven’t moved in 400 years!'], tired: ['Harcım gevşedi…', 'My mortar is loose…'], ouch: ['Kilit taşıma basma!', 'Not on my keystone!'] },
  brugge: { wake: ['Kanaldan önce bana selam ver!', 'Greet me before my canal!'], tired: ['Boynum… ne kadar da uzunmuş…', 'My neck… is so very long…'], ouch: ['Tüylerimi bozdun!', 'You ruffled my feathers!'] },
  merida: { wake: ['Kuyuya kim taş attı?', 'Who threw a stone in my well?'], tired: ['Çenem yoruldu…', 'My jaw is tired…'], ouch: ['Sırtım köprü değil!', 'My back is no bridge!'] },
  bogota: { wake: ['Sis dağılmadan geçemezsin!', 'No passing till the fog lifts!'], tired: ['Yapraklarım ağırlaştı…', 'My leaves feel heavy…'], ouch: ['Yüz yılda bu kadar uzadım!', 'A century to grow this tall!'] },
  albuquerque: { wake: ['Bip! Yarışa var mısın?', 'Beep! Care for a race?'], tired: ['Kurgum bitti…', 'I’m all wound down…'], ouch: ['Yayım fırladı!', 'There goes my spring!'] },
  paro: { wake: ['Bu vadide acele edilmez!', 'Nobody hurries in this valley!'], tired: ['Bir soluk alayım…', 'Let me catch my breath…'], ouch: ['Boynuzum çınladı!', 'My horns are ringing!'] },
  siraz: { wake: ['Şarkımı yarıda kesme!', 'Don’t interrupt my song!'], tired: ['Sesim kısıldı…', 'I’ve lost my voice…'], ouch: ['Notalar dağıldı!', 'My notes went everywhere!'] },
  mumbai: { wake: ['Işık, kamera… sen kimsin?', 'Lights, camera… who are you?'], tired: ['Film koptu, ara verelim…', 'Film snapped, intermission…'], ouch: ['Kestik! Kestik!', 'Cut! Cut!'] },
  nara: { wake: ['Hamura kim parmak bastı?', 'Who poked my dough?'], tired: ['Tokmağım yapıştı…', 'My mallet is stuck…'], ouch: ['Tam kıvamındaydım!', 'I was just the right texture!'] },
}
