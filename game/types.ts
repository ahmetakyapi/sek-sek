import type { SporTuru } from './sports'

export const T = 16

export type CityKey = 'istanbul' | 'edirne' | 'kocaeli' | 'bursa' | 'canakkale' | 'izmir' | 'antalya' | 'ankara' | 'konya' | 'nevsehir' | 'adana' | 'gaziantep' | 'sanliurfa' | 'diyarbakir' | 'mardin' | 'malatya' | 'corum' | 'sinop' | 'ordu' | 'trabzon' | 'sivas' | 'van' | 'erzurum' | 'kayseri' | 'hatay' | 'eskisehir' | 'ardahan' | 'amasya' | 'mugla' | 'bayburt' | 'rize' | 'artvin' | 'kars' | 'agri' | 'giresun' | 'tokat' | 'denizli' | 'bitlis' | 'zonguldak' | 'mersin' | 'karabuk' | 'aydin' | 'balikesir' | 'elazig' | 'afyon' | 'bingol' | 'adiyaman' | 'kastamonu' | 'kutahya' | 'samsun' | 'isparta' | 'kahramanmaras' | 'manisa' | 'bolu' | 'erzincan' | 'tekirdag' | 'gumushane' | 'tunceli' | 'burdur' | 'aksaray' | 'hakkari' | 'sakarya' | 'usak' | 'nigde' | 'siirt' | 'kirklareli' | 'yozgat' | 'karaman' | 'batman' | 'bilecik' | 'cankiri' | 'igdir' | 'osmaniye' | 'duzce' | 'kirsehir' | 'mus' | 'kilis' | 'yalova' | 'bartin' | 'kirikkale' | 'sirnak' | 'atina' | 'roma' | 'paris' | 'amsterdam' | 'prag' | 'viyana' | 'barselona' | 'lizbon' | 'londra' | 'berlin' | 'venedik' | 'budapeste' | 'newyork' | 'meksiko' | 'havana' | 'rio' | 'buenosaires' | 'cusco' | 'tokyo' | 'kyoto' | 'seul' | 'pekin' | 'bangkok' | 'semerkant' | 'sanfrancisco' | 'jaipur' | 'hongkong' | 'chicago' | 'reykjavik' | 'neworleans' | 'singapur' | 'edinburgh' | 'honolulu' | 'kathmandu' | 'petra' | 'kopenhag' | 'dubrovnik' | 'sevilla' | 'krakov' | 'quebec' | 'cartagena' | 'valparaiso' | 'hanoi' | 'isfahan' | 'dubai' | 'floransa' | 'salzburg' | 'bergen' | 'porto' | 'montevideo' | 'oaxaca' | 'vancouver' | 'sanghay' | 'varanasi' | 'taipei' | 'stokholm' | 'bruksel' | 'zurih' | 'kito' | 'toronto' | 'lapaz' | 'osaka' | 'ulanbator' | 'manila' | 'siemreap' | 'pisa' | 'nurnberg' | 'cenevre' | 'houston' | 'uyuni' | 'nazca' | 'baku' | 'sian' | 'kanazawa' | 'dunhuang' | 'napoli' | 'dublin' | 'valensiya' | 'losangeles' | 'panama' | 'montreal' | 'chongqing' | 'yogyakarta' | 'tiflis' | 'kualalumpur' | 'oslo' | 'valletta' | 'bern' | 'karlovyvary' | 'guanajuato' | 'ushuaia' | 'sanjose' | 'agra' | 'harbin' | 'chiangmai' | 'selanik' | 'mostar' | 'brugge' | 'merida' | 'bogota' | 'albuquerque' | 'paro' | 'siraz' | 'mumbai' | 'nara'

export interface Fact {
  title: string
  text: string
}

/** eski sekiz kalıp: yalnız düzenleyicide yapılan haritaların insanları (`lib/customLevel.ts` NPC_LOOKS) */
export type StockLook = 'amca' | 'teyze' | 'usta' | 'genc' | 'coban' | 'ozan' | 'rehber' | 'zanaatkar'
/** şehir insanının görünüş kodu (cins, yaş, ten, iş, saç, renk): `game/folk.ts` */
export type FolkCode = `${'k' | 'e'}${'g' | 'o' | 'y'}${1 | 2 | 3 | 4 | 5 | 6}${string}`

export interface Npc {
  name: string
  look: StockLook | FolkCode
  text: string
}

/** yurt dışı defterleri (`game/levels.ts` WORLD_BOOKS); yeni defter buraya da yazılır */
export type BookId = 'avrupa' | 'amerika' | 'asya'

export interface LevelDef {
  id: string
  city: CityKey
  name: string
  /** il plaka kodu (Avrupa Defteri'nde ülkenin telefon kodu) */
  plate: number
  /** yurt dışı defteri (Türkiye defterlerinin sayımına, ilerlemesine ve modlarına girmez; `WORLD_BOOKS`) */
  book?: BookId
  /** yurt dışı defterinde şehrin ülkesi */
  country?: string
  subtitle: string
  difficulty: 'Kolay' | 'Orta' | 'Zor' | 'Çok Zor'
  /** collectible adı (tekil) */
  item: string
  intro: string
  facts: [Fact, Fact, Fact]
  /** gizli pulla açılan bonus sayfa */
  secret: Fact
  hints: string[]
  /** parantez içinde gösterilen yerel ad: Çorum (Çorumçe) */
  nickname?: string
  /** Gezgin’in yol defterindeki not (hikâye) */
  note: string
  /** haritadaki n karakterleri, soldan sağa */
  npcs: Npc[]
  /** madalya süreleri (saniye): altın, gümüş, bronz */
  medals: [number, number, number]
  /** düşünce ara sıra çıkan esprili satırlar */
  quips: string[]
  /** yatay rüzgâr ivmesi (px/s²); periyodik esintiyle çarpılır */
  wind?: number
  /** kapalı dikenli çukurlar zehirli suya döner (öldüren suyla aynı kural, yeşil ve köpüren çizilir) */
  poison?: boolean
  /**
   * İç mekân (Afyon'un termal oteli): tavanı olan sütunlarda gök yerine iç duvar çizilir (çini lambri, krem duvar, kemerli
   * pencere, lamba); tek yönlü tahtalar büfe masasıdır (üstünde yemek tepsileri), havuzların üstünde buhar tüter. Yalnız çizim.
   */
  indoor?: boolean
  /** Kaygan Dünya (zor mod): bütün zeminler buz gibi kayar */
  slippery?: boolean
  /** Çöken Dünya (zor mod): basılan her yüzey çatlak taş gibi çöker ve bir süre sonra geri gelir */
  crumbleAll?: boolean
  /** Ay Yerçekimi (zor mod): oyuncunun yerçekimi ve düşüş hızı azalır, atlayış yükselir ve süzülür */
  lowGravity?: boolean
  /** Kovalamaca: oyuncunun izini süren bir Kangal (World.chaser); yakalarsa düşülür */
  chaser?: boolean
  /** boss başka bir şehrin boss'u (Bölüm Düzenleyici: istenen boss seçilir); yoksa bölümün şehrininki */
  bossOf?: CityKey
  /** Co-op Boss Kapışması: arenaya ikinci boss (bu şehrin boss'u) arenanın öbür ucundan katılır; kapı ikisi de düşünce açılır */
  bossOf2?: CityKey
  /** Co-op Boss Kapışması ve Bölüm Düzenleyici zorluğu: boss'lar en az bu kademede, bu hız çarpanıyla ve `hp` kadar fazla canla
   *  dövüşür (kural aynı: işaret, saldırı, yorgunluk, bas) */
  bossBoost?: { tier: 1 | 2 | 3; speed: number; hp?: number }
  /** Sakin Gezi: düşüş sayılmaz ve bekletmez (kısa bir soluktan sonra son bayrakta doğulur); skor ve rekor yazılmaz */
  calm?: boolean
  /** Hikâye Gezisi: Sakin Gezi gibi (calm ile birlikte) ama şehir insanlarıyla konuşulur; hikâye ilerlemesi ayrı (save.story) */
  story?: boolean
  /** Ağır Yerçekimi (zor mod): yerçekimi daha güçlü (HEAVY.gravity): atlayış kısalır, düşüş hızlanır */
  heavy?: boolean
  /** Kısa Dash (zor mod): dash süresi kısalır (SHORT_DASH.time) */
  shortDash?: boolean
  /** Kanatlı (yetenek kuralı): kanat halkasının havada zıplaması her havada bir kez açık (Player.airJump) */
  wingAlways?: boolean
  /** Özel parkurda iki iniş arasında dash hakkını yenileyen bir hava adımı (step) veya bir ek dash (echo). */
  power?: 'step' | 'echo'
  /** Hızlı Koşu (yetenek kuralı): oyuncunun koşu hızı FAST_RUN.speed katı; dünya normal hızda */
  fastRun?: boolean
  /** Süzülüş (yetenek kuralı): havada zıplama basılıyken kısa yükseliş ve yavaş süzülüş (GLIDE; yerde dolar) */
  glide?: boolean
  /** Af Yok (zor mod): kenardan sonra zıplama payı (coyote) yok, zıplama tamponu çok kısa (NO_MERCY) */
  noMercy?: boolean
  /** Fırtına (zor mod): rüzgâr (wind) birkaç saniyede bir yön değiştirir: önce arkadan, sonra karşıdan eser */
  storm?: boolean
  /** final eklenince hesaplanır: finalin ipuçları ve kişileri listelerde nereden başlıyor */
  finaleAt?: { hint: number; npc: number }
  /** column where each road part after the first starts (terrain looks change per part; see `PART_LOOKS` in terrainDraw.ts) */
  parts?: number[]
  map: string[]
}

export interface Input {
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  jump: boolean
  jumpPressed: boolean
  dashPressed: boolean
  /** bu okumada yeni basılan yön (yalnız gerçek girdi yazar; çözücü ve botlar vermez): dash az önce başladıysa yönünü düzeltir */
  aim?: [number, number]
}

export const emptyInput = (): Input => ({
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  jumpPressed: false,
  dashPressed: false,
})

export type GameEvent =
  | { type: 'jump' }
  | { type: 'walljump' }
  /** flow chain grew to `n` ≥ 2 (tier: 0 none, 1 at 3, 2 at 5, 3 at 8+) */
  | { type: 'flow'; n: number; kind: string; tier: 0 | 1 | 2 | 3 }
  | { type: 'grab' }
  | { type: 'swim' }
  | { type: 'dash' }
  | { type: 'land' }
  | { type: 'death'; x: number; y: number }
  | { type: 'respawn' }
  /** derin suda nefes azalıyor: kalan saniye (3, 2, 1) */
  | { type: 'breath'; left: number }
  /** derin suda nefes bitti */
  | { type: 'drown' }
  | { type: 'checkpoint'; index: number }
  | { type: 'collect'; index: number }
  | { type: 'spring' }
  | { type: 'stomp'; x: number; y: number }
  | { type: 'crumble' }
  | { type: 'shoot' }
  /** boss atışı yere düştü (yalnız çizim ve ses): toz */
  | { type: 'thud'; x: number; y: number }
  | { type: 'complete' }
  | { type: 'crystal' }
  | { type: 'nitro' }
  /** ışınlanma kapısından geçildi: girilen yer (x, y) ve varılan yer (tx, ty), gövde ortası; partner: co-op'ta eş mi */
  | { type: 'portal'; x: number; y: number; tx: number; ty: number; partner: boolean }
  /** Tüy ve kanat etkilerinin sahibi. İki oyuncu aynı adımda ayrı güçler alabilir. */
  | { type: 'feather'; x: number; y: number; partner: boolean }
  | { type: 'wing'; x: number; y: number; partner: boolean }
  | { type: 'wingJump'; x: number; y: number; partner: boolean }
  | { type: 'realm'; x: number; y: number; realm: 0 | 1; blocked: boolean }
  /** uçuşun bitmesine az kaldı */
  | { type: 'flyWarn' }
  /** hazine sandığı anahtarla açıldı: gizli köprü taşları belirir */
  | { type: 'chest'; x: number; y: number }
  | { type: 'beat' }
  /** binilen araca binildi: kanal teknesinin düdüğü ya da tramvayın çanı; araç az sonra kalkar */
  | { type: 'boat'; x: number; y: number }
  | { type: 'tram'; x: number; y: number }
  /** açılır köprü birazdan kalkacak: zil (sarı ışığı render çizer) */
  | { type: 'bridgeBell' }
  /** açılır köprü kalktı ya da indi (yakındaysa): tahta gıcırtısı yerine yumuşak bir tok ses */
  | { type: 'bridgeMove' }
  /** saat dişlisi birazdan dönecek (yakındaysa): saat çarkının iki kısık tik-taku ve göbekteki küçük zil */
  | { type: 'gearTick' }
  /** vals pisti ölçü sonunda yön değiştirecek (yakındaysa): üçüncü vuruşta iki yumuşak çan */
  | { type: 'waltzTurn' }
  /** yangın merdiveni inmek ya da toplanmak üzere: demirin kısa tıngırtısı (uyarı) */
  | { type: 'ladderRattle' }
  /** yangın merdiveni iniyor: kayan demirin yumuşak, kademeli çınlaması */
  | { type: 'ladderDrop' }
  /** bambu yayı doldu, gerildi: birazdan kendiliğinden fırlatacak (uyarı): kuru bambunun kısa gıcırtısı */
  | { type: 'bambooCreak'; x: number; y: number }
  /** bambu yayı fırlattı (power: eğilme 0..1): yaprak hışırtısı ve tok bir "vınn" */
  | { type: 'bambooFling'; x: number; y: number; power: number }
  /** uçurtmaya tutunuldu, uçurtma yola çıkıyor: kumaşın rüzgârla dolup pırpırlaması */
  | { type: 'kiteFlap'; x: number; y: number }
  /** funicular boarded, the departure count starts: two soft brass bell strokes */
  | { type: 'funiBell'; x: number; y: number }
  /** funicular leaves: a low, soft cable hum rising briefly */
  | { type: 'funiGo'; x: number; y: number }
  /** grabbed a swinging rope handle: a short rope rustle and one soft chime */
  | { type: 'swingGrab'; x: number; y: number }
  /** a beam mirror turned under a landing: a soft glassy click */
  | { type: 'beamTurn'; x: number; y: number }
  /** a receiver caught the beam: its gates open (a warm rising chime) */
  | { type: 'beamOn'; x: number; y: number }
  /** a receiver lost the beam: its gates close (a falling chime) */
  | { type: 'beamOff'; x: number; y: number }
  /** a seesaw tipped (hard: a heavy landing threw someone) */
  | { type: 'seesaw'; x: number; y: number; hard: boolean }
  /** weight stands on a high seesaw half: the plank starts to creak (soft tip in SEESAW.creak s) */
  | { type: 'seesawCreak'; x: number; y: number }
  /** nöbet taşları yer değiştirdi (yakında nöbet taşı varken; b: şimdi B takımı katı): sık çalan, çok kısık tahta tıkırtısı */
  | { type: 'guardFlip'; b: boolean }
  /** çan çaldı: doğru sırada (again false) ya da zaten yanan çan (again true); kind: kimliği (notası) */
  | { type: 'chimeHit'; x: number; y: number; kind: number; again: boolean }
  /** sırası olmayan çana dokunuldu: dizi sıfırlandı (kısık tık) */
  | { type: 'chimeWrong'; x: number; y: number }
  /** dizi tamamlandı: çan kapısı açıldı (x, y: kapının ortası) */
  | { type: 'chimeOpen'; x: number; y: number }
  /** terazinin yüklü kefesi yolunun sonuna yaklaştı (zincir gıcırdar) / sonuna vardı (SCALE) */
  | { type: 'scaleCreak'; x: number; y: number }
  | { type: 'scaleStop'; x: number; y: number }
  /** yakındaki nefes bacası BREATH.warn sn sonra kapanacak / şimdi açıldı */
  | { type: 'stateGate'; kind: 'flip' | 'size' | 'red' | 'blue'; x: number; y: number; on: boolean; blocked: boolean }
  | { type: 'echoPress'; x: number; y: number }
  | { type: 'echoGate'; open: boolean; x: number; y: number }
  | { type: 'timeStop'; x: number; y: number }
  | { type: 'timeWarn' }
  | { type: 'timeGo' }
  | { type: 'memory'; real: boolean; x: number; y: number }
  /** halat köprü çözülmeye başladı (basılan uç) / bir kalas koptu */
  | { type: 'ropeCreak'; x: number; y: number }
  | { type: 'ropeSnap'; x: number; y: number }
  /** jimnastik çubuğuna tutunuldu / çubuktan fırlandı */
  | { type: 'barGrab'; x: number; y: number }
  | { type: 'barLaunch'; x: number; y: number }
  /** vana çevrildi (up: havuz doluyor) */
  | { type: 'valve'; x: number; y: number; up: boolean }
  /** sütun çatırdadı / yattı (rest: kalıcı köprü oldu) / geri doğruluyor */
  | { type: 'pillarCrack'; x: number; y: number }
  | { type: 'pillarFall'; x: number; y: number; rest: boolean }
  | { type: 'pillarBack'; x: number; y: number }
  /** vuruldu ama önünde taş var, devrilemedi; `other`: öbür yandan vurulsa köprü olur */
  | { type: 'pillarStuck'; x: number; y: number; other: boolean }
  /** spor sınavı (sports.ts): top alındı, sektirildi, atıldı, yere/duvara değdi, çembere/panoya değdi, sayı (left: kalan hedef), kapı açıldı */
  | { type: 'ballPick'; x: number; y: number }
  | { type: 'ballDribble'; x: number; y: number }
  | { type: 'ballThrow'; x: number; y: number; tur: SporTuru }
  | { type: 'ballBounce'; x: number; y: number; power: number }
  | { type: 'ballRim'; x: number; y: number }
  /** carried over the throwing line: the ball goes home */
  | { type: 'ballFoul'; x: number; y: number }
  | { type: 'ballScore'; x: number; y: number; left: number; tur: SporTuru }
  /** masa tenisi: robot servis attı, top masaya ya da yere değdi; sek sek: sıradaki kareye basıldı, tur bozuldu */
  | { type: 'serve'; x: number; y: number }
  | { type: 'tableTick'; x: number; y: number }
  | { type: 'sekStep'; x: number; y: number; step: number }
  | { type: 'sekFoul'; x: number; y: number; why: 'denge' | 'zemin' | 'tas' | 'kare' }
  | { type: 'sportDone'; x: number; y: number }
  /** on şehrin mekanikleri (wonders.ts); n: yeni renk, rüzgârın ya da bloğun yönü */
  | { type: 'harika'; kind: import('./wonders').HarikaKind; x: number; y: number; n: number }
  /** on şehrin mekanikleri (marvels.ts); n: okun yönü, yapışılan yüz, açılan (1) ya da kapanan (0) dekor kapısı */
  | { type: 'marvel'; kind: import('./marvels').MarvelKind; x: number; y: number; n: number }
  | { type: 'breathIn' }
  | { type: 'breathOut' }
  | { type: 'freeze' }
  | { type: 'thaw' }
  | { type: 'shriek'; x: number; y: number }
  | { type: 'sink'; x: number; y: number }
  /** şelaleye girildi: su sıçrar */
  | { type: 'splash'; x: number; y: number }
  /** yüzülen suya dalındı (yalnız çizim ve ses): yüzeyde halka dalga */
  | { type: 'dip'; x: number; y: number }
  | { type: 'perfect' }
  | { type: 'key' }
  | { type: 'stamp' }
  /** saklı nazar boncuğu bulundu */
  | { type: 'charm' }
  | { type: 'switch' }
  /** meydan kapısından finale geçildi */
  | { type: 'warp' }
  | { type: 'bossWake'; x: number; y: number }
  /** boss yere/duvara vurdu */
  | { type: 'bossSlam'; x: number; y: number }
  | { type: 'bossHit'; x: number; y: number; hp: number }
  /** boss öfkelendi (kademe 2-3, son canlar): bir an titrer, sonra hamleleri arası kısalır */
  | { type: 'bossRage'; x: number; y: number }
  | { type: 'bossDown'; x: number; y: number }
  /** yeni hamlelerin ve öfke evresinin genel efektleri (18 Aralık 2026) */
  | { type: 'bossFx'; what: 'shieldUp' | 'shieldBreak' | 'summon' | 'summonKick' | 'summonHit' | 'quake' | 'vanish' | 'appear' | 'fury' | 'lunge' | 'pull' | 'swipe' | 'crush' | 'decoy' | 'decoyPop' | 'squeeze' | 'skip' | 'shadow' | 'snare' | 'snared' | 'rally' | 'rallyBack' | 'warnLow' | 'warnHigh'; x: number; y: number }
  /** gelgit birazdan değişecek: su yükselecek ya da çekilecek */
  | { type: 'tideUp' }
  | { type: 'tideDown' }
  /** Kovalamaca: Kangal yaklaştı (yetişmesine az kaldı) */
  | { type: 'growl' }
  /** Kovalamaca: Kangal yetişti */
  | { type: 'bite'; x: number; y: number }
  /** a turret arrow took the player (the death line names it) */
  | { type: 'shot'; x: number; y: number }
  /** co-op: biri ötekinin omzundan sekti */
  | { type: 'shoulder'; x: number; y: number; /** seken eş mi (2. oyuncu) */ partner: boolean; /** alttaki de zıpladı: fırlatma */ thrown?: boolean }
  /** co-op: düşen eş kurtarıldı (partner: kurtarılan 2. oyuncu mu) */
  | { type: 'rescue'; x: number; y: number; partner: boolean }
  /** co-op: biri işaret verdi (who: 0 birinci, 1 ikinci oyuncu) */
  | { type: 'ping'; kind: 'here' | 'wait' | 'danger' | 'nice'; who: 0 | 1 }
  /** dost bir hayvanı sevdin */
  | { type: 'pet'; x: number; y: number }

/** şehrin vakti (oyuncu seçer, yalnız görünüş): gündüz, gün batımı, gece */
export type Vakit = 'gunduz' | 'aksam' | 'gece'
export const VAKITLER: readonly Vakit[] = ['gunduz', 'aksam', 'gece']
