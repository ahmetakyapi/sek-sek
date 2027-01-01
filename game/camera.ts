/**
 * Kamera: DOM'suz, saf hesap (render.ts kullanır, tests/camera.test.ts kanıtlar).
 *
 * Kural: kameranın ekrandaki her hareketi saate bağlıdır, kareye değil. 60, 120, 144 ya da 240 Hz'de aynı
 * saniyede aynı yere varır; sarsıntı her karede rastgele sayı çekmez (yüksek Hz'de titreme olur), zamanla
 * dalgalanır. Yeni kamera davranışı eklerken bu dosyaya ekle ve testi genişlet.
 */
import { BLOCK_A, BLOCK_B, CRUMBLE, FAST_RUN, MEM_FAKE, MEM_REAL, NITRO, ONEWAY, PHYS, REALM_SHADE, REALM_SUN, RHYTHM_A, RHYTHM_B, SKY_ROWS, SPIKE_DOWN, SPIKE_UP, SWIM, WATER, type World } from './sim'
import { RIDE } from './wonders'
import { T } from './types'
import { platePoints, type Boss } from './boss'

export const CAM = {
  /** her saniye hedefe kalan mesafenin bu kadarı kalır (üstel yaklaşım: kare hızından bağımsız) */
  follow: 0.0015,
  /** dikeyde biraz daha yavaş */
  followY: 0.0015 ** 0.8,
  /**
   * Telefon yatayda, dokunmatik tuşlarla dövüşürken zemin ekran boyunun bu kadarı yukarı çıkar: sola kaçan yolcu ve yorulan boss
   * joystick'in altında kalıyordu (27 Aralık 2026, elle oynanan Kuala Lumpur ve Bern)
   */
  padLift: 0.1,
  /**
   * Dokunmatikte yol üstünde bakılacak bir şey (bulmaca taşı, bant, top, düşman, dikenli çukur, çıkış; `padTiles`) varsa kadraj, bu kadar
   * aşağıda bir yol varmış gibi kalkar (dünya pikseli): bunlar yürüyüş çizgisindedir, o çizgi DASH ve ZIPLA düğmelerinin hizasıdır (elle oynanan Yogyakarta)
   */
  padUnder: 46,
  /** boss dövüşünde bir tık yumuşak */
  boss: 0.006,
  bossY: 0.006 ** 0.8,
  /** koşu yönüne bakış payı */
  lead: 28,
  /** hıza göre bakış payı; dash hızı sayılmaz, yoksa kamera dash'te ileri fırlayıp geri teper */
  leadVel: 0.15,
  /** aşağı bakış da yumuşakça açılır ve kapanır */
  lookKeep: 0.2,
  /** ölü bölge: karakter kadrajın ortasındaki bu genişlikte (ekran oranı) kaldıkça kamera kımıldamaz */
  window: 0.035,
  /** dash itmesi: kadraj dash yönünün tersine bu kadar (dünya pikseli) yaslanıp yumuşakça döner; rastgele titreme yok */
  kick: 0.4,
  /** olay sarsıntılarının (ölüm, boss, sert iniş) genlik çarpanı: düşük kortizol, ekran yormaz (sarsıntı ayarı varsayılan kapalı) */
  shakeGain: 0.35,
  /** sarsıntının saniyede kalan oranı (üstel sönme; 6'lık sarsıntı ~0,3 sn'de belli belirsizleşir) */
  shakeKeep: 0.00004,
  kickTime: 0.22,
  /** önünde engel (çukur, diken, su) varken bakış payı bu oranla büyür: atlanacak yer kadrajda (25 Kasım 2026: yarıya indi,
   *  engebeli yolda kadraj ileri geri salınıyordu; bakış ve aşağı bakış daha yavaş açılıp kapanır) */
  hazardLead: 0.3,
  /** engel aranan uzaklık (karo, baktığı yönde) */
  hazardScan: 7,
  /** tırmanırken (halat, duvar, baca, yükseliş) kadraj ekranın bu oranı kadar yukarı açılır */
  climbUp: 0.2,
  /** bakış payı kritik sönümlü yayla kayar (sn başına kalan oran): dönüşte hız sürekli, aşma yok; eski birinci derece 0,12 idi */
  leadSpring: 0.01,
  /** bakış payı en çok bu hızla (dünya pikseli/sn) açılıp kapanır: yürürken, rayda (29 Aralık 2026, kullanıcı: "kayarken kamera çok hareket ediyor"):
   *  raya binince kadraj yolcunun 2,5 katı hızla (520 px/sn) öne fırlıyordu */
  leadPace: 170,
  railPace: 90,
  /** rayda dikey hedefin hız tavanı (px/sn): raya binince kadraj 360 px/sn ile inip çıkıyordu */
  railV: 200,
  /** bakış payı bu süre (sn) boyunca tersine bakış sürmedikçe dönmez (joystick eşiğinde titreyen yön kadrajı savurmasın) */
  turnHold: 0.12,
  /** yükselirken ya da düşerken karakter kadrajın bu bandının dışına çıkarsa dikey takip çevikleşir ve hıza göre önden gider */
  chaseFeed: 0.15,
  /** dikey öne gidiş (chaseFeed) anlık hıza değil bu kadar (sn başına kalan oran) yumuşatılmış hıza bakar: inişte ve zıplama
   *  başında hız bir anda değişince hedef sıçramaz, kadraj ileri gidip geri tepmez (19 Aralık 2026, kamera izi) */
  feedKeep: 0.02,
  /** yumuşatılmış hız hızlanırken bu oranla izler (bacada yükselen karakterin önüne geçmek gecikmesin) */
  feedRise: 0.0001,
  /** bulmaca ögesi (ışın alıcısı) yakındayken kadraja alınır: en çok ekranın bu oranı kadar kayar */
  poiMax: 0.3,
  /** bulmaca ögesine bu uzaklıktan (karo) sonra kadraja çekilmez; yarısında tam çekilir */
  poiNear: 10,
  /** spor sınavının hedefi bu uzaklıktan (karo) kadraja çekilir (atış menzilinden biraz uzun) */
  sportNear: 16,
  /** boss dövüşünde kadraj, karakterle boss'un ortası şimdiki kadrajın ortasından ekranın bu oranı kadar kaymadıkça durur */
  bossWindow: 0.1,
  /** boss ölü bölgesinin yumuşak yaklaşımı (sn başına kalan oran): pencereyi aşan kısım ~0,15 sn'de izlenir */
  bossSoft: 0.001,
  /** boss bitince yaydan birinci dereceden takibe karışarak geçiş süresi (sn): kadrajın hızı tek karede sıçramaz */
  bossExit: 0.6,
  /** uzak yeniden doğuşta / portalda kadraj kesilir, bu süre (sn) boyunca karartıdan açılır */
  cutFade: 0.28,
  /** dikey ölü bölge (dünya pikseli): inişte basılan yükseklik kadraj yüksekliğinden bu kadar sapmadıkça kadraj inip çıkmaz;
   *  sapma bunu aşınca yalnız aşan kısım izlenir (basamak dizisinde her basamakta aynı küçük adım, düz yolda hiç) */
  feetWin: 12,
  /** dikey hedefin ön süzgeci (sn başına kalan oran, ~0,1 sn): hedef bir anda değişince (iniş, suya giriş, iniş kuralı)
   *  kadrajın ivmesi sıçramaz, yay hedefe yumuşak girer (19 Aralık 2026, ikinci tur: jerk sınırı) */
  preKeep: 0.00005,
  /** düşüşte ve bant dışında ön süzgeç bu kadar çevik (~0,018 sn): karakterin gerisinde kalınmaz */
  preAgile: 1e-24,
  /** tersine bakış ayrıca karakter yeni yöne bu kadar (dünya pikseli) yol almadıkça bakış payını döndürmez: ileri-geri
   *  tıkırdatınca kadraj sallanmaz (ikinci tur) */
  turnDist: 20,
  /** ya da tersine bakış bu kadar (sn) sürerse yol almadan da döner (yerinde dönüp geriye bakmak) */
  turnLong: 0.45,
  /** yatay hedef bir karede ekranın bu oranından (ve `jumpV` px/sn'lik yoldan) fazla sıçrarsa (yakın doğuş, ışınlanma)
   *  yatay takip yaya karışır: kadrajın hızı tek karede sıçramaz */
  softGap: 0.12,
  jumpV: 1500,
  /** iniş kuralı: aşağıdaki iniş yeri ekranın en az bu oranının (ya da yürüyüş çizgisinin `landPad` altının) üstünde.
   *  Değişti (21 Aralık 2026, kullanıcı: "bir yere atlarken tam aşağısı gözükmüyor"): 0,82 → 0,78, `landPad` 0,12 → 0,04: iniş
   *  yeri ekranın dibine değil yürüyüş çizgisinin hemen altına gelir, altındaki engel de görünür, inişten sonra kadraj az kayar */
  landLine: 0.78,
  /** iniş kuralı rampasının kademe sabiti (approach keep): iki kademe toplam ~0,18 sn (1e-17 ve 1e-20 denendi: düşüşte aynı, yaylı bölümde Hz farkı büyüyor) */
  landRamp: 1e-14,
  /** dikey hedef en çok bu hızla (px/sn) kayar, yolcu daha hızlıysa ona uyar (29 Aralık 2026, kullanıcı: "düşüşlerde kamera o kadar hızlı ki
   *  takip etmesi çok zor"); 380 denendi: iniş yeri kadraja geç giriyordu */
  chaseV: 420,
  /** derin iniş payının çevikliğe karışma sabiti: ~0,04 sn (uzun düşüşte iniş yeri ilk anda da görünsün; daha yavaşı denendi,
   *  "altta %45" testi düşüyor) */
  dropRamp: 1e-30,
  landPad: 0.04,
  /** havada yeniden yükselince iniş çekişinin sönme sabiti (approach keep, iki kademe ~0,15 sn) */
  landFade: 1e-12,
  /** havada kadraj iniş yerinin dinlenme kadrajından (yürüyüş çizgisi) en çok bu kadar (px) aşağı iner: düşüşte yerin altındaki
   *  dolgu gösterilmez, inişte kadraj aşıp geri dönmez (21 Aralık 2026, kullanıcı: "yerin o kadar altını göstermeye gerek yok") */
  landSlack: 6,
  /** alttaki yol (20 Aralık 2026, kullanıcı: "aşağıda bir şey varken bu kadar yüksekliği göstermesi saçma"): yürüyüş çizgisinin
   *  altında, kadrajın genişliğinde daha alçak bir zemin, tahta ya da su (alt geçit, çukurdaki hatıra, aşağıdaki yol) varsa kadraj
   *  onu da gösterecek kadar yukarı yaslanır. En çok bu kadar karo aşağıya bakılır */
  underRows: 9,
  /** kadrajın genişliğinin bu oranı kadar sağa ve sola bakılır (yöne bağlı değil: dönünce kadraj inip çıkmaz) */
  underSpan: 0.42,
  /** alttaki yol ekranın en çok bu oranına dek iner (dokunmatik tuşların üstü) */
  underLine: 0.88,
  /** yürüyüş çizgisi alttaki yol için en çok bu orana dek yukarı çıkar (üstteki yol da görünür kalsın; 21 Aralık 2026: 0,56 → 0,5,
   *  5 karo aşağıdaki diken masaüstünde kadrajın dışında kalıyordu) */
  underMin: 0.5,
  /** ters yerçekiminde yolcunun ekrandaki çizgisi (yukarıdan); karşı yüzey (düşülecek zemin, diken) uzaksa çizgi onu da
   *  gösterecek kadar yukarı çıkar, en çok `invMin`e dek (üst gösterge yolcuyu örtmesin) */
  invLine: 0.36,
  invMin: 0.2,
  /** alttaki yolun derinliği yavaşça (sn başına kalan oran, ~0,8 sn) izlenir: yürürken sütunlar girip çıkınca kadraj sıçramaz */
  underKeep: 0.3,
  /** alttaki yol derinleşirken (yeni engel ya da yol kadraja girerken) daha çabuk açılır: ~0,5 sn */
  underDeepen: 0.1,
  /** alttaki yol kadrajdan çıkınca kadraj bu kadar (sn) bekleyip iner */
  underHold: 1.2,
  /** derinleşen kadraj, yolcu bu kadar (dünya pikseli) uzaklaşana dek sığlaşmaz */
  underStay: 3 * T,
  /** Aşağı inen yol (30 Aralık 2026, kullanıcı: "aşağıya atlanan şeylerde kamera aşağıyı tam göstermiyor, kalıcı düzelt"): önündeki kenardan
   *  atlayınca en az `dropFrom` karo aşağı iniliyorsa kadraj kenara `dropFar` karo kala açılmaya başlar, `dropNear` karoda tamdır. Pay zamana
   *  değil yere bağlıdır: koşan da duran da iniş yerini atlamadan önce görür, kadraj havada fırlamaz. Ölçüm: `scripts/camera-drops.ts` */
  dropFrom: 3,
  dropFar: 11,
  dropNear: 5,
  /** iniş yerinin ekrandaki en alçak çizgisi ve yolcunun bunun için çıkabileceği en yüksek çizgi (sığmayanı `edgeHints.ts` gösterir) */
  dropLine: 0.953,
  dropMin: 0.32,
  /** aşağı atlayışın tepesinde yolcu bu çizgiye dek yükselebilir: kadraj onunla yukarı gitmez, iniş yeri havada da görünür */
  dropAir: 0.11,
  /** açılışın ve kapanışın yumuşaklığı (sn başına kalan oran) */
  dropOpen: 0.0005,
  dropShut: 0.1,
  /** Kadrajın en çok genişlemesi: 9 karo ve derin iniş olağan kadraja sığmaz, kenara yaklaşırken kadraj yumuşakça genişler, inince
   *  daralır (1 Ocak 2027, kullanıcı: "nereye düşüleceği gözükmüyor bazen"). `wideRoom`: iniş derinliğine eklenen pay (yolcunun üstü ve dip, px) */
  wideMax: 1.65,
  wideRoom: 106,
  wideOpen: 0.002,
  wideShut: 0.08,
  /** genişlemenin hız tavanı (kat/sn): kadraj sakin açılır */
  wideV: 1,
} as const

/** Kameranın kare arası durumu: konum ve yumuşatılmış takip payları */
export interface CamState {
  x: number
  y: number
  /** havadayken sabit kalan basılan yükseklik */
  feet?: number
  /** yolcu ters mi yürüyordu: dönünce çapa hemen düşülecek yüzeye geçer */
  inv?: boolean
  /** yumuşatılmış bakış payı (dünya pikseli) */
  lead?: number
  /** yumuşatılmış aşağı bakış (dünya pikseli) */
  look?: number
  /** ölü bölgenin çapası: karakter ortası bu noktadan pencere kadar uzaklaşınca çapa onu izler */
  anchor?: number
  /** yatay hız (dünya pikseli / sn): boss dövüşünde yatay da yayla izlenir, geçişte hız sürekli kalsın diye hep yazılır */
  vx?: number
  /** boss kadrajının tutulan hedefi: ölü bölge kameraya değil buna uygulanır (yay geri çeker, kalan hızla kaymaz) */
  bossTx?: number
  /** ekranda dokunmatik tuşlar var: boss kadrajında da zemin tuşların üstünde kalır */
  pads?: boolean
  /** dokunmatikte yolun yakınında bakılacak bir şey var (`padTiles`) */
  padNear?: boolean
  /** aşağı bakışın derinliği son alındığında yolcunun yeri: buradan ayrılana dek kadraj inmez (devriye gezen düşman ekranı sallamasın) */
  underPos?: [number, number]
  /** haritanın dibinin altından görünen pay (ekran boyunun oranı): `CAM.padLift` dövüşte yumuşakça açılır, bitince kapanır */
  below?: number
  /** boss yayının karışım payı (1 dövüşte, bitince `CAM.bossExit` içinde 0'a iner) */
  bossMix?: number
  /** dikey yay takibinin hızı (dünya pikseli / sn): zıplama, iniş ve basamakta kadraj sıçramaz */
  vy?: number
  /** bakış payı yayının hızı (dünya pikseli / sn) */
  leadV?: number
  /** rayda ve ondan havalanınca tutulan bakış payı (`railLead`) */
  railTo?: number
  /** kararlı bakış yönü (±1) ve tersine bakışın başladığı dünya saati (w.clock) */
  dir?: 1 | -1
  dirAt?: number
  /** yumuşatılmış dikey hız (dünya pikseli / sn): dikey öne gidiş buna bakar */
  svy?: number
  /** bakış payının hız kısmının hafızası (px/sn): durunca korunur, yeniden koşunca ya da dönünce yenilenir */
  run?: number
  /** hafızanın ait olduğu bakış yönü */
  runDir?: number
  /** yumuşatılmış tırmanış (0..1): halat, duvar, baca; sıçrama başında kadraj oynamaz */
  climb?: number
  /** tırmanışta (baca, duvar, halat) varılan en yüksek ayak hizası; yerde, suda, ölünce silinir (fizik adımında, observe) */
  peak?: number
  /** son fizik adımındaki ayak hizası: tepe bununla aynıysa yolcu hâlâ yükseliyordur (followTarget) */
  stepFeet?: number
  /** havadaki iniş tahmini (fizik adımında): kadraj bunun dinlenme kadrajından aşağı inmez (followTarget) */
  restLand?: number | null
  /** kenardan aşağı bakışın payı (0..1): yerde ve yavaşken 1, koşarken ve havada 0; fizik adımında yumuşar */
  peek?: number
  /** düşüşteki iniş tahmini (fizik adımında, observe) */
  landY?: number | null
  /** dikey takip çevik mi (0..1, yumuşak): karakter bandın dışında */
  chase?: number
  /** bulmaca ögesinin kadraja çekme payı (dünya pikseli, yumuşatılmış) */
  poiX?: number
  poiY?: number
  /** kadrajın dikey çapası (ayak yüksekliği): basılan yükseklik `CAM.feetWin` ölü bölgesiyle izlenir */
  fy?: number
  /** son fizik adımındaki basılan yükseklik ve yerde miydi (binilen platformla sürekli iniş çıkış ölü bölgeye takılmaz) */
  lastFeet?: number
  lastOn?: boolean
  /** ters yöne dönüşün başladığı yer (karakter ortası, dünya pikseli) */
  turnX?: number
  /** ön süzgeçten geçmiş dikey ve yatay (yalnız yaylı takipte) hedef */
  fty?: number
  ftx?: number
  /** yumuşatılmış kadraj oranı (suya girip çıkınca hedef sıçramaz) */
  rel?: number
  /** baca ortası (yumuşatılmış, dünya pikseli) ve bacada kadrajın ona yaslanma payı (0..1) */
  chimX?: number
  chimK?: number
  /** zıplayış aynı yüksekliğe dönüyor (0..1, yumuşak): üst bant gevşer */
  loose?: number
  /** bir önceki karenin yatay hedefi (sıçrama algısı) */
  lastTx?: number
  /** son tam `observe` çağrısının dünya saati (gevşek bant fizik adımı aralığıyla yumuşar) */
  obsAt?: number
  /** son değdiği yer zemin miydi (duvar, halat, su değil) */
  fromGround?: boolean
  /** fizik adımında observe çağrılıyor mu (render.ts capture, kamera izi) */
  stepped?: boolean
  /** havaya zıplayarak mı çıktı (kenardan yürüyerek düşüşte false); yerde tanımsız */
  leap?: boolean
  /** derin inişe düşüş (0..1, zıplayışta basılan yüksekliğin altına inildikçe): dikey takip çevikleşir */
  drop?: number
  /** derin iniş payı (0..1), fizik adımında yumuşatılmış (`dropRamp`) */
  deep?: number
  /** iniş kuralının girişi (0..1): iki kademeli zaman rampası, fizik adımında (`landRamp`) */
  landA?: number
  landK?: number
  /** iniş kuralı açık mı (fizik adımında) */
  landOn?: boolean
  /** kenardan yürüyerek derin düşüşün anlık çekiş payı (fizik adımında) */
  walkDeep?: number
  /** alttaki yolun derinliği (dünya pikseli): hedef fizik adımında yerdeyken ölçülür, gösterilen yumuşatılmış */
  underWant?: number
  under?: number
  /** önündeki aşağı inişin derinliği (dünya pikseli, yaklaşma payıyla; `descentAhead`), fizik adımında yumuşar */
  descent?: number
  /** kadrajın genişlemesi (`widen`) ve hızı */
  wide?: number
  wideV?: number
  /** iniş derinliğinin ölçüldüğü ayak yüksekliği */
  dropFeet?: number
  /** alttaki yolun en son görüldüğü dünya saati */
  underAt?: number
}

/** Üstel yaklaşım: kaç karede çağrılırsa çağrılsın aynı sürede aynı yere varır. */
export function approach(cur: number, target: number, dt: number, keep: number) {
  return cur + (target - cur) * (1 - Math.pow(keep, dt))
}

/**
 * Kritik sönümlü yay (25 Kasım 2026; dikey takip): kamera hedefe salınmadan, hızı sürekli değişerek yaklaşır. Birinci
 * dereceden yaklaşımda hedef değişince kameranın hızı bir anda sıçrıyor (inişte, basamakta, yüksek yere çıkınca kadraj
 * "tık" diye kımıldıyordu). `keep` üstel yaklaşımdaki oranla aynı anlamda: ω = 2·(−ln keep) seçilir, sabit hızda giden
 * hedefin gerisinde kalma payı birinci derecedekiyle aynıdır (2v/ω = v/λ). Adım kapalı biçimde hesaplanır (hedef adım
 * boyunca sabit): kare hızından bağımsız. [yeni konum, yeni hız] döndürür.
 */
export function spring(cur: number, vel: number, target: number, dt: number, keep: number): [number, number] {
  const w = -2 * Math.log(keep)
  const c1 = cur - target
  const c2 = vel + w * c1
  const e = Math.exp(-w * dt)
  return [target + (c1 + c2 * dt) * e, (c2 - w * (c1 + c2 * dt)) * e]
}

/**
 * Kare boyunca doğrusal ilerleyen hedefe birinci dereceden yaklaşım (kapalı biçim). Hedef karenin başında `from`, sonunda `to`:
 * düz `approach` hedefi kare boyunca sonundaki değerde sabit sayar, hızla kayan hedefte (kenardan düşüş) 30 Hz kadraj 960 Hz'den
 * bir kare önde gidiyordu (21 Aralık 2026, kamera izi: masaüstü 17 px). Sabit hedefte `approach` ile aynıdır.
 */
function approachRamp(cur: number, from: number, to: number, dt: number, keep: number) {
  if (dt <= 0) return cur
  const tau = -1 / Math.log(keep)
  const lag = ((to - from) / dt) * tau
  return to - lag + (cur - from + lag) * Math.pow(keep, dt)
}

/** `spring`in kare boyunca doğrusal ilerleyen hedefe göre kapalı biçimi (bkz. `approachRamp`); sabit hedefte `spring` ile aynıdır. */
export function springRamp(cur: number, vel: number, from: number, to: number, dt: number, keep: number): [number, number] {
  if (dt <= 0) return [cur, vel]
  const b = (to - from) / dt
  const lag = (2 * b) / (-2 * Math.log(keep))
  const [e, ev] = spring(cur - from + lag, vel - b, 0, dt, keep)
  return [e + to - lag, ev + b]
}

/**
 * Sarsıntı ötelemesi: zamana bağlı yumuşak dalga (dünya pikseli). Kare hızı değişse de aynı görünür.
 * Dalga 4-8 Hz'de (eskiden 13-24, sonra 7-13 Hz: göz yoran vızıltı). Küçük sarsıntılar karesiyle küçülür (2'nin altı belli belirsiz),
 * büyükler (ölüm, boss) aynı güçte kalır: her düğmede, her inişte ekran titremez.
 */
export function shakeOffset(t: number, amp: number, gain = 1): [number, number] {
  if (amp <= 0) return [0, 0]
  // kısma (`gain`) eşikten sonra: önce uygulanınca ölüm bile "küçük" sayılıyor, ayar açıkken de sarsıntı görünmüyordu
  const a = amp * Math.min(1, amp / 3) * 0.45 * gain
  // 21 Aralık 2026 (kullanıcı: "sarsılma efektlerini düzelt"): 7-13 Hz hâlâ titreşim gibiydi; 4-8 Hz, dikey yarım güçte
  // (yatay sallantı göz yormaz, dikey zıplama ekranı sarsar gibi durur)
  const x = Math.sin(t * 27) * 0.6 + Math.sin(t * 47 + 1.7) * 0.4
  const y = (Math.sin(t * 31 + 0.6) * 0.6 + Math.sin(t * 53 + 2.9) * 0.4) * 0.5
  return [x * a, y * a]
}

/**
 * Dash itmesi: kalkıştan bu yana geçen süreye (sn) göre kadrajın dash yönünün tersine yaslanma oranı (0..1).
 * Hızlı yükselir, yavaşça (ease-out) sıfıra döner; tek bir yumuşak tümsek, salınım yok.
 */
export function kickOffset(age: number): number {
  if (age < 0 || age >= CAM.kickTime) return 0
  const u = age / CAM.kickTime
  return Math.min(1, u * 6) * (1 - u) * (1 - u)
}

/**
 * Dash kick as a frame offset [x, y] (world px): the frame leans against the dash direction and settles back. An upward
 * (or diagonal-up) dash never leans the frame down towards the ground (that showed more floor and read as a screen
 * shake): its vertical part is dropped and the frame goes slightly ahead instead (up), half as strong.
 */
export function kickShift(age: number, dx: number, dy: number, gain = 1): [number, number] {
  const k = kickOffset(age) * CAM.kick * gain
  return [-dx * k, dy < 0 ? dy * k * 0.5 : -dy * k]
}

/**
 * Aşağı bakış (dünya pikseli): karakterin baktığı yönde birkaç karo içinde bir düşüş varsa, ineceği yer görünsün diye
 * kadraj aşağı kayar; düşerken de aşağıya bakılır. Yüksek bir duvarın üstünde oyuncu boşluğa kör atlamaz.
 */
function lookDown(w: World, vh: number, floorY?: number, peek?: number): number {
  const p = w.player
  if (p.inv) return 0
  // measured from the last standing height while the player is above it (a jump or an upward dash is not a ledge ahead)
  const feet = Math.floor((Math.max(p.y + p.h, floorY !== undefined && !p.hang && p.wallDir === 0 && !inChimney(w) ? floorY : 0) + 1) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  let drop = 0
  // yalnız kenara yaklaşınca: uzaktaki her çukur kadrajı oynatmasın
  for (let d = 1; d <= 3; d++) {
    const tx = cx + p.facing * d
    let ty = feet
    // ilk basılacak yer (zemin, tahta ya da su: tehlike de görünmeli)
    while (ty < w.rows && !w.isSolid(tx, ty) && w.tile(tx, ty) !== ONEWAY && w.tile(tx, ty) !== WATER && w.tile(tx, ty) !== SWIM) ty++
    drop = Math.max(drop, (ty - feet) * T)
  }
  // Değişti (21 Aralık 2026, kullanıcı: "atlarken kamera çok aşağı iniyor"): kenardan aşağı bakış yalnız yerde ve yavaşken
  // (kenarda durup bakınca). Havada (çukurun üstünden atlayış) ve koşarken kadraj boşluğa inip geri çıkıyordu (~2 karo);
  // aşağıdaki engel `underPath`, iniş yeri iniş kuralı ile görünür
  // `peek` (0..1) fizik adımında yumuşar (observe, `cam.peek`); verilmezse anlık karar
  const k = peek ?? (p.grounded && Math.abs(p.vx) < PHYS.run * 0.5 ? 1 : 0)
  const ahead = drop > 3 * T ? drop * 0.6 * k : 0
  // looking down while falling only counts once the fall is below the last standing height (`floorY`): a jump or an
  // upward dash that comes back to the same ledge must not slide the frame towards the ground
  const fallBelow = floorY === undefined ? 1 : Math.max(0, Math.min(1, (p.y + p.h - floorY) / (2 * T)))
  const falling = p.vy > 0 && !p.grounded ? p.vy * 0.12 * fallBelow : 0
  // kenarda durup bekleyince (peek ~1, ~0,7 sn) sınır açılır: derin çukurun dibi ya da ineceği yer görünür
  const open = Math.max(0, Math.min(1, (k - 0.8) / 0.18))
  return Math.min(vh * (0.25 + 0.22 * open), Math.max(ahead, falling))
}

/** Kenardan koşarak atlayanın (ya da `jump` yoksa yürüyüp düşenin) değeceği ilk yüzey: [satır, tehlike mi]; dibi yoksa null */
function arcLanding(w: World, x: number, y: number, dir: number, jump: boolean): [number, boolean] | null {
  const dt = 1 / 60
  let vy = jump ? -PHYS.jumpV : 0
  for (let i = 0; i < 240; i++) {
    vy = Math.min(PHYS.fallMax, vy + PHYS.gravity * dt)
    const ny = y + vy * dt
    const nx = x + dir * PHYS.run * dt
    // yandaki duvar yatay yolu keser, düşüş sürer
    if (!w.isSolid(Math.floor(nx / T), Math.floor((y - 2) / T))) x = nx
    const tx = Math.floor(x / T)
    if (vy > 0)
      for (let ty = Math.floor(y / T); ty <= Math.floor(ny / T); ty++) {
        if (ty >= w.rows) return null
        const t = w.tile(tx, ty)
        if (t === SPIKE_UP || t === SPIKE_DOWN || t === WATER) return [ty, true]
        if (ty * T >= y - 1 && (w.isSolid(tx, ty) || t === ONEWAY || t === SWIM || t === MEM_FAKE)) return [ty, false]
      }
    y = ny
  }
  return null
}

/**
 * Önündeki aşağı iniş (dünya pikseli, yaklaşma payıyla; 0 = yok): bakış yönünde basılan yol `CAM.dropFar` karo içinde bitiyor ve oradan
 * atlayan en az `CAM.dropFrom` karo aşağıya iniyorsa inişin derinliği. Karşıya geçilen çukurda (aynı hizada basılacak yer ya da tahta)
 * 0: kadraj boşluğa inip çıkmaz, dibindeki diken `underPath` ile görünür.
 */
export function descentAhead(w: World, dir: number): number {
  const p = w.player
  if (p.inv || p.ride) return 0
  const pcx = p.x + p.w / 2
  const cx = Math.floor(pcx / T)
  // hafıza taşının sahtesi de basılacak yer sayılır: kadraj bulmacanın cevabını vermez
  const surface = (tx: number, ty: number) => w.isSolid(tx, ty) || w.tile(tx, ty) === ONEWAY || w.tile(tx, ty) === MEM_FAKE
  let row = Math.floor((p.y + p.h + 1) / T)
  // gövdenin ortası kenarı geçmişse yol geride biter
  let edge = surface(cx, row) ? cx : cx - dir
  for (let d = 0; ; d++) {
    if (Math.abs(edge - cx) > CAM.dropFar) return 0
    const nx = edge + dir
    // bir karoluk basamak yolun devamıdır, daha yükseği duvardır
    if (surface(nx, row - 1) && !w.isSolid(nx, row - 2)) row--
    else if (w.isSolid(nx, row - 1)) return 0
    else if (!surface(nx, row)) {
      if (!surface(nx, row + 1)) break
      row++
    }
    edge = nx
  }
  const y = row * T
  const x = (edge + (dir > 0 ? 1 : 0)) * T - dir * 3
  // gidip gelen tahta boşluğu geçirir (hattının tamamına bakılır, anlık yerine değil); inip çıkan asansör ise aşağı yoldur
  const lo = Math.min(x, x + dir * 8 * T)
  if (w.platforms.some((b) => b.axis === 'x' && Math.abs(b.y - y) < 4 * T && b.max + b.w > lo && b.min < lo + 8 * T)) return 0
  const jump = arcLanding(w, x, y, dir, true)
  // yürüyüp düşen kenarın dışından başlar: içinden başlayan yay kendi bastığı taşa "iniyordu"
  const walk = arcLanding(w, x + dir * 4, y, dir, false)
  if (jump && jump[0] - row < CAM.dropFrom) return 0
  // dibi tehlikeyse ve karşıda basılacak yer varsa çukur atlanır
  if (!jump || jump[1]) for (let k = 2; k <= 8; k++) for (let r = -4; r <= 2; r++) if (surface(edge + dir * k, row + r) && !w.isSolid(edge + dir * k, row + r - 1)) return 0
  // kenardan düşenin değeceği diken iniş yerinin en çok iki karo altındaysa o da tam görünür
  const deep = Math.max(jump ? jump[0] - row : 0, walk && (!walk[1] || (jump && walk[0] - jump[0] <= 2)) ? walk[0] - row + (walk[1] ? 1 : 0) : 0)
  if (deep < CAM.dropFrom) return 0
  const dist = Math.max(0, ((edge + (dir > 0 ? 1 : 0)) * T - pcx) * dir) / T
  const k = Math.max(0, Math.min(1, (CAM.dropFar - dist) / (CAM.dropFar - CAM.dropNear)))
  return deep * T * k * k * (3 - 2 * k)
}

/**
 * Önündeki engel (0..1): baktığı yönde birkaç karo içinde ayak hizasında çukur, diken ya da öldüren su varsa 1'e yaklaşır
 * (yakın olan daha ağır basar). Kadraj atlanacak yeri önceden gösterir; saf hesap, yalnız haritaya ve konuma bağlı.
 */
export function hazardAhead(w: World): number {
  const p = w.player
  const cx = Math.floor((p.x + p.w / 2) / T)
  if (p.inv) {
    // ters yürürken yol taşın altıdır: önündeki tavan boşluğu ya da sarkan diken
    const top = Math.floor((p.y - 1) / T)
    for (let d = 2; d <= CAM.hazardScan; d++) {
      const tx = cx + p.facing * d
      if ((!w.isSolid(tx, top) && !w.isSolid(tx, top - 1)) || w.tile(tx, top + 1) === SPIKE_DOWN) return 1 - (d - 2) / (CAM.hazardScan - 1)
    }
    return 0
  }
  const feet = Math.floor((p.y + p.h + 1) / T)
  for (let d = 2; d <= CAM.hazardScan; d++) {
    const tx = cx + p.facing * d
    const t = w.tile(tx, feet)
    const hole = !w.isSolid(tx, feet) && t !== ONEWAY && !w.isSolid(tx, feet + 1) && !w.isSolid(tx, feet + 2)
    if (t === SPIKE_UP || t === WATER || w.tile(tx, feet - 1) === SPIKE_UP || hole) return 1 - (d - 2) / (CAM.hazardScan - 1)
  }
  return 0
}

/**
 * İniş tahmini (dünya pikseli, ayakların ineceği y) : havadayken karakterin yolu (yatay hız sabit, yerçekimi, düşüş
 * sınırı) adım adım izlenir; ilk değeceği zemin, tahta ya da su bulunur. Altında hiçbir şey yoksa (çukur) bölümün dibi.
 * Kamera bununla karakterle ineceği yeri birlikte kadraja alır: boşluğa kör atlanmaz.
 */
export function landingY(w: World): number | null {
  const p = w.player
  // ters yerçekiminde iniş yukarıdadır: iniş kestirimi yok, kamera gövdeyi izler
  if (p.inv || p.grounded || p.dead || p.hang || p.swim || p.wallDir !== 0) return null
  let x = p.x + p.w / 2
  let y = p.y + p.h
  let vy = p.vy
  const vx = Math.max(-PHYS.run * 1.6, Math.min(PHYS.run * 1.6, p.vx))
  const dt = 1 / 30
  for (let i = 0; i < 75; i++) {
    vy = Math.min(PHYS.fallMax, vy + PHYS.gravity * dt)
    const ny = y + vy * dt
    x += vx * dt
    if (vy > 0) {
      // binilen platform ve yay da iniş yeridir (21 Aralık 2026: Malatya'da platforma inecek karakter için kadraj 12 karo
      // aşağıdaki dikenleri iniş sanıp 120 px iniyor, platforma değince geri fırlıyordu). Şimdiki konumlarıyla
      let top = Infinity
      for (const b of w.platforms) if (b.y >= y && b.y <= ny && x >= b.x && x <= b.x + b.w) top = Math.min(top, b.y)
      for (const b of w.springs) if (b.y >= y && b.y <= ny && x >= b.x && x <= b.x + b.w) top = Math.min(top, b.y)
      if (top < Infinity && top <= Math.floor(ny / T) * T + T) {
        let tile = Infinity
        for (let ty = Math.floor(y / T); ty <= Math.floor(ny / T); ty++) {
          const t = w.tile(Math.floor(x / T), ty)
          if (w.isSolid(Math.floor(x / T), ty) || t === ONEWAY || t === WATER || t === SWIM) {
            tile = ty * T
            break
          }
        }
        return Math.min(top, tile)
      }
      // bu adımda geçilen satırlar: ilk dolu yüzey
      for (let ty = Math.floor(y / T); ty <= Math.floor(ny / T); ty++) {
        const tx = Math.floor(x / T)
        if (ty >= w.rows) return w.rows * T
        const t = w.tile(tx, ty)
        if (w.isSolid(tx, ty) || t === ONEWAY || t === WATER || t === SWIM) return ty * T
      }
    }
    y = ny
    if (y >= w.rows * T) return w.rows * T
  }
  return null
}

/**
 * Alttaki yol (dünya pikseli, 0 = yok): basılan yüksekliğin (`floorY`) altında, kadraj genişliğinin `CAM.underSpan` oranı
 * içinde, en çok `CAM.underRows` karo aşağıda üstü açık bir zemin, tahta ya da su yüzeyi; aşağıdaki tehlike (diken, öldüren su,
 * canlı düşman) üstü açık da olsa sayılır:
 yalnız üstü örtülü olanlar (karakterin bastığı zeminin ya da bir çıkıntının altındaki geçit), en az 2 karo aşağıda; aşağıdaki
 * alınmamış hatıralar da sayılır. Üstü açık aşağı yol `lookDown` ile görünür; geride kalan basamaklar kadrajı oynatmaz (yöne bağlı değil: dönünce kadraj
 * inip çıkmaz). Düz ve dolu zeminde 0 (kadraj eskisi gibi). Saf hesap: yalnız haritaya ve konuma bağlı.
 */
export function underPath(w: World, floorY: number, vw: number): number {
  const p = w.player
  if (p.inv) return acrossDepth(w, vw)
  const row = Math.floor((floorY + 1) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  const span = Math.max(4, Math.round((vw * CAM.underSpan) / T))
  const surface = (tx: number, ty: number) => {
    const t = w.tile(tx, ty)
    return w.isSolid(tx, ty) || t === ONEWAY || t === WATER || t === SWIM
  }
  let deep = 0
  for (let tx = cx - span; tx <= cx + span; tx++) {
    let covered = false
    for (let ty = row - 1; ty <= row + CAM.underRows && ty < w.rows; ty++) {
      const t = w.tile(tx, ty)
      // aşağıdaki engel (diken, öldüren su) üstü açık da olsa görünsün: atlanacak çukurun dibi kadrajda kalsın
      // (21 Aralık 2026, kullanıcı: "altında engeller varken bazen çok üst tarafı gösteriyor, engeller daha gözükmeli")
      if (ty > row + 1 && (t === SPIKE_UP || t === SPIKE_DOWN || t === WATER)) {
        deep = Math.max(deep, ty - row)
        break
      }
      if (ty > row && surface(tx, ty) && !surface(tx, ty - 1)) {
        const d = ty - row
        if (covered && d >= 2) deep = Math.max(deep, d)
        break
      }
      if (w.isSolid(tx, ty)) covered = true
    }
  }
  // aşağıdaki canlı düşman da görünsün
  for (const e of w.enemies) {
    if (!e.alive || Math.abs(e.x + e.w / 2 - (p.x + p.w / 2)) > span * T) continue
    const d = Math.ceil((e.y + e.h - floorY) / T)
    if (d >= 2 && d <= CAM.underRows) deep = Math.max(deep, d)
  }
  // alınmamış hatıra aşağıdaysa (çukurda, alt yolda) o da görünsün
  for (const k of w.pickups) {
    if (k.taken || Math.abs(k.x + k.w / 2 - (p.x + p.w / 2)) > span * T) continue
    const d = Math.ceil((k.y + k.h - floorY) / T)
    if (d >= 2 && d <= CAM.underRows) deep = Math.max(deep, d)
  }
  return deep * T
}

const PAD_TILES = new Set<number>([CRUMBLE, BLOCK_A, BLOCK_B, RHYTHM_A, RHYTHM_B, REALM_SUN, REALM_SHADE, MEM_REAL, MEM_FAKE])

/** Yürüyüş çizgisinin üstünde duran ve düğmelerin ardında kalmaması gereken harita harfleri: sek sek taşı, toplar, çıkış, kayak rayı, uçuş tüyü, plaka, terazi kefesi, saat dişlisi */
const PAD_CHARS = 'œčČEž4_âç'
/** çizginin en çok bu kadar altındaki diken çukuru da düğmelerin üstüne çıkar (karo) */
const PAD_PIT = 2

/**
 * Kadrajın içinde, yürüyüş çizgisinde bakılması gereken bir şey var mı: bulmaca taşı, yürüyen bant, top, çıkış, dikenli çukur ya da
 * düşman (dokunmatik düğmelerin hizası). Düz yolda çizgi masaüstündekiyle aynı kalır (27 Aralık 2026, telefonda oynanan Havana).
 */
function padTiles(w: World, floorY: number, vw: number): boolean {
  if (w.player.inv) return false
  const row = Math.floor((floorY + 1) / T)
  const px = w.player.x + w.player.w / 2
  const cx = Math.floor(px / T)
  const span = Math.round((vw * CAM.underSpan) / T)
  for (let tx = cx - span; tx <= cx + span; tx++) {
    for (let ty = row - 1; ty <= row + 1; ty++) {
      if (PAD_TILES.has(w.tile(tx, ty)) || w.belts.has(ty * w.cols + tx) || PAD_CHARS.includes(w.level.map[ty]?.[tx] ?? ' ')) return true
    }
    if (!w.isSolid(tx, row)) for (let d = 0; d <= PAD_PIT; d++) if (w.tile(tx, row + d) === SPIKE_UP) return true
  }
  // gidip gelen tahta: anlık yeri değil bütün hattı ölçülür (kadraj tahtayla inip kalkmaz)
  if (w.platforms.some((b) => b.axis === 'x' && Math.abs(b.y - floorY) < T * 1.5 && b.max + b.w > px - span * T && b.min < px + span * T)) return true
  return w.enemies.some((e) => e.alive && Math.abs(e.x + e.w / 2 - px) < span * T && Math.abs(e.y + e.h - floorY) < T * 1.5)
}

/**
 * Ters yürürken karşı yüzeyin gövdeden uzaklığı (dünya pikseli): kadraj genişliğinin `CAM.underSpan` oranı içinde her sütunun
 * altındaki ilk zemin, tahta, su ya da dikenin en uzağı. Normal yolda düşülecek yer `lookDown` ile görünür; tavandan düşülecek
 * yer ise yolun öbür yüzüdür, hep görünmeli (23 Aralık 2026, kullanıcı: "düşülecek yer belli olmuyor"; Houston'da 4 karo aşağıdaki
 * basamak kadrajın dibinde kesiliyordu). Kadraja sığmayanı `edgeHints.ts` kenarda gösterir.
 */
function acrossDepth(w: World, vw: number): number {
  const p = w.player
  const row = Math.floor((p.y + p.h / 2) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  const span = Math.max(4, Math.round((vw * CAM.underSpan) / T))
  let deep = 0
  for (let tx = cx - span; tx <= cx + span; tx++) {
    if (w.isSolid(tx, row)) continue
    for (let ty = row + 1; ty < w.rows; ty++) {
      const t = w.tile(tx, ty)
      if (!w.isSolid(tx, ty) && t !== ONEWAY && t !== WATER && t !== SWIM && t !== SPIKE_UP) continue
      deep = Math.max(deep, ty - row)
      break
    }
  }
  return deep * T
}

/** Tırmanıyor mu: halatta asılı, duvara tutunmuş ya da hızla yükseliyor (yukarıdaki yol görünsün) */
export function climbing(w: World): boolean {
  const p = w.player
  // duvarda aşağı kayarken yukarı bakmaz: yalnız tutunup dururken ya da yükselirken
  return !p.dead && !p.inv && (p.hang === 1 || (p.wallDir !== 0 && p.vy < 40) || (!p.grounded && p.vy < -PHYS.jumpV * 0.6 && p.hang === 0 && !p.swim))
}

/** Baca: karakterin hizasında iki yanında da (3 karo içinde) dolu duvar var; yükselen karakter orada yukarıyı görmeli */
export function inChimney(w: World): boolean {
  const p = w.player
  const cy = Math.floor((p.y + p.h / 2) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  let left = false
  let right = false
  for (let d = 1; d <= 3; d++) {
    if (w.isSolid(cx - d, cy)) left = true
    if (w.isSolid(cx + d, cy)) right = true
  }
  return left && right
}

/**
 * Ekran kesimine göre kadraj payları (saf, en-boy oranına bağlı): dikey ekranda yatay yer az, bu yüzden bakış payı
 * orantılı büyür (koşu yönü görünür); alt kısmı dokunmatik kontroller kapladığından karakter biraz yukarıda durur.
 * Geniş yatay telefonda (2,2:1) bakış payı biraz daha uzar. `anchor`: karakterin dikeyde durduğu oran.
 */
export function frameShape(vw: number, vh: number): { anchor: number; leadFrac: number; short: number; tall: number } {
  const aspect = vw / vh
  const tall = Math.max(0, Math.min(1, (1 - aspect) / 0.38))
  const wide = Math.max(0, Math.min(1, (aspect - 1.6) / 0.6))
  // Yatay ekranda yürüyüş çizgisi aşağıda (19 Aralık 2026, kullanıcı: "yer çok fazla göze geliyor"): %73,5, zemin şeridi ekranın
  // ~%23'ü. Telefon yatayda da aynı çizgi (20 Aralık 2026, kullanıcı: "kamera daha tutarlı olmalı … hem mobil hem masaüstü",
  // telefonda %80'lik çizgi üstte boş gök bırakıp alttaki yolu kesiyordu); `short` yalnız üst bandı genişletir. Dikeyde %46.
  const short = Math.max(0, Math.min(1, (aspect - 1.85) / 0.3))
  return { anchor: 0.735 - 0.275 * tall, leadFrac: 0.07 + 0.09 * tall + 0.015 * wide, short, tall }
}

/**
 * Kameranın yola bağlı durumu (19 Aralık 2026): basılan yükseklik, ölü bölgenin çapası ve kararlı bakış yönü. Bunlar anlık
 * olaylara bağlıdır (yere bir adımlık değiş, eşikte dönüş); yalnız çizilen karelerde bakılınca 30-60 Hz'de kısa bir yere değiş
 * kaçıyor, kadraj 960 Hz'dekinden 40-130 px farklı yola giriyordu (kamera izi). Bu yüzden fizik adımında da çağrılır
 * (`Renderer.capture`, her `w.step`ten önce) ve aynı durumla iki kez çağrılması bir şey değiştirmez: her Hz'de aynı yol.
 */
export function observe(w: World, cam: CamState, vw: number, frame = false) {
  const p = w.player
  // yüzerken ve halatta asılıyken de yüksekliğe bağlı: dalış ve tırmanış boyunca kadraj karakterle iner çıkar
  // kayak rayı da zemindir: kadraj inen yolcuyla kayar, düşüyormuş gibi alt banda sıçramaz
  const rail = p.ride === RIDE.rail
  const onGround = p.grounded || p.wallDir !== 0 || p.dead || p.swim || !!p.hang || rail
  const feet = p.y + p.h
  if (onGround || cam.feet === undefined) cam.feet = feet
  // Yerçekimi döndü (23 Aralık 2026, kullanıcı: "göz yormasın"): çapa düşülecek yüzeye hemen geçer, kadraj tavana tek yumuşak
  // hareketle gider; eskiden düşüşte bekleyip değince fırlıyor, sonra bir daha oturuyordu
  if (!frame && cam.inv !== p.inv) {
    if (cam.inv !== undefined) cam.feet = cam.fy = turnedFeet(w)
    cam.inv = p.inv
  }
  // Kadraj çapası (ikinci tur): yüzerken, halatta, duvarda ve binilen platformda sürekli izlenir (ölü bölge orada adım adım
  // sıçratırdı); inişte ve basamakta ölü bölgeyle, yalnız `feetWin`i aşan kısım (düz yolda zıplayıp aynı yere inmek hiç
  // oynatmaz). Çapa ve kalkış biçimi yalnız fizik adımındaki konumla güncellenir: çizilen karenin ara değerli konumu inişte
  // birkaç piksel yukarıda kalıyor, çapayı Hz'e göre farklı yere koyuyordu. Adımda hiç çağrılmayan basit döngüde karede güncellenir
  if (!frame) cam.stepped = true
  const full = !frame || !cam.stepped || cam.fy === undefined
  if (full && (cam.fy === undefined || p.dead)) cam.fy = feet
  else if (full && onGround) {
    // bir önceki adımda da yerdeyse ve az kımıldadıysa (platform, yüzme, halat, duvarda kayma) çapa birlikte kayar
    let fy = cam.fy ?? feet
    if (cam.lastOn && cam.lastFeet !== undefined && Math.abs(feet - cam.lastFeet) < 3) fy += feet - cam.lastFeet
    cam.fy = Math.max(feet - CAM.feetWin, Math.min(feet + CAM.feetWin, fy))
  }
  // alttaki yol yalnız zemine basarken ölçülür (havada, halatta, suda eski değer kalır: zıplayışta kadraj inip çıkmaz)
  // Derinleşme hemen alınır, sığlaşma ancak `underHold` sn sürer ve yolcu yerinden ayrılırsa: platformdan platforma sekerken kadraj inip çıkmaz
  if (full && (cam.underWant === undefined || (p.grounded && !p.dead))) {
    const near = !!cam.pads && padTiles(w, cam.fy ?? feet, vw)
    const want = Math.max(underPath(w, cam.fy ?? feet, vw), near ? CAM.padUnder : 0)
    if (cam.underWant === undefined || want >= cam.underWant) {
      cam.underWant = want
      cam.underAt = w.clock
      cam.underPos = [p.x, feet]
    } else if (w.clock - (cam.underAt ?? 0) >= CAM.underHold && (!cam.underPos || Math.abs(p.x - cam.underPos[0]) >= CAM.underStay || Math.abs(feet - cam.underPos[1]) >= T)) cam.underWant = want
    cam.padNear = near || (!!cam.padNear && cam.underWant > want)
  }
  if (full) {
    // raydan havalanınca bakış payı yere basana ya da geri dönene dek kalır: raydan raya atlarken kadraj ileri geri gitmez
    const lead = railLead(w, vw)
    if (lead !== null) cam.railTo = lead
    else if (onGround || p.ride || (cam.railTo !== undefined && p.vx * cam.railTo < 0)) cam.railTo = undefined
    // tırmanışın tepesi: bacada ve duvarda yükselirken kadraj çapası bununla yukarı çıkar (followTarget)
    cam.restLand = !rail && !p.grounded && !p.dead && !p.swim && !p.hang && p.wallDir === 0 ? landingY(w) : null
    if (p.grounded || p.swim || p.dead) cam.peak = undefined
    else if (p.hang === 1 || p.wallDir !== 0 || (p.vy < -60 && inChimney(w))) cam.peak = Math.min(cam.peak ?? feet, feet)
    cam.stepFeet = feet
    cam.lastOn = onGround
    if (onGround) cam.lastFeet = feet
    // havaya nasıl çıktı: zıplayarak (yay, duvar, dash dahil yukarı) mı, kenardan yürüyerek mi
    if (onGround) cam.leap = undefined
    if (onGround) cam.fromGround = p.grounded
    else cam.leap ??= p.vy < -50
    // gevşek üst bant fizik adımında karar verilir ve yumuşar: çizilen karenin ara değerli konumu iniş tahminini, kare
    // aralığıyla tutulan karar da yumuşamayı Hz'e göre değiştiriyordu (yaylı bölümde 30/60/120 Hz arasında 16 px)
    const want = looseWant(w, cam.feet, cam.fromGround)
    const sdt = cam.obsAt === undefined ? 0 : Math.max(0, w.clock - cam.obsAt)
    cam.obsAt = w.clock
    // kenardan aşağı bakış yalnız yerde ve yavaşken (kenarda durup bakınca), adımda yumuşar (~0,3 sn)
    cam.peek = approach(cam.peek ?? 0, p.grounded && !p.dead && Math.abs(p.vx) < PHYS.run * 0.5 ? 1 : 0, sdt, 0.05)
    cam.loose = cam.loose === undefined ? want : approach(cam.loose, want, sdt, want > cam.loose ? 1e-4 : 0.01)
    // alttaki yolun derinliği fizik adımında yumuşar (çizilen karede yumuşayınca 30 Hz'de kadraj 960 Hz'dekinden 3 px ayrılıyordu)
    // derinleşme daha çabuk (21 Aralık 2026: çukura koşarken dikenler ancak atlayış anında kadraja giriyordu), sığlaşma yavaş
    const uw = cam.underWant ?? 0
    cam.under = cam.under === undefined ? uw : approach(cam.under, uw, sdt, uw > cam.under ? CAM.underDeepen : CAM.underKeep)
    // Aşağı inen yol: yerdeyken ölçülür, atlayışta korunur (kadraj zaten iniş yerini gösteriyor), yeni yüksekliğe inince biter
    if (p.dead || rail || p.swim || !!p.hang || (p.grounded && Math.abs(feet - (cam.dropFeet ?? feet)) > 2 * T)) cam.descent = 0
    if (p.grounded && !p.dead) {
      cam.dropFeet = feet
      const deep = descentAhead(w, cam.dir ?? p.facing)
      cam.descent = approach(cam.descent ?? 0, deep, sdt, deep > (cam.descent ?? 0) ? CAM.dropOpen : CAM.dropShut)
    }
    // İniş kuralının çekiş payı (followTarget) zamana bağlı yumuşak girer: iki kademeli rampa ~0,18 sn. Eskiden pay `vy/150`
    // ve zıplayıştan sonra basılan yüksekliğin altına inişle (`below0`, 300 px/sn düşüşte ~0,1 sn) birden kalkıyordu; hedef
    // 0,1 sn'de 120 px kayıyor, Şırnak masaüstünde düşüş sarsıntısı 17 → 33 bin px/sn³ (inceleme). Kural bitince (iniş) hemen
    // sıfır: çapa o anda inişe geçer, çekiş sürerse kadraj aşar. Derin iniş payı çevikliğe kısa bir rampayla (`dropRamp`) karışır
    const landAt = p.vy > 0 && !rail ? landingY(w) : null
    const on = landAt !== null && landAt > cam.feet + T
    // Havada yeniden yükselince (çift zıplama, dash, yay) çekiş tek adımda sıfırlanmaz, ~0,15 sn'de söner; son iniş tahmini
    // o sürece tutulur (21 Aralık 2026: Malatya'da düşüşte havada zıplayınca hedef bir adımda 120 px geri sıçrıyordu)
    const air = !p.grounded && !p.dead && !p.swim && !p.hang && p.wallDir === 0
    const fade = !on && air && (cam.landK ?? 0) > 0.01 && cam.landY !== undefined && cam.landY !== null
    if (!fade) cam.landY = landAt
    cam.landOn = on || fade
    let walk = 0
    if (fade) {
      cam.landA = approach(cam.landA ?? 0, 0, sdt, CAM.landFade)
      cam.landK = approach(cam.landK ?? 0, cam.landA, sdt, CAM.landFade)
      cam.deep = approach(cam.deep ?? 0, 0, sdt, CAM.landFade)
    } else if (!on) {
      cam.landA = 0
      cam.landK = 0
      cam.deep = 0
    } else {
      // zıplayıştan sonra çekiş basılan yüksekliğin altına inildikçe (boşluk üstünden atlayışta kadraj boşluğa inip çıkmasın);
      // iniş derinse (5 karo ve aşağısı) tepe noktasından: tahmin artık dash ya da duvarla değişmez, beklemek çekişi 0,1 sn'ye
      // sıkıştırıyordu
      // Değişti (21 Aralık 2026, kullanıcı: "bir yere atlarken tam aşağısı gözükmüyor"): 3 karo ve aşağısı iniş tepe noktasından
      // itibaren tam derin sayılır (eskiden 5 karo): 4 karo aşağı atlayışta iniş yeri ekranın dibine (%84) değil yürüyüş çizgisinin
      // hemen altına gelir. Çekişi düşüş hızından daha çabuk vermek (2×) denendi: Malatya'da dikey salınım eşiği aşıyor
      const deep = Math.max(0, Math.min(1, (landAt - cam.feet - T) / (2 * T)))
      const lk = cam.leap ? Math.max(deep * Math.min(1, p.vy / PHYS.fallMax), Math.min(1, (feet - cam.feet) / (2 * T))) : 1
      cam.landA = approach(cam.landA ?? 0, lk, sdt, CAM.landRamp)
      cam.landK = approach(cam.landK ?? 0, cam.landA, sdt, CAM.landRamp)
      cam.deep = approach(cam.deep ?? 0, deep * lk, sdt, CAM.dropRamp)
      // kenardan yürüyerek derin düşüşte çekiş baştan tam (iniş yeri düşüşün ilk anında da görünsün; ön süzgeç yumuşatır)
      if (!cam.leap) walk = deep
    }
    // çekiş fizik adımında kısa rampayla açılır (~0,05 sn): tek adımda açılınca hedef 150 px sıçrıyor, 30 Hz'de tek karede uygulanıp
    // kadraj 960 Hz'dekinden 20 px öne geçiyordu (21 Aralık 2026, Şırnak kenarından düşüş). Kapanış anlık (inişte geri tepmesin)
    cam.walkDeep = walk
  }
  // ölü bölge hedefe uygulanır, kameraya değil: çapa karakter ortası pencereden çıkınca onu izler (ufak ileri geri
  // adımlar kadrajı oynatmaz)
  const pcx = p.x + p.w / 2
  const win = vw * CAM.window
  cam.anchor = cam.anchor === undefined ? pcx : Math.max(pcx - win, Math.min(pcx + win, cam.anchor))
  // yön: yalnız tersine bakış turnHold sürdüyse (ya da karakter o yöne gerçekten gidiyorsa) döner; süre dünya saatiyle
  // ikinci tur: tersine bakış ayrıca yeni yönde `turnDist` yol ister (ya da `turnLong` sürmeli): ileri-geri tıkırdatma kadrajı
  // sallamaz (eskiden 0,18 sn'lik sağ-sol telefonda dakikada 120 yatay yön değişimi)
  if (cam.dir === undefined) cam.dir = p.facing
  if (p.facing !== cam.dir) {
    cam.dirAt ??= w.clock
    cam.turnX ??= pcx
    const held = w.clock - cam.dirAt
    if ((held >= CAM.turnHold && (pcx - cam.turnX) * p.facing >= CAM.turnDist) || held >= CAM.turnLong) {
      cam.dir = p.facing
      cam.dirAt = undefined
      cam.turnX = undefined
    }
  } else {
    cam.dirAt = undefined
    cam.turnX = undefined
  }
}

/** Yerçekimi yeni dönmüşken yolcunun duracağı yerin ayak yüksekliği (gövdenin alt kenarı): sütununda ilk dolu taş, en çok 20 karo */
function turnedFeet(w: World): number {
  const p = w.player
  const tx = Math.floor((p.x + p.w / 2) / T)
  const from = Math.floor((p.y + p.h / 2) / T)
  for (let d = 1; d <= 20; d++)
    if (w.isSolid(tx, from + (p.inv ? -d : d))) return p.inv ? (from - d + 1) * T + p.h : (from + d) * T
  return p.y + p.h
}

/** Gevşek üst bant isteniyor mu: havadaki zıplayış basılan yüksekliğe (ya da yukarıya) inecek ve yerden kalkmış
 * (bacada ve duvardan sekişte tırmanış izlenir) */
function looseWant(w: World, anchor: number, fromGround: boolean | undefined): number {
  const p = w.player
  const air = !p.grounded && !p.hang && p.wallDir === 0 && !p.swim && !p.dead
  const back = air ? landingY(w) : null
  return back !== null && back <= anchor + T && fromGround !== false && !inChimney(w) ? 1 : 0
}

/** yolu kesen duvarın dibinde yukarı bakış ister: duvar bu kadar karo yüksekse yol yukarıdadır (alçak basamak zıplanır) */
const WALL_UP = 5

/** Yüzü yüksek duvara dönük duruyor: yol sağa değil yukarı (Oslo'nun ilk bacasında kadraj duvarın ardını gösteriyordu, tepesini değil) */
function facesWall(w: World): boolean {
  const p = w.player
  if (!p.grounded || p.dead || p.inv) return false
  const tx = Math.floor((p.x + p.w / 2) / T) + p.facing
  const ty = Math.floor((p.y + p.h - 1) / T)
  for (let k = 0; k < WALL_UP; k++) if (!w.isSolid(tx, ty - k)) return false
  return !w.isSolid(tx - p.facing, ty - 3)
}

/**
 * Kayak rayında bakış payı: soru "nerede bırakmalı" olduğundan rayın ucu ve ötesindeki iniş yeri binişten hemen sonra kadraja girer
 * (26 Aralık 2026, elle oynanan Oslo: ucu görüp basana dek ray bitiyordu). Rayda değilse null.
 */
function railLead(w: World, vw: number): number | null {
  const p = w.player
  const r = p.ride === RIDE.rail ? w.harika?.rails[p.rideI] : undefined
  if (!r) return null
  const dir = p.rideV < 0 ? -1 : 1
  const end = dir > 0 ? r.x + r.w : r.x
  return dir * Math.max(vw * 0.12, Math.min(vw * 0.32, (end - p.x) * dir + 7 * T))
}

/** İnen rayda kadraj, rayın önündeki en alçak yeri de gösterecek kadar aşağı bakar: ucu görmeden zıplanmasın (27 Aralık 2026, telefonda oynanan Cusco) */
function railDip(w: World, vh: number): number {
  const p = w.player
  const r = p.ride === RIDE.rail ? w.harika?.rails[p.rideI] : undefined
  if (!r) return 0
  const i = Math.floor((p.x + p.w / 2 - r.x) / T)
  const ahead = p.rideV < 0 ? r.ys.slice(0, Math.max(1, i + 1)) : r.ys.slice(Math.min(i, r.ys.length - 1))
  return Math.min(vh * 0.34, Math.max(0, Math.max(...ahead) - (p.y + p.h)))
}

/**
 * Normal takip: karakter ekranın ortasında, koşu yönünde biraz önde; önünde düşüş varsa biraz aşağıda.
 * Dikeyde kamera her zıplamada sallanmaz: yerde ya da duvarda iken basılan yüksekliğe (feet) bakar, havadayken
 * o yükseklikte kalır. Karakter ekranın üst ya da alt bandına yaklaşırsa yine izler (yüksek tırmanış, uzun düşüş):
 * bu durumda dikey takip çevikleşir (`cam.chase`) ve hıza göre önden gider; bacada yükselen karakter ekranın
 * tepesine yapışmaz, düşerken ineceği yer görünür kalır.
 * `calm` (azaltılmış hareket): bakış payı yarıya iner, yay yavaşlar.
 */
export function followTarget(w: World, vw: number, vh: number, cam?: CamState, dt = 0, calm = false): [number, number] {
  const p = w.player
  // dash hızı bakış payına katılmaz (kadraj dash'te ileri fırlayıp geri tepmesin)
  const cap = p.dashTime > 0 ? PHYS.run : PHYS.run * 1.15
  const vx = Math.max(-cap, Math.min(cap, p.vx))
  const shape = frameShape(vw, vh)
  // bakış payı ekrana orantılı ve dönüşte yumuşakça (yayla) kayar
  // bacada (iki yan duvar) yön sık değişir ve yan boşluk zaten dar: bakış payı küçülür, kadraj yana savrulmaz
  const lead = vw * shape.leadFrac * (calm ? 0.5 : 1) * (inChimney(w) ? 0.3 : 1)
  if (cam) observe(w, cam, vw, true)
  const dir: number = cam?.dir ?? p.facing
  // hız payı: koşarken hızla büyür, durunca geri çekilmez (eskiden her duruşta kadraj 5-8 px geri tepiyordu, dur-kalk yolda
  // ileri geri gidip geliyordu; 19 Aralık 2026, kamera izi): o yöndeki en yüksek hız tutulur, ters yöne koşunca yenilenir
  // ikinci tur: hafıza kararlı bakış yönüne bağlı; ters yöne kısa koşu (ileri-geri tıkırdatma) hafızayı çevirmez, yön dönünce yenilenir
  let run = vx
  if (cam) {
    if (cam.runDir !== dir) {
      cam.run = Math.sign(vx) === dir ? vx : 0
      cam.runDir = dir
    }
    const mem = cam.run ?? 0
    run = cam.run = Math.sign(vx) === dir && Math.abs(vx) >= Math.abs(mem) ? vx : mem
  }
  // önünde engel varsa bakış payı büyür (yumuşakça): atlanacak yer kadraja girer
  // bacanın içinde bakış payı söner (`chimK`, bacanın ortasına yaslanmayla aynı oran): her sekişte yön ve hız ters döner, pay
  // her sekişte öbür yana kayıp kadrajı sağa sola sallıyordu (21 Aralık 2026: sekişler eşitlenince Şırnak bacasında telefonda 70/dk)
  const inShaft = 1 - (cam?.chimK ?? 0)
  const wantLead = cam?.railTo ?? railLead(w, vw) ?? inShaft * Math.max(-vw * 0.25, Math.min(vw * 0.25, (dir * lead + run * CAM.leadVel * (lead / CAM.lead)) * (1 + CAM.hazardLead * hazardAhead(w))))
  if (cam) {
    if (cam.lead === undefined) cam.lead = wantLead
    else {
      const [l, lv] = spring(cam.lead, cam.leadV ?? 0, wantLead, dt, calm ? CAM.leadSpring * 4 : CAM.leadSpring)
      const pace = cam.railTo === undefined ? CAM.leadPace : CAM.railPace
      const most = pace * dt
      cam.lead = Math.max(cam.lead - most, Math.min(cam.lead + most, l))
      cam.leadV = Math.max(-pace, Math.min(pace, lv))
    }
  }
  const feet = p.y + p.h
  const anchor = cam?.feet ?? feet
  // kadraj yüksekliği ölü bölgeli çapadan (observe): basamakta ve küçük yükseklik farkında kadraj oynamaz
  // (fizik adımında güncellenir; çizilen karede aynı kural ara değerli konuma saklamadan uygulanır: sürekli harekette
  // çapa bir adım geride kalıp testere dişi çizmesin)
  let base = cam?.fy ?? anchor
  if (cam?.fy !== undefined && !p.dead) {
    const on = p.grounded || p.wallDir !== 0 || p.swim || !!p.hang || p.ride === RIDE.rail
    if (on && cam.lastOn && cam.lastFeet !== undefined && Math.abs(feet - cam.lastFeet) < 3) base += feet - cam.lastFeet
    if (on) base = Math.max(feet - CAM.feetWin, Math.min(feet + CAM.feetWin, base))
  }
  // tırmanış: halat ve duvar hemen, baca ve hızlı yükseliş yumuşak; sıçrama başında kadraj yukarı oynamaz
  const hold = p.hang === 1 || (p.wallDir !== 0 && p.vy < 40 && !p.dead)
  const chimney = !p.dead && !p.inv && p.vy < -60 && inChimney(w)
  // a plain jump or dash that stays within ~2.5 tiles of the standing height is not a climb (no upward drift, no bob)
  const risen = cam?.feet === undefined || cam.feet - (p.y + p.h) > 2.5 * T
  const climbWant = hold || chimney || ((cam?.peek ?? 0) > 0.85 && facesWall(w)) ? 1 : climbing(w) && risen ? 0.3 : 0
  let climb = climbWant
  if (cam) {
    cam.climb = cam.climb === undefined ? climbWant : approach(cam.climb, climbWant, dt, climbWant > cam.climb ? 0.02 : 0.3)
    climb = cam.climb
    // Bacada ve duvarda tırmanırken çapa tırmanışın tepesiyle yükselir (21 Aralık 2026, kullanıcı: "yukarı çıkarken yukarıyı tam
    // göstermiyor"): eskiden çapa bacanın dibinde kalıyor, karakter üst banda dayanıp ekranın tepesine yapışıyordu (masaüstünde
    // başın üstünde 1,8 karo). Tepe yalnız yükselir (sekişler arası düşüş kadrajı indirmez); tırmanış bitince `climb` söner
    // yükselirken tepe yolcunun kendisidir: çizilen karenin ara değerli ayağı alınır. Adımdaki (ilerideki) ayakla ölçülünce bant payı
    // yüksek tazelemede kare kare yanıp sönüyor, çevik takip Hz'e göre farklı açılıyordu (Şırnak bacası, 13 px)
    if (cam.peak !== undefined && !p.dead) base += Math.min(0, (cam.peak === cam.stepFeet ? feet : cam.peak) - base) * climb
  }
  // aşağı bakış (düşüş, uçurum kenarı) ile yukarı bakış (tırmanış) tek bir yumuşak payda. `cam.feet` her fizik adımında
  // `observe()` içinde yazılır (çizim hızından bağımsız)
  const look = Math.max(lookDown(w, vh, cam?.feet, cam?.peek), railDip(w, vh)) - vh * CAM.climbUp * climb
  if (cam) cam.look = cam.look === undefined ? look : approach(cam.look, look, dt, CAM.lookKeep)
  // under water the frame centres a little (the dive and the surface both stay in view)
  // (smoothed: entering or leaving water used to move the target by ~18% of the screen in one frame)
  // ters yürürken yol tavandadır: çizgi ekranın üst yanına geçer, altındaki boşluk (zıpladığı yer, dikenler) görünür kalır
  const relWant = p.inv ? CAM.invLine : p.swim ? Math.min(shape.anchor, 0.55) : shape.anchor
  if (cam) cam.rel = cam.rel === undefined ? relWant : approach(cam.rel, relWant, dt, 0.02)
  // aşağıda bir yol varsa (alt geçit, alçak zemin, çukurdaki hatıra) yürüyüş çizgisi onu da gösterecek kadar yukarı çıkar.
  // Derinlik fizik adımında yavaşça yumuşar (`underKeep`, observe); burada yeniden yumuşatılmaz (çizilen karede yumuşatmak
  // 30 Hz'de kadrajı 960 Hz'dekinden ayırıyordu). Dikey ekranda çizgi zaten ortada: çizgi hiçbir zaman aşağı inmez
  const under = cam?.under ?? 0
  const rel = Math.min(cam?.rel ?? relWant, under > 0 ? Math.max(p.inv ? CAM.invMin : CAM.underMin, CAM.underLine - (under + T * 0.5) / vh) : 1)
  // önünde aşağı inen yol varsa kadraj, iniş yeri ekranın dibinden içeride kalacak kadar iner (tırmanışta kapalı)
  const drop = cam?.descent ?? 0
  const dive = drop > 0 ? Math.max(0, rel - Math.max(CAM.dropMin / (cam?.wide ?? 1), CAM.dropLine - (drop + T * 0.8) / vh)) * vh * Math.min(1, drop / (CAM.dropFrom * T)) * (1 - climb) : 0
  const seen = cam?.look ?? look
  let ty = base - p.h / 2 - vh * rel + seen + Math.max(0, dive - Math.max(0, seen))
  // karakter ekranın üst ve alt bandı arasında kalsın; hızlı düşerken alt bant yukarı çekilir (ineceği yer görünsün)
  const pc = p.y + p.h / 2
  // The pull only applies once the fall is really below the last standing height (a jump that lands back on the same
  // ledge never drags the frame down: that was the 16 px bob on flat ground once the walk line moved low)
  const below = Math.max(0, Math.min(1, (feet - anchor - 2 * T) / (3 * T)))
  const fallAmt = p.grounded || p.swim ? 0 : Math.max(0, Math.min(1, (p.vy - 100) / 150)) * below
  // ty >= minTy: karakter ekranda en çok bu kadar aşağıda (düşerken daha yukarıda); ty <= maxTy: en çok bu kadar yukarıda
  // kısa ve geniş ekranda karakter aşağıda durur: alt bant %90'ı aşmaz, düşüşte bant yine ~%50'ye çekilir (aşağısı görünür)
  // a long fall pulls the band up to mid-screen whatever the walk line is, so the landing below stays in view
  const band = Math.min(rel + 0.17, 0.9)
  const minTy = pc - vh * (band - (band - 0.5 + 0.02 * shape.short) * fallAmt)
  // upper band: desktop 0.28 from the top (a normal jump or an upward dash stays inside it), portrait 0.19, wide phone 0.44
  // İkinci tur: zıplayış basılan yüksekliğe (ya da yukarıya) inecekse üst bant gevşer: kadraj zıplayışın tepesine gidip geri
  // dönmez (masaüstünde dikey yön değişimlerinin çoğu havadaydı). Karakter yine ekranın üst %10'unun altında kalır
  const loose = cam?.loose ?? looseWant(w, anchor, cam?.fromGround)
  const top0 = p.inv ? 0.16 : Math.max(0.16, 0.28 - 0.09 * shape.tall + 0.16 * shape.short)
  // kenarda durup aşağı bakarken üst bant da açılır (yolcu göstergenin altında kalır)
  const open = p.grounded && !p.inv ? Math.max(0, Math.min(1, ((cam?.look ?? 0) / vh - 0.2) / 0.1)) : 0
  // kısa ekranda gösterge üst %11'i kaplar: gevşeyen iki sınır da onun altında kalır (Oslo'nun çark tepesinde yolcu ve hatıra örtülüyordu)
  const top1 = top0 + (Math.min(top0, 0.2 + 0.16 * shape.short) - top0) * open
  // aşağı inen yolun kenarında yolcu ekranın `dropMin` çizgisine dek çıkabilir: iniş yeri ancak öyle sığar, yerinde zıplayan da göstergenin altında kalır
  const top = top1 + (Math.min(top1, !p.grounded && (cam?.restLand ?? 0) > anchor + T ? CAM.dropAir : CAM.dropMin / (cam?.wide ?? 1)) - top1) * Math.min(1, dive / (0.12 * vh))
  const maxTy = pc - vh * (top + (0.1 + 0.1 * shape.short - top) * loose)
  const raw = ty
  ty = Math.max(minTy, Math.min(maxTy, ty))
  // bant dışı mı: yalnız bant sınırına bakılır. İkinci tur: eskiden iniş kuralının çekişi de "dışarıda" sayılıyor, üstüne bir de
  // hıza göre öne gidiş biniyordu; boşluk üstünde dash'li geçişte kadraj inip çıkıyordu
  // kademeli: 2 px'te 0'dan 1'e atlayınca bandı kıl payı aşan zıplayış bir Hz'de çevik izleniyor, öbüründe izlenmiyordu (Şırnak bacası, 13 px)
  const out = Math.min(1, Math.abs(raw - ty) / 4)
  // düşüşte ineceği yer kadrajda: iniş ekranın alt %18'inin üstünde kalır (karakter en çok %20'ye dek yukarı itilir).
  // Basılan yükseklikten aşağıdaysa (aşağı iniş) hedef inişe göre kurulur; yukarıdaki platforma atlayış etkilenmez
  // İkinci tur: kural düşüşün ilk ~0,18 sn'sinde zamana bağlı yumuşakça devreye girer (`landK`, observe; eskiden tepe noktasında
  // ve dash bitince tek karede hedef sıçrıyordu) ve çizgi yürüyüş çizgisinin `landPad` altından yukarı çıkmaz: alçak çizgide bir karo aşağı iniş zaten
  // görünür, kadrajı oynatmaz
  // kuralın açık olup olmadığı ve payı fizik adımında (observe): çizilen karenin ara değerli konumu sınırda kuralı Hz'e göre
  // farklı karede açıp kapatıyordu
  // tahmin fizik adımındaki konumdan (observe): çizilen karenin ara değerli konumu Hz'e göre farklı satıra düşüyordu
  const land = cam ? (cam.landOn ? (cam.landY ?? null) : null) : p.vy > 0 ? landingY(w) : null
  let pull = 0
  if (land !== null && (cam !== undefined || land > anchor + T)) {
    const want = land + T * 0.5 - vh * Math.max(CAM.landLine, Math.min(0.92, shape.anchor + CAM.landPad))
    // derin iniş (3 karodan aşağı): kural ve çevik takip düşüşün başından (yoksa düşüşün ilk anında iniş yeri ekranın
    // altında kalıyordu); sığ inişte kural düşüş hızıyla yumuşakça girer
    // Zıplayıştan sonra (boşluk üstünden atlayış, dash'li geçiş) kural yalnız basılan yüksekliğin altına inildikçe girer:
    // tahmin edilen iniş dash ya da duvarla değişebilir, kadraj boşluğa inip geri çıkmasın (ikinci tur)
    const deep = Math.max(0, Math.min(1, (land - anchor - 2 * T) / (3 * T)))
    const k = cam ? Math.max(cam.walkDeep ?? 0, cam.landK ?? 0) : Math.max(deep, Math.min(1, p.vy / 150))
    pull = (Math.max(ty, Math.min(pc - vh * 0.2, want)) - ty) * k
  }
  ty += pull
  // çeviklik (stepCamera) derin iniş payını sürekli karışımla alır: tahmin karo karo değişince tek karede 0'dan 1'e sıçramaz.
  // Çekişin kendisi anlık kalır: ön süzgeç onu yumuşatır, gecikirse uzun düşüşün ilk anında iniş yeri ekranın altında kalıyordu
  if (cam) cam.drop = cam.deep ?? 0
  // bandın dışına çıkan karakteri kamera çevik izler ve hızına göre önden gider (bacada tepeye yapışmaz). Hız yumuşatılmış
  // (feedKeep): inişte hız bir anda sıfırlanınca hedef 45 px geri sıçrıyor, kadraj aşağı gidip geri tepiyordu
  if (cam) {
    cam.chase = cam.chase === undefined ? out : approach(cam.chase, out, dt, 0.002)
    const vy = Math.max(-PHYS.jumpV, Math.min(PHYS.fallMax, p.vy))
    // hızlanırken çabuk (bacada yükselişe yetişir), yavaşlarken ve inişte yavaş (hedef geri sıçramaz)
    const prev = cam.svy ?? vy
    cam.svy = approach(prev, vy, dt, Math.abs(vy) > Math.abs(prev) && Math.sign(vy) !== -Math.sign(prev) ? CAM.feedRise : CAM.feedKeep)
    ty += cam.svy * CAM.chaseFeed * cam.chase * (calm ? 0.5 : 1)
  }
  // Havada kadraj iniş yerinin dinlenme kadrajından aşağı inmez (21 Aralık 2026, kullanıcı: "kamera bir yerden atlarken çok aşağı
  // iniyor … yerin o kadar altını göstermeye gerek yok"): düşüşte öne gidiş, aşağı bakış ve yayın hızı kadrajı inişin altına,
  // yer altı dolgusuna taşıyıp inişte geri tepiyordu. Karakter yine alt bandın içinde kalır (kısıt ondan sonra gelir)
  // tahmin fizik adımında (observe): çizilen karenin ara değerli konumuyla Hz'e göre farklı karede açılıp kapanıyordu
  const landAt = cam ? (cam.restLand ?? null) : !p.grounded && !p.dead && !p.swim && !p.hang && p.wallDir === 0 ? landingY(w) : null
  // Yalnız gerçek inişte (basılan yüksekliğin bir karodan aşağısı); dinlenme kadrajı inişteki ölü bölgeyle (`feetWin`) aynı yerde:
  // inince çapa oraya oturur, kadraj geri tepmez
  if (landAt !== null && landAt < w.rows * T && landAt > anchor + T) {
    const rest = landAt - CAM.feetWin - p.h / 2 - vh * rel + CAM.landSlack
    ty = Math.min(ty, Math.max(rest, pc - vh * band))
  }
  // bacada kadraj iki duvarın ortasına yaslanır: duvardan duvara sekerken yatay kadraj sağa sola gitmez (ikinci tur: bacada
  // telefonda dakikada 90-116 yatay yön değişimi). Orta ve yaslanma payı yumuşak: bacaya girip çıkarken kadraj kaymaz
  let ax = cam?.anchor ?? p.x + p.w / 2
  if (cam) {
    const mid = chimneyMid(w)
    const want = mid === null ? 0 : 1
    cam.chimK = cam.chimK === undefined ? want : approach(cam.chimK, want, dt, want > cam.chimK ? 0.002 : 0.05)
    // bacada değilken orta karakterin çapasına döner: eski bir bacanın ortası kadrajı geri çekmez
    cam.chimX = cam.chimX === undefined ? (mid ?? ax) : approach(cam.chimX, mid ?? ax, dt, 0.01)
    ax += (cam.chimX - ax) * cam.chimK
  }
  return [ax - vw / 2 + (cam?.lead ?? wantLead), ty]
}

/** Bacanın ortası (dünya pikseli): karakter hizasında iki yanında (4 karo içinde) duvar varsa iki duvarın arası, yoksa null */
function chimneyMid(w: World): number | null {
  const p = w.player
  if (p.dead || p.grounded || !inChimney(w)) return null
  const cy = Math.floor((p.y + p.h / 2) / T)
  const cx = Math.floor((p.x + p.w / 2) / T)
  let l = -1
  let r = -1
  for (let d = 0; d <= 4 && (l < 0 || r < 0); d++) {
    if (l < 0 && w.isSolid(cx - d, cy)) l = cx - d
    if (r < 0 && w.isSolid(cx + d, cy)) r = cx + d
  }
  if (l < 0 || r < 0 || r - l < 2) return null
  return ((l + 1) * T + r * T) / 2
}

/** kadraja alınacak kutu (dünya pikseli) ve çekme payı (0..1) */
type PoiBox = [x0: number, x1: number, y0: number, y1: number, weight: number]

/** Yanmamış en yakın ışın alıcısı ve onu besleyen lamba ile aynalar */
function beamBox(w: World): PoiBox | null {
  const p = w.player
  if (!w.hasBeam || w.receivers.length === 0) return null
  const pcx = p.x + p.w / 2
  const pcy = p.y + p.h / 2
  let best = -1
  let bestD = Infinity
  for (let i = 0; i < w.receivers.length; i++) {
    if (w.lit[i]) continue
    const r = w.receivers[i]
    const d = Math.hypot((r.tx + 0.5) * T - pcx, (r.ty + 0.5) * T - pcy) / T
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  if (best < 0 || bestD > CAM.poiNear) return null
  const weight = Math.max(0, Math.min(1, (CAM.poiNear - bestD) / (CAM.poiNear * 0.5)))
  const r = w.receivers[best]
  // alıcı ve çevresindeki (10 karo) lamba ve aynalar
  let x0 = r.tx * T
  let x1 = (r.tx + 1) * T
  let y0 = r.ty * T
  let y1 = (r.ty + 1) * T
  const take = (tx2: number, ty2: number) => {
    if (Math.hypot(tx2 - r.tx, ty2 - r.ty) > 10) return
    x0 = Math.min(x0, tx2 * T)
    x1 = Math.max(x1, (tx2 + 1) * T)
    y0 = Math.min(y0, ty2 * T)
    y1 = Math.max(y1, (ty2 + 1) * T)
  }
  for (const l of w.lamps) take(l.tx, l.ty)
  for (const m of w.mirrors) take(m.tx, m.ty)
  return [x0, x1, y0, y1, weight]
}

/** Yakındaki bitmemiş spor sınavının vurulmamış hedefleri (pota, lobut, kale), uzaklığıyla (karo); masa tenisi ve sek sek zaten
 *  yolcunun hizasında oynanır */
export function sportTargets(w: World): { x: number; y: number; near: number }[] {
  const p = w.player
  const all = (w.spor?.sinavlar ?? []).filter((q) => !q.done && !q.sek && !q.robot).flatMap((q) => q.hedefler.filter((h) => !h.hit))
  return all.map((h) => ({ x: h.mx, y: h.my, near: Math.hypot(h.mx - p.x - p.w / 2, h.my - p.y - p.h / 2) / T })).filter((h) => h.near < CAM.sportNear)
}

/** Atış yapılacak hedefler kadrajda olmalı (23 Aralık 2026: Los Angeles'ta tavandaki pota zeminden bir karo dışarıda kalıyordu) */
function sportBox(w: World): PoiBox | null {
  const all = sportTargets(w)
  if (!all.length) return null
  const [xs, ys] = [all.map((h) => h.x), all.map((h) => h.y)]
  const near = Math.min(...all.map((h) => h.near))
  return [Math.min(...xs) - T, Math.max(...xs) + T, Math.min(...ys) - T, Math.max(...ys) + T, Math.min(1, (CAM.sportNear - near) / (CAM.sportNear * 0.3))]
}

/**
 * Bulmaca ögesi kadrajı (yalnız yakındayken): ışın bulmacasında yanmamış alıcı ve onu besleyen lamba ile aynalar
 * (karakterin yanındakiler), spor sınavında vurulacak hedefler kadraja girsin diye hedef en az kadar kayar. Karakter ekranın kenar bandına itilmez, kayma
 * ekranın `CAM.poiMax` oranıyla sınırlıdır ve uzaklaştıkça (poiNear karo) sönümlenir. [dx, dy] dünya pikseli.
 */
export function poiShift(w: World, tx: number, ty: number, vw: number, vh: number): [number, number] {
  const p = w.player
  if (p.dead) return [0, 0]
  const box = beamBox(w) ?? sportBox(w)
  if (!box) return [0, 0]
  const [x0, x1, y0, y1, weight] = box
  const pcx = p.x + p.w / 2
  const pcy = p.y + p.h / 2
  const fit = (lo: number, hi: number, view: number, cur: number, pc: number, lim: number) => {
    const m = 12
    // kutu görünümden büyükse yalnız alıcıyı (kutunun yakın ucunu) hedefle
    let want = cur
    if (hi - lo + m * 2 > view) {
      return 0
    }
    if (lo - m < cur) want = lo - m
    else if (hi + m > cur + view) want = hi + m - view
    // karakter kenar bandına itilmez
    want = Math.max(pc - view * 0.82, Math.min(pc - view * 0.18, want))
    return Math.max(-lim, Math.min(lim, want - cur)) * weight
  }
  return [fit(x0, x1, vw, tx, pcx, vw * CAM.poiMax), fit(y0, y1, vh, ty, pcy, vh * CAM.poiMax * 0.6)]
}

/**
 * Boss dövüşünde kamera karakterle boss'un arasına bakar ve ikisiyle birlikte kayar: karakter yürüdükçe kadraj
 * akar, ikisi de ekranda kalır. Ekrana sığmayacak kadar uzaklaşırlarsa boss kenarda tutulur, kadraj karaktere
 * doğru yaslanır. Yerin altındaki boss'un yerine çıkacağı yer, havadaki boss'la zemin birlikte kadrajda durur.
 * `camX` (şimdiki kadraj) verilirse ortaya ölü bölgeyle bakılır (19 Aralık 2026, kamera izi: boss gidip geldikçe kadraj
 * dakikada 33-40 kez yön değiştiriyordu): ikisi kadrajdayken orta `CAM.bossWindow` kadar kaymadıkça kadraj durur.
 * Karakter her zaman kadrajda kalır (eskiden sığmayınca boss kenarda tutulup karakter telefonda karelerin %25'inde ekranın
 * kenar bandına, kimi zaman dışına itiliyordu).
 */
export function bossFrame(w: World, vw: number, vh: number, camX?: number, dt?: number, pads = false): [number, number] | null {
  // iki boss varsa (Co-op Boss Kapışması) oyuncuya en yakın ayaktaki
  const live = [w.boss, w.boss2].filter((x): x is NonNullable<typeof x> => !!x && x.state !== 'sleep' && x.state !== 'down')
  const b = live.sort((a, c) => Math.abs(a.x - w.player.x) - Math.abs(c.x - w.player.x))[0]
  if (!b || w.player.dead) return null
  const p = w.player
  const pcx = p.x + p.w / 2
  const bcx = b.hidden ? b.tx : b.x + b.w / 2
  const m = Math.min(40, vw * 0.14)
  const cap = PHYS.run * 1.15
  // ortanın biraz karakter tarafı: koşunun gittiği yer de görünsün
  let tx = (pcx + bcx) / 2 + Math.max(-cap, Math.min(cap, p.vx)) * 0.06 - vw / 2
  // kalkan açıkken (21 Aralık 2026, kullanıcı: "plakalar daha uygun olsun") kadraj oyuncu ile plakanın ortasıdır: oyuncu gideceği
  // plakayı ekran dışında aramaz (boss da plakanın yanında asılı). Ekrana sığmıyorsa oyuncu-boss kadrajı kalır.
  if (b.shield && b.move === 'shield') {
    const [x] = platePoints(b)
    const l = Math.min(x, pcx)
    const r = Math.max(x, pcx)
    if (r - l + m * 2 <= vw) tx = (l + r) / 2 - vw / 2
  }
  if (camX !== undefined && dt !== undefined) {
    // İkinci tur: yumuşak ölü bölge. Tutulan hedef ortaya pencere kenarında birden değil yumuşakça yürümeye başlar (eskiden
    // pencere kenarında kadraj birden yürümeye başlıyordu: "kaba" ±%10). Süreye bağlı (approach)
    const win = vw * CAM.bossWindow
    const e = tx - camX
    const u = Math.abs(e)
    // pencerenin %60'ına dek hiç, %60-140 arasında yumuşak (karesiyle), sonra aşan kadar: türevi sürekli, ortada kıpırtı yok
    const d = u < 0.6 * win ? 0 : u < 1.4 * win ? (u - 0.6 * win) ** 2 / (1.6 * win) : u - win
    tx = camX + Math.sign(e) * d * (1 - Math.pow(CAM.bossSoft, dt))
  } else if (camX !== undefined) tx = Math.max(tx - vw * CAM.bossWindow, Math.min(tx + vw * CAM.bossWindow, camX))
  if (Math.abs(pcx - bcx) + m * 2 <= vw) tx = Math.max(Math.max(pcx, bcx) + m - vw, Math.min(Math.min(pcx, bcx) - m, tx))
  else tx = bcx < pcx ? bcx - m : bcx + m - vw
  // arenanın dışına fazla taşmasın (duvarlar görünür kalır); arena ekrandan darsa ortalanır
  const pad = 40
  const lo = b.min - pad
  const hi = b.max + b.w + pad - vw
  tx = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, tx))
  // karakter kenar payının içinde kalır (sığmayan boss kenardan taşar)
  tx = Math.max(pcx + m - vw, Math.min(pcx - m, tx))
  // dikeyde zemin sabit durur; karakter ya da havada duran boss (kalkan) yükselince kadraj da yükselir. Sıçrayan, atılan, dalan
  // boss'un yayını izlemez (21 Aralık 2026, kullanıcı: kamerada sarsılma; Kurşun Asker her sıçrayışta kadrajı inip kaldırıyordu)
  const top = Math.min(p.y, b.hidden ? b.floor : b.shield ? b.y : b.floor - b.h)
  // dokunmatik tuşlar varken zemin ana yoldaki çizgide kalır: 0,11 aşağıda boss ve yolcu ZIPLA ile DASH'in altında kalıyordu
  return [tx, Math.min(b.floor - vh * (frameShape(vw, vh).anchor + (pads ? -padLift(b, vw, vh) : 0.11)), top - 30)]
}

/** gölge ve ikizler hamlesinde boss çok yüksekte asılı kalır: o dövüşlerde pay hiç açılmaz, yoksa boss üst göstergenin altına girer */
const padLift = ({ def }: Boss, vw: number, vh: number) =>
  [...def.moves, def.fury].some((m) => m === 'shadow' || m === 'decoy') ? 0 : CAM.padLift * frameShape(vw, vh).short

/** Dikey ekranda bölümün altı ekranın ~%66'sında kalır: alt kısım dokunmatik kontrollere ayrılır. */
export function camYRange(lh: number, vw: number, vh: number): [number, number] {
  const portrait = vh > vw * 1.25
  const hi = portrait ? lh - vh * 0.66 : lh - vh
  // haritanın üstündeki gök payı da görünebilir: tepeye tırmanan oyuncu kadrajdan çıkmaz, tepeye dayanan duvarın sürdüğü görünür
  const lo = Math.min(-SKY_ROWS * T, lh - vh, hi)
  return [lo, Math.max(lo, hi)]
}

/**
 * Ekrana basılan kamera (render.ts): tam dünya pikseli (düşük çözünürlüklü tamponlar ona çizilir) ve tuval pikseline
 * yuvarlanmış kesir. Ekran çözünürlüğündeki her çizim (zemin, karakter, nesneler) aynı ızgaraya oturur: katmanlar arası
 * yarım piksel kayma ve kaydırmada karo dikişi olmaz. [cx, cy, offX, offY, hdX, hdY]: cx/cy tam dünya pikseli, offX/offY
 * tuval pikseli (0..scale-1), hdX/hdY = cx + offX / scale.
 * Değişti (19 Aralık 2026, paralaks turu): kesir yukarı yuvarlanıp `scale`e ulaşınca bir sonraki dünya pikseline taşınır.
 * Eskiden offX = scale kalıyordu (ölçek 4'te kamera konumlarının %12,5'i): hdX - cx = 1 iken `layerShift` kesri hdX'ten
 * (0) aldığından katmanlar o karede bir ölçek (4 cihaz pikseli) geri sıçrıyordu; tarayıcıdaki piksel ölçümü buldu.
 */
export function pixelSnap(x: number, y: number, scale: number): [number, number, number, number, number, number] {
  let cx = Math.floor(x)
  let cy = Math.floor(y)
  let offX = Math.round((x - cx) * scale)
  let offY = Math.round((y - cy) * scale)
  if (offX >= scale) {
    cx += 1
    offX = 0
  }
  if (offY >= scale) {
    cy += 1
    offY = 0
  }
  return [cx, cy, offX, offY, cx + offX / scale, cy + offY / scale]
}

/** Kamerayı bölüm sınırına çeker. */
export function clampCam(w: World, x: number, y: number, vw: number, vh: number, below = 0): [number, number] {
  const [lo, hi] = camYRange(w.rows * T, vw, vh)
  return [Math.max(0, Math.min(w.cols * T - vw, x)), Math.max(lo, Math.min(hi + vh * below, y))]
}

/**
 * Uzak yeniden doğuş ya da portal: kadraj bölümü taramaz, yeni yere kesilir (kısa karartıdan açılır, `CAM.cutFade`).
 * Yakınsa null: kadraj yayla kayar. Hedef karakterin durduğu kadraj oranına (frameShape) göre kurulur.
 */
export function cutTarget(w: World, cam: { x: number; y: number }, vw: number, vh: number, near = 0.6, calm = false): [number, number] | null {
  // kesilen kadraj takip hedefinin kendisidir (bakış payı ve dikey oran dahil): kesmeden sonra kadraj bir de kaymaz
  const [tx, ty] = followTarget(w, vw, vh, { x: cam.x, y: cam.y }, 0, calm)
  if (near > 0 && Math.abs(tx - cam.x) <= vw * near && Math.abs(ty - cam.y) <= vh * near) return null
  return clampCam(w, tx, ty, vw, vh)
}

/**
 * Derin inişte kadrajın genişlemesi: görüş alanı `vw * wide`, `vh * wide` olur. `stepCamera`dan önce çağrılır; yolcu ekranda durduğu
 * oranda kalsın diye kadrajın köşesi ve süzgeçleri yeni boya taşınır. `free` false: olağan boya döner. `calm` (azaltılmış hareket): yarı hızda; iniş yeri bilgi olduğu için kapanmaz.
 */
export function widen(w: World, cam: CamState, dt: number, vh: number, free = true, calm = false): number {
  const was = cam.wide ?? 1
  const want = free && !w.player.dead && !w.player.inv ? Math.max(1, Math.min(CAM.wideMax, ((cam.descent ?? 0) + CAM.wideRoom) / vh)) : 1
  if (want === 1 && was === 1) return 1
  let [k, v] = spring(was, cam.wideV ?? 0, want, dt, want > was ? CAM.wideOpen : CAM.wideShut)
  const pace = CAM.wideV * (calm ? 0.5 : 1)
  v = Math.max(-pace, Math.min(pace, v))
  k = Math.max(was - pace * dt, Math.min(was + pace * dt, k))
  if (want === 1 && k < 1.001) k = 1
  if (k <= 1 || k >= CAM.wideMax) v = 0
  k = Math.max(1, Math.min(CAM.wideMax, k))
  cam.wide = k
  cam.wideV = v
  const r = k / was
  const px = w.player.x + w.player.w / 2
  const py = w.player.y + w.player.h / 2
  cam.x = px - (px - cam.x) * r
  cam.y = py - (py - cam.y) * r
  if (cam.ftx !== undefined) cam.ftx = px - (px - cam.ftx) * r
  if (cam.fty !== undefined) cam.fty = py - (py - cam.fty) * r
  if (cam.lastTx !== undefined) cam.lastTx = px - (px - cam.lastTx) * r
  return k
}

/** Bir karelik kamera adımı: hedefi seçer, saate bağlı yay ile yaklaşır, sınıra çeker. `calm`: azaltılmış hareket. */
export function stepCamera(w: World, cam: CamState, dt: number, vw: number, vh: number, calm = false) {
  // kadraj sınır dışından başlarsa (ilk kare) önce sınıra: hız hesabı ve yay sınırın ötesindeki yerden kalkmasın
  ;[cam.x, cam.y] = clampCam(w, cam.x, cam.y, vw, vh, cam.below)
  // ölü bölge tutulan hedefe uygulanır (smoothness.md: kameraya değil hedefe); kameraya bağlıyken yay geri çekmiyor,
  // kadraj kalan hızıyla kayıyor ve sönüm kare süresine bağlı kalıyordu (19 Aralık 2026, inceleme)
  const boss = bossFrame(w, vw, vh, cam.bossTx ?? cam.x, dt, cam.pads)
  cam.bossTx = boss ? boss[0] : undefined
  cam.below = approach(cam.below ?? 0, boss && cam.pads ? padLift(w.boss!, vw, vh) : cam.padNear ? CAM.padLift * frameShape(vw, vh).short : 0, dt, CAM.boss)
  let [tx, ty] = boss ?? followTarget(w, vw, vh, cam, dt, calm)
  if (!boss && !calm) {
    // bulmaca ögesi yakındaysa kadraja yumuşakça girer
    const [dx, dy] = poiShift(w, tx, ty, vw, vh)
    cam.poiX = approach(cam.poiX ?? 0, dx, dt, 0.03)
    cam.poiY = approach(cam.poiY ?? 0, dy, dt, 0.03)
    tx += cam.poiX
    ty += cam.poiY
  }
  // nitroda (ve Hızlı Koşu kuralında) takip hızla orantılı hızlanır: gecikme aynı kalır, karakter ekranda kaymaz (dash'teki gibi).
  // Üs anlık değişir: yumuşatınca (denendi) dash bitişinde karakter ekranda 2 px geri çöküyordu
  // Dash'te takip hızlanmaz (29 Aralık 2026, kullanıcı: "kamera dash'te takip edilemeyecek kadar hızlı"): kadraj tek karede dash hızına
  // çıkmaz, yolcu ekranda ~17 px öne geçer, kadraj yumuşakça yetişir
  const n = w.player.nitro > 0 ? NITRO.speed : w.level.fastRun ? FAST_RUN.speed : 1
  const keep = boss ? CAM.boss : CAM.follow ** n
  // hedef önce bölüm sınırına çekilir: yay sınıra yavaşlayarak oturur (eskiden duvara 170-230 px/sn hızla çarpıp tek karede
  // duruyordu; her düşüşte bölümün dibinde "tık"; 19 Aralık 2026, kamera izi)
  ;[tx, ty] = clampCam(w, tx, ty, vw, vh, cam.below)
  // yatay takip birinci dereceden: dash'te karakter ekranda yerinde kalır (yay hızlanana dek öne kayıyor, dash
  // bitince aşıyordu); yatayda başlangıç ve duruş zaten bakış payı ve ölü bölgeyle yumuşak
  // boss dövüşünde yatay da yayla: boss yerin altına girince ya da ikisi kadraja sığmaz olunca hedef sıçrar, birinci derecede
  // kadrajın hızı tek karede 650 px/sn değişiyordu (kamera izi)
  // boss bitince yaydan birinci dereceye karışarak geçilir: eskiden dönüş karesinde hız tek karede 190-720 px/sn sıçrıyordu
  // ikinci tur: boss dışında da hedef kadrajdan çok uzaksa (yakın doğuş, bacaya giriş) yaya karışılır; birinci dereceden
  // yaklaşım uzak hedefe tek karede 700 px/sn hızla kalkıyordu (doğuşta 200 px/sn hız sıçraması)
  // Karışım yalnız hedef sıçrayınca (yakın doğuş, ışınlanma): hedefin bir karedeki yer değişimi koşunun yapabileceğinden
  // büyükse. Uzaklık eşiği (denendi) hızlı dönüşte de tetikleniyor, yay kadrajı yavaşlatınca uzaklık büyüyüp kendini
  // besliyor ve eşiği hangi karenin yakaladığına göre 30/60/120 Hz'de 17-20 px farklı yola sapıyordu
  const jump = !boss && cam.lastTx !== undefined && Math.abs(tx - cam.lastTx) > Math.max(vw * CAM.softGap, CAM.jumpV * dt)
  const tx0 = cam.lastTx ?? tx
  cam.lastTx = tx
  cam.bossMix = boss || jump ? 1 : Math.max(0, (cam.bossMix ?? 0) - dt / CAM.bossExit)
  // yayın hedefi de ön süzgeçten geçer: yakın doğuşta ve boss'un ışınlanmasında kadraj ivmesi sıçramaz
  cam.ftx = cam.ftx === undefined ? tx : approach(cam.ftx, tx, dt, CAM.preKeep)
  let x = jump ? approach(cam.x, tx, dt, keep) : approachRamp(cam.x, tx0, tx, dt, keep)
  if (cam.bossMix > 0) {
    const [xs, vs] = spring(cam.x, cam.vx ?? 0, cam.ftx, dt, boss ? keep : CAM.follow)
    const m = cam.bossMix * cam.bossMix * (3 - 2 * cam.bossMix)
    x += (xs - x) * m
    // yay tam karışımdayken kendi hızını taşır (ortalama hız taşınınca yay kare süresine bağlı kalıyordu)
    cam.vx = boss ? vs : vs * m + ((x - cam.x) / Math.max(1e-6, dt)) * (1 - m)
  } else cam.vx = (x - cam.x) / Math.max(1e-6, dt)
  // düşerken ve bandın dışında (bacada yükselirken) dikey takip yatay kadar çevik: kadraj karakterin gerisinde kalmaz.
  // Çeviklik sürekli karışır (eskiden iki oran arasında tek karede geçiyor, ivme sıçrıyordu)
  const fall = w.player.grounded ? 0 : Math.max(0, Math.min(1, (w.player.vy - PHYS.fallMax * 0.4) / (PHYS.fallMax * 0.2)))
  const agile = boss ? 0 : Math.max(fall, cam.drop ?? 0, Math.max(0, Math.min(1, ((cam.chase ?? 0) - 0.2) / 0.3)))
  // ön süzgeç: hedef bir anda değişince (iniş, suya giriş, kesilen bakış) kadrajın ivmesi sıçramaz (jerk sınırı); düşüşte çevik
  // hedef kare boyunca doğrusal ilerler sayılır (`approachRamp`, `springRamp`): kayan hedefte kadraj düşük Hz'de bir kare önde gitmez
  const fty0 = cam.fty ?? ty
  cam.fty = cam.fty === undefined ? ty : approach(cam.fty, ty, dt, CAM.preKeep ** (1 - agile) * CAM.preAgile ** agile)
  // hedefin hızına tavan: kadraj düşen yolcudan çok hızlı kaymaz (8 karoluk düşüşte 557 → 371 px/sn, ivme 8.800 → 2.000)
  const lim = Math.max(w.player.ride === RIDE.rail ? CAM.railV : CAM.chaseV, Math.abs(w.player.vy) * 1.1) * dt
  if (!boss) cam.fty = Math.max(fty0 - lim, Math.min(fty0 + lim, cam.fty))
  const [y, vy] = springRamp(cam.y, cam.vy ?? 0, fty0, cam.fty, dt, boss ? CAM.bossY : CAM.followY ** (1 - agile) * CAM.follow ** agile)
  const [cx, cy] = clampCam(w, x, y, vw, vh, cam.below)
  // sınıra dayanınca hız söner (kenarda birikip sonra fırlamasın)
  cam.vy = cy === y ? vy : 0
  cam.x = cx
  cam.y = cy
}

/**
 * Bölüm başının ilk kadrajı (render.ts setLevel): takip hedefinin kendisi, bölüm sınırına çekilmiş; ilk karede kadraj kaymaz.
 */
export function startCamera(w: World, vw: number, vh: number, calm = false): [number, number] {
  // ikinci tur: bölüm takip kadrajıyla açılır (bakış payı ve yürüyüş çizgisi dahil). Eskiden karakter ortada açılıyor, ilk
  // saniyede kadraj telefonda 60-90 px kayarak yerine oturuyordu
  return cutTarget(w, { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }, vw, vh, 0, calm) ?? clampCam(w, w.player.x - vw / 2, w.player.y - vh / 2, vw, vh)
}

/**
 * Paralaks katmanının arka tampondaki x'i (dünya pikseli): katman ekranda `-hd * f` kadar kayar ve ekran pikseline oturur
 * (tampon ekrana `hd - floor(hd)` kesriyle ötelenerek basıldığından o pay eklenir).
 */
export function layerShift(hd: number, f: number, scale: number): number {
  return Math.round(-hd * f * scale) / scale + (hd - Math.floor(hd))
}
