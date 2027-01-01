/**
 * Elle çizilmiş görünümlü zemin ve duvarlar: ekran çözünürlüğünde, vektör çizgilerle.
 *
 * Katı karolar tek kütle gibi boyanır: şehrin malzemesine göre taş örgüsü (tuğla, kesme taş,
 * kiklop, tüf katmanı, toprak, kar altı kaya), titrek mürekkep dış hat, üstte şehrin örtüsü
 * (taş silme, çimen, kar), derine indikçe koyulaşan gölge ve çıkıntı altlarına tarama.
 * Tahta iskeleler, dikenler ve buz da aynı dille çizilir.
 *
 * Dünya parça parça (CHUNK karo genişliğinde) önbelleğe çizilir; yalnız görünen parçalar bellekte
 * durur. Her karonun rastgeleliği konumundan türetilir: parça sınırlarında doku kesilmez.
 */
import { CITY } from './art'
import { loadArt } from './paintings'
import { cb, cbc, cbSpike } from './colorBlind'
import { wallRuns, type WallRun } from './interiors'
import { BEAM_LAMP, BREATH_L, BREATH_R, BLOCK_A, BLOCK_B, BRIDGE, CHIME_GATE, CRUMBLE, DRAWBRIDGE, ECHO_GATE, LADDER, MEM_FAKE, MOUSE_HOLE, REALM_SHADE, REALM_SUN, EMPTY, FAKE, FROST, ICE, ONEWAY, SOLID, SPIKE_DOWN, SPIKE_UP, SWIM, TURRET, WATER, WATERFALL, WET, type World } from './sim'
import { SLACK } from './contraptions'
import { SPORT_GATE } from './sports'
import { MARVEL } from './marvels'
import { PAINT_WALL, TWIN_GATE } from './wonders'
import { T, type CityKey } from './types'
import { drawAccent, drawProp, drawWall, hash01, kitOf, siteAt, wallAt, type Ink, type PartProps } from './terrainProps'

type Ctx = CanvasRenderingContext2D
const INK = '#241824'
const CHUNK = 8
/** parça bu kadar satırlık hücrelere bölünür; her hücre kendi küçük tuvali (açması ucuz, çizimi ~1-3 ms) */
const BAND = 2
/** her karede ileriki hücreleri hazırlamaya ayrılan süre (ms): 240 Hz'de bile kare bütçesinin altında */
const WARM_MS = 1.5
/** görünenin iki yanında hazır tutulan parça, altında ve üstünde hazır tutulan hücre sırası */
const AHEAD = 2
const VAHEAD = 2
/** kare başına bu kadar dünya pikselinden az kayan kadraj sakin sayılır */
const CALM_STEP = 4
/** haritanın altına sürdürülen satır: dikey ekranda kamera haritanın altını da gösterir, zemin orada düz bir banda dönmesin */
const BELOW = 16

/**
 * marble: damarlı iri mermer blok; mossy: yosun tutmuş orman kayası; canyon: dikey çatlaklı kanyon tabakası;
 * sand: kıyı kumtaşı (yumuşak tabakalar, çapraz katman, rüzgârın oyduğu petek oyuklar); schist: ince yapraklı koyu şist
 * (eğik yapraklanma, gümüşi damar, yosun); karst: yağmurun yivlediği yuvarlak kenarlı kalker blok; granite: iri, yuvarlanmış,
 * benekli (mika ve feldispat) granit blok
 */
type Material = 'brick' | 'ashlar' | 'cyclop' | 'strata' | 'earth' | 'rock' | 'coal' | 'quadratum' | 'marble' | 'mossy' | 'canyon' | 'sand' | 'schist' | 'karst' | 'granite'
/** merlon: taş silmenin altında mazgallı burç dişleri; cini: taş silmenin altında çini şerit; calcada: taş silmenin altında siyah-beyaz
 *  Portekiz mozaiği (calçada) şeridi (yürünen yüz düz kalır, salt görünüş); dry: yazın sararmış kuru ot; pflaster: taş silmenin altında
 *  Berlin kaldırımının yelpaze (Segmentbogen) dizili küçük granit küp taşları; zsolnay: taş silmenin altında Zsolnay'ın baklava
 *  desenli sırlı çini şeridi (yeşil, altın, kiremit); rivet: taş silmenin altında perçinli çelik kiriş (Chicago, L treni); jade: taş silmenin
 *  altında yeşil sırlı çini kuşak (Hong Kong); geo: kerb over dark varnished pebbles parted by one pale drawn line (Nazca);
 *  salt: thick white crust of salt polygons hanging over the edge (Uyuni); aguayo: a woven striped runner hanging under the kerb (Uyuni);
 *  dune: loose sand lying over the edge (Dunhuang);
 *  mud: dried grey crust, curling plates and a few drips (Baku); brass: polished band with a brass strip (Houston's tunnels); thunder: black stone band inlaid with a bronze thunder meander (Xi'an) */
type Cap = 'stone' | 'grass' | 'snow' | 'merlon' | 'cini' | 'calcada' | 'dry' | 'pflaster' | 'zsolnay' | 'dancheong' | 'sakura' | 'tamagaki' | 'rivet' | 'jade' | 'geo' | 'salt' | 'aguayo' | 'thunder' | 'brass' | 'mud' | 'dune'
/** katman katman çizilen malzemeler (geri kalanı taş örgüsü) */
type Layered = 'strata' | 'earth' | 'coal' | 'canyon' | 'sand'
const layered = (m: Material): m is Layered => m === 'strata' || m === 'earth' || m === 'coal' || m === 'canyon' || m === 'sand'
/** zeminin renkleri (şehir paletinin zemin alanları; bölgesel görünüş kendi paletini taşır) */
type Pal = { tile: string; tileLight: string; tileDark: string; tileTop: string }
/** built surfaces laid over the body: rust / panel = riveted hull sheets, old or clean; tile = small pool tiles; box = stacked shipping boxes;
 *  pier = boards between round piles; frame = half-timbering; blocks = giant toy bricks; truss = orbital lattice girder; books = shelves of tiny spines; glyph = figures scratched into rock; glass = leaning panes lit by fire;
 *  twist = laminated posts wound like a rope; fish = slatted fish boxes under ice; lattice = Higashi Chaya fronts; namako = castle plaster over stone;
 *  komo = earth wall in winter straw mats; dojo = dark temple boards with blind doors; cast = smooth concrete;
 *  rammed = tamped earth beds; yardang = wind-fluted rock; dune = slip faces of sand; fresco = red posts and faded panels; scrolls = racks of scrolls;
 *  coffer = painted ceiling (Dunhuang);
 *  net = Roman lozenge masonry between brick courses (Pompeii); doors = Georgian front doors in the brick (Dublin); citrus = crates of
 *  oranges, papier = glued and half-painted newspaper, shards = white broken-tile mosaic (Valencia); lock = lock chamber wall with ladder
 *  recesses and draught marks (Panama); lace = carved balcony fronts (Tbilisi);
 *  mural = sprayed colour over smooth concrete, court = padded purple panels with gold piping, fossil = bones in tar (Los Angeles);
 *  boards = rink dashers with coloured bands (Montreal); spice = shelves of jars and strung chillies (Chongqing); batik = printed cloth
 *  squares, relief = carved niches in rows (Yogyakarta, Dazu); lanes = varnished lane boards with arrows, steps = painted risers,
 *  peranakan = small flowered glazed tiles (Kuala Lumpur) */
type FairSheet = 'mural' | 'court' | 'fossil' | 'boards' | 'spice' | 'batik' | 'relief' | 'lanes' | 'steps' | 'peranakan'
/** logs = notched log walls (Oslo), balcony = closed coloured balconies (Valletta), arcade = lamp-lit arches under geranium windows, gears = clockwork
 *  (Bern), crystal = shelves of cut glass (Karlovy Vary) */
type KeepSheet = 'logs' | 'balcony' | 'arcade' | 'gears' | 'crystal'
/** inlay = marble with stone flowers and pierced screens, plinth = white marble with a net of rose stars, sheesh = mirror mosaic (Agra); ward = old prison gallery, bands = lighthouse limewash
 *  (Ushuaia); sawn = river ice blocks, glowice = lamp-lit ice bricks (Harbin); weave = hill textiles, parasol = drying umbrellas, stencil = gold on
 *  red lacquer (Chiang Mai) */
type WonderSheet = 'inlay' | 'plinth' | 'sheesh' | 'ward' | 'bands' | 'sawn' | 'glowice' | 'weave' | 'parasol' | 'stencil'
type Sheet = FairSheet | KeepSheet | WonderSheet |'net' | 'doors' | 'citrus' | 'papier' | 'shards' | 'lock' | 'lace' |'rust' | 'panel' | 'tile' | 'box' | 'truss' | 'books' | 'glyph' | 'glass' | 'pier' | 'frame' | 'blocks' | 'twist' | 'fish' | 'lattice' | 'namako' | 'komo' | 'dojo' | 'cast' | 'rammed' | 'yardang' | 'dune' | 'fresco' | 'scrolls' | 'coffer'
type Look = { mat: Material; cap: Cap; sheet?: Sheet }

// Toprak, kireçtaşı, ceviz ve yosun aynı görselde. Bir kez çözülür, yalnız kullanılan yüzeyler hazırlanır.
let surface: ReturnType<typeof loadArt> = null
export function loadSurfaces() {
  if (!surface || (!surface.ready && surface.image.complete && !surface.image.naturalWidth)) surface = loadArt('textures')
}

/** A city's own ground identity (stone kind, cover, palette): for the look-similarity audit (`scripts/audit-looks.ts`, `tests/groundLooks.test.ts`). */
export function groundLook(city: CityKey): { mat: Material; cap: Cap; pal: Pal } {
  return { ...LOOK[city], pal: CITY[city] }
}

/** Surface cover of a city's ground (grass, snow, dry grass, stone...): the renderer tints run dust and kicked blades from it. */
export function groundCap(city: CityKey): Look['cap'] {
  return LOOK[city].cap
}

const patterns: (CanvasPattern | null | undefined)[] = []

/** Tarayıcı grafik belleğini boşaltınca (GPU sıfırlanması) önceden çizilmiş desenler boş kalır: hepsi yeniden kurulsun. */
export function dropTerrainCaches() {
  patterns.length = 0
  GRAINS.clear()
  SCRATCH = WASH = null
}
function materialPattern(c: Ctx, mat: Material | 'wood') {
  if (!surface?.ready) return null
  const i = mat === 'wood' ? 2 : mat === 'mossy' || mat === 'earth' ? 3 : mat === 'brick' || mat === 'canyon' ? 0 : 1
  const hit = patterns[i]
  if (hit !== undefined) return hit
  // Dört yansıma aynı kenarı paylaşır. Ölçek dünyaya bağlı, parça sınırlarında dikiş yok.
  const tile = document.createElement('canvas')
  const side = 224
  tile.width = tile.height = side * 2
  const g = tile.getContext('2d')!
  const img = surface.image
  const n = img.naturalWidth / 2
  g.globalAlpha = [0.23, 0.20, 0.54, 0.28][i]
  for (const dx of [1, -1]) for (const dy of [1, -1]) {
    g.setTransform(dx, 0, 0, dy, side, side)
    g.drawImage(img, (i % 2) * n + 4, (i >> 1) * n + 4, n - 8, n - 8, 0, 0, side, side)
  }
  const pattern = c.createPattern(tile, 'repeat')
  pattern?.setTransform(new DOMMatrix().scale(0.37, i === 2 ? 0.11 : 0.37))
  return patterns[i] = pattern
}

const LOOK: Record<CityKey, Look> = {
  istanbul: { mat: 'brick', cap: 'stone' },
  kocaeli: { mat: 'brick', cap: 'grass' },
  // Çanakkale: Kilitbahir ve Çimenlik'in mazgallı burcu (izmir ile aynı taş silmeydi)
  canakkale: { mat: 'ashlar', cap: 'merlon' },
  edirne: { mat: 'ashlar', cap: 'grass' },
  bursa: { mat: 'cyclop', cap: 'grass' },
  // Antalya: Düden'in yağmurun yivlediği travertenli kalkeri (nevşehir ile aynı tüf tabakasıydı)
  antalya: { mat: 'karst', cap: 'stone' },
  // Şanlıurfa: Urfa taşı, balık peteği oyuklu yumuşak sarı kumtaşı (kesme taş mardin ile aynı duruyordu)
  sanliurfa: { mat: 'sand', cap: 'stone' },
  van: { mat: 'rock', cap: 'stone' },
  erzurum: { mat: 'rock', cap: 'snow' },
  kayseri: { mat: 'cyclop', cap: 'stone' },
  // Hatay: Antakya mozaiğinin çini şeridi (gaziantep ve çanakkale ile aynı kesme taş ve taş silmeydi)
  hatay: { mat: 'ashlar', cap: 'cini' },
  eskisehir: { mat: 'brick', cap: 'grass' },
  sinop: { mat: 'cyclop', cap: 'grass' },
  diyarbakir: { mat: 'ashlar', cap: 'stone' },
  izmir: { mat: 'ashlar', cap: 'stone' },
  // Ankara: Anıtkabir'in ve Hisar'ın iri, düzgün kesilmiş sıra sıra blokları (bitlis ile aynı kesme taştı)
  ankara: { mat: 'quadratum', cap: 'stone' },
  konya: { mat: 'ashlar', cap: 'stone' },
  nevsehir: { mat: 'strata', cap: 'stone' },
  // Adana: Seyhan kıyısının kiremit rengi tuğlası (gaziantep ve hatay ile aynı kesme taştı)
  adana: { mat: 'brick', cap: 'stone' },
  gaziantep: { mat: 'ashlar', cap: 'stone' },
  mardin: { mat: 'ashlar', cap: 'stone' },
  malatya: { mat: 'earth', cap: 'grass' },
  corum: { mat: 'cyclop', cap: 'stone' },
  ordu: { mat: 'earth', cap: 'grass' },
  trabzon: { mat: 'granite', cap: 'grass' },
  // Sivas: dünyanın sayılı alçı karstı, yivli ak-kirli taş (erzurum ile aynı karlı kayaydı)
  sivas: { mat: 'karst', cap: 'snow' },
  ardahan: { mat: 'rock', cap: 'snow' },
  amasya: { mat: 'rock', cap: 'stone' },
  mugla: { mat: 'ashlar', cap: 'stone' },
  rize: { mat: 'rock', cap: 'grass' },
  artvin: { mat: 'rock', cap: 'grass' },
  kars: { mat: 'ashlar', cap: 'snow' },
  bitlis: { mat: 'ashlar', cap: 'stone' },
  agri: { mat: 'rock', cap: 'snow' },
  giresun: { mat: 'cyclop', cap: 'grass' },
  tokat: { mat: 'brick', cap: 'stone' },
  // Pamukkale: katman katman traverten, üstü bembeyaz kabuk
  denizli: { mat: 'strata', cap: 'snow' },
  // Kara Elmas: koyu şeyl tabakaları arasında parıltılı kömür damarları, üstü Karadeniz yamacının çimeni
  zonguldak: { mat: 'coal', cap: 'grass' },
  // Akdeniz kıyısı: güneşte sararmış kumtaşı katmanları, üstü taş silme
  mersin: { mat: 'strata', cap: 'stone' },
  // Demir çelik şehri: koyu tuğla örgü, üstü Küre ormanının çimeni
  karabuk: { mat: 'brick', cap: 'grass' },
  // Efes: iri kesme mermer bloklar, üstü taş silme
  aydin: { mat: 'ashlar', cap: 'stone' },
  balikesir: { mat: 'rock', cap: 'grass' },
  elazig: { mat: 'ashlar', cap: 'snow' },
  afyon: { mat: 'rock', cap: 'stone' },
  bingol: { mat: 'rock', cap: 'grass' },
  // Nemrut ve Perre: güneşte ısınmış katman katman kireçtaşı, üstü Fırat vadisinin kuru çimeni
  adiyaman: { mat: 'strata', cap: 'grass' },
  // Kastamonu Kalesi: iri, düzensiz kale taşı örgüsü, üstü Ilgaz ormanının çimeni
  kastamonu: { mat: 'cyclop', cap: 'grass' },
  bayburt: { mat: 'rock', cap: 'snow' },
  // Kütahya: bal beji kesme taş, taş silmenin altında firuze-kobalt çini şerit (lale benekli)
  kutahya: { mat: 'ashlar', cap: 'cini' },
  // Samsun limanı: ıslak, serin gri kesme liman taşı, üstü taş silme
  samsun: { mat: 'ashlar', cap: 'stone' },
  // Isparta: gül bahçelerinin altında katman katman ılık kireçtaşı, üstü bahçe çimeni
  isparta: { mat: 'strata', cap: 'grass' },
  // Kahramanmaraş Kalesi: krem kesme kale taşı, sıra sıra; üstü taş silme
  kahramanmaras: { mat: 'quadratum', cap: 'stone' },
  // Manisa: Sardes ve Spil'in sıcak krem mermeri, ince damarlı iri bloklar; üstü yazın sararmış kuru ot
  manisa: { mat: 'marble', cap: 'dry' },
  // Bolu: Yedigöller ormanının yosun tutmuş koyu kayası, üstü kış karı
  bolu: { mat: 'mossy', cap: 'snow' },
  // Erzincan: Kemaliye kanyonunun dikey çatlaklı kızıl tabakaları, üstü kuru bozkır otu
  erzincan: { mat: 'canyon', cap: 'dry' },
  // Tekirdağ: Marmara kıyısının güneşte ısınmış kumtaşı yarları, petek oyuklu; üstü bağ yamacının çimeni
  tekirdag: { mat: 'sand', cap: 'grass' },
  // Gümüşhane: maden ocaklarının koyu şisti, yer yer gümüşi damar ve yosun; üstü Zigana'nın karı
  gumushane: { mat: 'schist', cap: 'snow' },
  // Tunceli: Munzur kanyonunun gri-bej kalkeri, yağmurun yivlediği yuvarlak bloklar; üstü vadinin çimeni
  tunceli: { mat: 'karst', cap: 'grass' },
  // Burdur: Sagalassos'un krem-beyaz mermeri, damarlı iri bloklar; üstü göl kıyısının çimeni
  burdur: { mat: 'marble', cap: 'grass' },
  // Aksaray: Ihlara'nın bej-pembe volkanik tüfü, dikey çatlaklı kanyon tabakaları; üstü vadinin çimeni
  aksaray: { mat: 'canyon', cap: 'grass' },
  // Hakkari: Cilo eteğinin koyu menekşe-gri şisti, eğik yapraklı; üstü Berçelan yaylasının çimeni
  hakkari: { mat: 'schist', cap: 'grass' },
  // Sakarya: Beşköprü'nün ve longoz kıyısının yosun tutmuş ılık kireçtaşı; üstü nemli bahar çimeni
  sakarya: { mat: 'mossy', cap: 'grass' },
  // Uşak: Ulubey Kanyonu'nun pembe-krem katman katman kireçtaşı; üstü yaylanın kuru otu
  usak: { mat: 'strata', cap: 'dry' },
  // Niğde: Aladağlar'ın yuvarlak kenarlı ılık gri kalkeri; üstü dağın ilk karı
  nigde: { mat: 'karst', cap: 'snow' },
  // Siirt: Botan yarlarının bakır-kızıl kumtaşı, rüzgârın oyduğu petekler; üstü fıstık yamacının kuru otu
  siirt: { mat: 'sand', cap: 'dry' },
  // Kırklareli: Yıldız Dağları kayın ormanının yosun tutmuş kireçtaşı; üstü longoz kıyısının nemli çimeni
  kirklareli: { mat: 'mossy', cap: 'grass' },
  // Yozgat: Kerkenes surlarının iri, yuvarlanmış, benekli granit blokları; üstü bozkırın kuru otu
  yozgat: { mat: 'granite', cap: 'dry' },
  // Karaman: Taşkale'nin dikey çatlaklı ılık tüf tabakaları; üstü ovanın kuru otu
  karaman: { mat: 'canyon', cap: 'dry' },
  // Batman: Hasankeyf'in yağmurun yivlediği bal rengi kireçtaşı; üstü Raman yamacının kuru otu
  batman: { mat: 'karst', cap: 'dry' },
  // Bilecik: Sakarya vadisinin ılık krem-bej tabakalı kalkeri; üstü ayva bahçelerinin bahar çimeni
  bilecik: { mat: 'strata', cap: 'grass' },
  // Çankırı: Ilgaz eteğinin ılık gri dağ kayası; üstü dağın karı
  cankiri: { mat: 'rock', cap: 'snow' },
  // Iğdır: ovanın kızıl-kahve volkanik toprağı, kat kat; üstü kayısı bahçesinin çimeni
  igdir: { mat: 'earth', cap: 'grass' },
  // Osmaniye: Toros'un yağmurun yivlediği krem kalkeri; üstü çam ormanının çimeni
  osmaniye: { mat: 'schist', cap: 'grass' },
  // Düzce: yağmurun yıkadığı, yosun tutmuş Karadeniz orman kayası; üstü fındık bahçesinin parlak çimeni
  duzce: { mat: 'earth', cap: 'grass' },
  // Kırşehir: bozkırın ılık okra toprağı, kat kat; üstü hasat edilmiş tarlanın kuru otu
  kirsehir: { mat: 'earth', cap: 'dry' },
  // Muş: ovanın ılık gri volkanik kayası; üstü lale ovasının bahar çimeni
  mus: { mat: 'rock', cap: 'grass' },
  // Kilis: taş konakların krem kesme kireçtaşı; üstü taş silme
  kilis: { mat: 'ashlar', cap: 'stone' },
  // Yalova: Termal'in sıcak suyunun yivlediği krem traverten-kalker, yuvarlak kenarlı bloklar; üstü arboretumun yemyeşil çimeni
  yalova: { mat: 'karst', cap: 'grass' },
  // Bartın: Amasra kıyısının sarı-gri kumtaşı yarları, petek oyuklu; üstü Karadeniz yamacının çimeni
  bartin: { mat: 'sand', cap: 'grass' },
  // Kırıkkale: Kızılırmak yarlarının kızıl-kahve katman katman toprağı; üstü bozkırın kuru otu
  kirikkale: { mat: 'strata', cap: 'dry' },
  // Şırnak: Gabar ve Cudi eteğinin dikey çatlaklı ılık kanyon kayası; üstü dağ yamacının kuru otu
  sirnak: { mat: 'canyon', cap: 'dry' },
  // Atina: Akropolis'in ve Plaka sokaklarının sıcak krem Pentelikon mermeri, damarlı iri bloklar; üstü taş silme
  atina: { mat: 'marble', cap: 'stone' },
  // Roma: Forum ve Kolezyum duvarlarının ılık kiremit-okra Roma tuğlası; üstü Palatin yamacının çimeni
  roma: { mat: 'brick', cap: 'grass' },
  // Paris: Haussmann cephelerinin ve Seine rıhtımının krem kesme taşı (Lutetia kireçtaşı); üstü parke taşı silme
  paris: { mat: 'ashlar', cap: 'stone' },
  // Amsterdam: kanal evlerinin ve rıhtımın koyu kırmızı tuğlası; üstü gri kenar taşı silme
  amsterdam: { mat: 'brick', cap: 'stone' },
  // Prag: eski şehrin gri bazalt kaldırımı, iri yuvarlanmış benekli bloklar; üstü kumtaşı silme
  prag: { mat: 'granite', cap: 'stone' },
  // Viyana: Ring'in açık granit kesme taşı, sıra sıra; üstü saray bahçesinin budanmış çimeni
  viyana: { mat: 'quadratum', cap: 'grass' },
  // Barselona: Barri Gòtic duvarlarının bal rengi Montjuïc kumtaşı, kesme bloklar; üstü taş silme, altında Gaudí'nin trencadís şeridi
  barselona: { mat: 'ashlar', cap: 'cini' },
  // Lizbon: Belém'in ve Baixa'nın krem lioz kireçtaşı, damarlı iri bloklar; üstü taş silme, altında siyah-beyaz calçada şeridi
  lizbon: { mat: 'marble', cap: 'calcada' },
  // Londra: sarı-gri London stock tuğlası; üstü gri granit bordür taşı
  londra: { mat: 'brick', cap: 'stone' },
  // Berlin: kaldırımın iri, ılık gri granit levhaları (Gehwegplatten), sıra sıra; üstü granit bordür, altında yelpaze dizili küp taş şeridi
  berlin: { mat: 'quadratum', cap: 'pflaster' },
  // Venedik: calle'lerin ılık gri trakit döşemesi (masegni), iri düzgün bloklar; üstü Istria taşının ak silmesi
  venedik: { mat: 'quadratum', cap: 'stone' },
  // Budapeşte: Buda'nın krem kireçtaşı, kesme bloklar; üstü taş silme, altında Zsolnay çini şeridi
  budapeste: { mat: 'ashlar', cap: 'zsolnay' },
  // New York: brownstone cephelerin kahverengi kumtaşı, kesme bloklar; üstü gri beton kaldırım silmesi
  newyork: { mat: 'ashlar', cap: 'stone' },
  // Meksiko: tezontle, kızıl volkan taşı; Teotihuacan'ın düzensiz örülmüş taşları gibi çok köşeli; üstü kuru toprak
  meksiko: { mat: 'cyclop', cap: 'dry' },
  // Havana: mercan kireçtaşı (piedra de cantería), gözenekli krem kaya; üstü taş silme
  havana: { mat: 'karst', cap: 'stone' },
  // Rio de Janeiro: Şeker Somunu'nun ve Corcovado'nun ılık gri granit-gnays kayası, iri yuvarlanmış benekli bloklar; üstü taş silme,
  // altında Copacabana'nın siyah-beyaz dalgalı calçada şeridi
  rio: { mat: 'granite', cap: 'calcada' },
  // Buenos Aires: Puerto Madero rıhtımlarının ve La Boca ambarlarının kızıl tuğlası; üstü granit adoquín bordür taşı
  buenosaires: { mat: 'brick', cap: 'stone' },
  // Cusco: İnka duvarlarının harçsız, çok köşeli serin gri andezit blokları (Hatunrumiyoc'un on iki köşeli taşı gibi); üstü And yamacının çimeni
  cusco: { mat: 'cyclop', cap: 'grass' },
  // Tokyo: Edo Kalesi'nin ishigaki surları gibi sıkı oturtulmuş açık gri kesme granit; üstü taş silme, üstüne dökülmüş
  // kiraz yaprakları (sakura: salt görünüş, yürünen yüz düz kalır)
  tokyo: { mat: 'ashlar', cap: 'sakura' },
  // Kyoto: Nijō Kalesi'nin ve tapınak kaidelerinin harçsız örülmüş iri ishigaki taşları (çok köşeli); üstü taş silme, altında
  // Inari tapınağının kızıl lake (shu) tamagaki çiti şeridi
  kyoto: { mat: 'cyclop', cap: 'tamagaki' },
  // Seul: saray teraslarının ve Hanyang surunun açık gri kesme granit blokları; üstü taş silme, altında saray saçaklarının
  // dancheong şeridi (yeşil-mavi zeminde kızıl ve ak lotus beneği)
  seul: { mat: 'ashlar', cap: 'dancheong' },
  // Pekin: hutong avlularının ve sur gövdesinin pişmiş gri tuğlası (qingzhuan), sıra sıra; üstü saray teraslarının ak mermer
  // silmesi
  pekin: { mat: 'brick', cap: 'stone' },
  // Bangkok: tapınak kaidelerinin ve eski şehir surlarının (Phra Sumen) sıvası dökülmüş kiremit kırmızısı tuğlası; taş silmenin altında
  // Wat Arun prangını kaplayan mavi-firuze porselen kırıkları gibi çini şerit
  bangkok: { mat: 'brick', cap: 'cini' },
  // Semerkant: Timurlu yapıların bal rengi pişmiş tuğlası, sıra sıra; üstü taş silme, altında firuze çini şerit
  semerkant: { mat: 'brick', cap: 'cini' },
  // San Francisco: yokuş sokakların ve eski depoların (Embarcadero) kızıl tuğlası, sıra sıra; üstü beton kaldırımın granit bordürü
  sanfrancisco: { mat: 'brick', cap: 'stone' },
  // Jaipur: Pembe Şehir'in pembe-somon kumtaşı, rüzgârın oyduğu petekli yüzler; üstü kireç beyazı taş silme
  jaipur: { mat: 'sand', cap: 'stone' },
  // Hong Kong: kule cephelerinin ılık gri beton panelleri, iri düzgün bloklar; üstü taş silme, altında eski apartman ve tapınak
  // korkuluklarının yeşil sırlı çini kuşağı
  hongkong: { mat: 'quadratum', cap: 'jade' },
  // Chicago: Loop'un ve L treni altındaki depoların kırmızı tuğlası, sıra sıra; üstü kireçtaşı silme, altında perçinli çelik kiriş
  chicago: { mat: 'brick', cap: 'rivet' },
  // Reykjavik: soğuyup çatlamış koyu bazalt ve lav taşı, gümüşi damarlı; üstü ince kış karı
  reykjavik: { mat: 'schist', cap: 'snow' },
  // New Orleans: Fransız Mahallesi'nin yosun tutmuş eski taş kaldırımı ve tuğla-sıva duvarı, iri düzensiz bloklar; üstü taş silme
  neworleans: { mat: 'cyclop', cap: 'stone' },
  // Singapur: tropik yağmurdan ıslanmış gri-yeşil beton paneller; üstü Peranakan çinisi şeridi
  singapur: { mat: 'quadratum', cap: 'cini' },
  // Edinburgh: Eski Şehir'in kurumuş kumtaşı blokları ve kale kayalığının bazalt grisi; üstü funda yeşili yosun
  edinburgh: { mat: 'ashlar', cap: 'grass' },
  // Honolulu: soğumuş siyah lav taşı, gözenekli ve kırık; üstü tropik çimen
  honolulu: { mat: 'coal', cap: 'grass' },
  // Kathmandu: Newar evlerinin ve Durbar meydanının pişmiş kırmızı tuğlası, sıra sıra; üstü taş silme
  kathmandu: { mat: 'brick', cap: 'stone' },
  // Petra: Siq'in kızıl-pembe kumtaşı, ince ince bantlı tabakalar (somon, gül, mor-erik); üstü taş silme
  petra: { mat: 'canyon', cap: 'stone' },
  // Kopenhag: Nyhavn rıhtımının ve eski şehir sokaklarının soğuk gri-mavi granit parke taşı; üstü sıralı parke şeridi
  kopenhag: { mat: 'granite', cap: 'pflaster' },
  // Dubrovnik: Stradun'un cilalı kireçtaşı ve sur taşı, krem-bal düzgün bloklar sıra sıra; üstü mazgallı sur dişleri
  dubrovnik: { mat: 'ashlar', cap: 'merlon' },
  // Sevilla: Alcázar'ın bal-ocak kumtaşı ve sıvası, iri düzgün bloklar; taş silmenin altında kobalt azulejo şeridi
  sevilla: { mat: 'quadratum', cap: 'cini' },
  // Krakov: Mariacki ve sur kulelerinin koyu kızıl Gotik tuğlası, sıra sıra; üstü Rynek'in parke taşı
  krakov: { mat: 'brick', cap: 'pflaster' },
  // Québec: Vieux-Québec surlarının ve alt şehir evlerinin soğuk gri-mavi kesme taşı; üstü kalın kar
  quebec: { mat: 'ashlar', cap: 'snow' },
  // Cartagena: surların ve sömürge evlerinin gözenekli pembe-bal mercan taşı; üstü kaldırım mozaiği
  cartagena: { mat: 'sand', cap: 'calcada' },
  // Valparaíso: tepe yamacının kızıl toprağı ve boyalı teneke cepheler; üstü perçinli oluklu sac şerit
  valparaiso: { mat: 'earth', cap: 'rivet' },
  // Hanoi: Eski Mahalle'nin nemden yosun tutmuş, kararmış sıva ve taşı; üstü taş silme
  hanoi: { mat: 'mossy', cap: 'stone' },
  // İsfahan: Safevi pişmiş tuğlası ve kesme taş; üstü turkuaz-lacivert çini şerit
  isfahan: { mat: 'ashlar', cap: 'cini' },
  // Dubai: Al Fahidi'nin gözenekli mercan taşı ve kerpiç sıva; üstü taş silme
  dubai: { mat: 'karst', cap: 'stone' },
  // Floransa: Palazzo Pitti ve Vecchio'nun pietra forte'si, iri kaba kesme (bosaj) bloklar, altın-gri; üstü taş silme
  floransa: { mat: 'cyclop', cap: 'stone' },
  // Salzburg: Untersberg mermeri, soğuk gri-krem düzgün plakalar; üstü nemli Alp çimeni
  salzburg: { mat: 'marble', cap: 'grass' },
  // Bergen: yağmurdan ıslanmış koyu gnays ve arduvaz, iri taneli; üstü yosunlu kısa çimen
  bergen: { mat: 'granite', cap: 'grass' },
  // Porto: Ribeira rıhtımının ve Douro sur taşlarının gri-bal granit blokları; üstü azulejo mavi-beyaz çini şerit
  porto: { mat: 'granite', cap: 'cini' },
  // Montevideo: Ciudad Vieja'nın sömürge dönemi kesme taşı, kum-ocak bloklar; üstü Pampa'nın kurumuş otu
  montevideo: { mat: 'quadratum', cap: 'dry' },
  // Oaxaca: yeşil kantera, Zócalo'nun ve Santo Domingo'nun gri-yeşil kesme taşı; üstü kurumuş vadi otu
  oaxaca: { mat: 'ashlar', cap: 'dry' },
  // Vancouver: Kuzey Kıyısı'nın yağmur yıkamış koyu graniti, ıslak ve yosunlu; üstü kısa yeşil çimen
  vancouver: { mat: 'granite', cap: 'stone' },
  // Shanghai: shikumen lane houses' grey brick with pale joints; under the cap a green-glazed tile band like the Yu Garden dragon wall
  sanghay: { mat: 'brick', cap: 'jade' },
  // Varanasi: the ghat steps' warm pink-ochre sandstone, soft layers with wind pits; stone coping
  varanasi: { mat: 'sand', cap: 'stone' },
  // Taipei: weathered grey-green concrete and granite, wet; steel rivet beam under the cap (viaducts, stalls)
  taipei: { mat: 'granite', cap: 'rivet' },
  // Stokholm: Gamla Stan's rust-red lime plaster over medieval brick; the coping is verdigris copper
  stokholm: { mat: 'ashlar', cap: 'jade' },
  // Brüksel: the Grand-Place's cool blue-grey bluestone blocks, a band of small setts under the kerb
  bruksel: { mat: 'quadratum', cap: 'pflaster' },
  // Zurich: the station platform's polished grey granite with the yellow safety line
  zurih: { mat: 'granite', cap: 'stone' },
  // Kito: dark plum-grey Pichincha andesite, unevenly cut; pale limestone kerb
  kito: { mat: 'cyclop', cap: 'stone' },
  // Toronto: Victorian red brick under a patched asphalt kerb
  toronto: { mat: 'brick', cap: 'pflaster' },
  // La Paz: river-rounded cobbles in rose brown; a woven aguayo lozenge band under the kerb
  lapaz: { mat: 'karst', cap: 'zsolnay' },
  // Osaka: rain-dark canal embankment slabs, a riveted steel lip that catches the neon
  osaka: { mat: 'marble', cap: 'rivet' },
  // Ulan Batur: the great square's pale granite slabs, a blue and white band under the coping
  ulanbator: { mat: 'quadratum', cap: 'cini' },
  manila: { mat: 'mossy', cap: 'stone' },
  siemreap: { mat: 'ashlar', cap: 'stone' },
  // Pisa: veined grey-white Carrara marble under the lawn of the Piazza dei Miracoli
  pisa: { mat: 'marble', cap: 'grass' },
  // Nuremberg: the city wall's red Burgsandstein blocks under fresh snow
  nurnberg: { mat: 'quadratum', cap: 'snow' },
  // Geneva: soft grey molasse with wind pits, small quay setts under the kerb
  cenevre: { mat: 'sand', cap: 'pflaster' },
  // Houston: blue-grey launch pad concrete in big slabs, a riveted steel lip
  houston: { mat: 'quadratum', cap: 'rivet' },
  // Uyuni: blue-violet clay beds of the old lake under a thick crust of salt polygons
  uyuni: { mat: 'strata', cap: 'salt' },
  // Nazca: iron-red desert beds; under the edge the dark varnished pebbles are parted by one pale line, the way the drawings were made
  nazca: { mat: 'earth', cap: 'geo' },
  // Baku: pitted shell limestone of the Old City, rounded battlements along the edge
  baku: { mat: 'sand', cap: 'merlon' },
  // Xi'an: rammed loess beds of the pits and the old wall's core, a green, amber and cream glazed band under the coping
  sian: { mat: 'strata', cap: 'zsolnay' },
  // Kanazawa: blue-green castle stone under fresh snow
  kanazawa: { mat: 'granite', cap: 'snow' },
  // Dunhuang: fluted Mogao cliff conglomerate, a malachite band under the kerb
  dunhuang: { mat: 'canyon', cap: 'jade' },
  // Naples: polygonal Vesuvian lava paving, a majolica band under the kerb
  napoli: { mat: 'cyclop', cap: 'cini' },
  // Dublin: thin-bedded dark calp limestone under wet grass
  dublin: { mat: 'schist', cap: 'grass' },
  // Valencia: warm Godella sandstone with a glazed tile edge
  valensiya: { mat: 'sand', cap: 'zsolnay' },
  // Los Angeles: a skate bowl's painted concrete under a pale coping
  losangeles: { mat: 'marble', cap: 'stone' },
  // Panama: brick-red laterite under jungle grass
  panama: { mat: 'earth', cap: 'grass' },
  // Montreal: plum-red warehouse brick under snow
  montreal: { mat: 'brick', cap: 'snow' },
  // Chongqing: damp green stair stone, mossy on the treads
  chongqing: { mat: 'mossy', cap: 'grass' },
  // Yogyakarta: dark volcanic andesite under a gold-dusted kerb
  yogyakarta: { mat: 'cyclop', cap: 'stone' },
  // Tbilisi: thin square Georgian brick under sun-bleached hill grass
  tiflis: { mat: 'brick', cap: 'dry' },
  // Kuala Lumpur: coral brick of the old law courts under a clipped lawn
  kualalumpur: { mat: 'brick', cap: 'grass' },
  // Oslo: warm brown fjord granite under fresh snow
  oslo: { mat: 'granite', cap: 'snow' },
  // Valletta: big honey limestone blocks of the bastions, swept bare
  valletta: { mat: 'quadratum', cap: 'stone' },
  // Bern: the green-grey sandstone the whole old town is cut from, setts on top
  bern: { mat: 'ashlar', cap: 'pflaster' },
  // Karlovy Vary: sprudelstein, the banded rust and rose stone the hot springs lay down
  karlovyvary: { mat: 'strata', cap: 'stone' },
  // Guanajuato: losero, the sage-green sandstone of its theatre and stairs, rough-coursed like the walls of the underground street
  guanajuato: { mat: 'cyclop', cap: 'stone' },
  // Ushuaia: the blue-black slate of the channel's shore, a crust of blown snow
  ushuaia: { mat: 'schist', cap: 'snow' },
  // San José: the red volcanic earth coffee grows in, under highland grass
  sanjose: { mat: 'earth', cap: 'grass' },
  // Agra: big smooth blocks of the red sandstone every gate and fort wall is cut from, chevrons of black and white marble under the edge
  agra: { mat: 'quadratum', cap: 'calcada' },
  // Harbin: blue river ice under fresh snow (the sawn blocks are part 1's own sheet)
  harbin: { mat: 'marble', cap: 'snow' },
  // Chiang Mai: the old city wall, thin sun-red brick with dry grass along its crest
  chiangmai: { mat: 'brick', cap: 'dry' },
  // Thessaloniki: the seafront's pale coursed stone under a warm paved edge
  selanik: { mat: 'quadratum', cap: 'pflaster' },
  // Mostar: tenelija, the pale limestone the Old Bridge is cut from, in smooth fitted blocks
  mostar: { mat: 'quadratum', cap: 'stone' },
  brugge: { mat: 'brick', cap: 'stone' },
  // Mérida: the peninsula's pitted white limestone, dry grass on its thin soil
  merida: { mat: 'karst', cap: 'dry' },
  // Bogotá: smooth lime-washed masonry of La Candelaria over a glazed tile band
  bogota: { mat: 'quadratum', cap: 'cini' },
  // Albuquerque: mesa earth in warm bands, dry autumn grass on the launch field
  albuquerque: { mat: 'canyon', cap: 'dry' },
  // Paro: slate-blue Himalayan schist under ripe rice stubble
  paro: { mat: 'schist', cap: 'dry' },
  // Rose-red garden brick under a clipped green edge (Shiraz)
  siraz: { mat: 'brick', cap: 'grass' },
  // Mumbai: rain-dark basalt with monsoon grass along its crest
  mumbai: { mat: 'rock', cap: 'grass' },
  // Nara: moss-brown hill rock under the deer-cropped lawn
  nara: { mat: 'rock', cap: 'grass' },
}

/**
 * Bölgesel ikinci görünüş: meydan kapısının (@) ardı (meydan yolu + boss arenası; yalnız arenadan oluşan bölümde
 * bütün harita) şehrin başka bir yapısıdır. Fizik değişmez, yalnız malzeme, örtü ve renk.
 */
const LOOK2: Partial<Record<CityKey, Look & { pal: Pal }>> = {
  // Nara Park: pale old terrace stone under a bright lawn the deer keep short
  nara: { mat: 'granite', cap: 'grass', pal: { tile: '#8c8878', tileLight: '#dcd8bc', tileDark: '#303038', tileTop: '#a4c858' } },
  // The Gateway of India (Mumbai): honey-yellow basalt blocks under a pale carved kerb
  mumbai: { mat: 'ashlar', cap: 'stone', pal: { tile: '#c48c54', tileLight: '#ffdc9c', tileDark: '#4c2c38', tileTop: '#fff0cc' } },
  // The orsi hall (Shiraz): walnut lattice frames with a brass sill
  siraz: { mat: 'marble', cap: 'brass', sheet: 'lattice', pal: { tile: '#7c4448', tileLight: '#e8a88c', tileDark: '#2c1830', tileTop: '#fcd880' } },
  // The launch field at dawn (Albuquerque): cool plum earth under frosted green turf
  albuquerque: { mat: 'earth', cap: 'grass', pal: { tile: '#8c5c64', tileLight: '#e8b4a8', tileDark: '#34203c', tileTop: '#a4c06c' } },
  // Lake Guatavita (Bogotá): the wet green rim of the round lake, reeds and grass along the edge
  bogota: { mat: 'cyclop', cap: 'grass', pal: { tile: '#4c7c74', tileLight: '#a8d8bc', tileDark: '#14303c', tileTop: '#8cc060' } },
  // The harbour pier and the old customs house (Thessaloniki): riveted crane steel, sea-blue under a rust-red rail
  selanik: { mat: 'marble', cap: 'rivet', sheet: 'truss', pal: { tile: '#3c7088', tileLight: '#b8dce0', tileDark: '#142838', tileTop: '#e08858' } },
  // Under the arch (Mostar): the diving platform's river stone, green-grey and always damp
  mostar: { mat: 'mossy', cap: 'stone', pal: { tile: '#5c7c78', tileLight: '#b8dcc8', tileDark: '#142c34', tileTop: '#f0f4dc' } },
  // Galleria Umberto (Naples): rose and cream marble, a brass strip along the edge
  napoli: { mat: 'marble', cap: 'brass', pal: { tile: '#d2a898', tileLight: '#ffecd8', tileDark: '#54343e', tileTop: '#fff6e2' } },
  // The Dubh Linn undercroft (Dublin): black wet rubble of the old tower's foot
  dublin: { mat: 'cyclop', cap: 'stone', pal: { tile: '#4c5a66', tileLight: '#94a8a8', tileDark: '#141c26', tileTop: '#c4d0c0' } },
  // The Miguelete (Valencia): honey-gold Gothic ashlar under a crown of battlements
  valensiya: { mat: 'quadratum', cap: 'merlon', pal: { tile: '#c49458', tileLight: '#ffdc9c', tileDark: '#4a2e26', tileTop: '#fff0c8' } },
  // Panama Viejo: burnt grey-rose rubble of the first city, grass on the wall tops
  panama: { mat: 'cyclop', cap: 'grass', pal: { tile: '#8e7a78', tileLight: '#d4bca8', tileDark: '#2c2430', tileTop: '#6cb44c' } },
  // Metekhi (Tbilisi): the ochre river cliff the church stands on
  tiflis: { mat: 'canyon', cap: 'stone', pal: { tile: '#a4805c', tileLight: '#ecc890', tileDark: '#3a2630', tileTop: '#ffe6b4' } },
  // The Golden Gate (San Francisco): International Orange steel under a pale deck
  sanfrancisco: { mat: 'marble', cap: 'rivet', sheet: 'truss', pal: { tile: '#b4452c', tileLight: '#ff9c68', tileDark: '#421820', tileTop: '#ffe8cc' } },
  // The Watts Towers (Los Angeles): warm mortar pressed full of broken plates and bottle glass
  losangeles: { mat: 'marble', cap: 'zsolnay', sheet: 'mural', pal: { tile: '#b8785c', tileLight: '#ffd4a8', tileDark: '#48203a', tileTop: '#fff0cc' } },
  // The island dome (Montreal): pale blue structural steel, frost along the beam
  montreal: { mat: 'marble', cap: 'rivet', sheet: 'truss', pal: { tile: '#6c9cc0', tileLight: '#e4f6ff', tileDark: '#1c3458', tileTop: '#ffffff' } },
  // Dazu (Chongqing): red sandstone cliff cut into rows of lotus niches
  chongqing: { mat: 'canyon', cap: 'stone', sheet: 'relief', pal: { tile: '#a8604c', tileLight: '#f0b48c', tileDark: '#40202a', tileTop: '#ffe4bc' } },
  // The shadow play before Prambanan (Yogyakarta): the puppeteer's stage, red-lacquered boards with a gold edge
  yogyakarta: { mat: 'marble', cap: 'brass', sheet: 'dojo', pal: { tile: '#8a2e34', tileLight: '#e48c60', tileDark: '#2c0c1e', tileTop: '#ffd884' } },
  // Holmenkollen (Oslo): the ski jump's own steel, deep blue lattice under packed snow
  oslo: { mat: 'marble', cap: 'snow', sheet: 'truss', pal: { tile: '#3c5c84', tileLight: '#b4d4ec', tileDark: '#12203c', tileTop: '#ffffff' } },
  // The saluting battery (Valletta): older, darker, wave-worn sea wall under a pale coping
  valletta: { mat: 'cyclop', cap: 'merlon', pal: { tile: '#b88450', tileLight: '#fcd894', tileDark: '#442818', tileTop: '#fff0c4' } },
  // Inside the Zytglogge (Bern): dark plates and brass wheels
  bern: { mat: 'marble', cap: 'brass', sheet: 'gears', pal: { tile: '#4e5064', tileLight: '#d8c49c', tileDark: '#181a28', tileTop: '#f4cc78' } },
  // The glassworks (Karlovy Vary): shelves of cut crystal in dark walnut
  karlovyvary: { mat: 'marble', cap: 'brass', sheet: 'crystal', pal: { tile: '#7c4c40', tileLight: '#f0bc8c', tileDark: '#28141c', tileTop: '#ffd898' } },
  // Inside the Juárez Theatre (Guanajuato): peacock-green Moorish lattice panels under a brass stage edge
  guanajuato: { mat: 'marble', cap: 'brass', sheet: 'lattice', pal: { tile: '#246c6c', tileLight: '#e0b464', tileDark: '#0c2834', tileTop: '#ffe2a0' } },
  // The ice palace (Harbin): clear blocks with a gilded rail
  harbin: { mat: 'marble', cap: 'brass', sheet: 'sawn', pal: { tile: '#78a8cc', tileLight: '#f0fcff', tileDark: '#20407c', tileTop: '#ffe09c' } },
  // The lantern night (Chiang Mai): dusk-violet temple ashlar, warm along the edge
  chiangmai: { mat: 'ashlar', cap: 'stone', pal: { tile: '#4c3c5c', tileLight: '#b88ca0', tileDark: '#160e24', tileTop: '#ffd498' } },
  // The lighthouse at the end of the world (Ushuaia): brick under broad red and white limewash
  ushuaia: { mat: 'brick', cap: 'stone', sheet: 'bands', pal: { tile: '#b46c5c', tileLight: '#ffd8c0', tileDark: '#3c1c28', tileTop: '#fff8ec' } },
  // The long pool before the Taj (Agra): plain white marble, faintly blue where it holds the water's light
  agra: { mat: 'marble', cap: 'stone', sheet: 'plinth', pal: { tile: '#d0d0d8', tileLight: '#ffffff', tileDark: '#545c80', tileTop: '#ffffff' } },
  // The cloud forest (San José): old trunks and roots laid together, deep moss on top
  sanjose: { mat: 'marble', cap: 'grass', sheet: 'logs', pal: { tile: '#6c5448', tileLight: '#b89c78', tileDark: '#1c1c22', tileTop: '#6cbc58' } },
  // The butterfly garden (Kuala Lumpur): dark forest loam under bright moss
  kualalumpur: { mat: 'earth', cap: 'grass', pal: { tile: '#5a4c54', tileLight: '#a49490', tileDark: '#1c1624', tileTop: '#8cd048' } },
  // Piazza dei Miracoli (Pisa): bright white Carrara blocks under the clipped lawn
  pisa: { mat: 'marble', cap: 'grass', pal: { tile: '#ccc4b8', tileLight: '#fffaee', tileDark: '#4e4a52', tileTop: '#68ac46' } },
  // Hauptmarkt (Nuremberg): grey granite setts and plinths dusted white, cooler than the city's red sandstone
  nurnberg: { mat: 'granite', cap: 'snow', pal: { tile: '#6e7290', tileLight: '#aeb0c8', tileDark: '#24243c', tileTop: '#fafaff' } },
  // The Globe of Science (Geneva): laminated larch, layer on glued layer, a pale steel edge on top
  cenevre: { mat: 'strata', cap: 'stone', pal: { tile: '#a06c44', tileLight: '#e4b07c', tileDark: '#3c2420', tileTop: '#dce4e6' } },
  // The orbital girder (Houston): white lattice over dark foil
  houston: { mat: 'marble', cap: 'rivet', sheet: 'truss', pal: { tile: '#a8b4c8', tileLight: '#f4f6f4', tileDark: '#1c2444', tileTop: '#fdf6e4' } },
  // Ojos del Salar (Uyuni): blocks cut from wet salt, turquoise with the lake that breathes below
  uyuni: { mat: 'quadratum', cap: 'salt', pal: { tile: '#5c9aa8', tileLight: '#c4ece4', tileDark: '#1a3850', tileTop: '#fdffff' } },
  // Fountains Square (Baku): cool pale marble over a band of turquoise tile
  baku: { mat: 'marble', cap: 'cini', pal: { tile: '#d0dcda', tileLight: '#ffffff', tileDark: '#5c7c90', tileTop: '#fffcf0' } },
  // The Tang garden (Xi'an): weathered grey-green lake stone under mown grass
  sian: { mat: 'karst', cap: 'grass', pal: { tile: '#8a9a94', tileLight: '#d8e0cc', tileDark: '#26343a', tileTop: '#6c9c54' } },
  // The 21st Century Museum (Kanazawa): smooth pale concrete
  kanazawa: { mat: 'marble', cap: 'stone', sheet: 'cast', pal: { tile: '#e2e8e6', tileLight: '#ffffff', tileDark: '#a0b0c0', tileTop: '#ffffff' } },
  // Pipa Square (Dunhuang): cool grey paving, away from the lapis ceiling before it
  dunhuang: { mat: 'quadratum', cap: 'pflaster', pal: { tile: '#7e8c94', tileLight: '#d4dcd4', tileDark: '#2a3246', tileTop: '#f4e8cc' } },
  // Plaza de Armas (Nazca): honey-coloured square stone, the line running on along its kerb
  nazca: { mat: 'ashlar', cap: 'geo', pal: { tile: '#b88c5c', tileLight: '#f2d09a', tileDark: '#442c28', tileTop: '#fdf0d0' } },
  // Lovrijenac (Dubrovnik): kaya üstüne oturan kalenin iri, kaba kesilmiş koyu gri-mavi taşı; üstü taş silme
  dubrovnik: { mat: 'cyclop', cap: 'stone', pal: { tile: '#8c92a0', tileLight: '#b8bcc6', tileDark: '#383c4a', tileTop: '#aeb2ba' } },
  // Metropol Parasol (Sevilla): çatı altındaki açık renkli, damarlı ahşap-beton yüzey; üstü taş silme
  sevilla: { mat: 'sand', cap: 'stone', pal: { tile: '#dcc08e', tileLight: '#f4e0b4', tileDark: '#6e5232', tileTop: '#f0dcb0' } },
  // Ejder İni (Krakov): Wawel kayalığının nemli, serin gri-yeşil kireçtaşı mağara duvarı; üstü taş silme
  krakov: { mat: 'karst', cap: 'stone', pal: { tile: '#7e8a84', tileLight: '#aab6ae', tileDark: '#2e3834', tileTop: '#9aa6a0' } },
  // Mamure Kalesi (Anamur): iri, düzgün kesilmiş bal sarısı-gri kesme taş, sıra sıra; üstü mazgallı burç
  mersin: { mat: 'quadratum', cap: 'merlon', pal: { tile: '#bba57e', tileLight: '#e0cfa4', tileDark: '#5e5646', tileTop: '#d9c79c' } },
  // Dupnisa Mağarası (Kırklareli): serin, ıslak, yuvarlak kenarlı açık gri-krem kireçtaşı; üstü taş silme
  kirklareli: { mat: 'karst', cap: 'stone', pal: { tile: '#a8a090', tileLight: '#d6ccb2', tileDark: '#46423e', tileTop: '#c4baa2' } },
  // Bilecik'in eski demiryolu tünelleri: isle koyulaşmış kiremit kırmızısı tünel tuğlası; üstü taş silme
  bilecik: { mat: 'brick', cap: 'stone', pal: { tile: '#9a5a44', tileLight: '#c8846a', tileDark: '#3e2a26', tileTop: '#c4ae90' } },
  // Çankırı Tuz Mağarası: pembe-ak, damarlı iri tuz kayası blokları; üstü tuz silme
  cankiri: { mat: 'marble', cap: 'stone', pal: { tile: '#dcc8c0', tileLight: '#f6ebe4', tileDark: '#6a5658', tileTop: '#ecdcd4' } },
  // Ahora vadisi (Iğdır): Ağrı'nın serin mor-gri andezit kayası; üstü dağın karı
  igdir: { mat: 'rock', cap: 'snow', pal: { tile: '#8a8094', tileLight: '#b4aabc', tileDark: '#3a3444', tileTop: '#f4f6fa' } },
  // Karatepe (Osmaniye): kabartmalı ortostatların koyu bazaltı, iri düzgün bloklar; üstü taş silme
  osmaniye: { mat: 'quadratum', cap: 'stone', pal: { tile: '#5e5a62', tileLight: '#8a8590', tileDark: '#26232a', tileTop: '#9a948e' } },
  // Cacabey Medresesi (Kırşehir): bal rengi kesme taş, sıra sıra; taş silmenin altında firuze çini şerit
  kirsehir: { mat: 'ashlar', cap: 'cini', pal: { tile: '#c8a87c', tileLight: '#ecd0a2', tileDark: '#54402e', tileTop: '#e2c89a' } },
  // Haspet ve Murat kıyısı (Muş): yağmurun yivlediği serin gri kalker; üstü yaylanın karı
  mus: { mat: 'karst', cap: 'snow', pal: { tile: '#9a94a0', tileLight: '#c6bec6', tileDark: '#3e3a44', tileTop: '#f4f6fa' } },
  // Oylum Höyük (Kilis): kazının kat kat açılmış kızıl-kahve höyük toprağı; üstü kuru ot
  kilis: { mat: 'earth', cap: 'dry', pal: { tile: '#a87a56', tileLight: '#d4a47a', tileDark: '#4a3228', tileTop: '#c8a44a' } },
  // Termal hamamı (Yalova): kurnaların ve göbek taşının ılık krem-ak mermeri, damarlı iri bloklar; üstü taş silme
  yalova: { mat: 'marble', cap: 'stone', pal: { tile: '#d6c8b0', tileLight: '#f4e8d2', tileDark: '#5e5246', tileTop: '#eadcc4' } },
  // Amasra Kalesi ve Kemere Köprüsü (Bartın): Ceneviz surlarının iri, düzensiz sarı-gri kale taşı; üstü mazgallı burç
  bartin: { mat: 'cyclop', cap: 'merlon', pal: { tile: '#b4a684', tileLight: '#dccea6', tileDark: '#4a4436', tileTop: '#cec09a' } },
  // Fabrika atölyesi (Kırıkkale): isle koyulaşmış fabrika tuğlası; üstü çelik grisi silme
  kirikkale: { mat: 'brick', cap: 'stone', pal: { tile: '#8e4c3c', tileLight: '#ba6e56', tileDark: '#2e2224', tileTop: '#a49a92' } },
  // Cudi'nin doruğu (Şırnak): serin mor-gri dağ kayası; üstü dağın karı
  sirnak: { mat: 'rock', cap: 'snow', pal: { tile: '#86808e', tileLight: '#b0a8b6', tileDark: '#36303e', tileTop: '#f4f4f8' } },
  // Karlov Köprüsü (Prag): köprü ayaklarının ve korkuluğun bal rengi Bohemya kumtaşı, petek oyuklu; üstü bazalt silme
  prag: { mat: 'sand', cap: 'stone', pal: { tile: '#c4a476', tileLight: '#e8cc9a', tileDark: '#4e3e2e', tileTop: '#9a928a' } },
  // Hofburg avlusu (Viyana): sarayın krem-ak mermeri, damarlı iri bloklar; üstü taş silme
  viyana: { mat: 'marble', cap: 'stone', pal: { tile: '#dccfb8', tileLight: '#f6ead4', tileDark: '#5e5246', tileTop: '#ece0c8' } },
  // Casa Batlló (Barselona): Gaudí'nin kemik gibi oyulmuş, yuvarlak kenarlı krem Montjuïc kumtaşı; üstü taş silme ve trencadís şeridi
  barselona: { mat: 'karst', cap: 'cini', pal: { tile: '#e2d2b0', tileLight: '#f8eacc', tileDark: '#5e5040', tileTop: '#eedcb8' } },
  // Londra Metrosu: peron duvarının krem sırlı karoları, sıra sıra; üstü hat renklerinde çini frizli peron kenarı
  londra: { mat: 'quadratum', cap: 'cini', pal: { tile: '#d6ceb6', tileLight: '#f2ead4', tileDark: '#4a4440', tileTop: '#9a958c' } },
  // Oberbaum Köprüsü (Berlin): köprü kemerlerinin ve kulelerin kızıl tuğlası; üstü granit silme
  berlin: { mat: 'brick', cap: 'stone', pal: { tile: '#b25e44', tileLight: '#d27e60', tileDark: '#4a2a24', tileTop: '#c4beb2' } },
  // Dükler Sarayı (Venedik): pembe-ak Verona mermeri, damarlı iri bloklar; üstü Istria taşı silme
  venedik: { mat: 'marble', cap: 'stone', pal: { tile: '#e6c4b8', tileLight: '#f8e2d8', tileDark: '#5e4644', tileTop: '#f4ece0' } },
  // Balıkçı Tabyası (Budapeşte): bembeyaz kireçtaşı kesme blok; üstü mazgallı burç
  budapeste: { mat: 'ashlar', cap: 'merlon', pal: { tile: '#e0d6c0', tileLight: '#f6eed8', tileDark: '#5c5444', tileTop: '#eee4ce' } },
  // Qorikancha (Cusco): Güneş Tapınağı'nın kusursuz kesilmiş, sıra sıra dizili koyu andezit blokları; üstü taş silme
  cusco: { mat: 'quadratum', cap: 'stone', pal: { tile: '#6e6a68', tileLight: '#9a948e', tileDark: '#2c2a2c', tileTop: '#b0a898' } },
  // Makar Sankranti damları (Jaipur): damların kireç sıvalı açık pembe kesme taşı; üstü dam korkuluğunun mazgalları
  jaipur: { mat: 'ashlar', cap: 'merlon', pal: { tile: '#d8a08c', tileLight: '#f2c6b2', tileDark: '#64383a', tileTop: '#eab08a' } },
  // Registan (Semerkant): meydanın iri, düzgün kesilmiş açık kum rengi taş döşemesi; üstü medrese cephesinin firuze çini şeridi
  semerkant: { mat: 'quadratum', cap: 'cini', pal: { tile: '#cdb08a', tileLight: '#ecd6ae', tileDark: '#5a4432', tileTop: '#e6cfa2' } },
  // Hoàn Kiếm Gölü ve su kuklası sahnesi (Hanoi): kırmızı vernikli ahşap sütunların ve köprünün koyu şarap-kahve tuğlası; üstü taş silme
  hanoi: { mat: 'brick', cap: 'stone', pal: { tile: '#8c3a2e', tileLight: '#c46a4c', tileDark: '#3a1612', tileTop: '#d89a58' } },
  // Çehel Sütun havuzu (İsfahan): bahçenin ve havuz kenarının soğuk, damarlı krem-turkuaz mermeri; üstü taş silme
  isfahan: { mat: 'marble', cap: 'stone', pal: { tile: '#b8d0cc', tileLight: '#e6f2ee', tileDark: '#3c5258', tileTop: '#d4ece6' } },
  // Burj Khalifa çeşme meydanı (Dubai): iri, ince derzli cilalı krem taş plakalar; üstü taş silme
  dubai: { mat: 'quadratum', cap: 'stone', pal: { tile: '#e4d6ba', tileLight: '#faf2dc', tileDark: '#6a5a44', tileTop: '#f2e6c8' } },
  // Tivoli geçidi (Kopenhag): oyuncak muhafızın kırmızı tuğlalı köşkü; krem taş silme
  kopenhag: { mat: 'brick', cap: 'stone', pal: { tile: '#a8483e', tileLight: '#d8786a', tileDark: '#40201e', tileTop: '#f0e4cc' } },
  // Karnaval buz sarayı (Québec): ışığı geçiren mavi-beyaz buz blokları; üstü kar
  quebec: { mat: 'marble', cap: 'snow', pal: { tile: '#a8c8e0', tileLight: '#e4f2fc', tileDark: '#385a78', tileTop: '#f4fafe' } },
  // San Felipe kalesi (Cartagena): kalın, koyu, kaba kesilmiş sur taşı; üstü taş silme
  cartagena: { mat: 'cyclop', cap: 'stone', pal: { tile: '#8a7258', tileLight: '#bca27e', tileDark: '#30241a', tileTop: '#d4bc94' } },
  // Liman rıhtımı (Valparaíso): vinç ayaklarının mavi-gri çelik plakaları ve iri taş; üstü perçinli kiriş
  valparaiso: { mat: 'cyclop', cap: 'rivet', pal: { tile: '#6a7a92', tileLight: '#a4b4c8', tileDark: '#242e40', tileTop: '#c8d4e0' } },
  // Yu Garden dragon wall (Shanghai): whitewashed lime plaster blocks; the wall top carries a green glazed band
  sanghay: { mat: 'karst', cap: 'jade', pal: { tile: '#e4e0d0', tileLight: '#f8f4e8', tileDark: '#58625c', tileTop: '#3a8a78' } },
  // Kite-thief ghat (Varanasi): big rough river-ghat blocks in sun-baked rose sandstone; stone coping
  varanasi: { mat: 'cyclop', cap: 'stone', pal: { tile: '#b88a68', tileLight: '#e0b48a', tileDark: '#4a3224', tileTop: '#d8a870' } },
  // Taipei 101 damper hall: brushed steel plates under a gold-leaf cap
  taipei: { mat: 'quadratum', cap: 'rivet', pal: { tile: '#9aa4b0', tileLight: '#dce4ee', tileDark: '#2a343e', tileTop: '#e0b43c' } },
  // Laeken royal greenhouses (Brüksel): white-painted iron and damp pale stone, moss along the beds
  bruksel: { mat: 'karst', cap: 'grass', pal: { tile: '#8fa79c', tileLight: '#d6e6da', tileDark: '#2c443c', tileTop: '#5f9a58' } },
  // Pichincha's crater rim (Kito): black volcanic scoria with sulphur crust on top
  kito: { mat: 'rock', cap: 'stone', pal: { tile: '#4e4248', tileLight: '#8a7478', tileDark: '#1c161c', tileTop: '#d8bc48' } },
  // Grossmünster (Zurich): big hand-cut blocks of green-grey molasse, worn pale steps
  zurih: { mat: 'cyclop', cap: 'stone', pal: { tile: '#8e9a7e', tileLight: '#ccd4b0', tileDark: '#343e34', tileTop: '#ece4c4' } },
  // Horseshoe Falls (Toronto): wet black dolostone ledges under spray-fed moss
  toronto: { mat: 'strata', cap: 'grass', pal: { tile: '#3e4e58', tileLight: '#7c96a0', tileDark: '#141e26', tileTop: '#5a9c6c' } },
  // Killi Killi's white arched terrace at dusk (La Paz): lilac limewash, black and white pebble band
  lapaz: { mat: 'marble', cap: 'calcada', pal: { tile: '#b4a2c4', tileLight: '#f6e8f2', tileDark: '#34264c', tileTop: '#ffe4d4' } },
  // Turtle Rock, Terelj (Ulan Batur): huge weathered pink granite, moss and short grass on top
  ulanbator: { mat: 'granite', cap: 'grass', pal: { tile: '#a8867e', tileLight: '#ecc8b0', tileDark: '#36263a', tileTop: '#7a9e54' } },
  // Angkor Thom's south causeway (Siem Reap): long pale grey-green stones with a worn lip
  siemreap: { mat: 'quadratum', cap: 'stone', pal: { tile: '#98a294', tileLight: '#d4dac4', tileDark: '#2c3a3c', tileTop: '#d8dcc0' } },
  // Rizal Park (Manila): pale paving stone under clipped lawn
  manila: { mat: 'quadratum', cap: 'grass', pal: { tile: '#c4b8a4', tileLight: '#f6ead0', tileDark: '#4a4440', tileTop: '#5fae58' } },
  // Sumiyoshi bridge (Osaka): vermilion lacquered timber on the shrine's gravel, red fence band under the walk
  osaka: { mat: 'brick', cap: 'tamagaki', pal: { tile: '#b8483a', tileLight: '#ec8468', tileDark: '#4a1a20', tileTop: '#f0d8b8' } },
  // Stadshuset's Blue Hall (Stokholm): hand-hewn dark red brick, marble steps on top
  stokholm: { mat: 'brick', cap: 'stone', pal: { tile: '#a04c3c', tileLight: '#d07e64', tileDark: '#3c1c1e', tileTop: '#ece2d2' } },
}

/**
 * Per-part ground variety (18 Aralık 2026). A city's ground is not one look from start to finish: the road is a row of parts (columns from
 * `LevelDef.parts`, or position-seeded windows when a city has none) and every part after the first gets its own variant of the city look.
 * Every field is optional and applies on top of the city's `LOOK` / `CITY` palette:
 *   mat / cap  another stone kind or surface cover for this part (e.g. harbour planks instead of rampart ashlar)
 *   pal        replaces single palette entries; tint = [color, amount] pulls the palette toward a colour (kept inside the city's identity)
 *   bw / bh    stone width / row height scale (1 = the material's own course); chip = broken-corner density; dress = moss, crack and
 *              lichen density; capK = thickness of the cap (grass, snow, sand edge)
 * Part i of `PART_LOOKS[city]` is the i-th road part (0 = the first, usually left plain). A city without an entry gets `autoPart`.
 * Neighbouring parts meet in a ragged five-tile band (`RAG`), never in a straight seam: rows pick their own join column.
 */
interface PartLook {
  mat?: Material
  cap?: Cap
  pal?: Partial<Pal>
  tint?: [string, number]
  bw?: number
  bh?: number
  chip?: number
  dress?: number
  capK?: number
  sheet?: Sheet
  /** the walked underside (`soffits`) shows the sky's reflection (Uyuni's salt mirror) */
  mirror?: boolean
  /** the underside of every overhang is a roof edge: glazed tiles, brackets, a gold rim (Xi'an's gates, towers and pagodas) */
  eave?: Eave
}
/** roof edge colours: [tile, lit tile, bracket beam, block, rim] */
const EAVES = {
  grey: ['#565c70', '#949cac', '#8e3a34', '#d8a860', '#e8d0a8'],
  green: ['#2e7458', '#74b88c', '#b83a30', '#3f78a0', '#f4c460'],
  yellow: ['#a87438', '#ecc070', '#c08c48', '#fce4a4', '#fff0c8'],
  bronze: ['#2a2638', '#625a74', '#6c4830', '#d89c4c', '#f0c070'],
  blue: ['#46548c', '#8ca0d0', '#a84434', '#4c9484', '#f0d8a4'],
} as const
type Eave = keyof typeof EAVES
const PART_LOOKS: Partial<Record<CityKey, (PartLook | null)[]>> = {
  // Mumbai: Film City's half-painted set flats -> the wash pens' wet grey concrete -> CSMT's warm sandstone under an iron platform edge -> the sorting yard's
  // turquoise plaster -> the Sea Link's blue-grey pylons -> Marine Drive's cream Art Deco terraces
  mumbai: [
    { mat: 'marble', cap: 'brass', pal: { tile: '#a86478', tileLight: '#fcbcac', tileDark: '#5c3450', tileTop: '#fcc858' }, chip: 0, dress: 0.2, sheet: 'frame' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#74889c', tileLight: '#c8dce4', tileDark: '#26304c', tileTop: '#e4f0f0' }, bw: 1.6, bh: 1.2, chip: 0.6, dress: 1.2 },
    { mat: 'ashlar', cap: 'rivet', pal: { tile: '#b87c50', tileLight: '#fccc94', tileDark: '#44283c', tileTop: '#e85c50' }, chip: 0.3, dress: 0.4 },
    { mat: 'brick', cap: 'pflaster', pal: { tile: '#2c8c8c', tileLight: '#98e0cc', tileDark: '#142c44', tileTop: '#fce0a0' }, bw: 0.9, chip: 0.8, dress: 0.7 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#6478a4', tileLight: '#bcd0f0', tileDark: '#202448', tileTop: '#fcd47c' }, chip: 0, dress: 0, sheet: 'cast' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#d8b494', tileLight: '#fff4d8', tileDark: '#5c3c50', tileTop: '#8cd0bc' }, bw: 2, chip: 0.1, dress: 0.3 },
  ],
  // Nara: Sanjo-dori's brown lattice shopfronts -> Naramachi's soot-dark stone under a pale plaster sill -> Sarusawa's damp green bank masonry -> Isuien's
  // mossy garden stone -> Wakakusa's winter-dry grass over warm earth -> Kasugayama's deep forest rock
  nara: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#94603c', tileLight: '#ecb880', tileDark: '#3c2420', tileTop: '#fcecc8' }, chip: 0, dress: 0.1, sheet: 'lattice' },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#645864', tileLight: '#b4a4ac', tileDark: '#241c2c', tileTop: '#f4ecd8' }, bw: 1.5, chip: 0.3, dress: 0.3 },
    { mat: 'cyclop', cap: 'pflaster', pal: { tile: '#5c8478', tileLight: '#b0d4b8', tileDark: '#18303c', tileTop: '#dce8cc' }, chip: 0.8, dress: 1.4 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#788868', tileLight: '#c4d09c', tileDark: '#28342c', tileTop: '#84b454' }, bw: 0.9, bh: 0.9, dress: 1.6 },
    { mat: 'earth', cap: 'dry', pal: { tile: '#a4744c', tileLight: '#ecc48c', tileDark: '#442c2c', tileTop: '#e4bc64' }, chip: 0.9, dress: 1.1 },
    { mat: 'schist', cap: 'grass', pal: { tile: '#4c6058', tileLight: '#98b894', tileDark: '#14242c', tileTop: '#5c9c58' }, chip: 1.2, dress: 1.6 },
  ],
  // Shiraz: Narenjestan's rose brick under a clipped hedge (null) -> Vakil Bazaar's honey vault brick -> the bathhouse's turquoise tile -> the citadel's
  // patterned dark red brick under battlements -> Hafezieh's pale rose stone -> Eram's damp garden earth
  siraz: [
    null,
    { mat: 'brick', cap: 'stone', pal: { tile: '#bc8450', tileLight: '#fcd094', tileDark: '#482a28', tileTop: '#fce8c0' }, bw: 0.8, bh: 0.8, chip: 0.6, dress: 1.2 },
    { mat: 'marble', cap: 'cini', pal: { tile: '#3c949c', tileLight: '#b4ece0', tileDark: '#143044', tileTop: '#fcecc8' }, chip: 0, dress: 0, sheet: 'tile' },
    { mat: 'brick', cap: 'merlon', pal: { tile: '#9c5448', tileLight: '#f0a484', tileDark: '#341828', tileTop: '#f4c8a0' }, bw: 1.3, chip: 1, dress: 0.6 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#d0a8a4', tileLight: '#fff0e4', tileDark: '#583848', tileTop: '#fffaf0' }, bw: 1.4, chip: 0.2, dress: 0.2 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#7c6858', tileLight: '#ccb490', tileDark: '#2c2430', tileTop: '#74b868' }, chip: 0.8, dress: 1.3 },
  ],
  // Paro: slate terrace walls under ripe rice (null) -> Nyamai Zam's laminated timber -> Ta Dzong's limewashed round wall with a dark rust foot ->
  // the market's painted vermilion fronts -> Chele La's frost-grey scree -> the wet blue-green rock of the waterfall trail
  paro: [
    null,
    { mat: 'marble', cap: 'brass', pal: { tile: '#94583c', tileLight: '#ecb47c', tileDark: '#34202c', tileTop: '#fcd478' }, chip: 0, dress: 0.2, sheet: 'twist' },
    { mat: 'cyclop', cap: 'stone', pal: { tile: '#b8b0b4', tileLight: '#fffaf0', tileDark: '#50343c', tileTop: '#c8644c' }, bw: 1.2, chip: 0.5, dress: 0.6 },
    { mat: 'quadratum', cap: 'dancheong', pal: { tile: '#b4503c', tileLight: '#ffb884', tileDark: '#3c1c34', tileTop: '#f4d488' }, bw: 1.5, chip: 0.1, dress: 0.2 },
    { mat: 'rock', cap: 'snow', pal: { tile: '#7484a4', tileLight: '#ccdcec', tileDark: '#28304c', tileTop: '#f0f8fc' }, chip: 1.3, dress: 0.6, capK: 0.7 },
    { mat: 'karst', cap: 'grass', pal: { tile: '#4c7474', tileLight: '#a4d4bc', tileDark: '#142c3c', tileTop: '#5c9c58' }, chip: 1.1, dress: 1.5 },
  ],
  // Albuquerque: the mesa's own banded earth (null) -> Old Town's smooth hand-plastered adobe -> dark varnished basalt of the petroglyph canyon ->
  // Sandia's watermelon granite under piñon green -> Route 66's turquoise diner panels -> river sand and fallen cottonwood gold
  albuquerque: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#d08c5c', tileLight: '#ffd8a0', tileDark: '#643434', tileTop: '#f8c890' }, bw: 2, bh: 1.6, chip: 0.5, dress: 0.3 },
    { mat: 'cyclop', cap: 'dry', pal: { tile: '#5c4854', tileLight: '#a88890', tileDark: '#20162a', tileTop: '#d8a860' }, bw: 1.5, bh: 1.3, chip: 1.2, dress: 0.7 },
    { mat: 'granite', cap: 'grass', pal: { tile: '#cc7470', tileLight: '#ffc8b4', tileDark: '#4c2440', tileTop: '#6c9c64' }, chip: 1.1, dress: 1.1 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#2c8c90', tileLight: '#a8f0dc', tileDark: '#142c40', tileTop: '#f86c54' }, chip: 0, dress: 0, sheet: 'panel' },
    { mat: 'sand', cap: 'dry', pal: { tile: '#b88c54', tileLight: '#f8dc98', tileDark: '#443024', tileTop: '#f0b43c' }, chip: 0.6, dress: 1.4 },
  ],
  // Bogotá: La Candelaria's yellow plaster and blue tile band -> the Gold Museum's dark hall with a gold strip -> the emerald street's green schist ->
  // Monserrate's grey-brown mountain under grass -> Chingaza's mossy moor in straw-gold tussock -> the Ciclovía's painted walls
  bogota: [
    { mat: 'quadratum', cap: 'cini', pal: { tile: '#d89c48', tileLight: '#ffe4a0', tileDark: '#50303c', tileTop: '#fff4d8' }, bw: 1.4, chip: 0.3, dress: 0.4 },
    { mat: 'marble', cap: 'brass', pal: { tile: '#5c4c6c', tileLight: '#b09cb8', tileDark: '#201a34', tileTop: '#fcd06c' }, chip: 0, dress: 0.1, sheet: 'relief' },
    { mat: 'schist', cap: 'jade', pal: { tile: '#3c7c64', tileLight: '#a4e4bc', tileDark: '#122e34', tileTop: '#e8f4d0' }, chip: 0.6, dress: 0.6 },
    { mat: 'rock', cap: 'grass', pal: { tile: '#8c7868', tileLight: '#d8c4a4', tileDark: '#302834', tileTop: '#5ca054' }, chip: 1.1, dress: 1.2 },
    { mat: 'mossy', cap: 'dry', pal: { tile: '#6c7c60', tileLight: '#bccc9c', tileDark: '#22303a', tileTop: '#d8bc68' }, chip: 0.9, dress: 1.5 },
    { mat: 'marble', cap: 'pflaster', pal: { tile: '#c4605c', tileLight: '#ffc09c', tileDark: '#3c1e3c', tileTop: '#f0ece0' }, chip: 0, dress: 0.1, sheet: 'mural' },
  ],
  // Mérida: rose stucco mansions of the Paseo -> the market's teal tiles -> the hacienda's oxide-red walls -> the well's wet blue-green rock ->
  // Uxmal's fine fitted veneer -> the grass-topped white road at Dzibilchaltún
  merida: [
    { mat: 'quadratum', cap: 'calcada', pal: { tile: '#d08c80', tileLight: '#ffe0cc', tileDark: '#583040', tileTop: '#fff6e4' }, bw: 1.4, chip: 0.2, dress: 0.4 },
    { mat: 'marble', cap: 'cini', pal: { tile: '#348c8c', tileLight: '#b0ecd8', tileDark: '#143844', tileTop: '#ffe4a0' }, chip: 0, dress: 0.1, sheet: 'tile' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#a8442c', tileLight: '#f0a06c', tileDark: '#3c1820', tileTop: '#f8d890' }, bw: 1.3, chip: 1.1, dress: 0.9 },
    { mat: 'strata', cap: 'grass', pal: { tile: '#5c9490', tileLight: '#c0f0dc', tileDark: '#143444', tileTop: '#74b464' }, chip: 1, dress: 1.4 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#c49c64', tileLight: '#ffe8b0', tileDark: '#50342c', tileTop: '#fff0c4' }, bw: 0.8, bh: 0.8, chip: 0.4, dress: 0.5 },
    { mat: 'cyclop', cap: 'grass', pal: { tile: '#a8a488', tileLight: '#f4f0d0', tileDark: '#3c3c40', tileTop: '#94b450' }, chip: 1.3, dress: 1.2 },
  ],
  // Thessaloniki: seafront deck boards, bleached by salt -> the White Tower's lime-washed rough drum -> Aristotelous' rose arcades -> Modiano's glazed
  // market tile -> Ladadika's oil-dark brick -> Ano Poli's banded wall with grass on its crest
  selanik: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#b89470', tileLight: '#f8e0b8', tileDark: '#4c3434', tileTop: '#fff0d4' }, chip: 0, dress: 0.1, sheet: 'boards' },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#c4bca8', tileLight: '#fffaea', tileDark: '#50485c', tileTop: '#fffdf4' }, chip: 0.8, dress: 0.7 },
    { mat: 'ashlar', cap: 'pflaster', pal: { tile: '#cc8c78', tileLight: '#ffdcc0', tileDark: '#56303c', tileTop: '#fff0dc' }, bw: 1.3, chip: 0.2, dress: 0.3 },
    { mat: 'marble', cap: 'zsolnay', pal: { tile: '#3f8878', tileLight: '#b4e4cc', tileDark: '#143438', tileTop: '#ffe8b0' }, chip: 0, dress: 0, sheet: 'tile' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#94603c', tileLight: '#e4b070', tileDark: '#34201c', tileTop: '#e8d090' }, bw: 1.2, chip: 1.2, dress: 1.2 },
    { mat: 'strata', cap: 'grass', pal: { tile: '#a8705c', tileLight: '#ecc4a0', tileDark: '#402830', tileTop: '#84a858' }, chip: 1.1, dress: 1 },
  ],
  // Mostar: beaten copper trays along Kujundžiluk -> worn cobbles of Tepa market -> the towers' dark rough masonry -> the Old Bridge's own pale stone (null) ->
  // the mossy little bridge over the Radobolja -> the Buna's blue-grey karst
  mostar: [
    { mat: 'marble', cap: 'brass', pal: { tile: '#a85c3c', tileLight: '#ffc490', tileDark: '#3c1a1c', tileTop: '#ffdca0' }, chip: 0, dress: 0.1, sheet: 'relief' },
    { mat: 'ashlar', cap: 'pflaster', pal: { tile: '#a07c5c', tileLight: '#ecd0a0', tileDark: '#3c2824', tileTop: '#f8e8c4' }, bw: 0.75, bh: 0.75, chip: 0.7, dress: 0.8 },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#807868', tileLight: '#d0c8ac', tileDark: '#2c2830', tileTop: '#f0e8cc' }, chip: 1.2, dress: 0.9 },
    null,
    { mat: 'mossy', cap: 'grass', pal: { tile: '#7c7c5c', tileLight: '#ccc894', tileDark: '#28302a', tileTop: '#6cac50' }, bw: 0.8, bh: 0.8, dress: 1.2 },
    { mat: 'karst', cap: 'stone', pal: { tile: '#64849c', tileLight: '#c0e0e8', tileDark: '#1c2c48', tileTop: '#e8f4ec' }, chip: 1, dress: 1.1 },
  ],
  // Athens: Monastiraki's pale marble -> the Agora's toppled ochre blocks in dry grass -> Lycabettus' grey limestone under scrub -> the Panathenaic
  // stadium's white marble -> the rose-gold rock of the Acropolis
  atina: [
    null,
    { mat: 'quadratum', cap: 'dry', pal: { tile: '#c49a68', tileLight: '#f0cc94', tileDark: '#54382a', tileTop: '#c8b064' }, bw: 1.2, chip: 1.5, dress: 1.2 },
    { mat: 'rock', cap: 'dry', pal: { tile: '#8e8a86', tileLight: '#ccc6ba', tileDark: '#34323c', tileTop: '#9a9a58' }, chip: 1.2, dress: 1.2 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#dcdcd8', tileLight: '#ffffff', tileDark: '#5c6070', tileTop: '#ffffff' }, bw: 1.5, bh: 1.1, chip: 0.2, dress: 0.1 },
    { mat: 'cyclop', cap: 'stone', pal: { tile: '#cc9a80', tileLight: '#fccfae', tileDark: '#5a3634', tileTop: '#fbe6c8' }, chip: 1.4, dress: 0.8 },
  ],
  // Paris: Montmartre's cream ashlar -> the Seine's damp grey quays -> the Louvre's leaning panes -> the Eiffel Tower's brown girders -> the mossy
  // old piers of the Île de la Cité
  paris: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#8c98a0', tileLight: '#ccd6d8', tileDark: '#303a48', tileTop: '#e0e4dc' }, bw: 1.3, chip: 0.8, dress: 1.4 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#7fb0c8', tileLight: '#e6f8fc', tileDark: '#2c4a64', tileTop: '#f4f8f4' }, chip: 0, dress: 0, sheet: 'glass' },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#8a6248', tileLight: '#cc9c74', tileDark: '#33221e', tileTop: '#d8b088' }, chip: 0, dress: 0.1, sheet: 'truss' },
    { mat: 'cyclop', cap: 'stone', pal: { tile: '#a89a80', tileLight: '#dccfae', tileDark: '#3e3a34', tileTop: '#e8dcc0' }, chip: 1.2, dress: 1.8 },
  ],
  // Kyoto: Fushimi's stone under the red rail -> Arashiyama's mossy grove floor -> Kiyomizu's stage timbers -> Gion's dark machiya lattice -> the
  // Kamo's river granite under grass
  kyoto: [
    null,
    { mat: 'mossy', cap: 'grass', pal: { tile: '#6c7a5c', tileLight: '#a8b884', tileDark: '#26342c', tileTop: '#7cac58' }, chip: 1, dress: 1.8 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#8c5c40', tileLight: '#cc9468', tileDark: '#34201c', tileTop: '#e0bc90' }, chip: 0.2, dress: 0.2, sheet: 'pier' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#5c4440', tileLight: '#a07c64', tileDark: '#221a20', tileTop: '#c8bcae' }, chip: 0.2, dress: 0.2, sheet: 'lattice' },
    { mat: 'granite', cap: 'grass', pal: { tile: '#8c9498', tileLight: '#ccd4d0', tileDark: '#303a44', tileTop: '#8cb068' }, chip: 0.8, dress: 1.2 },
  ],
  // Rome: the Tiber's brick banks -> Trevi's white travertine -> the Forum's broken grey tuff in dry grass -> the Palatine's lozenge brickwork ->
  // the Colosseum's honey blocks
  roma: [
    null,
    { mat: 'marble', cap: 'stone', pal: { tile: '#d8ccb8', tileLight: '#fff6e2', tileDark: '#54505a', tileTop: '#fffaec' }, bw: 1.3, chip: 0.3, dress: 0.4 },
    { mat: 'quadratum', cap: 'dry', pal: { tile: '#908c80', tileLight: '#ccc6b0', tileDark: '#34343a', tileTop: '#c4b468' }, chip: 1.8, dress: 1.4 },
    { mat: 'cyclop', cap: 'grass', pal: { tile: '#a8583e', tileLight: '#e09a70', tileDark: '#42221e', tileTop: '#86a450' }, dress: 0.6, sheet: 'net' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#c8a068', tileLight: '#f8d8a0', tileDark: '#54382a', tileTop: '#ffeec8' }, bw: 1.35, bh: 1.25, chip: 1.4, dress: 0.8 },
  ],
  // Amsterdam: Singel's brick -> the canal belt's wet blue quay stone -> Vondelpark's peat under lawn -> the Rijksmuseum's red brick and tile band ->
  // the Magere Brug's white painted timber
  amsterdam: [
    null,
    { mat: 'granite', cap: 'pflaster', pal: { tile: '#64747e', tileLight: '#a8bac0', tileDark: '#24303c', tileTop: '#c8d0cc' }, bw: 1.2, dress: 1.5 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#64483a', tileLight: '#9c7858', tileDark: '#281c1c', tileTop: '#74a850' }, capK: 1.3, dress: 1.4 },
    { mat: 'brick', cap: 'cini', pal: { tile: '#b8583c', tileLight: '#ec9468', tileDark: '#48201e', tileTop: '#f4dcac' }, bw: 1.1, bh: 1.15, chip: 0.3, dress: 0.4 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#b4bcbc', tileLight: '#f4f8f0', tileDark: '#3c4c58', tileTop: '#ffffff' }, chip: 0.1, dress: 0.2, sheet: 'pier' },
  ],
  // Prague: the Old Town's dark granite -> the Orloj's clockwork -> Most Legií's pale bridge granite and rail -> Újezd's dug-up street -> the castle
  // stairs' ochre rampart -> Hradčany's rose plaster
  prag: [
    null,
    { mat: 'ashlar', cap: 'brass', pal: { tile: '#44587c', tileLight: '#8ca8c4', tileDark: '#1a2238', tileTop: '#f0c868' }, chip: 0.2, dress: 0.2, sheet: 'gears' },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#a4a4a8', tileLight: '#e2e4e2', tileDark: '#383c4a', tileTop: '#eceee8' }, bw: 1.35, chip: 0.4, dress: 0.8 },
    { mat: 'earth', cap: 'pflaster', pal: { tile: '#7c5440', tileLight: '#b88860', tileDark: '#2e1e1e', tileTop: '#c4b8a8' }, dress: 1.2 },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#a08c5c', tileLight: '#dcc88c', tileDark: '#3c3428', tileTop: '#f0e0b0' }, bw: 1.1, chip: 1.3, dress: 1.4 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#cc8c84', tileLight: '#fcd0c0', tileDark: '#50303e', tileTop: '#fff0e0' }, bw: 1.5, bh: 1.3, chip: 0.2, dress: 0.3 },
  ],
  // Vienna: the Naschmarkt's pale stone -> the Hofburg ballroom's red marble and brass -> the Riesenrad's steel -> Schönbrunn's hedges -> the Ring's
  // grey paving
  viyana: [
    null,
    { mat: 'marble', cap: 'brass', pal: { tile: '#9c4048', tileLight: '#e08c80', tileDark: '#381824', tileTop: '#f4d080' }, bw: 1.3, chip: 0, dress: 0.1 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#5c7080', tileLight: '#a4b8c0', tileDark: '#202a38', tileTop: '#d8dcd4' }, chip: 0, dress: 0.2, sheet: 'truss' },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#587448', tileLight: '#98b468', tileDark: '#1e3026', tileTop: '#70a848' }, capK: 1.4, dress: 1.8 },
    { mat: 'ashlar', cap: 'pflaster', pal: { tile: '#8c8c94', tileLight: '#ccccca', tileDark: '#32323e', tileTop: '#d8d4c8' }, bw: 1.2, dress: 0.6 },
  ],
  // Barcelona: La Rambla's golden ashlar -> Barceloneta's salt-bleached piers -> the Sagrada Família's grey-brown carved stone -> Park Güell's
  // broken-tile mosaic -> Montjuïc's red cliff under dry grass
  barselona: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#88847c', tileLight: '#c8c4b4', tileDark: '#34343c', tileTop: '#ece4cc' }, chip: 0.2, dress: 0.6, sheet: 'pier' },
    { mat: 'karst', cap: 'stone', pal: { tile: '#a88468', tileLight: '#e4c4a0', tileDark: '#402e2c', tileTop: '#f8e4c4' }, bw: 1.1, bh: 1.3, chip: 0.6, dress: 0.6 },
    { mat: 'marble', cap: 'cini', pal: { tile: '#d8d0bc', tileLight: '#fffaea', tileDark: '#4c5868', tileTop: '#fff4dc' }, chip: 0, dress: 0.1, sheet: 'shards' },
    { mat: 'rock', cap: 'dry', pal: { tile: '#9c5c48', tileLight: '#d89470', tileDark: '#3c2224', tileTop: '#ccb860' }, chip: 1.2, dress: 1.3 },
  ],
  // Lisbon: Alfama's pale limestone -> tram 28's tiled house fronts -> Santa Justa's iron lattice -> the yellow Praça do Comércio at the river ->
  // Belém's battlemented white stone
  lizbon: [
    null,
    { mat: 'quadratum', cap: 'cini', pal: { tile: '#5880b0', tileLight: '#c8e0f0', tileDark: '#20345c', tileTop: '#f0f4ec' }, chip: 0.2, dress: 0.2, sheet: 'peranakan' },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#6c7468', tileLight: '#b4bca4', tileDark: '#262c2c', tileTop: '#e0dcc0' }, chip: 0, dress: 0.2, sheet: 'truss' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#cc9438', tileLight: '#fcd078', tileDark: '#50341c', tileTop: '#fff0cc' }, bw: 1.15, chip: 0.6, dress: 1 },
    { mat: 'karst', cap: 'merlon', pal: { tile: '#b8b0a4', tileLight: '#f4ecda', tileDark: '#444250', tileTop: '#fffaec' }, bw: 1.15, chip: 0.5, dress: 0.6 },
  ],
  // London: Covent Garden's stock brick -> Westminster Bridge's green iron -> the Embankment's wet granite -> Tower Bridge's blue steel -> the
  // Tower's ragstone battlements
  londra: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#48745c', tileLight: '#90b894', tileDark: '#182c28', tileTop: '#dce4c8' }, chip: 0, dress: 0.2, sheet: 'truss' },
    { mat: 'granite', cap: 'stone', pal: { tile: '#747c84', tileLight: '#b8c0c0', tileDark: '#282e3a', tileTop: '#dcdcd0' }, bw: 1.3, dress: 1.8 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#5c94bc', tileLight: '#b8dcec', tileDark: '#1e3854', tileTop: '#f4f4ec' }, chip: 0, dress: 0.1, sheet: 'panel' },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#a49878', tileLight: '#e0d4ac', tileDark: '#3c3632', tileTop: '#f0e8cc' }, chip: 1.2, dress: 1.2 },
  ],
  // Berlin: Kreuzberg's grey slabs -> the Oberbaum's red brick battlements -> the East Side Gallery's painted concrete -> the TV tower's steel ->
  // the Brandenburg Gate's warm sandstone
  berlin: [
    null,
    { mat: 'brick', cap: 'merlon', pal: { tile: '#983c34', tileLight: '#d07860', tileDark: '#38181e', tileTop: '#e8c0a0' }, chip: 0.8, dress: 0.8 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#a8a8a4', tileLight: '#e8e4d8', tileDark: '#383844', tileTop: '#f0ece0' }, chip: 0.3, dress: 0.3, sheet: 'mural' },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#7c90a4', tileLight: '#d0e0e8', tileDark: '#26324a', tileTop: '#ecf0ec' }, chip: 0, dress: 0.1, sheet: 'panel' },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#c09c68', tileLight: '#f4d8a0', tileDark: '#48362c', tileTop: '#fff0cc' }, bw: 1.3, chip: 0.5, dress: 0.6 },
  ],
  // Venice: the Rialto's grey Istrian stone -> the Grand Canal's mooring timbers -> the calli's flaking red plaster -> San Marco's white marble ->
  // the Riva's weedy quay
  venedik: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#74503c', tileLight: '#b08460', tileDark: '#2a1c20', tileTop: '#e8cca0' }, chip: 0.2, dress: 0.8, sheet: 'pier' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#c06040', tileLight: '#f0a078', tileDark: '#48242a', tileTop: '#f8e4c8' }, bw: 1.4, bh: 1.15, chip: 1.6, dress: 1.2 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#ccd0c8', tileLight: '#ffffff', tileDark: '#4c5868', tileTop: '#ffffff' }, bw: 1.2, chip: 0.2, dress: 0.4 },
    { mat: 'granite', cap: 'stone', pal: { tile: '#58747a', tileLight: '#98b8b4', tileDark: '#1c303a', tileTop: '#dce8dc' }, bw: 1.2, dress: 2 },
  ],
  // Budapest: the Market Hall's cream ashlar -> the Pest embankment's grey setts -> Széchenyi's turquoise pool tiles -> the Chain Bridge's dark
  // iron -> Castle Hill's brown rampart under grass
  budapeste: [
    null,
    { mat: 'granite', cap: 'pflaster', pal: { tile: '#747a84', tileLight: '#b4bcc0', tileDark: '#2a2e3a', tileTop: '#d0d0c8' }, bw: 1.2, dress: 1.2 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#54a0a4', tileLight: '#b4e4dc', tileDark: '#1c444e', tileTop: '#ffe8a4' }, chip: 0, dress: 0.2, sheet: 'tile' },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#50605c', tileLight: '#98a89c', tileDark: '#1c2628', tileTop: '#dcdcc4' }, chip: 0, dress: 0.2, sheet: 'truss' },
    { mat: 'cyclop', cap: 'grass', pal: { tile: '#a07850', tileLight: '#dcb484', tileDark: '#3c2a24', tileTop: '#80a450' }, chip: 1.2, dress: 1.2 },
  ],
  // Reykjavik: Hallgrímskirkja's basalt under snow -> Geysir's rust and silica beds -> Tjörnin's lake ice -> Harpa's glass -> black lava under moss
  reykjavik: [
    null,
    { mat: 'strata', cap: 'stone', pal: { tile: '#a8643c', tileLight: '#e8a870', tileDark: '#402420', tileTop: '#f8ecd0' }, dress: 1.2 },
    { mat: 'marble', cap: 'snow', pal: { tile: '#7cacc8', tileLight: '#d8f0f8', tileDark: '#284c68', tileTop: '#f8fcfc' }, chip: 0, dress: 0.2, sheet: 'sawn' },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#4c8c90', tileLight: '#bcecd8', tileDark: '#183440', tileTop: '#ecf4e4' }, chip: 0, dress: 0, sheet: 'glass' },
    { mat: 'rock', cap: 'grass', pal: { tile: '#48444c', tileLight: '#84808a', tileDark: '#18161e', tileTop: '#88a84c' }, capK: 1.5, chip: 1.4, dress: 2 },
  ],
  // Edinburgh: Princes Street's grey ashlar -> the Royal Mile's brown closes -> the Camera Obscura's dark cabinet with brass -> Arthur's Seat's
  // red volcanic rock under straw -> the Castle's cold battlements
  edinburgh: [
    null,
    { mat: 'cyclop', cap: 'pflaster', pal: { tile: '#8c6848', tileLight: '#c8a07c', tileDark: '#32241f', tileTop: '#d8ccb4' }, chip: 1.2, dress: 1.2 },
    { mat: 'quadratum', cap: 'brass', pal: { tile: '#50466c', tileLight: '#9488b0', tileDark: '#1c182e', tileTop: '#f0cc74' }, bw: 1.3, bh: 1.2, chip: 0, dress: 0.1 },
    { mat: 'rock', cap: 'dry', pal: { tile: '#845440', tileLight: '#c08c68', tileDark: '#2c1e22', tileTop: '#c4b850' }, chip: 1.4, dress: 1.5 },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#6c7080', tileLight: '#b0b4bc', tileDark: '#242636', tileTop: '#d8d8d4' }, bw: 1.2, chip: 1.2, dress: 1.2 },
  ],
  // New York: the Lower East Side's brownstone -> the subway's white tiles -> Central Park's schist -> Hell's Kitchen's red brick and iron -> the
  // Brooklyn Bridge's granite towers
  newyork: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#b8bcb0', tileLight: '#f8f8ec', tileDark: '#34444c', tileTop: '#ecd890' }, chip: 0, dress: 0.4, sheet: 'tile' },
    { mat: 'schist', cap: 'grass', pal: { tile: '#686c74', tileLight: '#a8acb0', tileDark: '#26282e', tileTop: '#74a850' }, capK: 1.2, dress: 1.4 },
    { mat: 'brick', cap: 'rivet', pal: { tile: '#a43c30', tileLight: '#e07c5c', tileDark: '#3c181e', tileTop: '#d8c8b0' }, chip: 1.2, dress: 0.8 },
    { mat: 'granite', cap: 'stone', pal: { tile: '#a0947c', tileLight: '#dcd0b0', tileDark: '#38343a', tileTop: '#f4ead0' }, bw: 1.4, bh: 1.2, chip: 0.6, dress: 0.6 },
  ],
  // Mexico City: the Templo Mayor's red tezontle -> Xochimilco's dark island soil -> the Blue House's cobalt wall -> the Pyramid of the Sun's tan
  // rubble -> the Avenue of the Dead's painted stucco with a pale rim
  meksiko: [
    null,
    { mat: 'earth', cap: 'grass', pal: { tile: '#5c4434', tileLight: '#94704c', tileDark: '#241a1a', tileTop: '#68b050' }, capK: 1.5, dress: 1.5 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#345cac', tileLight: '#78a4e4', tileDark: '#182450', tileTop: '#f4d8a8' }, bw: 1.5, bh: 1.3, chip: 0.3, dress: 0.3 },
    { mat: 'cyclop', cap: 'dry', pal: { tile: '#a48c64', tileLight: '#dcc894', tileDark: '#40342c', tileTop: '#d4c070' }, bw: 0.9, chip: 1.4, dress: 1.2 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#b84c3c', tileLight: '#f09470', tileDark: '#481c22', tileTop: '#ffe8c4' }, bw: 1.3, chip: 1.2, dress: 0.8 },
  ],
  // Havana: Habana Vieja's coral stone -> the Prado's rose terrazzo -> the Malecón's wet sea wall -> Callejón de Hamel's painted walls -> La
  // Cabaña's brown ramparts
  havana: [
    null,
    { mat: 'marble', cap: 'calcada', pal: { tile: '#c48084', tileLight: '#fcc4b8', tileDark: '#4c2c3a', tileTop: '#fff0dc' }, bw: 1.2, chip: 0.4, dress: 0.4 },
    { mat: 'granite', cap: 'stone', pal: { tile: '#708488', tileLight: '#b0c8c4', tileDark: '#243640', tileTop: '#e0ead8' }, bw: 1.4, dress: 2 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#c4a878', tileLight: '#fce4b4', tileDark: '#443040', tileTop: '#fff0c8' }, chip: 0.3, dress: 0.3, sheet: 'mural' },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#94704c', tileLight: '#d0a878', tileDark: '#362620', tileTop: '#f0d8a8' }, chip: 1.3, dress: 1.2 },
  ],
  // Rio: Lapa under the Selarón steps' painted risers -> the Arcos' whitewash -> Sugarloaf's bare granite -> Copacabana's sand and wave paving ->
  // Arpoador's sea-worn rose rock
  rio: [
    { mat: 'quadratum', cap: 'calcada', pal: { tile: '#b83c34', tileLight: '#f0a05c', tileDark: '#441a22', tileTop: '#f4e4c0' }, chip: 0.2, dress: 0.2, sheet: 'steps' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#dcd4c4', tileLight: '#fffcf0', tileDark: '#545460', tileTop: '#fffcf0' }, bw: 1.2, chip: 0.6, dress: 0.8 },
    { mat: 'granite', cap: 'grass', pal: { tile: '#746a70', tileLight: '#b0a4a0', tileDark: '#28242e', tileTop: '#58a850' }, bw: 1.5, bh: 1.3, dress: 1.6 },
    { mat: 'sand', cap: 'calcada', pal: { tile: '#dcb47c', tileLight: '#fff0c0', tileDark: '#644630', tileTop: '#fffae8' }, dress: 0.5 },
    { mat: 'rock', cap: 'stone', pal: { tile: '#9c6c60', tileLight: '#d8a490', tileDark: '#38242c', tileTop: '#f0d8bc' }, chip: 1.2, dress: 1.6 },
  ],
  // Buenos Aires: La Boca's red brick -> the Subte's green glazed tiles -> the Obelisk's white stone -> Puerto Madero's blue dock plates
  buenosaires: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#649c84', tileLight: '#c4e8c8', tileDark: '#1c3c38', tileTop: '#f0e4b8' }, chip: 0, dress: 0.4, sheet: 'tile' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#d4d0c4', tileLight: '#fffef4', tileDark: '#4c4e5c', tileTop: '#fffef4' }, bw: 1.4, bh: 1.15, chip: 0.2, dress: 0.2 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#4c6c90', tileLight: '#94b8d0', tileDark: '#1a2a44', tileTop: '#e8e0c4' }, chip: 0, dress: 0.6, sheet: 'panel' },
  ],
  // Cusco: San Pedro's grey fieldstone -> Hatunrumiyoc's great fitted green-brown stones -> the Plaza's rose andesite -> Sacsayhuamán's pale
  // giants -> the Qhapaq Ñan's mountain soil under ichu grass
  cusco: [
    null,
    { mat: 'cyclop', cap: 'stone', pal: { tile: '#746850', tileLight: '#b0a47c', tileDark: '#2a2622', tileTop: '#e0d8b4' }, bw: 1.5, bh: 1.35, chip: 0.2, dress: 0.6 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#b8705c', tileLight: '#f0ac8c', tileDark: '#462828', tileTop: '#fce0c0' }, bw: 1.1, chip: 0.6, dress: 0.6 },
    { mat: 'karst', cap: 'grass', pal: { tile: '#aca894', tileLight: '#ece6cc', tileDark: '#3c3e44', tileTop: '#94b058' }, bw: 1.5, bh: 1.35, dress: 1.2 },
    { mat: 'earth', cap: 'dry', pal: { tile: '#845438', tileLight: '#c08858', tileDark: '#30201e', tileTop: '#d8bc60' }, capK: 1.5, dress: 1.4 },
  ],
  // San Francisco: the wharf canneries' brick -> the Powell-Hyde line's slate street and rail -> Lombard's cream terraces and flower beds ->
  // Chinatown's lacquer red under painted green beams
  sanfrancisco: [
    null,
    { mat: 'granite', cap: 'rivet', pal: { tile: '#5c6c7c', tileLight: '#a0b4bc', tileDark: '#20283a', tileTop: '#e4dcc4' }, bw: 1.3, chip: 0.6, dress: 0.8 },
    { mat: 'ashlar', cap: 'grass', pal: { tile: '#ccac84', tileLight: '#fce4b8', tileDark: '#4c3a34', tileTop: '#6cac54' }, capK: 1.4, dress: 1.4 },
    { mat: 'brick', cap: 'dancheong', pal: { tile: '#b0342c', tileLight: '#ec7c58', tileDark: '#40141e', tileTop: '#5ca888' }, bw: 1.1, chip: 0.4, dress: 0.4 },
  ],
  // Chicago: the Riverwalk's brick -> the Loop's green steel frames -> Marina City's round concrete -> Navy Pier's boards
  chicago: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#4c6860', tileLight: '#94b0a0', tileDark: '#1a2a2c', tileTop: '#e4d8b4' }, chip: 0, dress: 0.4, sheet: 'truss' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#b0a898', tileLight: '#ece4d0', tileDark: '#3c3a42', tileTop: '#fff8e4' }, bw: 1.4, chip: 0.2, dress: 0.4, sheet: 'cast' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#88603c', tileLight: '#c89c68', tileDark: '#32221e', tileTop: '#f4d8a4' }, chip: 0.2, dress: 0.4, sheet: 'pier' },
  ],
  // New Orleans: Bourbon Street's old plaster -> St. Charles' oak ground -> the river bridge's steel -> the parade floats' purple and gold -> the
  // warehouse brick -> St. Louis Cemetery's plain whitewashed tomb stone
  neworleans: [
    null,
    { mat: 'earth', cap: 'grass', pal: { tile: '#64483c', tileLight: '#9c785c', tileDark: '#261c1e', tileTop: '#70a44c' }, capK: 1.4, dress: 1.6 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#64788c', tileLight: '#acc0cc', tileDark: '#202c3e', tileTop: '#e4e4d8' }, chip: 0, dress: 0.3, sheet: 'truss' },
    { mat: 'quadratum', cap: 'brass', pal: { tile: '#6c408c', tileLight: '#b488cc', tileDark: '#28163a', tileTop: '#f8cc58' }, chip: 0, dress: 0.1, sheet: 'court' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#9c4834', tileLight: '#d88860', tileDark: '#3a1e1e', tileTop: '#ecd4b0' }, chip: 1.6, dress: 1.4 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#c4c0b4', tileLight: '#f8f4e4', tileDark: '#444650', tileTop: '#fcf8e8' }, chip: 1, dress: 1 },
  ],
  // Honolulu: Waikiki's basalt -> Diamond Head's tan tuff beds -> the Pali's mossy cliff -> Hanauma's coral rock -> the Aloha Tower's cream stone
  honolulu: [
    null,
    { mat: 'strata', cap: 'dry', pal: { tile: '#ac7c4c', tileLight: '#e8bc80', tileDark: '#402a24', tileTop: '#d8c064' }, dress: 1 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#4c6850', tileLight: '#88ac74', tileDark: '#182a26', tileTop: '#54b44c' }, capK: 1.5, dress: 2 },
    { mat: 'karst', cap: 'stone', pal: { tile: '#c87c68', tileLight: '#fcbca0', tileDark: '#4c2a34', tileTop: '#ffecd0' }, chip: 1.2, dress: 0.8 },
    { mat: 'quadratum', cap: 'cini', pal: { tile: '#d0bc8c', tileLight: '#fff0c4', tileDark: '#48403c', tileTop: '#fff8dc' }, bw: 1.2, chip: 0.2, dress: 0.3 },
  ],
  // Tokyo: Asakusa's temple stone -> Meiji's dark forest soil -> Shibuya's slate concrete under the striped crossing -> Tokyo Station's red brick ->
  // the Skytree's pale steel lattice
  tokyo: [
    null,
    { mat: 'earth', cap: 'grass', pal: { tile: '#544436', tileLight: '#88705c', tileDark: '#1e1a1c', tileTop: '#6ca050' }, capK: 1.4, dress: 1.6 },
    { mat: 'quadratum', cap: 'calcada', pal: { tile: '#5c6480', tileLight: '#a4acc8', tileDark: '#202438', tileTop: '#f4f4f0' }, bw: 1.4, chip: 0, dress: 0.2, sheet: 'cast' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#b04c38', tileLight: '#e88c68', tileDark: '#401e20', tileTop: '#fff0dc' }, chip: 0.2, dress: 0.2 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#84a0b8', tileLight: '#d8ecf4', tileDark: '#283c54', tileTop: '#f8fcf8' }, chip: 0, dress: 0.1, sheet: 'truss' },
  ],
  // Seoul: Gyeongbokgung's granite -> Bukchon's brown brick walls under slate -> Myeongdong's violet night concrete -> Namsan's pine rock -> the Han
  // bridges' blue plates
  seul: [
    null,
    { mat: 'brick', cap: 'stone', pal: { tile: '#98684c', tileLight: '#d4a480', tileDark: '#36241f', tileTop: '#b8bcc4' }, bw: 1.15, bh: 1.15, chip: 0.5, dress: 0.8 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#665870', tileLight: '#bca8b8', tileDark: '#2a2032', tileTop: '#f4d8b0' }, bw: 1.4, chip: 0, dress: 0.2, sheet: 'cast' },
    { mat: 'granite', cap: 'grass', pal: { tile: '#888078', tileLight: '#c4bca8', tileDark: '#302e34', tileTop: '#6c9c54' }, bw: 1.2, dress: 1.5 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#50809c', tileLight: '#a4ccd8', tileDark: '#1c3248', tileTop: '#ecf0e4' }, chip: 0, dress: 0.3, sheet: 'panel' },
  ],
  // Beijing: the hutong's grey brick -> the Forbidden City's red wall under a yellow rim -> Tiananmen's plain pale paving -> the Temple of Heaven's
  // white marble and blue band -> Mutianyu's green-brown battlements
  pekin: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#a83428', tileLight: '#e47850', tileDark: '#3e161c', tileTop: '#f4c858' }, bw: 1.6, bh: 1.4, chip: 0.2, dress: 0.2 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#b0a48c', tileLight: '#e8dcc0', tileDark: '#403a38', tileTop: '#f8f0d8' }, bw: 1.35, chip: 0.2, dress: 0.2 },
    { mat: 'marble', cap: 'cini', pal: { tile: '#d0d8dc', tileLight: '#ffffff', tileDark: '#34507c', tileTop: '#f8fcff' }, bw: 1.2, chip: 0.1, dress: 0.2 },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#80785c', tileLight: '#bcb48c', tileDark: '#2c2c28', tileTop: '#e4dcb4' }, chip: 1.2, dress: 1.6 },
  ],
  // Bangkok: the floating market's brick -> the Chao Phraya's rotting pier -> Wat Arun's white porcelain-edged plaster -> Yaowarat's red and gold ->
  // Sukhumvit's Skytrain concrete
  bangkok: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#6c5444', tileLight: '#a88868', tileDark: '#281e20', tileTop: '#dcc498' }, chip: 0.4, dress: 1, sheet: 'pier' },
    { mat: 'marble', cap: 'zsolnay', pal: { tile: '#d8d0c0', tileLight: '#fffaf0', tileDark: '#4c5060', tileTop: '#fff8e8' }, chip: 0.2, dress: 0.3 },
    { mat: 'brick', cap: 'brass', pal: { tile: '#a42c2c', tileLight: '#e87454', tileDark: '#3a1220', tileTop: '#f8c850' }, bw: 1.2, chip: 0.4, dress: 0.4 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#8c98a4', tileLight: '#d4dce0', tileDark: '#2c3444', tileTop: '#f0f0e8' }, bw: 1.4, chip: 0, dress: 0.4, sheet: 'cast' },
  ],
  // Samarkand: the bazaar's ochre brick -> Shah-i-Zinda's turquoise tilework -> the Silk Road's dunes -> Ulugh Beg's cool observatory marble with a
  // brass arc -> Bibi-Khanym's red-brown brick
  semerkant: [
    null,
    { mat: 'marble', cap: 'cini', pal: { tile: '#38849c', tileLight: '#90d8d8', tileDark: '#143048', tileTop: '#f0ecd0' }, chip: 0.2, dress: 0.2 },
    { mat: 'canyon', cap: 'dune', pal: { tile: '#cc9058', tileLight: '#fcd098', tileDark: '#5c3828', tileTop: '#f8d8a0' }, dress: 0.8 },
    { mat: 'ashlar', cap: 'brass', pal: { tile: '#848e98', tileLight: '#ccd4d4', tileDark: '#2c323e', tileTop: '#f0cc78' }, bw: 1.2, chip: 0.4, dress: 0.4 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#a05c40', tileLight: '#dc9870', tileDark: '#3c2422', tileTop: '#b4e0d4' }, bw: 1.1, chip: 1.4, dress: 1 },
  ],
  // Jaipur: Johari's pink sandstone -> Hawa Mahal's red latticed bays -> Jantar Mantar's smooth yellow stone -> the stepwell's damp grey-green steps ->
  // Amber's honey battlements
  jaipur: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#b84c3c', tileLight: '#f09874', tileDark: '#481c24', tileTop: '#f2b488' }, chip: 0.1, dress: 0.1, sheet: 'lace' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#d0a44c', tileLight: '#ffe08c', tileDark: '#54381e', tileTop: '#f4cc78' }, bw: 1.6, bh: 1.3, chip: 0.1, dress: 0.1 },
    { mat: 'karst', cap: 'stone', pal: { tile: '#78805c', tileLight: '#b8bc8c', tileDark: '#262e2a', tileTop: '#c8c684' }, dress: 1.8 },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#c08840', tileLight: '#f8c878', tileDark: '#4c2e20', tileTop: '#f2c070' }, chip: 1, dress: 1 },
  ],
  // Hong Kong: Mong Kok's grey blocks -> the Mid-Levels' mossy retaining walls -> Wan Chai's Blue House -> the Star Ferry's green hull plates -> the
  // Peak's brown hill rock
  hongkong: [
    null,
    { mat: 'mossy', cap: 'grass', pal: { tile: '#6c7464', tileLight: '#a8b094', tileDark: '#242c2a', tileTop: '#68a458' }, dress: 1.8 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#346ca8', tileLight: '#7cb4e0', tileDark: '#162848', tileTop: '#fce4a0' }, bw: 1.6, bh: 1.4, chip: 0.5, dress: 0.5 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#3c7058', tileLight: '#88b898', tileDark: '#142c28', tileTop: '#f8f4e0' }, chip: 0, dress: 0.4, sheet: 'panel' },
    { mat: 'rock', cap: 'grass', pal: { tile: '#805c48', tileLight: '#bc9070', tileDark: '#2c2022', tileTop: '#60a44c' }, capK: 1.3, dress: 1.5 },
  ],
  // Singapore: Pagoda Street's grey-green stone -> Lau Pa Sat's amber food-hall tiles under an iron rail -> Clarke Quay's flowered shophouse tiles ->
  // the Gardens' planted walls -> Marina Bay's smooth pale concrete
  singapur: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#c88c40', tileLight: '#fcd48c', tileDark: '#4c3024', tileTop: '#fcf8e4' }, chip: 0, dress: 0.3, sheet: 'tile' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#d47868', tileLight: '#ffc8ac', tileDark: '#4c2434', tileTop: '#fff0d8' }, chip: 0.1, dress: 0.1, sheet: 'peranakan' },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#546c58', tileLight: '#90b080', tileDark: '#1a2c2a', tileTop: '#58b454' }, capK: 1.5, dress: 2 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#a4b0c0', tileLight: '#ecf4f8', tileDark: '#303c54', tileTop: '#fcfcf8' }, bw: 1.5, chip: 0, dress: 0.1, sheet: 'cast' },
  ],
  // Kathmandu: Thamel's orange brick -> Boudhanath's plain whitewash and saffron rim -> Swayambhunath's wooded hill -> Durbar Square's dark carved
  // lattice -> Pashupatinath's quiet river stone
  kathmandu: [
    null,
    { mat: 'marble', cap: 'stone', pal: { tile: '#dcd4c4', tileLight: '#fffcf0', tileDark: '#54505a', tileTop: '#fcd070' }, bw: 1.3, chip: 0.2, dress: 0.2 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#6c705c', tileLight: '#a8ac84', tileDark: '#242a26', tileTop: '#6ca44c' }, dress: 1.8 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#6c3c2c', tileLight: '#b0744c', tileDark: '#26161a', tileTop: '#ecc498' }, chip: 0.2, dress: 0.2, sheet: 'lattice' },
    { mat: 'granite', cap: 'stone', pal: { tile: '#848890', tileLight: '#c4c8c4', tileDark: '#2c303a', tileTop: '#e4e4d8' }, chip: 0.5, dress: 0.8 },
  ],
  // Petra: the Siq's rose canyon -> the Treasury's smooth cut rose blocks -> the Royal Tombs' violet beds -> the Nabataean channels' blown sand ->
  // the Monastery's brown mountain rock
  petra: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#d88060', tileLight: '#ffc49c', tileDark: '#582c2c', tileTop: '#ffe4c0' }, bw: 1.4, bh: 1.2, chip: 0.3, dress: 0.4 },
    { mat: 'strata', cap: 'stone', pal: { tile: '#8c5c74', tileLight: '#d49cac', tileDark: '#301e30', tileTop: '#f0ccc0' }, dress: 0.8 },
    { mat: 'sand', cap: 'dune', pal: { tile: '#d0a464', tileLight: '#ffe0a0', tileDark: '#5c3c28', tileTop: '#fce4ac' }, dress: 0.6 },
    { mat: 'rock', cap: 'dry', pal: { tile: '#80604c', tileLight: '#bc9878', tileDark: '#2c2224', tileTop: '#c8b464' }, chip: 1.3, dress: 1.3 },
  ],
  // Naples: the harbour's lava blocks with the majolica edge -> the Spanish Quarters' peeling coral plaster over brick -> Spaccanapoli's yellow tuff
  // palaces -> the green, damp tuff of the buried cisterns -> Pompeii's lozenge masonry in red -> Vesuvius: rust-black cinder under grey ash
  napoli: [
    null,
    { mat: 'brick', cap: 'stone', pal: { tile: '#c06a58', tileLight: '#f4ae90', tileDark: '#4a2230', tileTop: '#ffe8c4' }, bw: 1.5, bh: 1.2, chip: 1.4, dress: 1.2 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#c69a4c', tileLight: '#ffdc90', tileDark: '#4c3026', tileTop: '#fff2ca' }, bw: 1.05, bh: 0.9, chip: 0.9, dress: 1 },
    { mat: 'sand', cap: 'stone', pal: { tile: '#7c8464', tileLight: '#c4cc9c', tileDark: '#20302c', tileTop: '#dce4b8' }, chip: 1, dress: 1.6 },
    { mat: 'cyclop', cap: 'stone', pal: { tile: '#a8463a', tileLight: '#e8a07c', tileDark: '#42161e', tileTop: '#fbeacc' }, dress: 0.3, sheet: 'net' },
    { mat: 'rock', cap: 'dune', pal: { tile: '#5c3e42', tileLight: '#b47a64', tileDark: '#1e121a', tileTop: '#c4b4ac' }, chip: 1.4, dress: 0.8 },
  ],
  // Dublin: Liffey granite under a white iron rail -> Temple Bar's brick with painted front doors -> the Long Room's oak shelves -> the canal
  // lock's mossy ashlar -> Phoenix Park's dark loam -> Howth's rose-grey quartzite under gorse
  dublin: [
    { mat: 'granite', cap: 'rivet', pal: { tile: '#78868e', tileLight: '#ccd8d4', tileDark: '#26303a', tileTop: '#f6f6ea' }, bw: 1.3, bh: 1.1, chip: 0.4, dress: 0.8 },
    { mat: 'brick', cap: 'pflaster', pal: { tile: '#9e4c3e', tileLight: '#dc8c6c', tileDark: '#381820', tileTop: '#ccd0c8' }, bw: 1.1, chip: 0.8, dress: 0.5, sheet: 'doors' },
    { mat: 'marble', cap: 'brass', pal: { tile: '#6a4028', tileLight: '#c48a54', tileDark: '#24120e', tileTop: '#f6dca4' }, chip: 0, dress: 0.1, sheet: 'books' },
    { mat: 'mossy', cap: 'stone', pal: { tile: '#7e8a72', tileLight: '#c8d0a8', tileDark: '#22302a', tileTop: '#e8ecd0' }, bw: 1.5, bh: 1, chip: 0.6, dress: 1.6 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#70523e', tileLight: '#ac8a64', tileDark: '#261a18', tileTop: '#6cb83e' }, capK: 1.4, dress: 1.2 },
    { mat: 'canyon', cap: 'dry', pal: { tile: '#98848e', tileLight: '#e0ccc8', tileDark: '#342c40', tileTop: '#ecc83c' }, chip: 1, dress: 1.2 },
  ],
  // Valencia: crates of oranges in the Central Market -> the Silk Exchange's twisted columns -> the Turia garden's red river earth -> the Fallas
  // workshop's glued newspaper -> the white broken-tile ribs of the City of Arts -> the Albufera's black rice mud under gold stalks
  valensiya: [
    { mat: 'marble', cap: 'zsolnay', pal: { tile: '#a87444', tileLight: '#f0c484', tileDark: '#42241c', tileTop: '#fff0d0' }, chip: 0, dress: 0.1, sheet: 'citrus' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#c8a47c', tileLight: '#fff0cc', tileDark: '#5a3c34', tileTop: '#fff6e0' }, chip: 0, dress: 0.1, sheet: 'twist' },
    { mat: 'earth', cap: 'grass', pal: { tile: '#b4704a', tileLight: '#f0b07c', tileDark: '#46221e', tileTop: '#7cbc44' }, dress: 1 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#cfc4b0', tileLight: '#fff8e6', tileDark: '#5c4c50', tileTop: '#ffc83c' }, chip: 0, dress: 0.1, sheet: 'papier' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#d8e4e6', tileLight: '#ffffff', tileDark: '#7690a4', tileTop: '#ffffff' }, chip: 0, dress: 0.1, sheet: 'shards' },
    { mat: 'strata', cap: 'dry', pal: { tile: '#6e5648', tileLight: '#b8987c', tileDark: '#241a1c', tileTop: '#f0c43c' }, dress: 1 },
  ],
  // Panama: Casco Viejo's rose coral stone -> Miraflores' stained lock wall -> the cut's banded clay -> drowned trunks and planks of Gatun ->
  // the forest's laterite -> the new locks' clean blue concrete
  panama: [
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#d49484', tileLight: '#ffdcc4', tileDark: '#583040', tileTop: '#fff6e4' }, bw: 1.1, chip: 1, dress: 1 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#8c9080', tileLight: '#d4d4b8', tileDark: '#2c342e', tileTop: '#f6c83c' }, chip: 0, dress: 0.2, sheet: 'lock' },
    { mat: 'canyon', cap: 'dry', pal: { tile: '#bc7a48', tileLight: '#fcc88c', tileDark: '#48241e', tileTop: '#d4c05c' }, chip: 1.2, dress: 0.8 },
    { mat: 'marble', cap: 'grass', pal: { tile: '#74685e', tileLight: '#bcb098', tileDark: '#1e2422', tileTop: '#58a058' }, chip: 0, dress: 0.4, sheet: 'pier' },
    null,
    { mat: 'marble', cap: 'rivet', pal: { tile: '#7ca0ae', tileLight: '#dcf0ec', tileDark: '#22424e', tileTop: '#ffffff' }, chip: 0, dress: 0.1, sheet: 'lock' },
  ],
  // Tbilisi: the bath domes' thin brick -> the gorge's slaty schist under autumn moss -> Narikala's straw-coloured rubble and merlons -> carved
  // balconies in faded blue -> the clock tower's patched timber -> the funicular's painted plate under the park's grass
  tiflis: [
    { mat: 'brick', cap: 'stone', pal: { tile: '#b8744a', tileLight: '#fcc48c', tileDark: '#42202a', tileTop: '#ffeac4' }, bw: 1.5, bh: 0.75, chip: 0.5, dress: 0.7 },
    { mat: 'schist', cap: 'grass', pal: { tile: '#7c6e72', tileLight: '#c8b4a4', tileDark: '#2a2030', tileTop: '#a4a83c' }, chip: 1, dress: 1.6 },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#b08c5e', tileLight: '#f4d49c', tileDark: '#3e2a2a', tileTop: '#ffeac0' }, bw: 1.1, chip: 1.3, dress: 1 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#5e8c98', tileLight: '#b8dcd4', tileDark: '#20303e', tileTop: '#ffeccc' }, chip: 0, dress: 0.1, sheet: 'lace' },
    { mat: 'marble', cap: 'zsolnay', pal: { tile: '#dcb488', tileLight: '#fff0cc', tileDark: '#5a3230', tileTop: '#ffeac0' }, chip: 0, dress: 0.2, sheet: 'frame' },
    { mat: 'marble', cap: 'grass', pal: { tile: '#b84848', tileLight: '#f8a888', tileDark: '#3e1628', tileTop: '#8cb048' }, chip: 0, dress: 0.2, sheet: 'panel' },
  ],
  // Los Angeles: the beach bowl's painted concrete -> the seaside court's sun-faded asphalt and brick -> the film lot's plywood flats -> the purple
  // and gold hall under gleaming maple -> La Brea's black asphalt full of bones -> Griffith Park's ochre hill under dry grass
  losangeles: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#3e8090', tileLight: '#8cd0cc', tileDark: '#142c44', tileTop: '#ffe6bc' }, chip: 0, dress: 0.4, sheet: 'mural' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#d07868', tileLight: '#ffc0a0', tileDark: '#4c1e34', tileTop: '#fff2cc' }, bw: 1.35, bh: 1.1, chip: 0.7, dress: 0.6 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#a08468', tileLight: '#f0d4a4', tileDark: '#342430', tileTop: '#dcd4cc' }, chip: 0, dress: 0.2, sheet: 'frame' },
    { mat: 'marble', cap: 'brass', pal: { tile: '#5e3a98', tileLight: '#b490ec', tileDark: '#1e0e40', tileTop: '#f8c06c' }, chip: 0, dress: 0, sheet: 'court' },
    { mat: 'strata', cap: 'stone', pal: { tile: '#54483e', tileLight: '#a8906c', tileDark: '#16121c', tileTop: '#e0bc88' }, chip: 1, dress: 0.6, sheet: 'fossil' },
    { mat: 'canyon', cap: 'dry', pal: { tile: '#b88250', tileLight: '#fccc88', tileDark: '#442428', tileTop: '#e8bc5c' }, chip: 1.2, dress: 1.2 },
  ],
  // Montreal: the old port's brick under snow -> an outdoor rink's white dashers over ice -> the metro's glazed tile -> stacked pale concrete
  // cubes -> the mountain's grey schist and roots -> the great hall's painted boards
  montreal: [
    null,
    { mat: 'marble', cap: 'snow', pal: { tile: '#dce8f0', tileLight: '#ffffff', tileDark: '#5880a4', tileTop: '#ffffff' }, chip: 0, dress: 0, sheet: 'boards' },
    { mat: 'marble', cap: 'pflaster', pal: { tile: '#d88434', tileLight: '#ffd488', tileDark: '#54241c', tileTop: '#e8e0d4' }, chip: 0, dress: 0.1, sheet: 'tile' },
    { mat: 'marble', cap: 'snow', pal: { tile: '#a8a4a4', tileLight: '#ece8e0', tileDark: '#3c3c50', tileTop: '#f8fcff' }, chip: 0, dress: 0.3, sheet: 'lock' },
    { mat: 'schist', cap: 'snow', pal: { tile: '#6c7480', tileLight: '#b8c4c8', tileDark: '#20283a', tileTop: '#ffffff' }, bw: 1.2, chip: 1.2, dress: 1.4 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#a83444', tileLight: '#f89884', tileDark: '#380e24', tileTop: '#f0f8ff' }, chip: 0, dress: 0, sheet: 'boards' },
  ],
  // Guanajuato: Pósitos street's cobalt plaster over brick with a glazed edge -> the kissing alley's raspberry ashlar -> the underground street's own
  // sage rubble -> the Valenciana's silver-veined schist -> the university's pale battlemented stone -> the dry rose cliff under the Pípila
  guanajuato: [
    { mat: 'brick', cap: 'zsolnay', pal: { tile: '#4a6ca0', tileLight: '#a8d0e8', tileDark: '#182444', tileTop: '#fff0cc' }, bw: 1.4, bh: 1.2, chip: 1.2, dress: 0.9 },
    { mat: 'ashlar', cap: 'cini', pal: { tile: '#a84860', tileLight: '#f8a89c', tileDark: '#3c1430', tileTop: '#ffe4c0' }, bw: 1.2, chip: 0.7, dress: 0.7 },
    null,
    { mat: 'schist', cap: 'stone', pal: { tile: '#67627c', tileLight: '#c8c8dc', tileDark: '#1e1a30', tileTop: '#d8ccc4' }, chip: 1.3, dress: 1 },
    { mat: 'quadratum', cap: 'merlon', pal: { tile: '#a4a890', tileLight: '#f0f0d4', tileDark: '#3c4440', tileTop: '#fffae4' }, bw: 1.1, chip: 0.3, dress: 0.4 },
    { mat: 'canyon', cap: 'dry', pal: { tile: '#ac6a5c', tileLight: '#f4b894', tileDark: '#40202c', tileTop: '#d8b45c' }, chip: 1, dress: 1.2 },
  ],
  // Agra: the little tomb's ivory marble, stone flowers and pierced screens -> the dug-out earth of the moonlight garden -> the ghat's pale river
  // stone -> the fort's dark battlemented ashlar -> the mirror palace -> the well house's thin old brick -> the great gate (the city's own look)
  agra: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#ccae8c', tileLight: '#fff6e2', tileDark: '#5c3c40', tileTop: '#fffcf2' }, chip: 0, dress: 0.1, sheet: 'inlay' },
    { mat: 'earth', cap: 'grass', pal: { tile: '#7c5a48', tileLight: '#bc9474', tileDark: '#281a20', tileTop: '#5ca058' }, dress: 1.2 },
    { mat: 'sand', cap: 'stone', pal: { tile: '#a88058', tileLight: '#f0cc98', tileDark: '#3c2828', tileTop: '#ffeccc' }, chip: 0.8, dress: 1.2 },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#80302c', tileLight: '#d8745c', tileDark: '#2c0e18', tileTop: '#ffc8a0' }, bw: 1.15, chip: 1.2, dress: 0.9 },
    { mat: 'marble', cap: 'brass', pal: { tile: '#1c5c5c', tileLight: '#7cc4b8', tileDark: '#0a2430', tileTop: '#ffdc94' }, chip: 0, dress: 0, sheet: 'sheesh' },
    { mat: 'brick', cap: 'stone', pal: { tile: '#b4683c', tileLight: '#f8b880', tileDark: '#40201c', tileTop: '#ffe6c0' }, bw: 1.6, bh: 0.72, chip: 0.8, dress: 1.2 },
    null,
  ],
  // Harbin: river ice sawn into blocks, bubbles inside -> Central Street's loaf-shaped granite setts in snow -> the cathedral square's dark red brick -> packed snow
  // and lamp-lit ice bricks -> green river ice full of cracks -> neon ice of the snow world
  // Bruges: whitewashed lace houses of Balstraat -> the mossy quay of Rozenhoedkaai -> the Belfry's honey ashlar with battlements -> the steel pipe under the
  // streets -> the grassed rampart of Kruisvest -> the lock wall of Minnewater
  brugge: [
    { mat: 'brick', cap: 'stone', pal: { tile: '#d4c6b0', tileLight: '#fff6e4', tileDark: '#5c4038', tileTop: '#b8503c' }, chip: 0.3, dress: 0.3 },
    { mat: 'mossy', cap: 'stone', pal: { tile: '#7c6858', tileLight: '#c0a888', tileDark: '#26302c', tileTop: '#ccc4a8' }, bw: 0.9, chip: 0.8, dress: 1.5 },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#c89c58', tileLight: '#fce0a0', tileDark: '#4c3028', tileTop: '#f4dcac' }, bw: 1.2, bh: 1.1, chip: 0.4, dress: 0.4 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#4c7c84', tileLight: '#a8d8d4', tileDark: '#16282e', tileTop: '#e8b868' }, chip: 0, dress: 0.2, sheet: 'panel' },
    { mat: 'earth', cap: 'grass', pal: { tile: '#8c6444', tileLight: '#cca474', tileDark: '#3a2620', tileTop: '#6cac4c' }, dress: 0.8, capK: 1.5 },
    { mat: 'ashlar', cap: 'pflaster', pal: { tile: '#a05c50', tileLight: '#e4a88c', tileDark: '#381c24', tileTop: '#d4ccbc' }, chip: 0.2, dress: 0.7, sheet: 'lock' },
  ],
  harbin: [
    { mat: 'marble', cap: 'snow', chip: 0, dress: 0.2, sheet: 'sawn' },
    { mat: 'quadratum', cap: 'snow', pal: { tile: '#7c7484', tileLight: '#c8bcc4', tileDark: '#2a2438', tileTop: '#fcfaff' }, bw: 0.7, bh: 0.7, chip: 0.4, dress: 0.6, capK: 0.7 },
    { mat: 'brick', cap: 'snow', pal: { tile: '#94383c', tileLight: '#e47c64', tileDark: '#340e20', tileTop: '#fff6fa' }, chip: 0.5, dress: 0.5, capK: 0.8 },
    { mat: 'marble', cap: 'snow', pal: { tile: '#b87c94', tileLight: '#ffe4dc', tileDark: '#4c2c54', tileTop: '#ffffff' }, chip: 0, dress: 0, capK: 1.6, sheet: 'glowice' },
    { mat: 'granite', cap: 'snow', pal: { tile: '#3c9490', tileLight: '#a8ecdc', tileDark: '#0e3448', tileTop: '#f0fffc' }, bw: 1.5, bh: 1.3, chip: 0.7, dress: 0.5, capK: 0.5 },
    { mat: 'marble', cap: 'snow', pal: { tile: '#6458c0', tileLight: '#d0c4ff', tileDark: '#1e1450', tileTop: '#f8f4ff' }, chip: 0, dress: 0, sheet: 'glowice' },
  ],
  // Chiang Mai: the brick wall (null) -> hill-tribe weaving along the night stalls -> the Ping's dark loam -> umbrellas drying in Bo Sang ->
  // wet mossy steps of Mae Sa -> red lacquer and gold leaf under Doi Suthep
  chiangmai: [
    null,
    { mat: 'marble', cap: 'pflaster', pal: { tile: '#3c3c68', tileLight: '#a49ccc', tileDark: '#14122c', tileTop: '#e8c8a0' }, chip: 0, dress: 0.1, sheet: 'weave' },
    { mat: 'earth', cap: 'grass', pal: { tile: '#80583c', tileLight: '#c89464', tileDark: '#2a181a', tileTop: '#78ac4c' }, dress: 1.2 },
    { mat: 'sand', cap: 'stone', pal: { tile: '#c8a070', tileLight: '#ffe8b8', tileDark: '#50302c', tileTop: '#fff2d4' }, chip: 0, dress: 0.2, sheet: 'parasol' },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#546c60', tileLight: '#a0bc98', tileDark: '#142824', tileTop: '#58b45c' }, bw: 1.2, dress: 1.4, capK: 1.2 },
    { mat: 'marble', cap: 'brass', pal: { tile: '#9c2c30', tileLight: '#f08858', tileDark: '#360c1c', tileTop: '#ffdc84' }, chip: 0, dress: 0, sheet: 'stencil' },
  ],
  // Ushuaia: salt-grey pier boards -> the channel's dark slate (null) -> blue glacier granite under deep snow -> wind-yellowed peat and grass ->
  // the old prison's straw-coloured plaster and iron doors -> felled lenga logs under moss
  ushuaia: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#74706c', tileLight: '#d0c8b8', tileDark: '#28242c', tileTop: '#f0e8d4' }, chip: 0, dress: 0.3, sheet: 'pier' },
    null,
    { mat: 'granite', cap: 'snow', pal: { tile: '#6890b0', tileLight: '#cce8f4', tileDark: '#1c3458', tileTop: '#ffffff' }, bw: 1.3, chip: 0.6, dress: 0.6, capK: 1.6 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#6c5044', tileLight: '#a88460', tileDark: '#221618', tileTop: '#ccac50' }, dress: 1.4 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#c0a060', tileLight: '#fce4a0', tileDark: '#4c3428', tileTop: '#fff0c8' }, chip: 1.2, dress: 0.4, sheet: 'ward' },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#7c4c3c', tileLight: '#d08c5c', tileDark: '#2c1418', tileTop: '#c86038' }, dress: 0.8, sheet: 'logs' },
  ],
  // San José: the theatre's marble under a brass rail -> the market's plaster over brick -> the coffee slopes' red earth -> Poás's black cinder ->
  // La Paz's wet mossy stone -> Sarchí's painted boards -> La Sabana's pale runway slabs under grass
  sanjose: [
    { mat: 'marble', cap: 'brass', pal: { tile: '#a89474', tileLight: '#f6e6c0', tileDark: '#443426', tileTop: '#ffe4a0' }, chip: 0.1, dress: 0.2 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#b06a3c', tileLight: '#f2b47c', tileDark: '#42201c', tileTop: '#f6e2b8' }, bw: 1.3, bh: 1.1, chip: 1, dress: 0.8 },
    null,
    { mat: 'rock', cap: 'dune', pal: { tile: '#565058', tileLight: '#a89c94', tileDark: '#1c1822', tileTop: '#c8bc9c' }, chip: 1.4, dress: 0.4 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#4c6a5a', tileLight: '#9cc4a0', tileDark: '#142a2c', tileTop: '#74c464' }, chip: 0.8, dress: 1.8 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#b8442c', tileLight: '#f8a45c', tileDark: '#401420', tileTop: '#ffd878' }, chip: 0, dress: 0, sheet: 'lattice' },
    { mat: 'granite', cap: 'grass', pal: { tile: '#7c8a80', tileLight: '#ccd8c4', tileDark: '#26343a', tileTop: '#84c458' }, bw: 1.6, bh: 1.2, chip: 0.5, dress: 0.7 },
  ],
  // Chongqing: Hongya's lacquered lattice fronts -> the river pier's rusted plate -> the housing block's stained concrete -> the ping-pong yard's
  // green-washed brick -> the kitchen's shelves of jars and chillies -> the Eighteen Steps' mossy stair stone
  chongqing: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#8c3a2c', tileLight: '#f0a05c', tileDark: '#2e1018', tileTop: '#f4d49c' }, chip: 0, dress: 0.1, sheet: 'lattice' },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#8a6a58', tileLight: '#dcb48c', tileDark: '#2c2028', tileTop: '#e8d8b4' }, chip: 0, dress: 0.6, sheet: 'rust' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#8e9890', tileLight: '#d4dcc8', tileDark: '#2c383c', tileTop: '#f4e4b0' }, chip: 0, dress: 0.6, sheet: 'lock' },
    { mat: 'brick', cap: 'pflaster', pal: { tile: '#3e8470', tileLight: '#a0dcb4', tileDark: '#12302e', tileTop: '#f0ecd0' }, bw: 1.2, chip: 0.6, dress: 0.6 },
    { mat: 'marble', cap: 'brass', pal: { tile: '#74382c', tileLight: '#d88c58', tileDark: '#240e12', tileTop: '#ffc070' }, chip: 0, dress: 0, sheet: 'spice' },
    null,
  ],
  // Yogyakarta: Malioboro's yellow-washed brick -> the palace's lime-white wall with a green and gold band -> Taman Sari's faded rose plaster ->
  // the batik shed's printed cloth -> Borobudur's carved gallery stone -> Merapi's black ash and cinder
  yogyakarta: [
    { mat: 'brick', cap: 'stone', pal: { tile: '#b88440', tileLight: '#fcd488', tileDark: '#402418', tileTop: '#ffeccc' }, bw: 1.1, chip: 1, dress: 0.8 },
    { mat: 'ashlar', cap: 'jade', pal: { tile: '#b8b4a4', tileLight: '#fffcec', tileDark: '#48484c', tileTop: '#ffe09c' }, bw: 1.3, bh: 1.1, chip: 0.4, dress: 0.5 },
    { mat: 'sand', cap: 'stone', pal: { tile: '#b87c78', tileLight: '#fcccb8', tileDark: '#442438', tileTop: '#fce4c4' }, chip: 1.2, dress: 1.4 },
    { mat: 'marble', cap: 'aguayo', pal: { tile: '#4c3c60', tileLight: '#e8cc98', tileDark: '#1a1028', tileTop: '#f0d8a8' }, chip: 0, dress: 0, sheet: 'batik' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#6e6c70', tileLight: '#c4bcb0', tileDark: '#24222e', tileTop: '#e4d8bc' }, chip: 0.8, dress: 1, sheet: 'relief' },
    { mat: 'coal', cap: 'dune', pal: { tile: '#4c4450', tileLight: '#a08c8c', tileDark: '#17121e', tileTop: '#b0a4a4' }, chip: 1.3, dress: 0.6 },
  ],
  // Kuala Lumpur: the courts' coral brick under lawn -> Petaling's painted shophouse tiles -> the bowling hall's lanes -> the sky bridge's bright
  // panels -> the canopy walk's root-red laterite -> the cave stairs' painted steps
  kualalumpur: [
    null,
    { mat: 'marble', cap: 'cini', pal: { tile: '#4c9c94', tileLight: '#ccf4dc', tileDark: '#143840', tileTop: '#fff4d8' }, chip: 0, dress: 0, sheet: 'peranakan' },
    { mat: 'marble', cap: 'brass', pal: { tile: '#c08850', tileLight: '#ffdca0', tileDark: '#44221c', tileTop: '#ffd890' }, chip: 0, dress: 0, sheet: 'lanes' },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#6484b0', tileLight: '#d4ecf8', tileDark: '#1c2a50', tileTop: '#ffffff' }, chip: 0, dress: 0, sheet: 'panel' },
    { mat: 'earth', cap: 'grass', pal: { tile: '#a05838', tileLight: '#e8a470', tileDark: '#381820', tileTop: '#58a83c' }, capK: 1.4, chip: 1, dress: 1.6 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#a898a0', tileLight: '#fff0e0', tileDark: '#3c3048', tileTop: '#ffe8a8' }, chip: 0, dress: 0, sheet: 'steps' },
  ],
  // Fjord pier · Akershus rampart · Opera marble · Akerselva brick mill · Vigeland granite · Frognerseteren logs
  oslo: [
    { mat: 'marble', cap: 'snow', pal: { tile: '#a8703c', tileLight: '#f0c080', tileDark: '#3a2018', tileTop: '#fdf8ff' }, chip: 0, dress: 0.1, sheet: 'pier' },
    { mat: 'cyclop', cap: 'merlon', pal: { tile: '#a07c70', tileLight: '#e8ccb8', tileDark: '#38242c', tileTop: '#fff6f2' }, bw: 1.2, chip: 1.2, dress: 0.9 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#e0d0c4', tileLight: '#fffaf2', tileDark: '#5c4a54', tileTop: '#ffffff' }, chip: 0, dress: 0, sheet: 'cast' },
    { mat: 'brick', cap: 'snow', pal: { tile: '#a44a3c', tileLight: '#ec9c7c', tileDark: '#34141e', tileTop: '#fdf8ff' }, chip: 0.7, dress: 0.8, capK: 0.8 },
    { mat: 'granite', cap: 'snow', pal: { tile: '#6c7468', tileLight: '#c0c8b4', tileDark: '#20282c', tileTop: '#ffffff' }, bw: 1.6, bh: 1.4, chip: 0.4, dress: 0.4 },
    { mat: 'marble', cap: 'snow', pal: { tile: '#8c5030', tileLight: '#e4a468', tileDark: '#2c1418', tileTop: '#fdf8ff' }, chip: 0, dress: 0, capK: 1.4, sheet: 'logs' },
  ],
  // Valletta: the Upper Barrakka's honey ashlar -> Fort St Elmo's paler, chipped battlements -> Strait Street's boxed balconies -> the Grand
  // Harbour's salt-washed blue quay -> St John's crimson marble under gilt -> the aqueduct's dry yellow sandstone
  valletta: [
    null,
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#a48c7c', tileLight: '#ecd8c0', tileDark: '#34262c', tileTop: '#fff4e0' }, bw: 1.3, bh: 1.1, chip: 1.3, dress: 1 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#c89458', tileLight: '#ffdca0', tileDark: '#44281e', tileTop: '#fff2d0' }, chip: 0, dress: 0, sheet: 'balcony' },
    { mat: 'karst', cap: 'stone', pal: { tile: '#6488a0', tileLight: '#bce0ec', tileDark: '#1c2c48', tileTop: '#f0f8f4' }, chip: 1.2, dress: 1.4 },
    { mat: 'marble', cap: 'brass', pal: { tile: '#94343c', tileLight: '#ec9c84', tileDark: '#340c1c', tileTop: '#ffdc8c' }, bw: 1.2, chip: 0, dress: 0.2 },
    { mat: 'sand', cap: 'dry', pal: { tile: '#cc9c50', tileLight: '#ffe49c', tileDark: '#4c3020', tileTop: '#ecc860' }, chip: 1, dress: 1.3 },
  ],
  // Karlovy Vary: the Mill Colonnade's pale floor -> the hot spring's own banded stone -> the forest slope under the Diana tower -> the Tepla's
  // mossy embankment -> the grand hotel's rose marble -> the wafer bakery's golden lattice
  karlovyvary: [
    { mat: 'quadratum', cap: 'calcada', pal: { tile: '#a48478', tileLight: '#f0dcc8', tileDark: '#34242c', tileTop: '#fff8ec' }, bw: 1.35, bh: 1.1, chip: 0.2, dress: 0.4 },
    null,
    { mat: 'earth', cap: 'grass', pal: { tile: '#74543c', tileLight: '#bc9468', tileDark: '#281c1c', tileTop: '#94b440' }, capK: 1.3, chip: 1, dress: 1.5 },
    { mat: 'mossy', cap: 'stone', pal: { tile: '#587468', tileLight: '#b0ccac', tileDark: '#182c30', tileTop: '#e8ecd0' }, bw: 1.2, chip: 0.9, dress: 1.8 },
    { mat: 'marble', cap: 'zsolnay', pal: { tile: '#a85c70', tileLight: '#f8c4c0', tileDark: '#381828', tileTop: '#fff0e0' }, bw: 1.4, chip: 0, dress: 0.2 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#c88444', tileLight: '#ffd894', tileDark: '#482418', tileTop: '#fff0c8' }, chip: 0, dress: 0, sheet: 'lattice' },
  ],
  // Bern: Kramgasse's cobbles -> the Lauben's lamp-lit arches -> the Minster's green-grey sandstone -> the Aare quay under moss -> the Bear
  // Park's river slope -> the Rose Garden's old red wall under fallen petals
  bern: [
    null,
    { mat: 'marble', cap: 'stone', pal: { tile: '#8c7c64', tileLight: '#e8d4a8', tileDark: '#2c2430', tileTop: '#ffecc4' }, chip: 0, dress: 0.1, sheet: 'arcade' },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#8c9878', tileLight: '#dce4bc', tileDark: '#2c3834', tileTop: '#f8f4d8' }, bw: 1.3, bh: 1.2, chip: 0.4, dress: 0.6 },
    { mat: 'mossy', cap: 'stone', pal: { tile: '#5c8078', tileLight: '#b0d8c4', tileDark: '#1c3038', tileTop: '#e4f0d0' }, chip: 1.2, dress: 1.8 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#8c6440', tileLight: '#d4a874', tileDark: '#342028', tileTop: '#74b048' }, capK: 1.3, chip: 1, dress: 1.4 },
    { mat: 'brick', cap: 'sakura', pal: { tile: '#a45c54', tileLight: '#f0b098', tileDark: '#381c2c', tileTop: '#f8b8c0' }, chip: 0.6, dress: 1 },
  ],
  // Pisa: the Lungarno's grey-white marble quay -> Borgo Stretto's warm plastered brick -> Knights' Square, pale palace stone with a painted
  // band -> the botanical garden's root-threaded earth -> the Baptistery's green-grey marble -> the tower's pale galleried stone
  pisa: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#b0b2bc', tileLight: '#f6f4f0', tileDark: '#3e4252', tileTop: '#fbf4e4' }, bw: 1.15, chip: 0.5, dress: 0.6 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#c07c50', tileLight: '#f0b482', tileDark: '#46281e', tileTop: '#f4dcb4' }, chip: 0.9, dress: 1 },
    { mat: 'quadratum', cap: 'cini', pal: { tile: '#a4928c', tileLight: '#ecd8c0', tileDark: '#3a2e38', tileTop: '#f0e2cc' }, bw: 1.25, bh: 0.95, chip: 0.4, dress: 0.6 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#8a6446', tileLight: '#c49a6c', tileDark: '#34241e', tileTop: '#5a9a48' }, chip: 1, dress: 1 },
    { mat: 'marble', cap: 'calcada', pal: { tile: '#7e988c', tileLight: '#c4d8c8', tileDark: '#26382f', tileTop: '#f6f2e4' }, bw: 1.3, bh: 0.8, chip: 0.2, dress: 0.3 },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#c4b698', tileLight: '#fff0d0', tileDark: '#4c4236', tileTop: '#fffaea' }, bw: 1.1, chip: 0.5, dress: 0.6 },
  ],
  // Geneva: the Paquis baths' bleached jetty boards -> the English Garden's lawn over pale rubble -> the watchmakers' walnut and brass ->
  // Saint-Pierre's cool grey ashlar -> the Reformers' Wall, warm mossy limestone -> the collider's blue concrete under an orange rail
  cenevre: [
    { mat: 'marble', cap: 'stone', pal: { tile: '#a8886a', tileLight: '#ecd4ac', tileDark: '#42302c', tileTop: '#f6e6c8' }, chip: 0, dress: 0.2, sheet: 'pier' },
    { mat: 'cyclop', cap: 'grass', pal: { tile: '#a4a696', tileLight: '#e0e0cc', tileDark: '#38443e', tileTop: '#5ea04e' }, chip: 0.6, dress: 1 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#74492f', tileLight: '#bc8456', tileDark: '#2a1814', tileTop: '#ecb84c' }, bw: 1.9, bh: 0.8, chip: 0.1, dress: 0.2 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#868c98', tileLight: '#ccd2d6', tileDark: '#2a3040', tileTop: '#e4e6e2' }, bw: 1.2, chip: 0.6, dress: 0.6 },
    { mat: 'mossy', cap: 'stone', pal: { tile: '#b4a88c', tileLight: '#f0e6c8', tileDark: '#443e34', tileTop: '#faf0d8' }, bw: 1.3, bh: 1.1, chip: 0.7, dress: 1.2 },
    { mat: 'granite', cap: 'rivet', pal: { tile: '#526e90', tileLight: '#94b4d0', tileDark: '#182638', tileTop: '#ec8c3c' }, bw: 1.5, bh: 1.3, chip: 0.2, dress: 0.2 },
  ],
  // Nuremberg: the old town's red sandstone -> giant toy bricks -> brass clock plates -> the town wall's dark rubble in the craftsmen's yard ->
  // half-timbered Durer House -> the Kaiserburg's ochre ashlar under battlements -> green market boards; snow only where the sky is open
  nurnberg: [
    null,
    { mat: 'marble', cap: 'stone', pal: { tile: '#b88c68', tileLight: '#f4dcb0', tileDark: '#482a30', tileTop: '#fff0d0' }, chip: 0, dress: 0.1, sheet: 'blocks' },
    { mat: 'marble', cap: 'brass', pal: { tile: '#a87c4a', tileLight: '#f2cc88', tileDark: '#382428', tileTop: '#fce4a4' }, chip: 0, dress: 0.2, sheet: 'panel' },
    { mat: 'cyclop', cap: 'snow', pal: { tile: '#76666c', tileLight: '#b8a4a0', tileDark: '#2a2030', tileTop: '#fafaff' }, bw: 0.95, chip: 0.9, dress: 0.7 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#dcc8a4', tileLight: '#fff2d4', tileDark: '#58302a', tileTop: '#f0dcb4' }, chip: 0, dress: 0.2, sheet: 'frame' },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#b88058', tileLight: '#f0c494', tileDark: '#48282c', tileTop: '#f6f2f4' }, bw: 1.5, bh: 1.2, chip: 0.7, dress: 0.6 },
    { mat: 'marble', cap: 'snow', pal: { tile: '#4c7a68', tileLight: '#9cc4a4', tileDark: '#1a2e34', tileTop: '#fafaff' }, chip: 0, dress: 0.2, sheet: 'pier' },
  ],
  // Uyuni: Colchani's sun-dried adobe under a salt crust -> the salt hotel's pale cut blocks with a woven runner -> rusted riveted plate of the
  // train cemetery -> the salt mirror (sky blue beds, the underside reflects the sky) -> Incahuasi's fossil coral under dry grass -> Tunupa's
  // orange volcanic rock -> Laguna Colorada's crimson mud rimmed with white borax
  uyuni: [
    { mat: 'brick', cap: 'salt', pal: { tile: '#a87c6c', tileLight: '#e4c0a4', tileDark: '#3a2430', tileTop: '#fdfaf4' }, bw: 1.35, bh: 1.4, chip: 1.4, dress: 0.6 },
    { mat: 'quadratum', cap: 'aguayo', pal: { tile: '#e4d6de', tileLight: '#fffaf6', tileDark: '#74607c', tileTop: '#fffaf4' }, bw: 1.1, bh: 0.95, chip: 0.4, dress: 0.3 },
    { mat: 'earth', cap: 'rivet', pal: { tile: '#9a4c34', tileLight: '#dc9060', tileDark: '#34161e', tileTop: '#f0c8a4' }, dress: 0.6, sheet: 'rust' },
    { mat: 'strata', cap: 'salt', pal: { tile: '#7e94c4', tileLight: '#dcecfa', tileDark: '#26305c', tileTop: '#ffffff' }, dress: 0.3, mirror: true },
    { mat: 'karst', cap: 'dry', pal: { tile: '#b88a74', tileLight: '#f4d0ac', tileDark: '#4a2c38', tileTop: '#f0d88c' }, chip: 1.2, dress: 1.3 },
    { mat: 'rock', cap: 'stone', pal: { tile: '#c06030', tileLight: '#f4b05c', tileDark: '#40182a', tileTop: '#fcdc94' }, bw: 1.2, chip: 1, dress: 0.6 },
    { mat: 'earth', cap: 'salt', pal: { tile: '#c84858', tileLight: '#ffa498', tileDark: '#541838', tileTop: '#fffaf4' }, dress: 0.5 },
  ],
  // Houston: white rocket panels -> the training pool's pale blue tiles -> polished tunnel granite with a brass strip -> Buffalo Bayou's mossy
  // concrete -> the chapel's plum-dark plaster -> stacked boxes of the ship channel -> Galveston's bleached pier timber
  houston: [
    { mat: 'marble', cap: 'rivet', pal: { tile: '#ccd0d8', tileLight: '#fffaf0', tileDark: '#465070', tileTop: '#fff0da' }, chip: 0, dress: 0.2, sheet: 'panel' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#78b4cc', tileLight: '#d4f4f8', tileDark: '#1e4464', tileTop: '#f0fcf8' }, chip: 0, dress: 0.3, sheet: 'tile' },
    { mat: 'quadratum', cap: 'brass', pal: { tile: '#a07e8c', tileLight: '#ecccca', tileDark: '#38283e', tileTop: '#f8e6d4' }, bw: 2, bh: 1.7, chip: 0.2, dress: 0.2 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#7e8678', tileLight: '#c4c8a8', tileDark: '#26322e', tileTop: '#6a9a4a' }, bw: 1.5, bh: 1.3, dress: 1.6 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#5a4260', tileLight: '#94749c', tileDark: '#1c1226', tileTop: '#e4c4c8' }, bw: 1.6, bh: 1.5, chip: 0, dress: 0.1 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#7c86a0', tileLight: '#d8d4c8', tileDark: '#242a44', tileTop: '#f4dcb4' }, chip: 0, dress: 0.4, sheet: 'box' },
    { mat: 'strata', cap: 'stone', pal: { tile: '#ac9484', tileLight: '#f0dcc0', tileDark: '#3c2e38', tileTop: '#fff0d4' }, dress: 0.7 },
  ],
  // Baku: the boulevard's pale shell limestone -> shelves of miniature books -> the Old City's honey ashlar under battlements -> Maiden Tower's
  // grey ribbed courses -> the fire temple's sooty red yard stone -> Gobustan's carved rock under dried mud -> the Flame Towers' burning glass
  baku: [
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#ecd2a8', tileLight: '#fff8e4', tileDark: '#806258', tileTop: '#fffaea' }, bw: 1.7, bh: 1.4, chip: 0.4, dress: 0.6 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#8c583c', tileLight: '#e0a870', tileDark: '#34191c', tileTop: '#f8e0b4' }, chip: 0, dress: 0.1, sheet: 'books' },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#cc9048', tileLight: '#fcd088', tileDark: '#522a28', tileTop: '#fff0c8' }, bw: 0.9, bh: 0.9, dress: 1 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#a09080', tileLight: '#dcd0b8', tileDark: '#38303a', tileTop: '#f0e6cc' }, bw: 2.4, bh: 1, chip: 0.4, dress: 0.4 },
    { mat: 'cyclop', cap: 'stone', pal: { tile: '#a4604a', tileLight: '#eca87c', tileDark: '#3c1c28', tileTop: '#ffdca8' }, dress: 0.6 },
    { mat: 'rock', cap: 'mud', pal: { tile: '#8a7c7c', tileLight: '#d0c0b4', tileDark: '#342e3c', tileTop: '#e0dcd8' }, dress: 0.4, sheet: 'glyph' },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#34789c', tileLight: '#a8ecf0', tileDark: '#122848', tileTop: '#f4faf0' }, chip: 0, dress: 0.1, sheet: 'glass' },
  ],
  // Kanazawa: the Tsuzumi Gate's wound timber -> Omicho's iced fish boxes -> Higashi Chaya's red lattice with gold leaf behind -> Kenroku-en's mossy
  // stones under snow -> the castle's cut stone below lozenge plaster -> Nagamachi's earth walls in straw mats -> the Ninja Temple's dark boards
  kanazawa: [
    { mat: 'marble', cap: 'snow', pal: { tile: '#b4784c', tileLight: '#f0c890', tileDark: '#442428', tileTop: '#fafcff' }, chip: 0, dress: 0.2, sheet: 'twist' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#6c8494', tileLight: '#d4ecf4', tileDark: '#1e3044', tileTop: '#e4f2f6' }, chip: 0, dress: 0.3, sheet: 'fish' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#8c4038', tileLight: '#d88c68', tileDark: '#30161e', tileTop: '#f4d890' }, chip: 0, dress: 0.1, sheet: 'lattice' },
    { mat: 'mossy', cap: 'snow', pal: { tile: '#6c8068', tileLight: '#b4c89c', tileDark: '#22342e', tileTop: '#fafcff' }, bw: 1.2, capK: 1.3, dress: 1.4 },
    { mat: 'quadratum', cap: 'snow', pal: { tile: '#94a4ac', tileLight: '#dce8e8', tileDark: '#344458', tileTop: '#fafcff' }, bw: 1.5, bh: 1.3, chip: 0.3, dress: 0.4, sheet: 'namako' },
    { mat: 'sand', cap: 'snow', pal: { tile: '#b88c54', tileLight: '#ecc888', tileDark: '#4c3030', tileTop: '#fafcff' }, dress: 0.6, sheet: 'komo' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#604038', tileLight: '#b08468', tileDark: '#20121a', tileTop: '#e4bc84' }, chip: 0, dress: 0.1, sheet: 'dojo' },
  ],
  // Dunhuang: Yumen Pass's rammed earth, straw in every bed -> the Yardang's rust-red fluted rock -> the Singing Sands, gold crests over violet
  // lee sides -> wet olive earth and turf by the Crescent Lake -> Mogao's red posts and painted panels under blue eaves -> the Library Cave's
  // shelves of scrolls -> the apsaras' lapis and gold coffers, walked from below. No two sand colours stand side by side
  dunhuang: [
    { mat: 'strata', cap: 'stone', pal: { tile: '#c09c68', tileLight: '#f4dcaa', tileDark: '#483846', tileTop: '#fcecc4' }, dress: 0.5, sheet: 'rammed' },
    { mat: 'sand', cap: 'stone', pal: { tile: '#ac5434', tileLight: '#f0a468', tileDark: '#401830', tileTop: '#ffc88c' }, dress: 0.3, sheet: 'yardang' },
    { mat: 'sand', cap: 'dune', pal: { tile: '#d0a45c', tileLight: '#fce8ac', tileDark: '#4a3c70', tileTop: '#fff0bc' }, dress: 0, sheet: 'dune' },
    { mat: 'earth', cap: 'grass', pal: { tile: '#6a6a4a', tileLight: '#b0ac78', tileDark: '#22282e', tileTop: '#7ca850' }, capK: 1.2, dress: 1.4 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#a43c30', tileLight: '#e88860', tileDark: '#381222', tileTop: '#f4d8a4' }, chip: 0, dress: 0.1, sheet: 'fresco', eave: 'blue' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#54484e', tileLight: '#a89488', tileDark: '#1c1626', tileTop: '#e4d0ac' }, chip: 0, dress: 0.1, sheet: 'scrolls' },
    { mat: 'marble', cap: 'stone', pal: { tile: '#2c4488', tileLight: '#7c9cdc', tileDark: '#10163c', tileTop: '#f0c468' }, chip: 0, dress: 0, sheet: 'coffer' },
  ],
  // Xi'an: the South Gate's grey wall brick with battlements -> the Bell and Drum Towers' red lacquered timber under green glaze -> the Muslim
  // Quarter's street stone -> the Wild Goose Pagodas' pale yellow brick -> the pits' rammed loess -> Afang's black stone inlaid with bronze.
  // `eave`: every overhang ends in a roof edge of its part
  sian: [
    { mat: 'brick', cap: 'merlon', pal: { tile: '#6e6876', tileLight: '#b4a4a4', tileDark: '#241c2e', tileTop: '#e4ccac' }, bw: 1.15, bh: 1.05, chip: 1.2, dress: 0.9, eave: 'grey' },
    { mat: 'strata', cap: 'jade', pal: { tile: '#a8342c', tileLight: '#e87850', tileDark: '#3c0e1c', tileTop: '#f0c884' }, dress: 0.3, eave: 'green' },
    { mat: 'ashlar', cap: 'pflaster', pal: { tile: '#7e8488', tileLight: '#c4c4b8', tileDark: '#262a38', tileTop: '#e8dcc4' }, bw: 0.95, chip: 0.9, dress: 1 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#d0a050', tileLight: '#fce09c', tileDark: '#50302a', tileTop: '#fff0c4' }, bw: 1.1, bh: 0.95, chip: 0.7, dress: 0.7, eave: 'yellow' },
    { mat: 'earth', cap: 'stone', pal: { tile: '#c4864a', tileLight: '#f8cc88', tileDark: '#42201e', tileTop: '#f8d49c' }, dress: 0.8 },
    { mat: 'quadratum', cap: 'thunder', pal: { tile: '#464254', tileLight: '#90889c', tileDark: '#15101f', tileTop: '#e0ac58' }, bw: 1.35, bh: 1.15, chip: 0.4, dress: 0.3, eave: 'bronze' },
  ],
  // Nazca: red desert beds under the Mirador -> dark varnished rock where the hummingbird and the monkey lie -> Cantalloc's rounded river stones,
  // damp and mossy -> Cahuachi's sun-dried adobe courses -> the spider's violet-brown slate pampa -> Cerro Blanco's pale gold sand -> the
  // airstrip's grey concrete
  nazca: [
    null,
    { mat: 'rock', cap: 'geo', pal: { tile: '#7e3e3a', tileLight: '#c4826a', tileDark: '#30161e', tileTop: '#fae2b4' }, bw: 1.2, chip: 1.1, dress: 0.7 },
    { mat: 'karst', cap: 'stone', pal: { tile: '#7c8478', tileLight: '#c0c4a8', tileDark: '#283430', tileTop: '#e8e4c4' }, bw: 0.9, bh: 0.9, chip: 0.6, dress: 1.4 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#c48e54', tileLight: '#f4cc8c', tileDark: '#4c2e22', tileTop: '#fdeac0' }, bw: 1.3, bh: 1.35, chip: 1.4, dress: 0.6 },
    { mat: 'schist', cap: 'geo', pal: { tile: '#70485a', tileLight: '#b48a92', tileDark: '#28162a', tileTop: '#f6dcc0' }, dress: 0.6 },
    { mat: 'sand', cap: 'stone', pal: { tile: '#d8a868', tileLight: '#fde2a8', tileDark: '#5a382a', tileTop: '#fff6d8' }, dress: 0.4 },
    { mat: 'quadratum', cap: 'pflaster', pal: { tile: '#726c78', tileLight: '#b8b0b4', tileDark: '#2a2430', tileTop: '#f0e8dc' }, bw: 1.4, bh: 1.1, chip: 0.6, dress: 0.5 },
  ],
  // Floransa: Signoria'nın sıcak travertin ve mermer blokları -> Ponte Vecchio'nun ahşap köprüsü ve oker kuyumcu dükkânları -> Uffizi'nin gri-krem galeri mermeri -> Boboli'nin selvili, çimli terasları ->
  // Duomo kubbesinin kızıl tuğla iç duvarı -> Vasari Koridoru'nun dar, kapalı, mazgallı gri taşı
  floransa: [
    { mat: 'quadratum', cap: 'stone', tint: ['#d8b88a', 0.3], bw: 1.2, dress: 0.6 },
    { mat: 'brick', cap: 'stone', tint: ['#9a6a38', 0.4], bw: 1.05, dress: 1.2 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#cfcabe', tileLight: '#f2eee4', tileDark: '#524e46', tileTop: '#e2ded2' }, bw: 1.25, dress: 0.4 },
    { mat: 'karst', cap: 'grass', tint: ['#6a8a52', 0.28], capK: 1.4, dress: 1.5 },
    { mat: 'brick', cap: 'stone', tint: ['#c8643c', 0.34], bw: 0.95, dress: 1.0 },
    { mat: 'ashlar', cap: 'merlon', tint: ['#8a7a68', 0.34], bh: 0.9, chip: 1.2, dress: 1.1 },
  ],
  // Salzburg: Getreidegasse'nin sıcak sıvalı kesme taşı -> Mirabell'in çimli bahçe taşı (çalı yeşili, beyaz çakıl) -> Hohensalzburg'un kaba sur taşı ve mazgalları -> Hallein tuz madeninin pembe tuz tabakaları ->
  // Residenzplatz'ın barok krem mermeri -> Untersberg'in karlı kayası
  salzburg: [
    { mat: 'ashlar', cap: 'stone', tint: ['#e8c890', 0.28], bw: 0.95, dress: 0.7 },
    { mat: 'quadratum', cap: 'grass', tint: ['#6a9a58', 0.28], capK: 1.5, dress: 0.8 },
    { mat: 'cyclop', cap: 'merlon', tint: ['#b8b0a0', 0.3], bw: 1.1, chip: 1.4 },
    { mat: 'strata', cap: 'stone', pal: { tile: '#a89690', tileLight: '#e6d8d0', tileDark: '#38302e', tileTop: '#d4c6be' }, dress: 1.3 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#dccfc4', tileLight: '#f8f0e6', tileDark: '#5a4e48', tileTop: '#eadfd2' }, bw: 1.2, dress: 0.4 },
    { mat: 'karst', cap: 'snow', tint: ['#9ccbe4', 0.3], capK: 1.4, chip: 1.3, dress: 1.2 },
  ],
  // Bergen: Fisketorget'in gri-mavi, tuzlu balık pazarı taşı -> Bryggen'in koyu, ıslak kızıl-oker kütüğü -> Bergenhus'un soluk sur taşı ve mazgalları -> Fløyen'in yosunlu orman kayası ->
  // Ulriken'in karlı çıplak kayası -> Troldsalen mağarasının mor, parıldayan taşı
  bergen: [
    { mat: 'cyclop', cap: 'stone', tint: ['#6a8aa4', 0.3], bw: 1.1, dress: 1.8 },
    { mat: 'brick', cap: 'stone', tint: ['#8a4a2e', 0.34], bw: 1.05, dress: 1.6 },
    { mat: 'ashlar', cap: 'merlon', tint: ['#c8c0b0', 0.34], bw: 1.1, dress: 0.9 },
    { mat: 'mossy', cap: 'grass', tint: ['#4e7a50', 0.32], capK: 1.3, dress: 2 },
    { mat: 'karst', cap: 'snow', tint: ['#b4d0e4', 0.32], capK: 1.4, chip: 1.3 },
    { mat: 'rock', cap: 'stone', pal: { tile: '#5a4a78', tileLight: '#9a88c0', tileDark: '#1e1830', tileTop: '#8a78b0' }, chip: 1.4, dress: 1.2 },
  ],
  // Dubrovnik: Pile Kapısı ve Stradun (plain ashlar) -> Luža'nın cilalı açık kireçtaşı -> Minčeta surunun koyu, kaba, yosunlu taşı -> Eski Liman'ın nemli
  // kayası -> Srđ yamacının kuru otlu kalkeri
  dubrovnik: [
    null,
    { mat: 'quadratum', cap: 'stone', tint: ['#f2e8d0', 0.24], bw: 1.1, dress: 0.6 },
    { mat: 'quadratum', cap: 'merlon', tint: ['#8a8f9c', 0.34], bw: 1.15, bh: 1.12, chip: 1.7, dress: 1.5 },
    { mat: 'rock', cap: 'stone', tint: ['#5c7ea0', 0.3], dress: 2, capK: 1.2 },
    { mat: 'karst', cap: 'dry', tint: ['#c8a45a', 0.16], capK: 1.35, dress: 1.2 },
  ],
  // Porto: Ribeira rıhtımının granit bloğu -> Clérigos'un açık barok granit taşı -> São Bento'nun mavi-beyaz azulejo mermeri -> Dom Luís I'in perçinli demir
  // ve koyu şist ayakları -> Gaia mahzenlerinin nemli kızıl tuğlası -> Foz feneri çevresinin rüzgârlı kumlu, kuru otlu taşı
  porto: [
    null,
    { mat: 'granite', cap: 'stone', tint: ['#e0d8bc', 0.3], bw: 1.12, dress: 0.7 },
    { mat: 'marble', cap: 'cini', tint: ['#9ab4e0', 0.26], bw: 1.2, bh: 1.1, dress: 0.4 },
    { mat: 'schist', cap: 'rivet', tint: ['#4a5262', 0.4], chip: 1.5, dress: 1.4 },
    { mat: 'brick', cap: 'stone', tint: ['#5a3a30', 0.36], bw: 0.95, dress: 1.9, capK: 1.2 },
    { mat: 'sand', cap: 'dry', tint: ['#e4d4a8', 0.22], capK: 1.3, dress: 1.1 },
  ],
  // Montevideo (Rambla, Barrio Sur, Mercado del Puerto, Palacio Salvo, Ciudad Vieja, Cerro): wet grey seawall concrete -> Barrio Sur's red-and-yellow painted
  // conventillo walls -> the Mercado's soot-dark brick and riveted iron -> the Salvo's honey deco stone -> Ciudad Vieja's old cobble under a blue tile band -> the Cerro's grassy fortress slate
  montevideo: [
    { mat: 'granite', cap: 'stone', tint: ['#8a9096', 0.3], dress: 1.6 },
    { mat: 'ashlar', cap: 'stone', tint: ['#d8884a', 0.3], bw: 1.0, dress: 0.8 },
    { mat: 'brick', cap: 'rivet', tint: ['#5a3a30', 0.34], dress: 1.6 },
    { mat: 'quadratum', cap: 'stone', tint: ['#e0c070', 0.3], bw: 1.15, bh: 1.1, dress: 0.4 },
    { mat: 'cyclop', cap: 'cini', tint: ['#6a6258', 0.3], chip: 1.6, dress: 1.6 },
    { mat: 'schist', cap: 'grass', tint: ['#7a8a5a', 0.3], capK: 1.3, dress: 1.5 },
  ],
  // Sevilla: Triana azulejo kaldırımı -> Giralda'nın Muvahhid tuğlası -> Alcázar'ın firuze çinili havuz taşı -> Plaza de España'nın kırmızı tuğla
  // kemerleri -> Las Setas'ın açık beton-ahşap taşı
  sevilla: [
    null,
    { mat: 'brick', cap: 'stone', tint: ['#c8743c', 0.22], bw: 1.1 },
    { mat: 'ashlar', cap: 'cini', tint: ['#5aa0a0', 0.28], bw: 0.95, dress: 1.5 },
    { mat: 'quadratum', cap: 'cini', pal: { tile: '#c4705a', tileLight: '#e69a80', tileDark: '#5c2c24', tileTop: '#d8a88c' }, bw: 1.1 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#d8cdb8', tileLight: '#f4ecda', tileDark: '#62564a', tileTop: '#ece2cc' }, bw: 1.25, dress: 0.5 },
  ],
  // Krakov: Pazar Meydanı tuğlası -> Kazimierz'in soğuk büyük tuğlası -> Wawel kayası -> Wawel'in sarı sıvalı kesme taşı -> Wieliczka tuz tabakaları
  krakov: [
    null,
    { mat: 'brick', cap: 'pflaster', tint: ['#5c7ea0', 0.18], bw: 1.2, dress: 1.4 },
    { mat: 'cyclop', cap: 'stone', tint: ['#9a9486', 0.34], bw: 1.1, chip: 1.5 },
    { mat: 'ashlar', cap: 'pflaster', tint: ['#c8a45a', 0.22], bw: 1.05 },
    { mat: 'strata', cap: 'stone', pal: { tile: '#9a9088', tileLight: '#cfc6bc', tileDark: '#3c3632', tileTop: '#c4baae' } },
  ],
  // Hanoi: Eski Mahalle'nin yosunlu taşı -> gül rengi sıvalı dükkân evleri -> Hoàn Kiếm kıyısının çimenli taşı -> gölün serin kalkeri
  hanoi: [
    null,
    { mat: 'ashlar', cap: 'stone', tint: ['#a0687a', 0.24], bw: 1.1, dress: 1.3 },
    { mat: 'mossy', cap: 'grass', tint: ['#6a8a5a', 0.2], dress: 1.7, capK: 1.3 },
    { mat: 'karst', cap: 'stone', tint: ['#5c7ea0', 0.22], dress: 1.4 },
  ],
  // İsfahan: Büyük Çarşı kesme taşı -> Nakş-ı Cihan'ın mavi çinili iri taşı -> Si-o-se-pol'ün suya yakın tuğlası -> Çehel Sütun'un turkuaz-krem taşı ->
  // Menar Jonban'ın sarı tuğlası
  isfahan: [
    null,
    { mat: 'quadratum', cap: 'cini', tint: ['#5c7ea0', 0.22], bw: 1.15 },
    { mat: 'brick', cap: 'stone', tint: ['#c8743c', 0.14], dress: 1.7 },
    { mat: 'ashlar', cap: 'cini', tint: ['#5aa0a0', 0.3], bw: 1.2, dress: 0.6 },
    { mat: 'brick', cap: 'merlon', tint: ['#c8a45a', 0.22], bw: 0.92 },
  ],
  // Dubai: Al Fahidi mercan taşı -> Creek'in tuzlu, nemli kumtaşı -> çarşının kesme taşı -> çölün kuru otlu tabakaları -> Downtown'ın soğuk, iri plakaları
  dubai: [
    null,
    { mat: 'sand', cap: 'stone', tint: ['#5c7ea0', 0.16], dress: 1.5 },
    { mat: 'ashlar', cap: 'stone', tint: ['#c8743c', 0.2], bw: 1.1 },
    { mat: 'strata', cap: 'dry', tint: ['#c8a45a', 0.22], capK: 1.3 },
    { mat: 'quadratum', cap: 'stone', tint: ['#9ab0c0', 0.32], bw: 1.25, dress: 0.5 },
  ],
  // Copenhagen: Nyhavn's blue-grey quay -> the Rundetårn's yellow brick -> Tivoli's garden soil -> the harbour's tarred piers
  kopenhag: [
    null,
    { mat: 'brick', cap: 'stone', pal: { tile: '#c08844', tileLight: '#f4c47c', tileDark: '#4a2e22', tileTop: '#fff0cc' }, chip: 0.6, dress: 0.5 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#6c4c3c', tileLight: '#a87c5c', tileDark: '#2a1c1e', tileTop: '#78ac54' }, capK: 1.3, dress: 1.4 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#5c5450', tileLight: '#a0907c', tileDark: '#221e24', tileTop: '#dcd0b4' }, chip: 0.2, dress: 0.6, sheet: 'pier' },
  ],
  // Quebec: Petit-Champlain's blue ashlar under snow -> the funicular and terrace's planks -> the Frontenac's red brick -> the ramparts' tan
  // fieldstone -> Montmorency's dark wet slate
  quebec: [
    null,
    { mat: 'quadratum', cap: 'snow', pal: { tile: '#88643c', tileLight: '#c49c68', tileDark: '#32221e', tileTop: '#f4fafe' }, chip: 0.2, dress: 0.4, sheet: 'pier' },
    { mat: 'brick', cap: 'snow', pal: { tile: '#ac5440', tileLight: '#e49470', tileDark: '#402022', tileTop: '#f4fafe' }, chip: 0.5, dress: 0.5 },
    { mat: 'cyclop', cap: 'snow', pal: { tile: '#988c74', tileLight: '#d4c8a4', tileDark: '#383432', tileTop: '#f4fafe' }, bw: 1.15, chip: 1.4, capK: 1.2 },
    { mat: 'schist', cap: 'snow', pal: { tile: '#48606c', tileLight: '#8cacb4', tileDark: '#182630', tileTop: '#f4fafe' }, capK: 1.4, dress: 1.2 },
  ],
  // Cartagena: Getsemaní's pink coral stone -> the walls' pale battlements -> San Felipe's tunnel brick -> the port's stacked boxes -> the Clock
  // Tower's yellow blocks
  cartagena: [
    null,
    { mat: 'karst', cap: 'merlon', pal: { tile: '#c0ac84', tileLight: '#f8e8bc', tileDark: '#483c34', tileTop: '#fff4d4' }, chip: 1.1, dress: 1 },
    { mat: 'brick', cap: 'dry', pal: { tile: '#844c38', tileLight: '#c4845c', tileDark: '#301c1e', tileTop: '#ccb45c' }, chip: 1.4, dress: 1.4 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#3c7484', tileLight: '#8cc0c4', tileDark: '#162c38', tileTop: '#f0e4c4' }, chip: 0, dress: 0.3, sheet: 'box' },
    { mat: 'quadratum', cap: 'calcada', pal: { tile: '#d89c30', tileLight: '#ffd878', tileDark: '#54341c', tileTop: '#fff0c4' }, bw: 1.2, chip: 0.4, dress: 0.5 },
  ],
  // Valparaíso: Sotomayor's teal ground -> Cerro Alegre's yellow painted walls (plain: the houses behind carry the colours) -> Cerro Concepción's
  // coral house fronts -> the port's stacked boxes -> Playa Ancha's sandy cliff under dry grass
  valparaiso: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#cc9030', tileLight: '#fcd070', tileDark: '#4c3020', tileTop: '#fff0c8' }, bw: 1.5, bh: 1.3, chip: 0.4, dress: 0.4 },
    { mat: 'brick', cap: 'stone', pal: { tile: '#c05844', tileLight: '#f4a07c', tileDark: '#482024', tileTop: '#fce8c8' }, bw: 1.6, bh: 1.4, chip: 0.5, dress: 0.5 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#406890', tileLight: '#90b8d0', tileDark: '#182a44', tileTop: '#f0dca0' }, chip: 0, dress: 0.4, sheet: 'box' },
    { mat: 'karst', cap: 'dry', pal: { tile: '#a48858', tileLight: '#e0c48c', tileDark: '#3c3028', tileTop: '#d8c468' }, capK: 1.3, dress: 1.4 },
  ],
  // Brüksel: Grand-Place's bluestone setts -> Saint-Hubert's pale pink pilaster marble -> Mont des Arts' clipped hedge over garden stone ->
  // the comic wall's cream paper in navy ink frames -> Marolles' worn wine-red shop brick -> Atomium's brushed steel plates and rivets
  bruksel: [
    null,
    { mat: 'marble', cap: 'stone', pal: { tile: '#c9a096', tileLight: '#f4d8cc', tileDark: '#5a3a3e', tileTop: '#f2e2d0' }, bw: 1.2, bh: 1.1, dress: 0.3 },
    { mat: 'ashlar', cap: 'grass', pal: { tile: '#9a9a7c', tileLight: '#ccccaa', tileDark: '#38402e', tileTop: '#4e8a44' }, capK: 1.6, dress: 1.3 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#d8c496', tileLight: '#fff0c8', tileDark: '#28346a', tileTop: '#4a62a8' }, bw: 1.45, bh: 1.3, chip: 0.2, dress: 0.1 },
    { mat: 'brick', cap: 'pflaster', pal: { tile: '#8a4a48', tileLight: '#bc7a6c', tileDark: '#34181e', tileTop: '#b0a496' }, chip: 1.8, dress: 1.7 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#8c9cae', tileLight: '#dce8f0', tileDark: '#26323e', tileTop: '#d4dee6' }, bw: 1.3, bh: 0.92, chip: 0.2, dress: 0.2 },
  ],
  // Kito: La Ronda's plum andesite and kerb -> San Francisco's broad warm courtyard slabs -> the Basilica's grey neogothic ashlar with battlements ->
  // El Panecillo's green volcanic earth -> TelefériQo's páramo rock under straw grass -> Mitad del Mundo's stepped travertine with the yellow line
  kito: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#94785e', tileLight: '#cfae8a', tileDark: '#3a2a24', tileTop: '#dcc8a4' }, bw: 1.25, bh: 1.1, dress: 0.9 },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#7c8494', tileLight: '#b4bcc8', tileDark: '#2a2e3c', tileTop: '#c4ccd2' }, bh: 1.15, chip: 0.8, dress: 0.8 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#6e4e40', tileLight: '#a07a5e', tileDark: '#2c1e1c', tileTop: '#6aa844' }, capK: 1.4, dress: 1.4 },
    { mat: 'rock', cap: 'dry', pal: { tile: '#6e7884', tileLight: '#a6b0b8', tileDark: '#262e38', tileTop: '#d4b45c' }, capK: 1.5, chip: 1.4, dress: 1.6 },
    { mat: 'strata', cap: 'stone', pal: { tile: '#a89880', tileLight: '#e6d8ba', tileDark: '#463a30', tileTop: '#f0c838' }, dress: 0.5 },
  ],
  // Zurich: platform granite -> the bank vault's bronze-brown steel plates and brass sill -> Lindenhof's ochre fieldstone under small setts ->
  // the guild quay's green molasse ashlar -> the university terrace's warm sandstone slabs -> Uetliberg's slate-blue rock under snow
  zurih: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#7c6c60', tileLight: '#c4ac90', tileDark: '#2c221e', tileTop: '#f0bc48' }, bw: 1.5, bh: 1.35, chip: 0.1, dress: 0.2 },
    { mat: 'cyclop', cap: 'pflaster', pal: { tile: '#a8946a', tileLight: '#dccc9a', tileDark: '#443a28', tileTop: '#b8c0a0' }, bw: 0.85, dress: 1.4 },
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#64887a', tileLight: '#a4c8b0', tileDark: '#1e3630', tileTop: '#e4dcc0' }, bw: 1.15, chip: 0.9, dress: 1 },
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#c49868', tileLight: '#f0cc98', tileDark: '#503822', tileTop: '#fff0d0' }, bw: 1.2, bh: 0.95, chip: 0.3, dress: 0.5 },
    { mat: 'rock', cap: 'snow', pal: { tile: '#52667e', tileLight: '#92aac0', tileDark: '#1a2638', tileTop: '#f6fafc' }, capK: 1.4, chip: 1.3, dress: 1.3 },
  ],
  // Toronto: Kensington brick -> Queen Street's grey roadworks concrete and steel rail -> the PATH's cream travertine -> the distillery's
  // wine-dark brick under copper -> Casa Loma's grey battlemented sandstone -> the tower's pale smooth concrete
  toronto: [
    null,
    { mat: 'granite', cap: 'rivet', pal: { tile: '#6a6870', tileLight: '#a8a4a8', tileDark: '#24222a', tileTop: '#e88a3c' }, bw: 1.3, chip: 1.4, dress: 1.4 },
    { mat: 'marble', cap: 'stone', pal: { tile: '#cdb894', tileLight: '#fbeccc', tileDark: '#564634', tileTop: '#fff8e4' }, bw: 1.3, bh: 0.9, chip: 0.1, dress: 0.2 },
    { mat: 'brick', cap: 'rivet', pal: { tile: '#6c3034', tileLight: '#a85c50', tileDark: '#220e14', tileTop: '#dc8a50' }, chip: 1.4, dress: 1.5 },
    { mat: 'ashlar', cap: 'merlon', pal: { tile: '#888478', tileLight: '#c8c4b0', tileDark: '#2e2c2a', tileTop: '#d8d2bc' }, bw: 0.95, chip: 1, dress: 0.9 },
    { mat: 'karst', cap: 'rivet', pal: { tile: '#a4aab4', tileLight: '#eceef0', tileDark: '#343a48', tileTop: '#e8564a' }, bw: 1.5, bh: 1.4, chip: 0.2, dress: 0.2 },
  ],
  // La Paz: the Witches' Market cobbles -> San Francisco's gilt-edged carved stone -> the cable station's white steel -> El Alto's bare brick and
  // glazed tile -> Valle de la Luna's bleached fluted clay -> the Yungas road's wet mossy rock
  lapaz: [
    null,
    { mat: 'ashlar', cap: 'stone', pal: { tile: '#b0866a', tileLight: '#f0c69c', tileDark: '#40222c', tileTop: '#f0b83e' }, bw: 1.15, bh: 1.1, chip: 0.5, dress: 0.8 },
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#8c9ab4', tileLight: '#f0f4fa', tileDark: '#2a3254', tileTop: '#f6ca2c' }, bw: 1.45, bh: 1.2, chip: 0.1, dress: 0.1 },
    { mat: 'brick', cap: 'cini', pal: { tile: '#c0623a', tileLight: '#f29c64', tileDark: '#44191e', tileTop: '#3cc4aa' }, chip: 1.3, dress: 1.2 },
    { mat: 'canyon', cap: 'stone', pal: { tile: '#c6a67e', tileLight: '#f8e0b4', tileDark: '#583e34', tileTop: '#f6deae' }, dress: 1.2 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#4c6252', tileLight: '#8cac74', tileDark: '#16261f', tileTop: '#56b446' }, capK: 1.6, dress: 1.8 },
  ],
  // Ulan Batur: the square's granite -> Gandan's limewash under painted green eaves -> the frozen Tuul's blue slate under snow -> the Naadam
  // field's trodden turf -> Hustai's dark burrowed soil under dry grass -> Gobi's honey sand
  ulanbator: [
    null,
    { mat: 'karst', cap: 'dancheong', pal: { tile: '#d6c4ae', tileLight: '#fff4e0', tileDark: '#681e24', tileTop: '#358e60' }, bw: 1.3, chip: 0.4, dress: 0.4 },
    { mat: 'schist', cap: 'snow', pal: { tile: '#6e8498', tileLight: '#bcd2de', tileDark: '#1e3044', tileTop: '#f4fafe' }, capK: 1.3, dress: 1.1 },
    { mat: 'earth', cap: 'grass', pal: { tile: '#94663e', tileLight: '#d4a066', tileDark: '#38221a', tileTop: '#86b844' }, capK: 0.9, dress: 1.2 },
    { mat: 'strata', cap: 'dry', pal: { tile: '#5a4238', tileLight: '#947052', tileDark: '#22171a', tileTop: '#d2b848' }, capK: 1.6, dress: 1.6 },
    { mat: 'sand', cap: 'stone', pal: { tile: '#dc9a50', tileLight: '#ffdc94', tileDark: '#74341e', tileTop: '#ffe49c' }, dress: 0.7 },
  ],
  // Siem Reap: pitted laterite under sandstone -> Bayon's mossy giant blocks -> Ta Prohm's pale root-bound ruin -> Banteay Srei's carved
  // rose stone -> stilt-village timber under thatch -> the circus stage's crimson boards with a brass edge
  siemreap: [
    null,
    { mat: 'cyclop', cap: 'grass', pal: { tile: '#66705c', tileLight: '#a8b08a', tileDark: '#20281f', tileTop: '#7a9a44' }, bw: 1.25, bh: 1.15, dress: 1.8 },
    { mat: 'mossy', cap: 'grass', pal: { tile: '#a4a898', tileLight: '#e0e2cc', tileDark: '#343c36', tileTop: '#54985a' }, chip: 1.6, dress: 1.6, capK: 1.2 },
    { mat: 'marble', cap: 'zsolnay', pal: { tile: '#cc7468', tileLight: '#ffc0a4', tileDark: '#5a2030', tileTop: '#f4b490' }, dress: 0.3 },
    { mat: 'strata', cap: 'dry', pal: { tile: '#7c5638', tileLight: '#c89a62', tileDark: '#2c1c1a', tileTop: '#dcb85c' }, dress: 0.6 },
    { mat: 'schist', cap: 'rivet', pal: { tile: '#7c2c3c', tileLight: '#c05a54', tileDark: '#260e20', tileTop: '#f0b840' }, dress: 0.2 },
  ],
  // Manila: mossy tuff under terracotta -> the fort's wet black volcanic stone -> Binondo's faded plaster with a red and green sill ->
  // Divisoria's warm pavement -> Pasig's stained concrete with rusty steel -> the bay's pale breakwater and wave-pattern promenade
  manila: [
    null,
    { mat: 'cyclop', cap: 'grass', pal: { tile: '#4c5654', tileLight: '#8a9a90', tileDark: '#141c1e', tileTop: '#4f8f52' }, bw: 0.9, capK: 0.7, dress: 1.8 },
    { mat: 'brick', cap: 'dancheong', pal: { tile: '#5f9c8c', tileLight: '#c0dcba', tileDark: '#2e2a30', tileTop: '#c03a34' }, chip: 1.2, dress: 0.9 },
    { mat: 'earth', cap: 'pflaster', pal: { tile: '#9a7058', tileLight: '#e0b088', tileDark: '#3a2424', tileTop: '#dcc49c' }, dress: 0.6 },
    { mat: 'granite', cap: 'rivet', pal: { tile: '#74828a', tileLight: '#b8c4c2', tileDark: '#22303a', tileTop: '#c4683a' }, bw: 1.3, dress: 1.4 },
    { mat: 'karst', cap: 'calcada', pal: { tile: '#c8b0a0', tileLight: '#ffeccc', tileDark: '#4e3444', tileTop: '#f6dcb4' }, dress: 0.6 },
  ],
  // Osaka: Dotonbori's wet slate quay -> Kuromon's glazed cream market tile -> Shinsekai's brass-topped red brick -> the castle's giant
  // pale stones under verdigris copper -> Umeda's teal glass and steel -> Tenjin's river granite with the red shrine rail
  osaka: [
    null,
    { mat: 'quadratum', cap: 'stone', pal: { tile: '#a8927c', tileLight: '#e6d2b4', tileDark: '#3e3034', tileTop: '#f0e2c6' }, bw: 0.85, bh: 0.9, chip: 0.4, dress: 0.5 },
    { mat: 'brick', cap: 'rivet', pal: { tile: '#8e4a44', tileLight: '#cc7e68', tileDark: '#341a26', tileTop: '#e8b848' }, dress: 1.2 },
    { mat: 'cyclop', cap: 'jade', pal: { tile: '#9a9690', tileLight: '#d8d2c4', tileDark: '#36343e', tileTop: '#5aa890' }, bw: 1.35, bh: 1.2, dress: 0.8 },
    { mat: 'marble', cap: 'rivet', pal: { tile: '#4e8490', tileLight: '#9cd4d4', tileDark: '#16323e', tileTop: '#f0b070' }, bw: 1.35, bh: 1.2, chip: 0.2, dress: 0.2 },
    { mat: 'granite', cap: 'tamagaki', pal: { tile: '#5e6690', tileLight: '#a2aad0', tileDark: '#1e2040', tileTop: '#dccab4' }, dress: 1.5 },
  ],
  // Stokholm: Gamla Stan's rust plaster and copper -> Slussen's grey concrete lock with steel beams -> T-Centralen's white-washed bedrock with navy
  // vines -> Vasa's black oak strakes under gilt -> Skansen's snowy granite -> the archipelago's round pink-grey rock and straw grass
  stokholm: [
    null,
    { mat: 'quadratum', cap: 'rivet', pal: { tile: '#7c8890', tileLight: '#b8c4c8', tileDark: '#283238', tileTop: '#c4ccce' }, bw: 1.4, bh: 1.15, chip: 0.6, dress: 1.5 },
    { mat: 'rock', cap: 'stone', pal: { tile: '#8aa6cc', tileLight: '#e8f2fa', tileDark: '#1c3a7c', tileTop: '#f0f4f4' }, bw: 1.2, chip: 1.2, dress: 0.6 },
    { mat: 'strata', cap: 'stone', pal: { tile: '#5e3e2c', tileLight: '#966a48', tileDark: '#22140e', tileTop: '#d8a840' }, dress: 1.1 },
    { mat: 'granite', cap: 'snow', pal: { tile: '#7e7a88', tileLight: '#b4b0bc', tileDark: '#2c2c3a', tileTop: '#f4f8fc' }, capK: 1.3, dress: 1.2 },
    { mat: 'granite', cap: 'dry', pal: { tile: '#a07e7c', tileLight: '#d8b6ac', tileDark: '#3a2a34', tileTop: '#b8b060' }, bw: 1.4, bh: 1.2, dress: 1.6 },
  ],
}

/** colours the automatic variants lean toward (warm clay, cool slate, moss, rose, ochre): all stay near any stone palette */
const AUTO_TINTS = ['#c08a5c', '#5c7ea0', '#6a8a5a', '#a0687a', '#c8a45a']

/** stable string hash for per-city, per-part choices */
function strHash(key: string): number {
  let h = 7
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0
  return h
}

/** Automatic variant of part j (j >= 1) for a city without hand-written parts: small but visible, always inside the palette. */
function autoPart(city: string, j: number): PartLook {
  const h = strHash(city)
  const r = (k: number) => hash(h, j, 400 + k)
  return {
    tint: [AUTO_TINTS[(Math.floor(r(0) * 5) + j) % 5], 0.1 + r(1) * 0.12],
    bw: 0.84 + r(2) * 0.38,
    bh: 0.9 + r(3) * 0.24,
    chip: 0.5 + r(4) * 1.5,
    dress: 0.5 + r(5) * 1.2,
    capK: 0.8 + r(6) * 0.55,
  }
}

/** one ground variant: the look, palette and tuning of a run of columns */
interface Region {
  look: Look
  pal: Pal
  tones: string[]
  seed: [number, number]
  bw: number
  bh: number
  chip: number
  dress: number
  capK: number
  mirror: boolean
  eave?: Eave
  /** props, wall accents and surface accent of the part (`terrainProps.ts`) */
  kit: PartProps
}

/** cities whose road is walked on the ceiling too: their slabs wear a soffit (`soffits`); Xi'an: roof edges under the overhangs */
const CEILING_WALK: ReadonlySet<CityKey> = new Set<CityKey>(['agra', 'pisa', 'houston', 'uyuni', 'sian', 'dunhuang'])

/** half width of the ragged join between two parts, in tiles: the join column of each row moves within -RAG..+RAG (a keyed, toothed join like bonded masonry) */
const RAG = 2

/** join offset of row ty at the boundary starting at column b, in -RAG..RAG */
function joinShift(ty: number, b: number): number {
  return Math.max(-RAG, Math.min(RAG, Math.round(Math.sin(ty * 1.3 + b * 1.7) * 0.8 + (hash(ty, b, 61) - 0.5) * 2.6)))
}

/** builds a region from the city look and palette plus an optional part variant (null: the plain city look) */
function makeRegion(look: Look, basePal: Pal, p: PartLook | null | undefined, seed: [number, number], kit: PartProps): Region {
  let pal: Pal = p?.pal ? { ...basePal, ...p.pal } : basePal
  if (p?.tint) {
    const [c, t] = p.tint
    // the walked edge colour (tileTop) and the highlight move less: the lit band stays readable on every part
    pal = { tile: mix(pal.tile, c, t), tileLight: mix(pal.tileLight, c, t * 0.6), tileDark: mix(pal.tileDark, c, t * 0.5), tileTop: mix(pal.tileTop, c, t * 0.4) }
  }
  return {
    look: { mat: p?.mat ?? look.mat, cap: p?.cap ?? look.cap, sheet: p?.sheet ?? look.sheet },
    pal,
    tones: toneSet(pal),
    seed,
    bw: p?.bw ?? 1,
    bh: p?.bh ?? 1,
    chip: p?.chip ?? 1,
    dress: p?.dress ?? 1,
    capK: p?.capK ?? 1,
    mirror: !!p?.mirror,
    eave: p?.eave,
    kit,
  }
}

/** masonry courses scaled for a region; cached so every cell of a region shares one spec */
const MASON_SPECS = new Map<string, (typeof MASON)[Exclude<Material, Layered>]>()
function masonSpec(mat: Exclude<Material, Layered>, r: Region) {
  const base = MASON[mat]
  if (r.bw === 1 && r.bh === 1 && r.chip === 1) return base
  const key = `${mat}/${r.bw}/${r.bh}/${r.chip}`
  let s = MASON_SPECS.get(key)
  if (!s) {
    // stones already small (under ~520 px²) are never made smaller: the course would turn into noise
    const lo = base.bw * base.bh <= 520 ? 1 : 0.84
    s = { ...base, bw: base.bw * Math.max(lo, r.bw), bh: base.bh * Math.max(lo, r.bh), chip: Math.min(0.6, base.chip * r.chip), split: Math.min(0.5, base.split * (0.6 + r.chip * 0.4)) }
    MASON_SPECS.set(key, s)
  }
  return s
}

/** konumdan türeyen 0..1 sayı: aynı yer hep aynı değeri verir */
function hash(a: number, b: number, k = 0): number {
  let h = (a * 374761393 + b * 668265263 + k * 2147483647) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function hex(c: string): [number, number, number] {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
}
// Hücreler ve tahtalar aynı palet karışımlarını tekrar kullanır. Önizlemede çok sayıda
// farklı şehir gezilse de bellekteki karışım sayısı sınırlı kalır.
const mixes = new Map<string, string>()
/**
 * a'dan b'ye t kadar; istenirse sonuç c'ye doğru u kadar daha çekilir (hafif sıcak ya da soğuk ton).
 * Sonuç yine #rrggbb'dir: iç içe karıştırılabilir.
 */
function mix(a: string, b: string, t: number, c?: string, u = 0): string {
  const key = a + b + t + (c ?? '') + '/' + u
  const cached = mixes.get(key)
  if (cached) return cached
  const x = hex(a)
  const y = hex(b)
  const z = c ? hex(c) : null
  let out = '#'
  for (let k = 0; k < 3; k++) {
    const v = x[k] + (y[k] - x[k]) * t
    out += Math.round(z ? v + (z[k] - v) * u : v).toString(16).padStart(2, '0')
  }
  if (mixes.size >= 1024) mixes.clear()
  mixes.set(key, out)
  return out
}

/** kafes noktalarındaki özetler arasında doğrusal geçiş (0..1): x boyunca yumuşak, konuma bağlı dalga */
function lnoise(x: number, row: number, seed: number): number {
  const i = Math.floor(x)
  const a = hash(i, row, seed)
  return a + (hash(i + 1, row, seed) - a) * (x - i)
}

type Pen = Ctx | Path2D
/** titrek çizginin düğüm aralığı (dünya pikseli) */
const KNOT = 7

/** lnoise'ın yumuşak (smoothstep) hâli: örtülerin alt kenarı gibi yuvarlak dalgalar için */
function snoise(x: number, row: number, seed: number): number {
  const i = Math.floor(x)
  const f = x - i
  const a = hash(i, row, seed)
  return a + (hash(i + 1, row, seed) - a) * f * f * (3 - 2 * f)
}

/**
 * Titrek çizgi (yatay ya da dikey): sapma çizginin uçlarından değil dünyadaki yerinden türer; düğümler mutlak
 * kafes noktalarındadır ve eğri düğüm ortalarından geçer. Aynı kenar hangi hücreden çizilirse çizilsin aynı eğridir;
 * kesilerek çizilen ucun yalnız ilk bir buçuk düğümü (hücrenin kırpma payının dışında) farklı olabilir.
 * cont: kalemi kaldırmadan sürer (lineTo ile başlar).
 */
function wline(p: Pen, x0: number, y0: number, x1: number, y1: number, amp: number, seed: number, cont = false) {
  const horiz = y0 === y1
  const key = Math.round((horiz ? y0 : x0) * 4)
  const from = horiz ? x0 : y0
  const to = horiz ? x1 : y1
  const dir = to >= from ? 1 : -1
  const at = (v: number, o: number): [number, number] => (horiz ? [v, y0 + o] : [x0 + o, v])
  const node = (k: number) => at(k * KNOT, (lnoise(k, key, seed) - 0.5) * 2 * amp)
  const a = at(from, 0)
  if (cont) p.lineTo(a[0], a[1])
  else p.moveTo(a[0], a[1])
  const end = at(to, 0)
  let k = dir > 0 ? Math.floor(from / KNOT) + 1 : Math.ceil(from / KNOT) - 1
  const inside = (n: number) => (dir > 0 ? n * KNOT < to : n * KNOT > to)
  if (!inside(k)) {
    p.lineTo(end[0], end[1])
    return
  }
  for (; inside(k + dir); k += dir) {
    const n = node(k)
    const m = node(k + dir)
    p.quadraticCurveTo(n[0], n[1], (n[0] + m[0]) / 2, (n[1] + m[1]) / 2)
  }
  const n = node(k)
  p.quadraticCurveTo(n[0], n[1], end[0], end[1])
}

/** köşeleri yuvarlanmış dörtgen (a sol üst, b sağ üst, e sağ alt, d sol alt); her köşenin yarıçapı ayrı */
function quad(p: Path2D, ax: number, ay: number, bx: number, by: number, ex: number, ey: number, dx: number, dy: number, ra: number, rb: number, re: number, rd: number) {
  p.moveTo((ax + bx) / 2, (ay + by) / 2)
  p.arcTo(bx, by, ex, ey, rb)
  p.arcTo(ex, ey, dx, dy, re)
  p.arcTo(dx, dy, ax, ay, rd)
  p.arcTo(ax, ay, bx, by, ra)
  p.closePath()
}

/** taş tonları: açık, koyu, bir sıcak, bir soğuk */
function toneSet(p: Pal): string[] {
  return [
    p.tile,
    mix(p.tile, p.tileLight, 0.35),
    mix(p.tile, p.tileLight, 0.7),
    mix(p.tile, p.tileDark, 0.3),
    mix(p.tile, p.tileDark, 0.55),
    mix(p.tile, p.tileLight, 0.2, '#c08a5c', 0.12),
    mix(p.tile, p.tileDark, 0.15, '#5c7ea0', 0.13),
  ]
}

/** kuru otun rengi (yazın sararmış ot; şehrin örtü rengine az çalar) */
const DRY = '#c8a04c'

/** dışbükey köşelerin yenmişliği (dünya pikseli): kütle, örtü ve dış hat aynı yarıçapı kullanır */
const NIB = 2
/** derinlik gölgesinin küçük tuvali: karo başına bir piksel, büyütülerek basılır (yumuşak geçiş) */
let SCRATCH: HTMLCanvasElement | null = null
/** geniş ton lekelerinin küçük tuvali (aynı yol) */
let WASH: HTMLCanvasElement | null = null

/** boya dokusunun bir kenarı (dünya pikseli): karo boyunun katı değil, doku karo karo tekrar etmiş görünmesin */
const GRAIN = 84
/** ölçek başına bir kez çizilen boya dokusu (kâğıt tanesi + kuru fırça izi); hücreler bunu tek dolguyla basar */
const GRAINS = new Map<number, CanvasPattern | null>()

/**
 * Boyalı yüzeyin dokusu: düşük kontraslı kâğıt tanesi, kısa kuru fırça darbeleri ve birkaç geniş, soluk leke. Ekran
 * çözünürlüğünde bir kez çizilir; desen dünya kafesine oturur (hücreden hücreye kesintisiz), hücre başına maliyeti tek dolgu.
 * Kenarı aşan iz karşı kenardan yeniden çizilir: desen dikişsiz döşenir.
 */
function grainOf(c: Ctx, scale: number): CanvasPattern | null {
  const hit = GRAINS.get(scale)
  if (hit !== undefined) return hit
  const px = Math.max(16, Math.round(GRAIN * scale))
  const cv = document.createElement('canvas')
  cv.width = px
  cv.height = px
  const g = cv.getContext('2d')
  let pat: CanvasPattern | null = null
  if (g) {
    const k = px / GRAIN
    g.scale(k, k)
    g.lineCap = 'round'
    const wrap = (draw: (ox: number, oy: number) => void) => {
      for (const ox of [-GRAIN, 0, GRAIN]) for (const oy of [-GRAIN, 0, GRAIN]) draw(ox, oy)
    }
    // geniş, soluk lekeler (boyanın düzgün yayılmadığı yerler)
    for (let i = 0; i < 9; i++) {
      const x = hash(i, 1, 170) * GRAIN
      const y = hash(i, 2, 170) * GRAIN
      const r = 5 + hash(i, 3, 170) * 9
      g.fillStyle = i % 2 ? 'rgba(255,236,206,0.035)' : 'rgba(30,24,48,0.04)'
      wrap((ox, oy) => {
        g.beginPath()
        g.ellipse(x + ox, y + oy, r * 1.5, r, (hash(i, 4, 170) - 0.5) * 0.8, 0, Math.PI * 2)
        g.fill()
      })
    }
    // kuru fırça: hafif eğik, kısa, ince darbeler (açık ve koyu ayrı yolda)
    const lite = new Path2D()
    const dark = new Path2D()
    for (let i = 0; i < 70; i++) {
      const x = hash(i, 5, 171) * GRAIN
      const y = hash(i, 6, 171) * GRAIN
      const len = 2.5 + hash(i, 7, 171) * 6
      const tilt = (hash(i, 8, 171) - 0.5) * 0.5
      const p = i % 3 ? dark : lite
      wrap((ox, oy) => {
        if (x + ox > GRAIN + 8 || x + ox + len < -8 || y + oy > GRAIN + 4 || y + oy < -4) return
        p.moveTo(x + ox, y + oy)
        p.quadraticCurveTo(x + ox + len * 0.5, y + oy + tilt * len * 0.5 - 0.4, x + ox + len, y + oy + tilt * len)
      })
    }
    g.lineWidth = 0.55
    g.strokeStyle = 'rgba(255,240,214,0.1)'
    g.stroke(lite)
    g.strokeStyle = 'rgba(28,22,44,0.1)'
    g.stroke(dark)
    // kâğıt tanesi: ekran pikseli boyunda serpiştirilmiş açık ve koyu benekler
    const dotL = new Path2D()
    const dotD = new Path2D()
    for (let i = 0; i < 900; i++) {
      const x = hash(i, 9, 172) * GRAIN
      const y = hash(i, 10, 172) * GRAIN
      const r = (0.5 + hash(i, 11, 172) * 0.7) / k
      const p = hash(i, 12, 172) < 0.45 ? dotL : dotD
      p.moveTo(x + r, y)
      p.arc(x, y, r, 0, Math.PI * 2)
    }
    g.fillStyle = 'rgba(255,244,222,0.13)'
    g.fill(dotL)
    g.fillStyle = 'rgba(26,20,40,0.14)'
    g.fill(dotD)
    pat = c.createPattern(cv, 'repeat')
    pat?.setTransform(new DOMMatrix().scale(1 / k))
  }
  GRAINS.set(scale, pat)
  return pat
}

/** örgü ölçüleri: taş boyu, derz payı, sıra dalgası (boyu wl, yüksekliği jy), yan derzin yatması (lean), köşe yarıçapı, bölünme ve kırık köşe sıklığı */
const MASON = {
  brick: { bw: 16, bh: 8, wj: 0.14, wl: 13, jy: 0.3, lean: 0.3, r: 0.8, gap: 0.6, half: true, split: 0.1, chip: 0.1, tone: [0.2, 0.38, 0.5, 0.68, 0.8, 0.92] },
  ashlar: { bw: 30, bh: 16, wj: 0.42, wl: 13, jy: 0.4, lean: 0.45, r: 1.2, gap: 0.7, half: false, split: 0.2, chip: 0.14, tone: [0.38, 0.6, 0.68, 0.84, 0.9, 0.95] },
  cyclop: { bw: 21, bh: 15, wj: 0.5, wl: 13, jy: 2.4, lean: 3, r: 2.8, gap: 0.85, half: false, split: 0.14, chip: 0.2, tone: [0.24, 0.44, 0.54, 0.72, 0.82, 0.91] },
  // kale taşı (opus quadratum): sıra yüksekliği tam bir karo, yarım taş kaydırmalı, düz derz
  quadratum: { bw: 30, bh: 16, wj: 0.08, wl: 40, jy: 0.12, lean: 0.12, r: 1, gap: 0.75, half: true, split: 0.07, chip: 0.08, tone: [0.3, 0.52, 0.64, 0.82, 0.9, 0.95] },
  rock: { bw: 34, bh: 23, wj: 0.5, wl: 40, jy: 1.5, lean: 5, r: 1.5, gap: 0.45, half: false, split: 0.22, chip: 0.25, tone: [0.34, 0.54, 0.62, 0.82, 0.9, 0.95] },
  // mermer: iri, düzgün bloklar, ince derz; tonlar açığa yaslı (damarlar stone() içinde)
  marble: { bw: 36, bh: 16, wj: 0.3, wl: 30, jy: 0.3, lean: 0.4, r: 1.4, gap: 0.55, half: true, split: 0.12, chip: 0.1, tone: [0.3, 0.62, 0.8, 0.88, 0.93, 0.97] },
  // yosunlu orman kayası: kaya örgüsü, taşların üstüne yosun yastığı biner
  mossy: { bw: 28, bh: 19, wj: 0.5, wl: 26, jy: 1.6, lean: 3.5, r: 2.2, gap: 0.6, half: false, split: 0.18, chip: 0.22, tone: [0.24, 0.46, 0.56, 0.78, 0.88, 0.94] },
  // şist: ince, uzun, eğik levhalar; tonlar koyuya yaslı (yapraklanma ve gümüşi damar stone() içinde)
  schist: { bw: 46, bh: 12, wj: 0.6, wl: 15, jy: 1.4, lean: 6.5, r: 0.9, gap: 0.5, half: false, split: 0.16, chip: 0.2, tone: [0.2, 0.4, 0.5, 0.76, 0.88, 0.95] },
  // kalker: iri, köşeleri yağmurla yuvarlanmış bloklar (yivler ve oyuklar stone() içinde)
  karst: { bw: 32, bh: 19, wj: 0.45, wl: 34, jy: 1.3, lean: 3, r: 2.6, gap: 0.65, half: false, split: 0.14, chip: 0.24, tone: [0.3, 0.56, 0.68, 0.84, 0.91, 0.96] },
  // granit: iri, köşeleri iyice yuvarlanmış bloklar, geniş derz (benekler stone() içinde)
  granite: { bw: 29, bh: 18, wj: 0.5, wl: 17, jy: 2, lean: 3.4, r: 3.6, gap: 0.9, half: false, split: 0.1, chip: 0.3, tone: [0.26, 0.48, 0.6, 0.78, 0.87, 0.94] },
}

/**
 * Şehrin örgü kayması: taş örgüsü ve tabakalar konumdan türer; kayma olmasa aynı malzemeli iki şehrin aynı yerinde aynı taş
 * dururdu. Her şehir (ve bölgesel görünüşü) örgünün başka bir yerinden başlar.
 */
function seedOf(key: string, k: number): [number, number] {
  let h = k
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0
  return [Math.floor(hash(h, 1, 250) * 96) * 13, Math.floor(hash(h, 2, 250) * 96) * 7]
}

/**
 * önbelleğe giren karo: donan su (Z) saate bağlıdır, gizli köprü taşı (`6`) sandığa, evren taşları (`(` `)`) evrene bağlıdır; hiçbiri önbelleğe girmez
 * (render her karede çizer)
 */
const tileOf = (w: World, tx: number, ty: number) => {
  const r = w.raw(tx, ty)
  // açılır köprü (DRAWBRIDGE) saate bağlı kalkar: render.ts drawDrawbridgesHD çizer; yangın merdiveni (LADDER) iner ve
  // toplanır: render.ts drawLaddersHD çizer
  // light beam parts, seesaws, guard stones and chime gates are drawn per frame by render.ts (drawBeamsHD, drawSeesawsHD, drawGuardsHD, drawChimesHD)
  if (r >= BEAM_LAMP && r <= CHIME_GATE) return EMPTY
  // nefes bacasının yüzleri (BREATH) saatle açılıp kapanır: render.ts drawBreathsHD çizer
  if (r === BREATH_L || r === BREATH_R) return EMPTY
  // fare deliği duvarın parçasıdır (oyuğu stateDraw.ts üstüne çizer); yaprak, mıknatıs, hafıza taşı ve yankı kapısı hep orada çizilir
  if (r === MOUSE_HOLE) return SOLID
  if (r >= ECHO_GATE && r <= MEM_FAKE) return EMPTY
  // halat köprü, havuz, devrilen sütun (contraptionDraw.ts) ve spor kapısı (sportDraw.ts) hâle bağlıdır: her karede çizilir
  if (r >= SLACK && r <= SPORT_GATE) return EMPTY
  // boyalı taş ve yansı kapısı yolcunun rengine ve nilüferlere bağlıdır (wonderDraw.ts)
  if (r === PAINT_WALL || r === TWIN_GATE || r === MARVEL) return EMPTY
  return r === FROST || r === BRIDGE || r === DRAWBRIDGE || r === LADDER || r === REALM_SUN || r === REALM_SHADE ? EMPTY : w.tile(tx, ty)
}

/** derinlik gölgesinin en koyusu ve yüzeyden içeri koyulaşma hızı: kütle çabuk sakinleşir, göz yürünen kenarda kalır
 * (14 Aralık 2026, kullanıcı: zemin ile arka plan aynı tonda, ayrı dursun) */
const DEEP_MAX = 0.82
const DEEP_RATE = 0.4

export class TerrainHD {
  /** hücre önbelleği (anahtar: parça * 64 + bant; null: boş gök, çizilecek bir şey yok). Map sırası en son kullanılanı sona alır. */
  // Aynı bölümde iki doku karışmasın. Yükleme gecikirse mevcut boya dokusu bütün koşu boyunca korunur.
  private readonly textured = surface?.ready === true
  private cells = new Map<number, HTMLCanvasElement | null>()
  private keep = 120
  private previousY = 0
  private previousX = Number.NaN
  /** görünür olduğu karede hazır olmayan bant sayısı (doğrulama için: koşu ve dash sırasında artmamalı) */
  syncBands = 0
  private readonly solid: (tx: number, ty: number) => boolean
  /** çizilen satır sayısı: harita + altına sürdürülen pay */
  private readonly rows: number
  /** gizli köşenin mağarası: sahte duvarın (artık görünür tünel ağzı) ardında kalan küçük cep; gök yerine kaya içi çizilir */
  private readonly cave = new Set<number>()
  /** her karonun en yakın açıklığa uzaklığı (5 = bir karo; açıklıkta 0): derinlik gölgesi bundan türer */
  private readonly depth: Uint8Array
  /** derinlik gölgesinin rengi (şehrin koyu taşına çalan mürekkep) ve taş tonları (açık, koyu, bir sıcak, bir soğuk) */
  private readonly deep: [number, number, number]
  /** bölgesel görünüş (LOOK2) ve kapladığı sütunlar [za, zb); yoksa null */
  private readonly zone: { look: Look; pal: Pal; za: number; zb: number } | null = null
  /** gelgit ve su kıyısındaki taş (yalnız bölgede): su hizasında yosunlu koyu sıra; değer suyun yönü (1 sol, 2 sağ, 4 üst) */
  private readonly moss = new Map<number, number>()
  /** örgü kayması: şehrin kendi (ilk parça) görünüşü için; öbür bölgelerin kaymaları `regions` içinde */
  private readonly seed: [number, number]
  /** zemin bölgeleri: 0 = şehrin kendi görünüşü, sonrası yol parçalarının varyantları, (varsa) sonuncusu LOOK2 */
  private readonly regions: Region[] = []
  /** her karonun bölge numarası (satır satır, cols geniş); parça sınırları satır satır oynar (`joinShift`) */
  private regMap = new Uint8Array(0)
  /** üstü örtünün o anki kalınlık çarpanı (bölgeye göre); `cap()` her çağrıdan önce ayarlanır */
  private capK = 1
  /** Dipsiz veya dikenli çukur. İki duvarın ağız yüksekliği ayrı, duvar yoksa ilgili değer -1. */
  readonly pitRuns: { a: number; b: number; top: number; h: number; leftTop: number; rightTop: number }[] = []
  /** Hareketli kırık taşlar hücreye basılmaz. Sütun dizini sayesinde her karede görünür karolar taranmaz. */
  private readonly crumbleRows: number[][] = []
  private readonly stones: HTMLCanvasElement[] = []
  /** tile columns that carry gameplay (people, signs, items, flags, street furniture): no prop stands there */
  private readonly keepOut = new Set<number>()
  /** per-region ink for props (palette and accent colours), built on first use */
  private readonly inks: (Ink | undefined)[] = []
  /** salt of the prop sites: the same for every region, so the 3-column spacing holds across a part join */
  private readonly propSeed: number
  /** some part carries props or wall accents */
  private hasProps = false

  /** indoor walls of the level, read on the first snow tuft */
  private rooms: WallRun[] | null = null

  constructor(
    private readonly w: World,
    private readonly city: CityKey,
    /** bir dünya pikseli kaç ekran pikseli */
    private scale: number,
    /** Görünmez Dikenler (zor mod): dikenler önbelleğe çizilmez */
    private readonly hideSpikes = false,
    /** rich tier: props get contact-shadow layers, glints and lamp glows; the basic tier keeps the shapes only */
    private readonly rich = true,
  ) {
    this.rows = w.rows + BELOW
    this.seed = seedOf(city, 1)
    const base = (tx: number, ty: number) => {
      const t = tileOf(w, tx, ty)
      return t === SOLID || t === TURRET || t === ICE || t === WET
    }
    // haritanın altında her sütun son satırı gibi sürer: katı sütun taş olarak iner, çukur ve su açık kalır
    this.solid = (tx, ty) => base(tx, Math.min(ty, w.rows - 1))
    this.findPits(base)
    const st = CITY[city]
    const dk = hex(st.tileDark)
    // derinlik serin ve koyu: şehrin koyu taşı lacivert-mor gölgeye çalar (boyalı sahnelerdeki gibi dip sakin, ışık üstte)
    this.deep = [Math.round(dk[0] * 0.3 + 16 * 0.7), Math.round(dk[1] * 0.3 + 14 * 0.7), Math.round(dk[2] * 0.3 + 30 * 0.7)]
    const z2 = LOOK2[city]
    if (z2) {
      const span = w.warp
        ? [Math.floor(w.warp.x / T) + 1, w.cols]
        : w.boss
          ? [0, w.cols]
          : null
      if (span) {
        this.zone = { look: z2, pal: z2.pal, za: span[0], zb: span[1] }
        const wet = (x: number, y: number) => w.isTide(x, y) || w.raw(x, y) === WATER || w.raw(x, y) === SWIM
        for (let ty = 0; ty < w.rows; ty++)
          for (let tx = span[0]; tx < span[1]; tx++) {
            if (!base(tx, ty)) continue
            // su kapısının (renkli blok) altı da havuz tabanıdır
            const gate = w.raw(tx, ty - 1) === BLOCK_A || w.raw(tx, ty - 1) === BLOCK_B
            const m = (wet(tx - 1, ty) ? 1 : 0) | (wet(tx + 1, ty) ? 2 : 0) | (wet(tx, ty - 1) || (gate && (wet(tx - 1, ty - 1) || wet(tx + 1, ty - 1))) ? 4 : 0)
            if (m) this.moss.set(ty * w.cols + tx, m)
          }
      }
    }
    this.buildRegions()
    this.propSeed = strHash(city) & 0xffff
    this.hasProps = this.regions.some((r) => !!(r.kit.props?.length || r.kit.wall?.length || r.kit.accent))
    this.reserve()
    // uzaklık alanı: iki geçişli (5-7) yaklaşık Öklid; haritanın yanları ve tepesi açıklık sayılmaz
    const n = w.cols
    const depth = new Uint8Array(n * this.rows)
    for (let ty = 0; ty < this.rows; ty++) for (let tx = 0; tx < n; tx++) depth[ty * n + tx] = this.solid(tx, ty) ? 250 : 0
    const relax = (i: number, x: number, y: number, dx: number, dy: number, cost: number) => {
      const xx = x + dx
      const yy = y + dy
      if (xx < 0 || xx >= n || yy < 0 || yy >= this.rows) return
      const v = depth[yy * n + xx] + cost
      if (v < depth[i]) depth[i] = v
    }
    for (let y = 0; y < this.rows; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x
        if (!depth[i]) continue
        relax(i, x, y, -1, 0, 5)
        relax(i, x, y, 0, -1, 5)
        relax(i, x, y, -1, -1, 7)
        relax(i, x, y, 1, -1, 7)
      }
    for (let y = this.rows - 1; y >= 0; y--)
      for (let x = n - 1; x >= 0; x--) {
        const i = y * n + x
        if (!depth[i]) continue
        relax(i, x, y, 1, 0, 5)
        relax(i, x, y, 0, 1, 5)
        relax(i, x, y, 1, 1, 7)
        relax(i, x, y, -1, 1, 7)
      }
    this.depth = depth
    // Sahte duvar (%) bir tünel ya da mağara ağzıdır: içi karanlık, kenarı mürekkepli, oyuncu görür ve girer.
    // Ardındaki cep, başlangıçtan (ya da meydan kapısının varışından) sahte duvarı aşmadan varılamayan küçük boşluktur.
    const cols = w.cols
    const block = (t: number) => t === SOLID || t === TURRET || t === ICE || t === WET || t === FAKE
    const reach = new Set<number>()
    const flood = (sx: number, sy: number) => {
      const st = [[sx, sy]]
      while (st.length) {
        const [x, y] = st.pop()!
        if (x < 0 || x >= cols || y < 0 || y >= w.rows) continue
        const k = y * cols + x
        if (reach.has(k) || block(tileOf(w, x, y))) continue
        reach.add(k)
        st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
      }
    }
    flood(Math.floor((w.player.x + 6) / T), Math.floor((w.player.y + 6) / T))
    if (w.arrival) flood(Math.floor(w.arrival.x / T), Math.floor(w.arrival.y / T))
    for (let ty = 0; ty < w.rows; ty++)
      for (let tx = 0; tx < cols; tx++) {
        const tile = tileOf(w, tx, ty)
        if (tile === CRUMBLE) (this.crumbleRows[tx] ??= []).push(ty)
        if (tile !== FAKE) continue
        this.cave.add(ty * cols + tx)
        // ağzın ardındaki cep (büyük açık alanlar mağara sayılmaz)
        for (const [nx, ny] of [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]]) {
          const pocket: number[] = []
          const st = [[nx, ny]]
          const seen = new Set<number>()
          while (st.length && pocket.length <= 40) {
            const [x, y] = st.pop()!
            if (x < 0 || x >= cols || y < 0 || y >= w.rows) continue
            const k = y * cols + x
            if (seen.has(k) || reach.has(k) || block(tileOf(w, x, y))) continue
            seen.add(k)
            pocket.push(k)
            st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
          }
          if (pocket.length <= 40) for (const k of pocket) this.cave.add(k)
        }
      }
  }

  /**
   * Görünen hücreleri ana tuvale basar. camX/camY dünya pikseli (kesirli olabilir), devW/devH ekran pikseli.
   * Zemin çizimi pahalıdır (yüksek çözünürlükte bir parça 15-20 ms): kare içinde tek seferde yapılırsa 120 Hz'de iki
   * kare kaçar ve hızlı kaymada (dash) kasma olur. Bu yüzden dünya küçük hücrelere bölünür (CHUNK karo × BAND satır)
   * ve görünenin çevresindeki hücreler her karede küçük bir süre bütçesiyle (WARM_MS) önceden çizilir; görünür
   * olduklarında hazırdırlar. Yalnız ışınlanmada (bölüm başı, kapı, yeniden doğuş) eksik hücre bir kerelik tamamlanır.
   * Kanıt: scripts/verify-frames.cjs (koşu ve dash boyunca hazır olmayan hücre sayısı 0 olmalı).
   */
  draw(c: Ctx, camX: number, camY: number, devW: number, devH: number, still = false) {
    const sc = this.scale
    const span = CHUNK * T
    const first = Math.floor(camX / span)
    const last = Math.floor((camX + devW / sc) / span)
    const b0 = Math.max(0, Math.floor(camY / (BAND * T)))
    const b1 = Math.min(this.bandCount - 1, Math.floor((camY + devH / sc) / (BAND * T)))
    this.keep = (last - first + 3 + AHEAD * 2) * (b1 - b0 + 3 + VAHEAD * 2)
    for (let i = first; i <= last; i++) {
      if (!this.valid(i)) continue
      for (let bb = b0; bb <= b1; bb++) {
        const cv = this.cell(i, bb, true)
        if (cv) c.drawImage(cv, Math.round((i * span - MARGIN - camX) * sc), Math.round((this.top(bb) - camY) * sc))
      }
    }
    if (camY < 0) for (let i = first; i <= last; i++) if (this.valid(i)) this.drawAbove(c, i, camX, camY)
    if (this.crumbleRows.length) this.drawCrumbles(c, camX, camY, devW, devH, still)
    // Yatay hız yükseldiğinde bir karede sekizden fazla dünya pikseli geçilebilir.
    // Yaklaşan parçanın görünür satırlarını önce hazırla. Düşük hızda ek bütçe ayırma.
    const dx = camX - this.previousX
    this.previousX = camX
    const speed = Math.abs(dx)
    const fast = speed > 8 && speed < span
    // Sakin yürüyüşte kare başına tek hücre: çizim komutları burada kısa sürer ama tarayıcı onları karenin sonunda boyar, iki üç
    // hücre üst üste gelince o kare uzuyordu. Hızlı hareket ve düşüşte süre bütçesi geçerlidir (hücre kameradan önce hazır olsun)
    const calm = speed < CALM_STEP && Math.abs(camY - this.previousY) < CALM_STEP
    this.previousY = camY
    let painted = 0
    const start = performance.now()
    const lo = Math.max(0, b0 - VAHEAD)
    const hi = Math.min(this.bandCount - 1, b1 + VAHEAD)
    const warm = (i: number, from: number, to: number, budget = WARM_MS) => {
      if (!this.valid(i)) return true
      for (let bb = from; bb <= to; bb++) {
        if (this.cells.has(i * 64 + bb)) continue
        if ((calm && painted > 0) || performance.now() - start > budget) return false
        if (this.cell(i, bb, false)) painted++
      }
      return true
    }
    // İleri yönde yalnız en yakın parça daha uzun süre alabilir. Kamera sabitken,
    // ve ışınlanma sonrasında eski zaman sınırı korunur.
    if (fast && !warm(dx > 0 ? last + 1 : first - 1, b0, b1, WARM_MS * Math.min(2, speed / 8))) return
    for (let i = first; i <= last; i++) if (!warm(i, lo, b0 - 1) || !warm(i, b1 + 1, hi)) return
    for (let d = 1; d <= AHEAD; d++) for (const i of [last + d, first - d]) if (!warm(i, lo, hi)) return
  }

  /**
   * Bölüm Düzenleyici: her düzenlemede zemin baştan çizilmesin diye eski önbellekten, değişen karolara uzak hücreler devralınır.
   * changed(tx0, tx1, ty0, ty1): bu karo aralığında değişen karo var mı. Derinlik gölgesi ve üst örtü birkaç karo öteye
   * uzandığı için hücrenin çevresinde PAD karoluk pay bırakılır; harita altına sürdürülen pay son satırla birlikte değişir.
   */
  adopt(old: TerrainHD, changed: (tx0: number, tx1: number, ty0: number, ty1: number) => boolean) {
    if (old.hideSpikes !== this.hideSpikes || old.textured !== this.textured || old.scale !== this.scale || old.city !== this.city || old.w.cols !== this.w.cols) return
    const PAD = 6
    const last = this.w.rows - 1
    for (const [key, cv] of old.cells) {
      const i = Math.floor(key / 64)
      const b = key % 64
      const ty0 = Math.min(last, b * BAND - PAD)
      const ty1 = Math.min(last, (b + 1) * BAND + PAD)
      if (!changed(i * CHUNK - PAD, i * CHUNK + CHUNK + PAD, ty0, ty1)) this.cells.set(key, cv)
    }
  }

  /** Aynı dünyada çözünürlük düşürülürken görünür bantları tekrar boyama.
   * Yüksek çözünürlüğe dönüşte ise ayrıntı kaybolmasın diye özgün çizimden kurulur. */
  reduceScale(scale: number) {
    if (scale >= this.scale) return false
    const ratio = scale / this.scale
    for (const [key, src] of this.cells) {
      if (!src) continue
      const cv = document.createElement('canvas')
      cv.width = Math.round(src.width * ratio)
      cv.height = Math.round(src.height * ratio)
      const c = cv.getContext('2d')!
      c.imageSmoothingEnabled = true
      c.drawImage(src, 0, 0, cv.width, cv.height)
      this.cells.set(key, cv)
    }
    this.stones.length = 0
    this.scale = scale
    return true
  }

  /** İlk çizim öncesi: görünen bölge ve çevresi hazırlanır (bölüm açılırken bir kez). `budget` ms dolunca false döner, aynı
   * çağrı kaldığı yerden sürer (`Renderer.warmStep`). */
  prime(camX: number, camY: number, devW: number, devH: number, budget = Infinity) {
    const start = performance.now()
    this.keep = Infinity
    const span = CHUNK * T
    const b0 = Math.max(0, Math.floor(camY / (BAND * T)) - VAHEAD)
    const b1 = Math.min(this.bandCount - 1, Math.floor((camY + devH / this.scale) / (BAND * T)) + VAHEAD)
    for (let i = Math.floor(camX / span) - AHEAD; i <= Math.floor((camX + devW / this.scale) / span) + AHEAD; i++)
      if (this.valid(i)) for (let bb = b0; bb <= b1; bb++) {
        if (this.cells.has(i * 64 + bb)) continue
        if (performance.now() - start > budget) return false
        this.cell(i, bb, false)
      }
    return true
  }

  private get bandCount() {
    return Math.ceil(this.rows / BAND)
  }

  private valid(i: number) {
    return i >= 0 && i * CHUNK < this.w.cols
  }

  /**
   * Haritanın tepesinin üstü: tepeye dayanan duvar (ilk satırı katı sütun) ekranın üstüne dek sürer. Kesik bitseydi
   * "üstünden aşılır" gibi görünürdü; oysa sim onu göğe kadar katı sayar. Bant 0'da bu sütunların üst kenarı çizilmez,
   * dokusu kesintisizdir: bant 0 hücresinin iki satırı (0-1) yukarıya iki karoluk adımlarla yeniden basılır (yeni çizim yok).
   * İnce tavanda (bir ya da iki karo) alt kenarın hattı tekrarlanmasın diye daha kısa şerit basılır (Paro, elle oynandı: ince tavanın üstü
   * gökyüzü deliği gibi duruyordu).
   */
  private drawAbove(c: Ctx, i: number, camX: number, camY: number) {
    const w = this.w
    const solid = (tx: number, ty: number) => tileOf(w, tx, ty) === SOLID
    const pillar = (tx: number) => tx >= 0 && tx < w.cols && solid(tx, 0)
    const strip = (tx: number) => (!solid(tx, 1) ? T - 4 : solid(tx, 2) ? 2 * T : T)
    const x0 = i * CHUNK
    let tx = x0
    while (tx < x0 + CHUNK) {
      if (!pillar(tx)) {
        tx++
        continue
      }
      let end = tx
      const step = strip(tx)
      while (end + 1 < x0 + CHUNK && pillar(end + 1) && strip(end + 1) === step) end++
      const cv = this.cell(i, 0, true)
      if (cv) {
        const sc = this.scale
        // yanlarda dış hat payı (komşu sütun da sütunsa ek yeri olmasın diye pay yok)
        const padL = pillar(tx - 1) ? 0 : 3
        const padR = pillar(end + 1) ? 0 : 3
        const wx = tx * T - padL
        const ww = (end + 1 - tx) * T + padL + padR
        const sx = (wx - (i * CHUNK * T - MARGIN)) * sc
        const sy = -this.top(0) * sc
        for (let y = -step; y + step > camY; y -= step)
          c.drawImage(cv, sx, sy, ww * sc, step * sc, Math.round((wx - camX) * sc), Math.round((y - camY) * sc), Math.round(ww * sc), Math.round(step * sc))
      }
      tx = end + 1
    }
  }

  /** hücrenin üst ve alt kenarı (dünya pikseli); ilk ve son hücre dış hat payını da taşır */
  private top(b: number) {
    return b === 0 ? -MARGIN : b * BAND * T
  }

  private bottom(b: number) {
    return b === this.bandCount - 1 ? this.rows * T + MARGIN : (b + 1) * BAND * T
  }

  /** hücreyi verir; yoksa çizer. sync: görünür olduğu karede çizilmek zorunda kaldı (sayılır) */
  private cell(i: number, b: number, sync: boolean): HTMLCanvasElement | null {
    const key = i * 64 + b
    if (this.cells.has(key)) {
      const hit = this.cells.get(key)!
      this.cells.delete(key)
      this.cells.set(key, hit)
      return hit
    }
    const cv = this.paintCell(i, b)
    if (sync && cv) this.syncBands++
    this.cells.set(key, cv)
    while (this.cells.size > this.keep) this.cells.delete(this.cells.keys().next().value!)
    return cv
  }

  /** hücrenin çevresinde (taşma payı dahil) çizilecek bir şey var mı: boş gök hücresi tuval açmaz */
  private blank(i: number, b: number) {
    const w = this.w
    const ty0 = Math.max(0, b * BAND - 2)
    const ty1 = Math.min(this.rows - 1, (b + 1) * BAND + 1)
    for (let tx = i * CHUNK - 1; tx <= i * CHUNK + CHUNK; tx++)
      for (let ty = ty0; ty <= ty1; ty++) {
        const y = Math.min(ty, w.rows - 1)
        if (tileOf(w, tx, y) !== EMPTY || this.cave.has(y * w.cols + tx)) return false
      }
    return true
  }

  private paintCell(i: number, b: number): HTMLCanvasElement | null {
    if (this.blank(i, b)) return null
    const top = this.top(b)
    const bot = this.bottom(b)
    const cv = document.createElement('canvas')
    cv.width = Math.ceil((CHUNK * T + MARGIN * 2) * this.scale)
    cv.height = Math.round((bot - top) * this.scale)
    const c = cv.getContext('2d')!
    c.scale(this.scale, this.scale)
    c.translate(MARGIN - i * CHUNK * T, -top)
    // hücre tam kendi şeridine kırpılır: komşu hücrelerle aynı çizim üst üste binmez, ek yeri görünmez
    c.beginPath()
    c.rect(i * CHUNK * T - MARGIN, top, CHUNK * T + MARGIN * 2, bot - top)
    c.clip()
    const ty0 = b * BAND
    this.paint(c, i * CHUNK - 1, i * CHUNK + CHUNK, ty0, Math.min(this.rows, ty0 + BAND) - 1)
    return cv
  }

  /**
   * Zemin bölgelerini kurar: yol parçalarının sütun başlangıçları (`LevelDef.parts`; yoksa konumdan türeyen pencereler) ve
   * meydan yolunun (LOOK2) sert bölgesi. Parça sınırları satır satır 3 karo içinde oynar: dikiş değil, tırtıllı geçiş.
   */
  private buildRegions() {
    const w = this.w
    const city = this.city
    const base = LOOK[city]
    const st = CITY[city]
    this.regions.push(makeRegion(base, st, null, this.seed, kitOf(city, 0, base.cap, base.mat)))
    // an arena-only level (boss without the road) is one look
    let starts: number[] = []
    if (w.boss && !w.warp) starts = []
    else if (w.level.parts) starts = w.level.parts.filter((b) => b > RAG && b < w.cols - RAG)
    else
      for (let x = 34 + Math.floor(hash(strHash(city), 0, 410) * 22); x < w.cols - 24; x += 40 + Math.floor(hash(strHash(city), starts.length + 1, 411) * 34)) starts.push(x)
    const hand = PART_LOOKS[city]
    for (let j = 1; j <= starts.length && j < 200; j++) {
      const p = hand && hand[j] !== undefined ? hand[j] : autoPart(city, j)
      const rl = { cap: p?.cap ?? base.cap, mat: p?.mat ?? base.mat }
      this.regions.push(makeRegion(base, st, p, seedOf(city, 10 + j), kitOf(city, j, rl.cap, rl.mat)))
    }
    // elle yazılmış ilk parça varyantı (0) şehrin kendi görünüşünün üstüne biner
    if (hand && hand[0]) this.regions[0] = makeRegion(base, st, hand[0], this.seed, this.regions[0].kit)
    const zoneIdx = this.zone ? this.regions.length : -1
    if (this.zone) this.regions.push(makeRegion(this.zone.look, this.zone.pal, null, seedOf(city, 2), { ...kitOf(city, 90, this.zone.look.cap, this.zone.look.mat), accent: undefined, density: 0.1, ...(this.zone.look.sheet === 'truss' && { props: ['railing', 'lantern'] as const, wall: ['bracket'] as const, density: 0.06 }) }))
    const n = w.cols
    this.regMap = new Uint8Array(n * this.rows)
    if (this.regions.length > 1)
      for (let ty = 0; ty < this.rows; ty++) {
        const shifts = starts.map((b) => b + joinShift(ty, b))
        for (let tx = 0; tx < n; tx++) {
          let r = 0
          for (let i = 0; i < shifts.length; i++) if (tx >= shifts[i]) r = i + 1
          if (this.zone && tx >= this.zone.za && tx < this.zone.zb) r = zoneIdx
          this.regMap[ty * n + tx] = r
        }
      }
  }

  /** karonun zemin bölgesinin numarası */
  private regAt(tx: number, ty: number): number {
    const n = this.w.cols
    return this.regMap[Math.min(Math.max(ty, 0), this.rows - 1) * n + Math.min(Math.max(tx, 0), n - 1)] ?? 0
  }

  private regionAt(tx: number, ty: number): Region {
    return this.regions[this.regAt(tx, ty)]
  }

  /** üstü su (gelgit havuzunun tabanı) olan bölge karosu */
  private seabed(tx: number, ty: number): boolean {
    return ((this.moss.get(ty * this.w.cols + tx) ?? 0) & 4) !== 0
  }

  /**
   * Su hizasındaki yosun: gelgit ve su kıyısındaki taşın sudan yana koyu yeşile döner, sınırı yer yer sarkan
   * dalgalı bir çizgi (deniz çekilince kalan iz). Yollar toplanır, tek seferde boyanır.
   */
  private algae(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const cols = this.w.cols
    const film = new Path2D()
    const edge = new Path2D()
    const tuft = new Path2D()
    for (let ty = r0; ty < Math.min(r1, this.w.rows); ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        const m = this.moss.get(ty * cols + tx)
        if (!m) continue
        const x = tx * T
        const y = ty * T
        // en üstteki yosunlu karo: yosun su hizasının biraz altından başlar
        const top = (m & 4) === 0 && !this.moss.has((ty - 1) * cols + tx)
        const y0 = top ? y + 3 + hash(tx, ty, 61) * 3 : y
        if (m & 4) {
          // havuz tabanı: üst yüzde ince bir yosun bandı
          film.rect(x, y, T, 6)
          for (let k = 0; k < 3; k++) {
            const px = x + 2 + k * 5 + hash(tx, ty, 62 + k) * 2
            tuft.moveTo(px, y + 1)
            tuft.quadraticCurveTo(px + 0.8, y + 3, px + 0.3, y + 5 + hash(tx, ty, 65 + k) * 3)
          }
        }
        for (const [bit, side] of [[1, 0], [2, 1]] as const) {
          if (!(m & bit)) continue
          // sudan yana 9 piksellik koyu şerit, içe doğru sivrilen dişlerle
          const ex = side ? x + T : x
          const dir = side ? -1 : 1
          const reach = 6 + hash(tx, ty, 66 + side) * 3
          film.moveTo(ex, y0)
          film.lineTo(ex + dir * (reach - 2), y0)
          for (let k = 1; k <= 3; k++) {
            const yy = y0 + ((y + T - y0) * k) / 3
            const ym = yy - (y + T - y0) / 6
            film.quadraticCurveTo(ex + dir * (reach + 1 + hash(tx, ty * 7 + k, 67 + side) * 2.5), ym, ex + dir * (reach - 2), yy)
          }
          film.lineTo(ex, y + T)
          film.closePath()
          if (top) {
            edge.moveTo(ex, y0)
            edge.lineTo(ex + dir * (reach - 2), y0)
            // sarkan tutam
            const px = ex + dir * (2 + hash(tx, ty, 68 + side) * 3)
            tuft.moveTo(px, y0)
            tuft.quadraticCurveTo(px + dir, y0 - 2.5, px + dir * 0.4, y0 - 4)
          }
        }
      }
    c.fillStyle = 'rgba(38,70,52,0.55)'
    c.fill(film)
    c.strokeStyle = 'rgba(108,150,92,0.75)'
    c.lineWidth = 0.7
    c.stroke(edge)
    c.strokeStyle = 'rgba(30,58,40,0.8)'
    c.lineWidth = 0.6
    c.stroke(tuft)
  }

  /** dışbükey köşe mi (dx, dy: köşenin baktığı yön): yalnız düz taşta; buz, ıslak taş ve tünel ağzı köşeli kalır */
  private nib(tx: number, ty: number, dx: number, dy: number): boolean {
    const w = this.w
    if (ty <= 0 || tx <= 0 || tx >= w.cols - 1 || tileOf(w, tx, ty) !== SOLID) return false
    if (this.solid(tx + dx, ty) || this.solid(tx, ty + dy)) return false
    return !this.cave.has(ty * w.cols + tx + dx) && !this.cave.has((ty + dy) * w.cols + tx)
  }

  /** karonun derinlik gölgesi (0..1): yüzeye değen karoda sıfır, içeri girdikçe koyulaşır; hafif, konuma bağlı dalgalanır */
  private dark(tx: number, ty: number): number {
    const x = Math.min(Math.max(tx, 0), this.w.cols - 1)
    const y = Math.min(Math.max(ty, 0), this.rows - 1)
    const d = this.depth[y * this.w.cols + x] / 5
    if (d <= 1) return 0
    // doyan eğri: yüzeyin hemen altında yumuşak başlar, dipte sert bir eşiğe çarpmadan sakinleşir
    const v = Math.max(0, DEEP_MAX * (1 - Math.exp(-(d - 1) * DEEP_RATE)) + (hash(tx >> 1, ty >> 1, 91) - 0.5) * 0.05)
    // smooth pale concrete: the full shade would read as soot
    return this.regions[this.regAt(x, y)]?.look.sheet === 'cast' ? v * 0.4 : v
  }

  /**
   * Where two parts meet inside solid stone the ragged join shows as a mason's seam, not a rendering break: a thin dark joint, ambient shade
   * on the lower-right block and a lit edge on the upper-left one. Opaque stone backs every pixel, so the two cells that overlap at a cell
   * edge both draw it without doubling.
   */
  private joinSeams(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const solid = this.solid
    const dark = new Path2D()
    const shade = new Path2D()
    const lit = new Path2D()
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!solid(tx, ty)) continue
        const ri = this.regAt(tx, ty)
        const x = tx * T
        const y = ty * T
        if (solid(tx + 1, ty) && this.regAt(tx + 1, ty) !== ri) {
          dark.rect(x + T - 0.45, y, 0.9, T)
          shade.rect(x + T - 2.6, y, 2.2, T)
          lit.rect(x + T + 0.45, y, 0.7, T)
        }
        if (solid(tx, ty + 1) && this.regAt(tx, ty + 1) !== ri) {
          dark.rect(x, y + T - 0.45, T, 0.9)
          shade.rect(x, y + T - 2.4, T, 2)
          lit.rect(x, y + T + 0.45, T, 0.7)
        }
      }
    c.fillStyle = 'rgba(24,12,30,0.1)'
    c.fill(shade)
    c.fillStyle = 'rgba(24,12,30,0.24)'
    c.fill(dark)
    c.fillStyle = 'rgba(255,238,204,0.1)'
    c.fill(lit)
  }

  /** marks the columns around everything the player meets (people, signs, items, flags, doors, street furniture) so no prop stands there */
  private reserve() {
    const w = this.w
    const mark = (x: number, wd = 0) => {
      for (let t = Math.floor(x / T); t <= Math.floor((x + wd) / T); t++) this.keepOut.add(t)
    }
    const lists = [w.signs, w.npcs, w.pickups, w.checkpoints, w.springs, w.crystals, w.nitros, w.feathers, w.wings, w.portals, w.plates, w.crates, w.friends, w.realmGates, w.chaseCalm, w.hammers] as { x: number; w?: number }[][]
    for (const list of lists) for (const o of list) mark(o.x, o.w ?? 0)
    for (const d of w.decor) this.keepOut.add(d.tx)
    for (const t of w.turrets) this.keepOut.add(t.tx)
    for (const l of w.ladders) this.keepOut.add(l.tx)
    for (const b of [w.exit, w.warp, w.keyBox, w.stampBox, w.charmBox, w.chestBox]) if (b) mark(b.x, b.w)
    mark(w.start.x)
    if (w.arrival) mark(w.arrival.x)
  }

  /** can a prop stand on the walked edge at tile (tx, sy): plain stone, two clear tiles above, no water, cave, spike or gameplay beside it */
  private propGround(tx: number, sy: number): boolean {
    const w = this.w
    if (tx < 1 || tx >= w.cols - 1 || sy < 2 || sy >= w.rows || this.keepOut.has(tx)) return false
    if (tileOf(w, tx, sy) !== SOLID || w.raw(tx, sy - 1) !== EMPTY || w.raw(tx, sy - 2) !== EMPTY) return false
    const k = sy * w.cols + tx
    if (this.cave.has(k) || this.cave.has(k - w.cols) || this.moss.has(k) || w.isTide(tx, sy - 1)) return false
    // conveyor belts and waltz tiles are drawn over the stone in front: a prop there would be hidden or float
    if (w.belts.has(k) || w.waltz.has(k) || w.poison.has(k)) return false
    const a = tileOf(w, tx - 1, sy - 1)
    const b = tileOf(w, tx + 1, sy - 1)
    return a !== SPIKE_UP && b !== SPIKE_UP && a !== TURRET && b !== TURRET
  }

  private inkOf(ri: number): Ink {
    let ink = this.inks[ri]
    if (!ink) {
      const R = this.regions[ri]
      ink = this.inks[ri] = { rich: this.rich, hue: R.kit.hue ?? '#c8743c', hue2: R.kit.hue2 ?? '', tileLight: R.pal.tileLight, tileDark: R.pal.tileDark, snow: R.look.cap === 'snow' }
    }
    return ink
  }

  /**
   * Per-part props along the walked edge, surface accents and wall-face accents (`terrainProps.ts`). The cell owning a tile column draws
   * everything of that column, no neighbour does, so translucent bits never double at a cell seam; every shape stays within `SPILL` px of its
   * tile. Only own columns (tx0 + 1 .. tx1 - 1) are visited; a prop up to 1.5 tiles tall is found from the rows below the band.
   */
  private surfaceProps(c: Ctx, tx0: number, tx1: number, ty0: number, ty1: number) {
    const w = this.w
    const seed = this.propSeed
    const lastRow = Math.min(w.rows - 1, ty1 + 2)
    for (let sy = Math.max(2, ty0 - 1); sy <= lastRow; sy++)
      for (let tx = tx0 + 1; tx < tx1; tx++) {
        if (!this.propGround(tx, sy)) continue
        const ri = this.regAt(tx, sy)
        const kit = this.regions[ri].kit
        const x0 = tx * T
        const y = sy * T
        if (kit.accent && hash01(tx, seed, 731) < 0.17 && hash01(tx - 1, seed, 731) >= 0.17) drawAccent(c, kit.accent, x0, y, hash01(tx, sy, 732), this.inkOf(ri))
        const site = siteAt(kit, seed, tx)
        if (!site) continue
        // a prop never stands on a lone step or ledge corner (it would read as something to climb): the walked edge runs on both sides
        if (site.kind !== 'railing' && (!this.propGround(tx - 1, sy) || !this.propGround(tx + 1, sy))) continue
        if (site.kind === 'railing') {
          const m = tx + (site.role === 'L' ? 1 : site.role === 'R' ? -1 : 0)
          if (!this.propGround(m - 1, sy) || !this.propGround(m, sy) || !this.propGround(m + 1, sy)) continue
        }
        const v = hash01(tx, sy, 733)
        const still = site.kind === 'lantern' || site.kind === 'paperLamp' || site.kind === 'railing'
        drawProp(c, site.kind, x0 + 8 + (still ? 0 : (v - 0.5) * 2.4), y, v, site.role, this.inkOf(ri))
      }
    // wall faces: a stone tile with open air on exactly one side and stone above and below
    for (let ty = Math.max(1, ty0); ty <= Math.min(w.rows - 2, ty1); ty++)
      for (let tx = tx0 + 1; tx < tx1; tx++) {
        if (tx < 1 || tx >= w.cols - 1 || tileOf(w, tx, ty) !== SOLID || this.keepOut.has(tx)) continue
        const l = w.raw(tx - 1, ty) === EMPTY
        const r = w.raw(tx + 1, ty) === EMPTY
        if (l === r || !this.solid(tx, ty - 1) || !this.solid(tx, ty + 1) || this.cave.has(ty * w.cols + tx)) continue
        const ri = this.regAt(tx, ty)
        const kind = wallAt(this.regions[ri].kit, seed, tx, ty)
        if (kind) drawWall(c, kind, tx * T, ty * T, hash01(tx, ty, 734), this.inkOf(ri))
      }
  }

  /**
   * Geniş yüzeyde tekrar okunmasın diye büyük, yumuşak ton lekeleri: birkaç karoluk bölgeler ılık ışığa ya da serin
   * gölgeye hafifçe çalar (boyalı duvardaki el izi). Konumdan türer; karo başına bir piksel, büyütülerek basılır.
   */
  private wash(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const n = tx1 - tx0 + 1
    const m = r1 - r0
    const img = new ImageData(n, m)
    const G = 3
    const field = (x: number, y: number) => {
      const gx = Math.floor(x / G)
      const gy = Math.floor(y / G)
      const fx = (x - gx * G) / G
      const fy = (y - gy * G) / G
      const sx = fx * fx * (3 - 2 * fx)
      const sy = fy * fy * (3 - 2 * fy)
      const a = hash(gx, gy, 130) + (hash(gx + 1, gy, 130) - hash(gx, gy, 130)) * sx
      const b = hash(gx, gy + 1, 130) + (hash(gx + 1, gy + 1, 130) - hash(gx, gy + 1, 130)) * sx
      return a + (b - a) * sy
    }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const v = field(tx0 + i, r0 + j) * 2 - 1
        const o = (j * n + i) * 4
        if (v > 0) {
          img.data[o] = 255
          img.data[o + 1] = 222
          img.data[o + 2] = 172
        } else {
          img.data[o] = 44
          img.data[o + 1] = 52
          img.data[o + 2] = 96
        }
        img.data[o + 3] = Math.round(Math.min(1, Math.abs(v) * 1.4) * 0.14 * 255)
      }
    WASH ??= document.createElement('canvas')
    if (WASH.width !== n || WASH.height !== m) {
      WASH.width = n
      WASH.height = m
    }
    WASH.getContext('2d')!.putImageData(img, 0, 0)
    c.imageSmoothingEnabled = true
    c.drawImage(WASH, tx0 * T, r0 * T, n * T, m * T)
  }

  /**
   * Derinlik: yüzeyden (her yönde en yakın açıklıktan) uzaklaştıkça kütle koyulaşır ve sakinleşir; göz oynanan kenarda kalır.
   * Karo başına bir piksellik küçük tuval büyütülerek basılır: geçiş yumuşaktır, kare ya da sütun izi kalmaz, maliyeti tek drawImage.
   */
  private shade(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const n = tx1 - tx0 + 1
    const m = r1 - r0
    const img = new ImageData(n, m)
    const [r, g, b] = this.deep
    // komşularla yumuşatılır (3×3, ortası ağır): basamak ve çıkıntı dibinde karo karo kesik gölge kalmaz
    const W = n + 2
    const raw = new Float32Array(W * (m + 2))
    for (let j = -1; j <= m; j++) for (let i = -1; i <= n; i++) raw[(j + 1) * W + i + 1] = this.dark(tx0 + i, r0 + j)
    let any = false
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const o0 = (j + 1) * W + i + 1
        const a = (raw[o0] * 4 + raw[o0 - 1] + raw[o0 + 1] + raw[o0 - W] + raw[o0 + W]) / (raw[o0] > 0 ? 8 : 16)
        const o = (j * n + i) * 4
        img.data[o] = r
        img.data[o + 1] = g
        img.data[o + 2] = b
        img.data[o + 3] = Math.round(a * 255)
        if (a > 0) any = true
      }
    if (!any) return
    SCRATCH ??= document.createElement('canvas')
    if (SCRATCH.width !== n || SCRATCH.height !== m) {
      SCRATCH.width = n
      SCRATCH.height = m
    }
    SCRATCH.getContext('2d')!.putImageData(img, 0, 0)
    c.imageSmoothingEnabled = true
    c.drawImage(SCRATCH, tx0 * T, r0 * T, n * T, m * T)
  }

  /**
   * tx0..tx1 sütunlarını ty0..ty1 bandında çizer (uçlar dahil); komşu birer sütun ve birer satır taşma payıdır.
   * Çizim tamamen dünyadaki konumdan türer (hash, mutlak kafes): bant bant çizilen parça, tek seferde çizilenle aynıdır.
   */
  private paint(c: Ctx, tx0: number, tx1: number, ty0: number, ty1: number) {
    const w = this.w
    const s = CITY[this.city]
    const rows = this.rows
    const solid = this.solid
    const r0 = Math.max(0, ty0 - 1)
    const r1 = Math.min(rows, ty1 + 2)
    c.lineCap = 'round'
    c.lineJoin = 'round'

    // ── 0. gizli köşelerin mağarası ve tünel ağzı: kaya içi karanlık, derine doğru koyulaşır
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!this.cave.has(ty * w.cols + tx)) continue
        const x = tx * T
        const y = ty * T
        c.fillStyle = mix(s.tileDark, '#120f1a', 0.62)
        c.fillRect(x - 0.05, y - 0.05, T + 0.1, T + 0.1)
        // arka duvarın taş örgüsü, çok soluk
        c.strokeStyle = 'rgba(255,236,200,0.06)'
        c.lineWidth = 0.6
        c.beginPath()
        c.moveTo(x, y + 8 + (tx % 2) * 2)
        c.lineTo(x + T, y + 8 + (tx % 2) * 2)
        c.moveTo(x + 5 + hash(tx, ty, 41) * 6, y)
        c.lineTo(x + 5 + hash(tx, ty, 41) * 6, y + 8)
        c.stroke()
      }

    // ── 1. kütle + malzeme (katı bölgeye kırpılır; dışbükey köşeler hafif yenmiş)
    c.save()
    c.beginPath()
    let any = false
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++)
        if (solid(tx, ty) && tileOf(w, tx, ty) !== ICE) {
          const tl = this.nib(tx, ty, -1, -1) ? NIB : 0
          const tr = this.nib(tx, ty, 1, -1) ? NIB : 0
          const br = this.nib(tx, ty, 1, 1) ? NIB : 0
          const bl = this.nib(tx, ty, -1, 1) ? NIB : 0
          if (tl || tr || br || bl) c.roundRect(tx * T - 0.05, ty * T - 0.05, T + 0.1, T + 0.1, [tl, tr, br, bl])
          else c.rect(tx * T - 0.05, ty * T - 0.05, T + 0.1, T + 0.1)
          any = true
        }
    if (any) {
      c.clip()
      // malzeme yalnız hücrenin kendi şeridine (ve dış hat payına) çizilir: konumdan türediği için komşu hücreyle birebir oturur
      const mx0 = (tx0 + 1) * T - MARGIN - 1
      const mx1 = tx1 * T + MARGIN + 1
      const my0 = ty0 * T - MARGIN - 1
      const my1 = (ty1 + 1) * T + MARGIN + 1
      // a cell crossed by a region join paints each region over its own (ragged) share of tiles; most cells hold one region and take no clip
      const present: number[] = []
      for (let ty = r0; ty < r1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (!present.includes(this.regAt(tx, ty))) present.push(this.regAt(tx, ty))
      for (const ri of present) {
        const R = this.regions[ri]
        const cut = present.length > 1
        let ax = mx0
        let bx = mx1
        if (cut) {
          // clip = the rows' runs of this region; ax..bx is their bounding box so the course is only built where it shows
          const share = new Path2D()
          ax = mx1
          bx = mx0
          for (let ty = r0; ty < r1; ty++) {
            let run = -1
            for (let tx = tx0; tx <= tx1 + 1; tx++) {
              const mine = tx <= tx1 && this.regAt(tx, ty) === ri
              if (mine && run < 0) run = tx
              if (!mine && run >= 0) {
                const xa = run <= tx0 ? mx0 : run * T
                const xb = tx - 1 >= tx1 ? mx1 : tx * T
                share.rect(xa, ty === r0 ? Math.min(my0, r0 * T) : ty * T, xb - xa, (ty === r1 - 1 ? Math.max(my1, r1 * T) : (ty + 1) * T) - (ty === r0 ? Math.min(my0, r0 * T) : ty * T))
                ax = Math.min(ax, xa)
                bx = Math.max(bx, xb)
                run = -1
              }
            }
          }
          c.save()
          c.clip(share)
        }
        const lk = R.look
        const pal = R.pal
        // derz: taşların arasından görünen koyu harç
        c.fillStyle = mix(pal.tileDark, '#2a1814', 0.3)
        c.fillRect(tx0 * T, r0 * T, (tx1 + 1 - tx0) * T, (r1 - r0) * T)
        const [ox, oy] = R.seed
        c.translate(-ox, -oy)
        if (layered(lk.mat)) this.strata(c, lk.mat, pal, ax + ox, bx + ox, my0 + oy, my1 + oy)
        else this.masonry(c, lk.mat, ax + ox, bx + ox, my0 + oy, my1 + oy, R.tones, R)
        this.forms(c, lk.mat, pal, R.tones, ax + ox, bx + ox, my0 + oy, my1 + oy, R)
        c.translate(ox, oy)
        const finish = this.textured && materialPattern(c, lk.mat)
        if (finish) {
          c.fillStyle = finish
          c.fillRect(ax, my0, bx - ax, my1 - my0)
        }
        if (lk.sheet === 'rust' || lk.sheet === 'panel') ironPlates(c, ax, bx, my0, my1, pal, lk.sheet === 'rust')
        else if (lk.sheet === 'tile') poolTiles(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'box') seaBoxes(c, ax, bx, my0, my1)
        else if (lk.sheet === 'truss') trussBays(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'books') bookShelves(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'glyph') petroglyphs(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'glass') flamePanes(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'pier') pierBoards(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'frame') timberFrame(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'blocks') toyBlocks(c, ax, bx, my0, my1, pal)
        else if (lk.sheet === 'net' || lk.sheet === 'doors' || lk.sheet === 'citrus' || lk.sheet === 'papier' || lk.sheet === 'shards' || lk.sheet === 'lock' || lk.sheet === 'lace') voyageSheet(c, lk.sheet, ax, bx, my0, my1, pal)
        else if (lk.sheet && isFair(lk.sheet)) fairSheet(c, lk.sheet, ax, bx, my0, my1, pal)
        else if (lk.sheet && isKeep(lk.sheet)) keepSheet(c, lk.sheet, ax, bx, my0, my1, pal)
        else if (lk.sheet && isWonder(lk.sheet)) wonderSheet(c, lk.sheet, ax, bx, my0, my1, pal)
        else if (lk.sheet && this.city === 'dunhuang') dunhuangSheet(c, lk.sheet, ax, bx, my0, my1, pal)
        else if (lk.sheet) kanazawaSheet(c, lk.sheet, ax, bx, my0, my1, pal)
        if (cut) c.restore()
      }
      // boya dokusu: kütlenin bütününe tek dolgu (önbellekteki desen; derinlik gölgesi üstüne biner, dipte sakinleşir)
      const grain = !this.textured && grainOf(c, this.scale)
      if (grain) {
        c.fillStyle = grain
        c.fillRect(mx0, Math.max(my0, r0 * T), mx1 - mx0, Math.min(my1, r1 * T) - Math.max(my0, r0 * T))
      }
      this.detail(c, tx0, tx1, r0, r1)
      if (present.length > 1) this.joinSeams(c, tx0, tx1, r0, r1)
      // bölge sınırı: yapı kayaya yaslanır, aralarında koyu derz ve yapının ışık alan kenarı
      if (this.zone)
        for (const zx of [this.zone.za, this.zone.zb]) {
          const x = zx * T
          if (zx <= 0 || zx >= w.cols || x < mx0 || x > mx1) continue
          c.strokeStyle = 'rgba(26,14,36,0.5)'
          c.lineWidth = 1
          c.beginPath()
          wline(c, x, my0, x, my1, 0.4, 17)
          c.stroke()
          c.strokeStyle = 'rgba(255,240,212,0.3)'
          c.lineWidth = 0.7
          c.beginPath()
          const lx = zx === this.zone.za ? x + 1.1 : x - 1.1
          wline(c, lx, my0, lx, my1, 0.3, 18)
          c.stroke()
        }

      // yüzeyin yaşanmışlığı: örtünün altından sarkan yosun, kök, akıntı izi, liken, çatlağa dolmuş kar
      for (const ri of present) {
      const R = this.regions[ri]
      const lk = R.look
      const s = R.pal
      const cap = lk.cap === 'merlon' || lk.cap === 'cini' || lk.cap === 'calcada' || lk.cap === 'pflaster' || lk.cap === 'zsolnay' || lk.cap === 'dancheong' || lk.cap === 'sakura' || lk.cap === 'tamagaki' || lk.cap === 'rivet' || lk.cap === 'jade' || lk.cap === 'geo' || lk.cap === 'salt' || lk.cap === 'aguayo' || lk.cap === 'thunder' || lk.cap === 'brass' || lk.cap === 'mud' || lk.cap === 'dune' ? 'stone' : lk.cap
      const patch = new Path2D()
      const fleck = new Path2D()
      const line = new Path2D()
      for (let ty = r0; ty < r1; ty++)
        for (let tx = tx0; tx <= tx1; tx++) {
          if (!solid(tx, ty) || solid(tx, ty - 1) || ty === 0 || tileOf(w, tx, ty) !== SOLID || this.regAt(tx, ty) !== ri) continue
          this.dress(cap, lk.mat, tx, ty, patch, fleck, line, R.dress)
        }
      if (cap === 'grass' || cap === 'dry') {
        c.fillStyle = cap === 'dry' ? mix(DRY, s.tileDark, 0.45) : mix(mix(s.tileTop, '#3f7a3a', 0.4), s.tileDark, 0.3)
        c.globalAlpha = 0.6
        c.fill(patch)
        c.globalAlpha = 0.55
        c.strokeStyle = mix(s.tileDark, '#20120c', 0.45)
        c.lineWidth = 0.6
        c.stroke(line)
      } else if (cap === 'stone') {
        c.strokeStyle = 'rgba(22,12,34,0.13)'
        c.lineWidth = 1.1
        c.stroke(line)
        c.fillStyle = mix(s.tileLight, '#dadcb4', 0.5)
        c.globalAlpha = 0.42
        c.fill(fleck)
      } else {
        c.strokeStyle = '#eef4ff'
        c.globalAlpha = 0.34
        c.lineWidth = 1.4
        c.stroke(line)
      }
      c.globalAlpha = 1
      }

      this.wash(c, tx0, tx1, r0, r1)
      this.shade(c, tx0, tx1, r0, r1)
      if (this.moss.size) this.algae(c, tx0, tx1, r0, r1)
      this.damp(c, tx0, tx1, r0, r1)

      // ışık sol üstten, tek kademe: sola bakan açık yüzler aydınlanır, sağa bakanlar ve çıkıntı altları gölgelenir
      const lit = new Path2D()
      const dim = new Path2D()
      const hatch = new Path2D()
      for (let ty = r0; ty < r1; ty++)
        for (let tx = tx0; tx <= tx1; tx++) {
          if (!solid(tx, ty) || tileOf(w, tx, ty) === ICE) continue
          const x = tx * T
          const y = ty * T
          if (!solid(tx - 1, ty)) {
            lit.moveTo(x, y)
            lit.lineTo(x, y + T)
            wline(lit, x + 2.3, y + T, x + 2.3, y, 0.5, 14, true)
            lit.closePath()
          }
          if (!solid(tx + 1, ty)) {
            dim.moveTo(x + T, y)
            dim.lineTo(x + T, y + T)
            wline(dim, x + T - 2.9, y + T, x + T - 2.9, y, 0.6, 15, true)
            dim.closePath()
          }
          if (!solid(tx, ty + 1) && ty < rows - 1) {
            dim.moveTo(x, y + T)
            dim.lineTo(x + T, y + T)
            wline(dim, x + T, y + T - 3.2, x, y + T - 3.2, 0.6, 16, true)
            dim.closePath()
            // çıkıntının altı: ikinci, daha geniş ve soluk gölge (yumuşak geçiş)
            hatch.moveTo(x, y + T)
            hatch.lineTo(x + T, y + T)
            wline(hatch, x + T, y + T - 6.5, x, y + T - 6.5, 0.8, 19, true)
            hatch.closePath()
          }
        }
      c.fillStyle = 'rgba(255,226,182,0.2)'
      c.fill(lit)
      c.fillStyle = 'rgba(26,26,58,0.26)'
      c.fill(dim)
      c.fillStyle = 'rgba(26,26,58,0.09)'
      c.fill(hatch)
    }
    c.restore()
    this.undersides(c, tx0, tx1, r0, r1)
    if (CEILING_WALK.has(this.city)) this.soffits(c, tx0, tx1, r0, r1)

    // ── ıslak taş: aynı örgü, üstünde su parıltısı (kaygan olduğu okunmalı)
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (tileOf(w, tx, ty) !== WET) continue
        const x = tx * T
        const y = ty * T
        // ıslanan taş koyulaşır ve serinler, üstüne su perdesi biner (kaygan olduğu renkten de okunur)
        c.fillStyle = 'rgba(16,34,64,0.14)'
        c.fillRect(x, y, T, T)
        c.fillStyle = 'rgba(56,148,192,0.3)'
        c.fillRect(x, y, T, T)
        // aşağı süzülen su izleri: ince açık çizgi, ucunda damla; yanında tek tük parıltı
        c.strokeStyle = 'rgba(196,234,255,0.42)'
        c.lineWidth = 0.55
        c.beginPath()
        const top = !solid(tx, ty - 1)
        for (let k = 0; k < 2; k++) {
          const px = x + 2.5 + k * 6 + hash(tx, ty, 190 + k) * 4
          const ya = top ? y + 3.5 : y
          const len = 3 + hash(tx, ty, 192 + k) * (top ? 8 : 12)
          c.moveTo(px, ya)
          c.quadraticCurveTo(px + 0.5, ya + len * 0.5, px + 0.2, Math.min(y + T, ya + len))
        }
        c.stroke()
        c.fillStyle = 'rgba(206,238,255,0.8)'
        c.beginPath()
        const dx = x + 3 + hash(tx, ty, 72) * 9
        const dy = y + (top ? 6 : 3) + hash(tx, ty, 73) * 7
        c.ellipse(dx, dy, 0.7, 1.05, 0, 0, Math.PI * 2)
        c.fill()
        if (hash(tx, ty, 194) < 0.5) {
          c.strokeStyle = 'rgba(255,255,255,0.55)'
          c.lineWidth = 0.6
          c.beginPath()
          const gx = x + 2 + hash(tx, ty, 195) * 10
          const gy = y + 5 + hash(tx, ty, 196) * 8
          c.moveTo(gx, gy + 1.6)
          c.lineTo(gx + 1.6, gy)
          c.stroke()
        }
      }

    // ── 2. buz: ayrı malzeme, mavi mürekkep
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (tileOf(w, tx, ty) !== ICE) continue
        const x = tx * T
        const y = ty * T
        // gövde: düz üç bant (üstte açık, dipte derin mavi), aralarında yumuşak geçiş için yarı saydam ara bant
        c.fillStyle = '#a4d6ee'
        c.fillRect(x - 0.05, y - 0.05, T + 0.1, T + 0.1)
        c.fillStyle = 'rgba(214,242,252,0.5)'
        c.fillRect(x - 0.05, y - 0.05, T + 0.1, 7)
        c.fillRect(x - 0.05, y - 0.05, T + 0.1, 3.6)
        c.fillStyle = 'rgba(96,160,214,0.3)'
        c.fillRect(x - 0.05, y + 10.5, T + 0.1, 5.55)
        // iç kırık: dünyaya oturan eğik çizgiler karodan karoya kesilmeden sürer (buz tek kütle gibi dursun)
        c.strokeStyle = 'rgba(255,255,255,0.3)'
        c.lineWidth = 0.45
        c.beginPath()
        for (let k = Math.floor((x - (y + T) * 0.55 - 14) / 29); k * 29 + y * 0.55 < x + T; k++) {
          if (hash(k, 7, 242) < 0.45) continue
          const c0 = k * 29 + hash(k, 7, 243) * 14
          const ya = Math.max(y, (x - c0) / 0.55)
          const yb = Math.min(y + T, (x + T - c0) / 0.55)
          if (yb - ya < 0.5) continue
          c.moveTo(c0 + ya * 0.55, ya)
          c.lineTo(c0 + yb * 0.55, yb)
        }
        c.stroke()
        // buzun derini: içte serin, konuma göre kayan koyu bulut (karo karo aynı görünmesin)
        c.fillStyle = 'rgba(56,108,170,0.09)'
        c.beginPath()
        c.ellipse(x + 4 + hash(tx, ty, 200) * 8, y + 10 + hash(tx, ty, 201) * 3, 5 + hash(tx, ty, 202) * 4, 2.6, -0.3, 0, Math.PI * 2)
        c.fill()
        // soğuk yansıma: çapraz açık şerit (yeri ve eni konuma bağlı; kimi karoda iki ince şerit, kimisinde hiç)
        const sh = 3 + hash(tx, ty, 203) * 10
        const sw = 2 + hash(tx, ty, 204) * 3.5
        const ns = hash(tx, ty, 205) < 0.2 ? 0 : hash(tx, ty, 205) < 0.75 ? 1 : 2
        c.fillStyle = 'rgba(255,255,255,0.24)'
        c.beginPath()
        for (let k = 0; k < ns; k++) {
          const o = sh + k * (sw + 2.5)
          const ww = k ? sw * 0.5 : sw
          c.moveTo(x + o - 6, y + T)
          c.lineTo(x + o, y)
          c.lineTo(x + o + ww, y)
          c.lineTo(x + o + ww - 6, y + T)
          c.closePath()
        }
        c.fill()
        // donmuş hava kabarcıkları: ince beyaz halka, içi soluk
        if (hash(tx, ty, 206) < 0.55) {
          c.strokeStyle = 'rgba(255,255,255,0.6)'
          c.fillStyle = 'rgba(255,255,255,0.18)'
          c.lineWidth = 0.35
          c.beginPath()
          for (let k = 0; k < 3; k++) {
            const bx = x + 2 + hash(tx, ty, 207 + k) * 12
            const by = y + 5 + hash(tx, ty, 210 + k) * 8
            const br = 0.35 + hash(tx, ty, 213 + k) * 0.55
            c.moveTo(bx + br, by)
            c.arc(bx, by, br, 0, Math.PI * 2)
          }
          c.fill()
          c.stroke()
        }
        c.fillStyle = 'rgba(70,90,170,0.22)'
        c.fillRect(x - 0.05, y + T - 4, T + 0.1, 4.05)
        c.fillStyle = 'rgba(70,90,170,0.14)'
        c.fillRect(x - 0.05, y + T - 7, T + 0.1, 3)
        c.strokeStyle = 'rgba(255,255,255,0.8)'
        c.lineWidth = 0.9
        c.beginPath()
        const o = hash(tx, ty) * 6
        c.moveTo(x + 2 + o, y + 4)
        c.lineTo(x + 6 + o, y + 2.4)
        c.moveTo(x + 8 - o * 0.5, y + 11)
        c.lineTo(x + 12 - o * 0.5, y + 8.6)
        c.stroke()
        if (hash(tx, ty, 3) < 0.4) {
          c.strokeStyle = 'rgba(60,120,160,0.45)'
          c.lineWidth = 0.5
          c.beginPath()
          c.moveTo(x + 3, y + 13)
          c.lineTo(x + 6.2 + hash(tx, ty, 5) * 1.6, y + 10.4)
          c.lineTo(x + 7.6, y + 8.2 + hash(tx, ty, 6) * 1.4)
          c.lineTo(x + 11, y + 6)
          c.stroke()
        }
      }

    // ── 3. üst örtü: açık üst yüzlerin koşusu boyunca
    for (let ty = r0; ty < r1; ty++) {
      let run = -1
      let kind = SOLID
      for (let tx = tx0; tx <= tx1 + 1; tx++) {
        const open = tx <= tx1 && solid(tx, ty) && !solid(tx, ty - 1) && tileOf(w, tx, ty - 1) !== CRUMBLE && ty > 0
        // buz ve ıslak taş kendi örtüsünü taşır: koşu malzeme (ya da bölge) değişince bölünür
        const t = open ? (tileOf(w, tx, ty) === ICE ? ICE : tileOf(w, tx, ty) === WET ? WET : SOLID) : EMPTY
        // havuz tabanı (gelgit bölgesi ya da durgun suyun dibi): çimen ve kar değil, yosun tutmuş düz silme
        const sunk = (x: number) => this.seabed(x, ty) || this.still(x, ty - 1)
        if (run >= 0 && (t !== kind || this.regAt(tx, ty) !== this.regAt(run, ty) || sunk(tx) !== sunk(run))) {
          const R = this.regionAt(run, ty)
          const lk = R.look
          // su altında kalan taban burç değildir: yosun tutmuş düz silme
          const bed = sunk(run)
          const pal = R.pal
          this.capK = R.capK
          const cap = bed ? 'stone' : lk.cap
          this.cap(c, cap, kind, run, tx - 1, ty, this.nib(run, ty, -1, -1) ? NIB : 0, this.nib(tx - 1, ty, 1, -1) ? NIB : 0, bed ? { ...pal, tileTop: mix(pal.tileTop, '#4e7a58', 0.55) } : pal)
          run = -1
        }
        if (open && run < 0) {
          run = tx
          kind = t
        }
      }
    }

    // ── 3b. iç köşe: zeminin duvarla buluştuğu yerde yumuşak ortam gölgesi; katıya kırpılır (göğe leke düşmez)
    const aoClip = new Path2D()
    const aoAt: [number, number, number][] = []
    const clipTile = (x: number, y: number) => {
      if (solid(x, y)) aoClip.rect(x * T - 0.5, y * T - 0.5, T + 1, T + 1)
    }
    for (let ty = Math.max(1, r0); ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!solid(tx, ty) || solid(tx, ty - 1) || tileOf(w, tx, ty) !== SOLID) continue
        for (const dir of [-1, 1]) {
          if (!solid(tx + dir, ty - 1) || tx + dir < 0 || tx + dir >= w.cols) continue
          const cx = dir > 0 ? (tx + 1) * T : tx * T
          const cy = ty * T
          clipTile(tx, ty)
          clipTile(tx - dir, ty)
          clipTile(tx + dir, ty)
          clipTile(tx + dir, ty - 1)
          clipTile(tx + dir, ty - 2)
          aoAt.push([cx + dir * 1.5, cy, 1 + hash(tx, ty, 126 + dir) * 0.25])
        }
      }
    if (aoAt.length) {
      // önbelleğe bir kez çizilen yumuşak leke (kare içinde değil): köşede koyu, dışa doğru söner
      c.save()
      c.clip(aoClip)
      const tint = LOOK[this.city].cap === 'snow' ? [70, 92, 150] : this.deep
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 16)
      g.addColorStop(0, `rgba(${tint[0]},${tint[1]},${tint[2]},0.5)`)
      g.addColorStop(0.45, `rgba(${tint[0]},${tint[1]},${tint[2]},0.18)`)
      g.addColorStop(1, `rgba(${tint[0]},${tint[1]},${tint[2]},0)`)
      c.fillStyle = g
      for (const [x, y, big] of aoAt) {
        c.setTransform(c.getTransform().translate(x, y).scale(big, big * 1.2))
        c.beginPath()
        c.arc(0, 0, 16, 0, Math.PI * 2)
        c.fill()
        c.setTransform(c.getTransform().scale(1 / big, 1 / (big * 1.2)).translate(-x, -y))
      }
      c.restore()
    }

    // ── 4. dış hat: ince, sıcak koyu fırça (siyah mürekkep değil); kenar koşuları tek darbeyle, dışbükey köşeler yenmiş köşeyi izler
    // Örtülü üst kenar (ot, kuru ot, kar) taşın değil örtünün kendi koyusundan çizilir: yürünen çizgi yine koyu ve net, ama siyaha kaçmaz.
    const ink = new Path2D()
    const tops: Partial<Record<Cap, Path2D>> = {}
    for (let ty = r0; ty <= r1; ty++) {
      for (const side of [0, 1]) {
        // side 0: üst kenar (katının üstü boş), side 1: alt kenar (katı karo bir üst satırda)
        const row = ty - side
        const dy = side ? 1 : -1
        let run = -1
        for (let tx = tx0; tx <= tx1 + 1; tx++) {
          const edge = tx <= tx1 && (side === 0 ? solid(tx, ty) && !solid(tx, ty - 1) : solid(tx, ty - 1) && !solid(tx, ty)) && ty > 0 && ty < rows
          if (edge && run < 0) run = tx
          if (!edge && run >= 0) {
            const a = this.nib(run, row, -1, dy) ? NIB : 0
            const b = this.nib(tx - 1, row, 1, dy) ? NIB : 0
            const xa = run * T
            const xb = tx * T
            const y = ty * T
            // örtü koşu boyunca aynıysa (düz taş, havuz tabanı değil) örtünün yoluna; değilse taşın koyusuna
            let pen = ink
            const cap = this.regionAt(run, ty).look.cap
            if (side === 0 && (cap === 'grass' || cap === 'dry' || cap === 'snow') && this.regAt(run, ty) === this.regAt(tx - 1, ty)) {
              let plain = true
              for (let k = run; k < tx && plain; k++) plain = tileOf(w, k, ty) === SOLID && tileOf(w, k, ty - 1) !== CRUMBLE && !this.seabed(k, ty) && !this.still(k, ty - 1)
              if (plain) pen = tops[cap] ??= new Path2D()
            }
            if (a) {
              pen.moveTo(xa, y - dy * a)
              pen.quadraticCurveTo(xa, y, xa + a, y)
            }
            wline(pen, a ? xa + a : xa - 0.4, y, b ? xb - b : xb + 0.4, y, 0.45, 11 + side, a > 0)
            if (b) pen.quadraticCurveTo(xb, y, xb, y - dy * b)
            run = -1
          }
        }
      }
    }
    const v0 = r0 * T - 4
    const v1 = r1 * T + 4
    for (let tx = tx0; tx <= tx1 + 1; tx++) {
      for (const side of [0, 1]) {
        // side 0: sol yüz (katı karo bu sütunda), side 1: sağ yüz (katı karo soldaki sütunda)
        const col = tx - side
        const dx = side ? 1 : -1
        let run = -1
        for (let ty = 0; ty <= rows; ty++) {
          const edge = ty < rows && (side === 0 ? solid(tx, ty) && !solid(tx - 1, ty) : solid(tx - 1, ty) && !solid(tx, ty)) && tx > 0 && tx < w.cols
          if (edge && run < 0) run = ty
          if (!edge && run >= 0) {
            // koşu bütün sütun boyunca bulunur (uçları bandan bağımsız), yalnız banda değeni çizilir
            if (ty >= r0 && run < r1) {
              const ya = run * T + (this.nib(col, run, dx, -1) ? NIB : -0.4)
              const yb = ty * T - (this.nib(col, ty - 1, dx, 1) ? NIB : -0.4)
              wline(ink, tx * T, Math.max(ya, v0), tx * T, Math.min(yb, v1), 0.45, 13 + side)
            }
            run = -1
          }
        }
      }
    }
    c.globalAlpha = 0.85
    c.lineWidth = 0.85
    c.strokeStyle = mix(s.tileDark, '#24120c', 0.55)
    c.stroke(ink)
    c.globalAlpha = 0.9
    if (tops.grass) {
      c.strokeStyle = mix(s.tileTop, '#12281a', 0.66)
      c.stroke(tops.grass)
    }
    if (tops.dry) {
      c.strokeStyle = mix(DRY, '#3a2210', 0.62)
      c.stroke(tops.dry)
    }
    if (tops.snow) {
      c.strokeStyle = '#5a6e9c'
      c.stroke(tops.snow)
    }
    c.globalAlpha = 1

    // ── 4b. parça başına süsler: yürünen kenarda eşyalar, yüzey izleri, duvar yüzünde afiş ve tabelalar
    if (this.hasProps) this.surfaceProps(c, tx0, tx1, ty0, ty1)

    // ── 5. tahta iskele, diken, ok tuzağı yüzü
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        const t = tileOf(w, tx, ty)
        const x = tx * T
        const y = ty * T
        if (t === ONEWAY) this.plank(c, x, y, tileOf(w, tx - 1, ty) !== ONEWAY, tileOf(w, tx + 1, ty) !== ONEWAY, s.plank, tx, ty)
        else if ((t === SPIKE_UP || t === SPIKE_DOWN) && !this.hideSpikes) {
          const hangs = (dx: number) => tileOf(w, tx + dx, ty) === SPIKE_DOWN && (tileOf(w, tx + dx, ty - 1) === SPIKE_DOWN || tileOf(w, tx + dx, ty + 1) === SPIKE_DOWN)
          if (t === SPIKE_DOWN && hangs(0)) this.crystalPane(c, x, y, !hangs(-1), !hangs(1))
          this.spikes(c, x, y, t === SPIKE_UP, cbSpike(s.spike), tx)
        }
        else if (t === TURRET) {
          // Ok çıkışındaki bakır çentik, dolum başlamadan da yönü belli eder.
          const dir = w.level.map[ty][tx] === '>' ? 1 : -1
          c.save()
          c.translate(x + 8, y + 8)
          c.scale(dir, 1)
          // Taş gövde (şehrin koyu taşı), öne uzanan bakır namlu, koyu ağız ve kırmızı uyarı halkası: düğme gibi değil,
          // ateş eden bir tuzak gibi okunur (13 Aralık 2026). Namlunun içi dolum yarığıdır (render.ts drawHazardsHD).
          const red = cbc('#e5484d')
          c.fillStyle = mix(s.tileDark, '#452633', 0.6)
          c.strokeStyle = INK
          c.lineWidth = 1
          c.beginPath()
          c.roundRect(-7, -6.4, 10.4, 12.8, 2.2)
          c.fill()
          c.stroke()
          c.fillStyle = 'rgba(255,226,170,0.28)'
          c.fillRect(-5.9, -5.4, 8.2, 1.2)
          c.fillStyle = 'rgba(20,10,30,0.3)'
          c.fillRect(-5.9, 4, 8.2, 1.3)
          // yönü gösteren iki kırmızı çentik
          c.strokeStyle = red
          c.lineWidth = 1.2
          c.beginPath()
          for (const ox of [-5, -2.4]) {
            c.moveTo(ox, -4.6)
            c.lineTo(ox + 1.5, -3.5)
            c.lineTo(ox, -2.4)
            c.moveTo(ox, 2.4)
            c.lineTo(ox + 1.5, 3.5)
            c.lineTo(ox, 4.6)
          }
          c.stroke()
          // bakır namlu
          c.fillStyle = '#9a5b36'
          c.strokeStyle = INK
          c.lineWidth = 1
          c.beginPath()
          c.roundRect(-0.6, -3.3, 8, 6.6, 1.4)
          c.fill()
          c.stroke()
          c.fillStyle = '#e09a5c'
          c.fillRect(0.2, -2.6, 6.4, 1)
          c.fillStyle = 'rgba(40,16,24,0.35)'
          c.fillRect(0.2, 1.7, 6.4, 0.9)
          // ağzın kırmızı halkası ve koyu iç
          c.fillStyle = red
          c.beginPath()
          c.ellipse(6.7, 0, 1.6, 3.1, 0, 0, Math.PI * 2)
          c.fill()
          c.fillStyle = '#150f1c'
          c.beginPath()
          c.ellipse(6.9, 0, 0.9, 2, 0, 0, Math.PI * 2)
          c.fill()
          // namlunun içindeki yarık (dolum burada görünür) ve ucu açık okun parıltısı
          c.fillRect(-5.6, -1.1, 12, 2.2)
          c.fillStyle = '#ffe6b0'
          c.fillRect(5.2, -0.45, 1.3, 0.9)
          c.restore()
        }
      }
  }

  /**
   * Yüzeye yakın taşta seyrek ayrıntı (karo başına konumdan türeyen tek zar): kılcal çatlak (koyu iz, solunda ışık), liken
   * öbeği (şehrin örtüsüne göre yeşil-oker, kuru ot sarısı ya da soluk gri) ya da gömülü çakıl. Derinde çizilmez: göz yüzeyde kalır.
   */
  private detail(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const w = this.w
    const [ox, oy] = this.seed
    const crack = new Path2D()
    const crackLit = new Path2D()
    const lichen = new Path2D()
    const pebble = new Path2D()
    const pebbleLit = new Path2D()
    for (let ty = r0; ty < r1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        // Yüzeyde beş taştan yalnız biri işlenir. Öbürlerinde karo ve derinlik okumaya gerek yok.
        // the part's dress density thins or thickens the surface marks (moss, cracks, lichen, pebbles) without moving the stones
        const h = hash(tx + ox, ty + oy, 230) / this.regionAt(tx, ty).dress
        if (h > 0.2 || tileOf(w, tx, Math.min(ty, w.rows - 1)) !== SOLID) continue
        const d = this.depth[Math.min(ty, this.rows - 1) * w.cols + Math.min(Math.max(tx, 0), w.cols - 1)] / 5
        if (d > 3.2) continue
        const x = tx * T + 2 + hash(tx, ty, 231) * 10
        const y = ty * T + 3 + hash(tx, ty, 232) * 9
        if (h < 0.044 && d > 1) {
          // Gömülü izler. Işık ve oyuk çizgileri mevcut çatlaklarla tek geçişte boyanır.
          const look = this.regionAt(tx, ty).look
          const cx = tx * T + 8
          const cy = ty * T + 8
          for (let i = 0; i < 2; i++) {
            const p = i ? crackLit : crack
            const y0 = cy + i * 0.65
            if (look.mat === 'brick' || look.mat === 'ashlar' || look.mat === 'quadratum' || look.mat === 'marble') {
              // Yontma taşta ustanın baklava damgası, ince tuğlada daha basık.
              const r = look.mat === 'brick' ? 1.3 : 2.8
              p.moveTo(cx - 4, y0)
              p.lineTo(cx, y0 - r)
              p.lineTo(cx + 4, y0)
              p.lineTo(cx, y0 + r)
              p.closePath()
              p.moveTo(cx - 1.3, y0)
              p.lineTo(cx + 1.3, y0)
            } else if (look.mat === 'sand' || look.mat === 'karst' || look.mat === 'strata') {
              // Tortul yüzeylerde kabuk kıvrımı.
              p.moveTo(cx - 3.4, y0 + 1.3)
              p.bezierCurveTo(cx - 6, y0 - 5, cx + 5, y0 - 5, cx + 3, y0 + 1)
              p.bezierCurveTo(cx + 2, y0 + 4, cx - 2, y0 + 2, cx, y0 - 0.6)
            } else {
              // Kayanın içinde çapraz yaprak damarı.
              p.moveTo(cx - 4, y0 + 3)
              p.lineTo(cx + 4, y0 - 3)
              for (let j = -1; j <= 1; j++) {
                const x1 = cx + j * 2
                const y1 = y0 - j * 1.5
                p.moveTo(x1, y1 - 2.5)
                p.lineTo(x1, y1)
                p.lineTo(x1 + 2.6, y1 + 0.3)
              }
            }
          }
        } else if (h < 0.07) {
          const sw = (hash(tx, ty, 233) - 0.5) * 5
          const len = 4 + hash(tx, ty, 234) * 5
          crack.moveTo(x, y)
          crack.lineTo(x + sw * 0.4, y + len * 0.4)
          crack.lineTo(x + sw * 0.15, y + len * 0.7)
          crack.lineTo(x + sw, y + len)
          crack.moveTo(x + sw * 0.15, y + len * 0.7)
          crack.lineTo(x + sw * 0.15 + (sw > 0 ? -2 : 2), y + len * 0.95)
          crackLit.moveTo(x - 0.6, y + 0.3)
          crackLit.lineTo(x + sw * 0.4 - 0.6, y + len * 0.4)
          crackLit.lineTo(x + sw * 0.15 - 0.6, y + len * 0.7)
        } else if (h < 0.15) {
          for (let k = 0; k < 5; k++) {
            const px = x + (hash(tx, ty, 235 + k) - 0.5) * 6
            const py = y + (hash(tx, ty, 240 + k) - 0.5) * 3.5
            const rad = 0.45 + hash(tx, ty, 245 + k) * 0.75
            lichen.moveTo(px + rad, py)
            lichen.arc(px, py, rad, 0, Math.PI * 2)
          }
        } else {
          const rx = 0.9 + hash(tx, ty, 236) * 1.2
          const ry = rx * 0.7
          pebble.moveTo(x + rx, y)
          pebble.ellipse(x, y, rx, ry, (hash(tx, ty, 237) - 0.5) * 0.8, 0, Math.PI * 2)
          pebbleLit.moveTo(x - rx * 0.6, y - ry * 0.1)
          pebbleLit.quadraticCurveTo(x - rx * 0.4, y - ry * 0.8, x + rx * 0.3, y - ry * 0.7)
        }
      }
    const cap = LOOK[this.city].cap
    c.lineWidth = 0.5
    c.strokeStyle = 'rgba(34,18,24,0.32)'
    c.stroke(crack)
    c.lineWidth = 0.45
    c.strokeStyle = 'rgba(255,236,204,0.28)'
    c.stroke(crackLit)
    c.fillStyle = cap === 'grass' ? 'rgba(128,150,72,0.4)' : cap === 'dry' ? 'rgba(206,170,84,0.42)' : cap === 'snow' ? 'rgba(214,222,226,0.36)' : 'rgba(196,170,104,0.36)'
    c.fill(lichen)
    c.fillStyle = 'rgba(40,26,34,0.3)'
    c.fill(pebble)
    c.strokeStyle = 'rgba(255,240,214,0.4)'
    c.lineWidth = 0.45
    c.stroke(pebbleLit)
  }

  /**
   * İri biçimler: geniş kütlede tekrar hissini kıran, seyrek ve büyük şekiller (iri bir kafeste, göz başına tek zar). Taş örgüsünde
   * duvara oturmuş iri blok, taşları kesip geçen uzun çatlak, yağmurun bıraktığı koyu akıntı izi; katmanlı zeminde gömülü iri
   * taş, tabakayı kesen çatlak, açık ya da koyu mercek. Derinlik gölgesi üstüne biner: dipte ince doku kaybolur, bunlar soluk
   * iri lekeler olarak kalır. Yollar toplanır, tür başına tek dolgu; malzemenin kaymış kafesinde çağrılır.
   */
  private forms(c: Ctx, mat: Material, pal: Pal, tones: string[], x0: number, x1: number, y0: number, y1: number, R: Region) {
    const GX = 104
    const GY = 72
    const lay = layered(mat)
    const P = lay ? null : masonSpec(mat, R)
    const shadow = new Path2D()
    const bodies = [new Path2D(), new Path2D(), new Path2D()]
    const ring = new Path2D()
    const crown = new Path2D()
    const belly = new Path2D()
    const lit = new Path2D()
    const dim = new Path2D()
    const crack = new Path2D()
    const crackLit = new Path2D()
    const lensL = new Path2D()
    const lensD = new Path2D()
    /** yatık elips yayı (kalemi yayın başına taşıyarak: önceki şekle çizgi çekilmez) */
    const arc = (p: Path2D, cx: number, cy: number, rx: number, ry: number, tilt: number, a0: number, a1: number) => {
      const ct = Math.cos(tilt)
      const st = Math.sin(tilt)
      p.moveTo(cx + rx * Math.cos(a0) * ct - ry * Math.sin(a0) * st, cy + rx * Math.cos(a0) * st + ry * Math.sin(a0) * ct)
      p.ellipse(cx, cy, rx, ry, tilt, a0, a1)
    }
    let any = false
    for (let gy = Math.floor((y0 - 8) / GY) - 1; gy * GY < y1 + 8; gy++)
      for (let gx = Math.floor((x0 - 8) / GX) - 1; gx * GX < x1 + 8; gx++) {
        const h = hash(gx, gy, 260)
        if (h > 0.8) continue
        any = true
        const cx = gx * GX + 20 + hash(gx, gy, 261) * (GX - 40)
        const cy = gy * GY + 16 + hash(gx, gy, 262) * (GY - 32)
        const r = hash(gx, gy, 263)
        const q = hash(gx, gy, 264)
        // iri blok seyrek: sık olunca küçük tuğla örgüsünde üstüne yapıştırılmış panel gibi duruyor (5 Aralık 2026)
        if (h < 0.06 && P) {
          // duvara oturmuş iri blok: çevresinde harç, tepesi ışıkta, altı gölgede
          const wd = (30 + r * 16) / 2
          const hg = (19 + q * 9) / 2
          const sk = (hash(gx, gy, 265) - 0.5) * P.lean
          const sl = (hash(gx, gy, 266) - 0.5) * P.jy * 1.4
          const R = Math.min(5, P.r * 1.7 + 0.5)
          const ax = cx - wd + sk
          const bx = cx + wd + sk * 0.4
          const ex = cx + wd - sk
          const dx = cx - wd - sk * 0.4
          const ay = cy - hg + sl
          const by = cy - hg - sl
          const ey = cy + hg + sl * 0.5
          const dy = cy + hg - sl * 0.5
          quad(ring, ax, ay, bx, by, ex, ey, dx, dy, R, R, R, R)
          quad(bodies[Math.floor(hash(gx, gy, 267) * 3)], ax, ay, bx, by, ex, ey, dx, dy, R, R, R, R)
          crown.moveTo(ax + R, ay + 1)
          crown.lineTo(bx - R, by + 1)
          crown.lineTo(bx - 1.6, by + 4.6)
          crown.lineTo(ax + 1.6, ay + 4.6)
          crown.closePath()
          const cut = 0.56 + r * 0.12
          belly.moveTo(ax + (dx - ax) * cut + 0.8, ay + (dy - ay) * cut)
          belly.lineTo(bx + (ex - bx) * cut - 0.8, by + (ey - by) * cut)
          belly.lineTo(ex - 0.8, ey - R)
          belly.quadraticCurveTo(ex - 0.8, ey - 0.8, ex - R, ey - 0.8)
          belly.lineTo(dx + R, dy - 0.8)
          belly.quadraticCurveTo(dx + 0.8, dy - 0.8, dx + 0.8, dy - R)
          belly.closePath()
          lit.moveTo(dx + 0.6, dy - R)
          lit.lineTo(ax + 0.6, ay + R)
          lit.quadraticCurveTo(ax + 0.6, ay + 0.6, ax + R, ay + 0.6)
          lit.lineTo(bx - R, by + 0.6)
          dim.moveTo(bx - 0.6, by + R)
          dim.lineTo(ex - 0.6, ey - R)
          dim.quadraticCurveTo(ex - 0.6, ey - 0.6, ex - R, ey - 0.6)
          dim.lineTo(dx + R, dy - 0.6)
          // yüzeyde keski izi ve kısa bir çatlak (iri yüz dümdüz durmasın)
          const mx = cx - wd * 0.5 + q * wd * 0.6
          for (let k = 0; k < 3; k++) {
            lit.moveTo(mx + k * 3, cy - hg * 0.2)
            lit.lineTo(mx + k * 3 + 1.8, cy + hg * 0.18)
          }
          const kx = cx + wd * (0.25 + r * 0.4)
          crack.moveTo(kx, by + 1)
          crack.lineTo(kx - 1.6, cy - hg * 0.35)
          crack.lineTo(kx - 0.6, cy - hg * 0.05)
        } else if (h < 0.3 && !P) {
          // gömülü iri taş: toprağın ve tabakanın içinde yatan yuvarlak kaya
          const rx = 6.5 + r * 7
          const ry = rx * (0.55 + q * 0.25)
          const tilt = (hash(gx, gy, 265) - 0.5) * 0.7
          arc(shadow, cx + 0.8, cy + 1.5, rx + 0.7, ry + 0.7, tilt, 0, Math.PI * 2)
          arc(ring, cx, cy, rx, ry, tilt, 0, Math.PI * 2)
          arc(bodies[Math.floor(hash(gx, gy, 267) * 3)], cx, cy, rx, ry, tilt, 0, Math.PI * 2)
          arc(crown, cx - rx * 0.16, cy - ry * 0.32, rx * 0.66, ry * 0.48, tilt, 0, Math.PI * 2)
          arc(belly, cx, cy, rx - 0.6, ry - 0.6, tilt, 0.04 * Math.PI, 0.96 * Math.PI)
          belly.closePath()
          arc(lit, cx, cy, rx - 0.8, ry - 0.8, tilt, 1.05 * Math.PI, 1.62 * Math.PI)
        } else if (h < 0.56) {
          // uzun çatlak: taşları ve tabakaları kesip geçer, bir kolu yana ayrılır; solunda ince ışık
          const len = 22 + r * 18
          const n = 5
          let px = cx
          let py = cy - len / 2
          crack.moveTo(px, py)
          crackLit.moveTo(px - 0.7, py)
          for (let k = 1; k <= n; k++) {
            px += (hash(gx * 7 + k, gy, 268) - 0.5 + (q - 0.5) * 0.7) * 6
            py += len / n
            crack.lineTo(px, py)
            if (k < n) crackLit.lineTo(px - 0.7, py)
            if (k === 2) {
              const bx = px + (q < 0.5 ? -1 : 1) * (4 + r * 4)
              crack.lineTo(bx, py + 3 + q * 3)
              crack.moveTo(px, py)
            }
          }
        } else if (P) {
          // yağmurun akıntı izi: yukarıdan aşağı inen iki soluk, uzun mercek
          const ry = 13 + r * 8
          const rx = 2.4 + q * 2.4
          arc(lensD, cx, cy, rx, ry, 0, 0, Math.PI * 2)
          arc(lensD, cx + rx * 0.5, cy + ry * 0.3, rx * 0.55, ry * 0.7, 0, 0, Math.PI * 2)
        } else {
          // mercek: tabakaların arasında incelerek biten açık ya da koyu yatak
          const rx = 16 + r * 12
          const ry = 1.6 + q * 2
          const p = hash(gx, gy, 265) < 0.5 ? lensL : lensD
          p.moveTo(cx - rx, cy)
          p.quadraticCurveTo(cx - rx * 0.2, cy - ry * 2.2, cx + rx, cy + 0.6)
          p.quadraticCurveTo(cx + rx * 0.1, cy + ry * 2, cx - rx, cy)
        }
      }
    if (!any) return
    c.fillStyle = 'rgba(255,232,196,0.13)'
    c.fill(lensL)
    c.fillStyle = 'rgba(30,24,50,0.085)'
    c.fill(lensD)
    c.fillStyle = 'rgba(26,18,34,0.22)'
    c.fill(shadow)
    // çevre: örgüde harç payı (kalın), toprakta taşın kendi koyusundan ince hat
    c.strokeStyle = mix(pal.tileDark, '#2a1814', 0.3)
    c.lineWidth = P ? 1.7 : 1
    c.stroke(ring)
    const fill = P ? [tones[1], tones[5], tones[3]] : [mix(pal.tile, pal.tileLight, 0.5), mix(pal.tile, pal.tileLight, 0.2, '#8a8c98', 0.22), mix(pal.tile, pal.tileDark, 0.16)]
    for (let k = 0; k < 3; k++) {
      c.fillStyle = fill[k]
      c.fill(bodies[k])
    }
    c.fillStyle = 'rgba(255,232,192,0.2)'
    c.fill(crown)
    c.fillStyle = 'rgba(34,30,66,0.2)'
    c.fill(belly)
    c.lineWidth = 0.8
    c.strokeStyle = 'rgba(255,236,198,0.34)'
    c.stroke(lit)
    c.strokeStyle = 'rgba(30,26,56,0.3)'
    c.stroke(dim)
    c.lineWidth = 0.7
    c.strokeStyle = 'rgba(34,18,24,0.34)'
    c.stroke(crack)
    c.lineWidth = 0.5
    c.strokeStyle = 'rgba(255,236,204,0.2)'
    c.stroke(crackLit)
  }

  /** durgun su (öldüren ya da yüzülen; gelgit değil): kıyısındaki taş ıslanır, dibindeki taş havuz tabanıdır */
  private still(tx: number, ty: number): boolean {
    const r = this.w.raw(tx, ty)
    return r === WATER || r === SWIM
  }

  /**
   * Su kıyısı: suya bakan yüz su hizasından aşağı ıslanıp koyulaşır (iki yumuşak kat), su hizasının hemen üstünde nemli
   * şerit ve ince parıltı; havuzun tabanı da koyu. Bölgesel yosunlu kıyı (algae) kendi çizilir. Katıya kırpılı çağrılır.
   */
  private damp(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const w = this.w
    const soak = new Path2D()
    const deep = new Path2D()
    const line = new Path2D()
    // havuz tabanı ayrı yolda: yönleri ters yollar tek dolguda birbirini oymasın
    const floor = new Path2D()
    const floorDeep = new Path2D()
    let any = false
    for (let ty = r0; ty < Math.min(r1, w.rows); ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!this.solid(tx, ty) || this.moss.has(ty * w.cols + tx)) continue
        const x = tx * T
        const y = ty * T
        for (const dir of [-1, 1]) {
          if (!this.still(tx + dir, ty)) continue
          any = true
          const surf = !this.still(tx + dir, ty - 1)
          const ya = y + (surf ? 6 : 0)
          const ex = dir < 0 ? x : x + T
          // içe doğru dalgalı kenar: ıslaklık taşa düz bir çizgiyle değil, emerek girer
          const reach = 6 + hash(tx, ty, 180 + dir) * 3
          soak.moveTo(ex, ya)
          wline(soak, ex, ya, ex - dir * reach, ya, 0.3, 181, true)
          wline(soak, ex - dir * reach, ya, ex - dir * reach, y + T, 1.1, 182, true)
          soak.lineTo(ex, y + T)
          soak.closePath()
          deep.rect(dir < 0 ? ex : ex - 3, ya, 3, y + T - ya)
          if (surf) {
            // su hizasının üstünde nemli şerit ve hizada ışık
            soak.rect(dir < 0 ? ex : ex - reach * 0.7, ya - 2.4, reach * 0.7, 2.4)
            line.moveTo(ex, ya - 0.5)
            line.lineTo(ex - dir * reach * 0.8, ya - 0.5)
          }
        }
        if (this.still(tx, ty - 1)) {
          any = true
          floor.rect(x - 0.05, y, T + 0.1, 7)
          floorDeep.rect(x - 0.05, y, T + 0.1, 3)
        }
      }
    if (!any) return
    c.fillStyle = 'rgba(18,30,52,0.2)'
    c.fill(soak)
    c.fill(floor)
    c.fillStyle = 'rgba(14,22,44,0.16)'
    c.fill(deep)
    c.fill(floorDeep)
    c.strokeStyle = 'rgba(214,236,250,0.4)'
    c.lineWidth = 0.6
    c.stroke(line)
  }

  /**
   * Walkable ceilings (`CEILING_WALK`): the underside of a slab gets its own trodden edge in the part's cap colour, so it reads as a floor
   * seen upside down: a pale moulding with a shadow line above it and small blocks, under turf a timber beam with a fringe of round leaves.
   * Drawn tile by tile from world positions, so neighbouring cells join.
   */
  private soffits(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const { w, solid } = this
    for (let ty = r0; ty < Math.min(r1, w.rows - 3); ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        // room for a walker: two free rows below
        if (!solid(tx, ty) || solid(tx, ty + 1) || solid(tx, ty + 2) || tileOf(w, tx, ty) !== SOLID) continue
        const { pal, look, mirror, eave } = this.regionAt(tx, ty)
        const x = tx * T
        const y = (ty + 1) * T
        const green = look.cap === 'grass'
        const a = solid(tx - 1, ty) && !solid(tx - 1, ty + 1) ? x : x + 0.8
        const b = solid(tx + 1, ty) && !solid(tx + 1, ty + 1) ? x + T : x + T - 0.8
        if (eave) {
          roofEdge(c, x, y, eave, !solid(tx - 1, ty), !solid(tx + 1, ty))
          continue
        }
        if (this.city === 'sian' || (this.city === 'dunhuang' && look.sheet !== 'coffer')) continue
        if (mirror) {
          skyMirror(c, a, b, y, ty)
          continue
        }
        const face = green ? '#a87c54' : mix(pal.tileTop, pal.tileLight, 0.35)
        c.fillStyle = mix(pal.tileDark, pal.tile, 0.3)
        c.fillRect(a, y - 6.4, b - a, 6.4)
        c.fillStyle = mix(face, pal.tileDark, 0.3)
        for (const k of [1.2, 9.2]) c.fillRect(x + k, y - 5.6, 5.6, 2.2)
        c.fillStyle = face
        c.fillRect(a, y - 3.6, b - a, 3.6)
        c.fillStyle = mix(face, '#fffaf0', 0.55)
        c.fillRect(a, y - 1.5, b - a, 1.1)
        c.fillStyle = mix(face, pal.tileDark, 0.42)
        if (hash(tx, ty, 431) < 0.4) c.fillRect(x + 4 + hash(tx, ty, 432) * 8, y - 3.6, 0.6, 3.2)
        if (!green) continue
        for (let k = 0; k < 3; k++) {
          const lx = x + 2.4 + k * 5 + hash(tx * 3 + k, ty, 433) * 2
          const r = 1.3 + hash(tx * 3 + k, ty, 434) * 0.9
          c.fillStyle = mix(pal.tileTop, k % 2 ? '#d8e08a' : pal.tileDark, 0.22)
          c.beginPath()
          c.ellipse(lx, y + r * 0.35, r * 1.25, r, 0, 0, Math.PI * 2)
          c.fill()
        }
      }
  }

  /** a snow tuft may hang into this tile: under the open sky (no room), and no gate or plate stands right below */
  private snowsAt(tx: number, ty: number): boolean {
    const x = tx * T
    const y = ty * T
    const on = (q: { x: number; y: number; w: number; h: number }) => q.x < x + T && q.x + q.w > x && q.y < y + T && q.y + q.h > y
    this.rooms ??= wallRuns(this.w, this.city)
    return !this.rooms.some((r) => tx >= r.a && tx <= r.b && ty >= r.top) && !this.w.stateGates.some(on) && !this.w.plates.some(on)
  }

  /**
   * Çıkıntının altı: kütlenin dışına, havaya sarkan yumuşak ortam gölgesi (üç soluk kat, dalgalı alt kenar, uçlarda söner);
   * karlı şehirde altında tek tük buz sarkıtı. Dünyadaki konumdan türer: komşu hücre aynı şekli çizer.
   */
  private undersides(c: Ctx, tx0: number, tx1: number, r0: number, r1: number) {
    const w = this.w
    const solid = this.solid
    const layers = [new Path2D(), new Path2D(), new Path2D()]
    const snowy = LOOK[this.city].cap === 'snow'
    const ice = snowy ? new Path2D() : null
    const iceLit = snowy ? new Path2D() : null
    let any = false
    // tek yönlü tahtaların altına da aynı yumuşak gölge
    const planks: [number, number][] = []
    for (let ty = r0; ty < Math.min(r1, w.rows); ty++)
      for (let tx = tx0; tx <= tx1; tx++) if (tileOf(w, tx, ty) === ONEWAY) planks.push([tx, ty])
    if (planks.length) any = true
    for (let ty = r0; ty < Math.min(r1, w.rows - 1); ty++) {
      let run = -1
      for (let tx = tx0 - 1; tx <= tx1 + 2; tx++) {
        const edge = tx <= tx1 + 1 && solid(tx, ty) && !solid(tx, ty + 1) && !this.still(tx, ty + 1)
          && (this.hideSpikes || tileOf(w, tx, ty + 1) !== SPIKE_DOWN)
        if (edge && run < 0) run = tx
        if (edge || run < 0) continue
        any = true
        const xa = run * T + 1
        const xb = tx * T - 1
        const y = (ty + 1) * T
        for (let k = 0; k < 3; k++) {
          const h = 1.6 + k * 1.7
          const p = layers[k]
          const tip = Math.min(4 + k * 2, (xb - xa) / 2)
          p.moveTo(xa, y - 0.5)
          p.lineTo(xb, y - 0.5)
          p.quadraticCurveTo(xb - tip * 0.3, y + h, xb - tip, y + h)
          wline(p, xb - tip, y + h, xa + tip, y + h, 0.5, 183 + k, true)
          p.quadraticCurveTo(xa + tip * 0.3, y + h, xa, y - 0.5)
          p.closePath()
        }
        // Zararsız kar çıkıntıları kısa ve yuvarlak. Keskin üçgen yalnız hasar veren dikende kalsın.
        if (ice && iceLit)
          for (let k = run; k < tx; k++) {
            if (hash(k, ty, 186) > 0.4 || w.raw(k, ty) !== SOLID || !this.snowsAt(k, ty + 1)) continue
            const px = k * T + 3 + hash(k, ty, 187) * 10
            const len = 1.2 + hash(k, ty, 188) * 1.6
            const wd = 1.8 + hash(k, ty, 189) * 1.6
            ice.moveTo(px - wd, y - 0.3)
            ice.bezierCurveTo(px - wd * 0.6, y, px - wd * 0.7, y + len, px, y + len)
            ice.bezierCurveTo(px + wd * 0.65, y + len, px + wd * 0.5, y, px + wd, y - 0.3)
            ice.closePath()
            iceLit.moveTo(px - wd * 0.6, y + 0.3)
            iceLit.quadraticCurveTo(px - wd * 0.43, y + len * 0.75, px, y + len * 0.75)
          }
        run = -1
      }
    }
    if (!any) return
    // havaya düşen yarı saydam çizim hücrenin kendi şeridine kırpılır: komşu hücreyle örtüşen payda iki kat koyulaşmasın
    c.save()
    c.beginPath()
    c.rect((tx0 + 1) * T, r0 * T - T, (tx1 - tx0 - 1) * T, (r1 - r0 + 2) * T)
    c.clip()
    const [r, g, b] = this.deep
    c.fillStyle = `rgba(${r},${g},${b},0.075)`
    for (const p of layers) c.fill(p)
    // tahta gölgesi: karolar bir yolda birleşir (ek yerinde ince çizgi kalmaz), iki kat
    if (planks.length) {
      const ps = [new Path2D(), new Path2D()]
      for (const [px, py] of planks) {
        const left = tileOf(w, px - 1, py) !== ONEWAY
        const right = tileOf(w, px + 1, py) !== ONEWAY
        const a = left ? px * T + 2 : px * T - 0.3
        const e = right ? px * T + T - 2 : px * T + T + 0.3
        const y = py * T + 5.5
        ps.forEach((p, k) => {
          const h = 1.6 + k * 1.6
          p.moveTo(a, y)
          p.lineTo(e, y)
          p.lineTo(e - (right ? 1.5 : 0), y + h)
          p.lineTo(a + (left ? 1.5 : 0), y + h)
          p.closePath()
        })
      }
      c.fillStyle = `rgba(${r},${g},${b},0.09)`
      for (const p of ps) c.fill(p)
    }
    if (ice && iceLit) {
      c.fillStyle = 'rgba(214,232,250,0.88)'
      c.fill(ice)
      c.strokeStyle = 'rgba(255,255,255,0.85)'
      c.lineWidth = 0.4
      c.stroke(iceLit)
    }
    c.restore()
  }

  /**
   * Yürünen karonun yaşanmışlığı (kütlenin içine, örtünün altına): çimenli şehirde sarkan yosun ve toprakta kök,
   * taş örtüde yağmurun akıntı izi ve liken, karlı şehirde çatlağa dolmuş kar. Yollar toplanır, çağıran tek seferde boyar.
   */
  private dress(cap: Cap, mat: Material, tx: number, ty: number, patch: Path2D, fleck: Path2D, line: Path2D, dk: number) {
    const x = tx * T
    const y = ty * T
    const r = hash(tx, ty, 81)
    const q = hash(tx, ty, 82)
    if (cap === 'grass' || cap === 'dry') {
      if (r < (cap === 'dry' ? 0.3 : 0.5) * dk) {
        const xa = x + q * 9
        const xb = xa + 5 + hash(tx, ty, 83) * 8
        const hang = 3.5 + hash(tx, ty, 84) * 5
        const mid = xa + (xb - xa) * (0.35 + hash(tx, ty, 85) * 0.3)
        patch.moveTo(xa - 1, y + 2)
        patch.lineTo(xb + 1, y + 2)
        patch.quadraticCurveTo(xb + 0.4, y + 2 + hang * 0.75, mid + 1.2, y + 2 + hang * 0.6)
        patch.quadraticCurveTo(mid, y + 2 + hang * 1.25, mid - 1.4, y + 2 + hang * 0.7)
        patch.quadraticCurveTo(xa - 0.4, y + 2 + hang * 0.9, xa - 1, y + 2)
      }
      if (mat === 'earth' && q < 0.45) {
        const rx = x + 2 + r * 12
        const len = 6 + hash(tx, ty, 86) * 6
        const sw = (hash(tx, ty, 87) - 0.5) * 5
        line.moveTo(rx, y + 3)
        line.quadraticCurveTo(rx + sw, y + 3 + len * 0.5, rx + sw * 0.4, y + 3 + len)
        line.moveTo(rx + sw * 0.5, y + 3 + len * 0.45)
        line.lineTo(rx + sw * 0.5 + (sw > 0 ? 2.2 : -2.2), y + 3 + len * 0.75)
      }
    } else if (cap === 'stone') {
      if (r < 0.2 * dk) {
        const sx = x + 2 + q * 12
        const len = 3 + hash(tx, ty, 84) * 5
        line.moveTo(sx, y + 4)
        line.quadraticCurveTo(sx + (hash(tx, ty, 83) - 0.5) * 1.6, y + 4 + len * 0.5, sx + (hash(tx, ty, 83) - 0.5), y + 4 + len)
      }
      if (hash(tx, ty, 85) < 0.16 * dk) {
        const lx = x + 3 + hash(tx, ty, 86) * 10
        const ly = y + 7 + hash(tx, ty, 87) * 6
        for (let k = 0; k < 4; k++) {
          const ex = lx + (hash(tx, ty, 88 + k) - 0.5) * 5.5
          const ey = ly + (hash(tx, ty, 92 + k) - 0.5) * 3.6
          const rad = 0.4 + hash(tx, ty, 96 + k) * 0.6
          fleck.moveTo(ex + rad * 1.3, ey)
          fleck.ellipse(ex, ey, rad * 1.3, rad, 0, 0, Math.PI * 2)
        }
      }
    } else if (r < 0.55 * dk) {
      const sx = x + 1 + q * 9
      const sy = y + 7.5 + hash(tx, ty, 83) * 4
      line.moveTo(sx, sy)
      line.lineTo(sx + 2.5 + hash(tx, ty, 84) * 3, sy + (hash(tx, ty, 85) - 0.5))
      if (r < 0.25) {
        line.moveTo(sx + 5, sy + 2.6)
        line.lineTo(sx + 6.8, sy + 2.4)
      }
    }
  }

  /**
   * Taş örgüsü (tuğla, kesme taş, kiklop, kaya). Her sıranın derzleri kendi konumundan kayar: taş boyları çeşitlenir,
   * sıra çizgisi hafif dalgalanır, bazı taşlar ikiye bölünür, bazılarının köşesi kırıktır. Taş tonu konumdan seçilir
   * (yedi ton: açık, koyu, bir sıcak, bir soğuk). Aynı tondaki taşlar tek yolda toplanıp tek seferde boyanır.
   */
  private masonry(c: Ctx, mat: Exclude<Material, Layered>, x0: number, x1: number, y0: number, y1: number, tones: string[], R: Region) {
    const P = masonSpec(mat, R)
    const fills = tones.map(() => new Path2D())
    const lit = new Path2D()
    const dim = new Path2D()
    const mark = new Path2D()
    const glint = new Path2D()
    const facet = new Path2D()
    const hollow = new Path2D()
    const dabL = new Path2D()
    const dabD = new Path2D()
    const vein = new Path2D()
    const belly = new Path2D()
    const crown = new Path2D()
    const moss = new Path2D()
    const mossLit = new Path2D()
    // şist yapraklanması ve gümüşi damar, kalker yivi
    const fol = new Path2D()
    const silver = new Path2D()
    const spark = new Path2D()
    const groove = new Path2D()
    const grooveLit = new Path2D()
    const g = P.gap
    // sıra çizgisi: x boyunca yumuşak dalga (alt sıranın üstü ile üst sıranın altı aynı eğriyi izler)
    const lineY = (j: number, x: number) => j * P.bh + (lnoise(x / P.wl, j, 37) - 0.5) * 2 * P.jy
    const off = (j: number) => (P.half ? (j & 1) * P.bw * 0.5 + (hash(j, 7, 30) - 0.5) * P.bw * 0.12 : hash(j, 7, 30) * P.bw)
    const top = (i: number, j: number) => i * P.bw + off(j) + (hash(i, j, 31) - 0.5) * P.bw * P.wj
    const bot = (i: number, j: number) => top(i, j) + (hash(i, j, 39) - 0.5) * 2 * P.lean

    const stone = (ax: number, ay: number, bx: number, by: number, ex: number, ey: number, dx: number, dy: number, k1: number, k2: number) => {
      const pick = hash(k1, k2, 33)
      let tone = 0
      while (tone < P.tone.length && pick > P.tone[tone]) tone++
      // kırık köşe: bir köşe öbürlerinden çok daha yuvarlak
      const chip = hash(k1, k2, 46)
      const worn = chip < P.chip ? Math.floor((chip / P.chip) * 4) : -1
      const wd = bx - ax
      const hg = dy - ay
      if (wd < 1.5 || hg < 1.5) return
      // yarıçap taşa sığmalı (dar taşta arcTo ilmek atar)
      const fit = (Math.min(wd, hg, ex - dx) - 0.4) / 2
      const edge = Math.max(0.2, Math.min(P.r, fit))
      const broken = worn < 0 ? edge : Math.max(0.2, Math.min(P.r * 3.2, fit * 1.5))
      const ra = worn === 0 ? broken : edge
      const rb = worn === 1 ? broken : edge
      const re = worn === 2 ? broken : edge
      const rd = worn === 3 ? broken : edge
      quad(fills[tone], ax, ay, bx, by, ex, ey, dx, dy, ra, rb, re, rd)
      // taşın ışık kenarı (sol + üst) ve gölge kenarı (sağ + alt)
      lit.moveTo(dx + 0.45, dy - rd - 0.2)
      lit.arcTo(ax + 0.45, ay + 0.45, bx - rb, by + 0.45, ra)
      lit.lineTo(bx - rb - 0.2, by + 0.45)
      dim.moveTo(bx - 0.4, by + rb + 0.2)
      dim.arcTo(ex - 0.4, ey - 0.4, dx + rd, dy - 0.4, re)
      dim.lineTo(dx + rd + 0.2, dy - 0.4)
      if (wd < 5 || hg < 4) return
      const lerp = (u: number, v: number, t: number) => u + (v - u) * t
      // taşın kendi hacmi: alt kısmı serin gölgede, tepesi ılık ışıkta (taş taş iki kademe; sıra gradyanının üstüne)
      const r2 = Math.min(re, rd)
      const cut = 0.56 + hash(k1, k2, 127) * 0.14
      belly.moveTo(lerp(dx, ax, 1 - cut) + 0.7, lerp(ay, dy, cut))
      belly.lineTo(lerp(ex, bx, 1 - cut) - 0.7, lerp(by, ey, cut))
      belly.lineTo(ex - 0.7, ey - 0.7 - r2)
      belly.quadraticCurveTo(ex - 0.7, ey - 0.7, ex - 0.7 - r2, ey - 0.7)
      belly.lineTo(dx + 0.7 + r2, dy - 0.7)
      belly.quadraticCurveTo(dx + 0.7, dy - 0.7, dx + 0.7, dy - 0.7 - r2)
      belly.closePath()
      const top = Math.min(3.2, hg * 0.24)
      crown.moveTo(ax + 0.9 + ra, ay + 0.9)
      crown.lineTo(bx - 0.9 - rb, by + 0.9)
      crown.lineTo(bx - 1.6, by + 0.9 + top)
      crown.lineTo(ax + 1.6, ay + 0.9 + top)
      crown.closePath()
      // fırça izi: taşın yönünde iki kısa, kıvrık darbe (ışıkta açık, gölgede koyu)
      for (let k = 0; k < (wd < 20 ? 1 : 2); k++) {
        if (wd < 20 && hash(k1, k2, 59) < 0.5) break
        const u = 0.18 + hash(k1, k2, 60 + k) * 0.55
        const v = k ? 0.62 + hash(k1, k2, 62) * 0.22 : 0.2 + hash(k1, k2, 63) * 0.2
        const px = lerp(ax, bx, u)
        const py = lerp(ay, dy, v)
        const len = wd * (0.25 + hash(k1, k2, 64 + k) * 0.25)
        const p = k ? dabD : dabL
        p.moveTo(px, py)
        p.quadraticCurveTo(px + len * 0.5, py - 0.9 + hash(k1, k2, 66 + k) * 1.8, px + len, py + (hash(k1, k2, 68 + k) - 0.5) * 1.2)
      }
      // yüzey: çatlak, oyuk, keski izi; kayada kırılma düzlemi
      const d = hash(k1, k2, 34)
      if (d < (mat === 'rock' || mat === 'mossy' || mat === 'cyclop' || mat === 'granite' ? 0.15 : 0.1)) {
        const px = ax + wd * (0.2 + hash(k1, k2, 35) * 0.6)
        const sw = (hash(k1, k2, 36) - 0.5) * 4
        mark.moveTo(px, ay + 0.6)
        mark.lineTo(px + sw * 0.5, ay + hg * 0.28)
        mark.lineTo(px + sw * 0.2, ay + hg * 0.5)
        mark.lineTo(px + sw, ay + hg * (0.7 + hash(k1, k2, 38) * 0.25))
        if (hg > 10) {
          mark.moveTo(px + sw * 0.2, ay + hg * 0.5)
          mark.lineTo(px + sw * 0.2 - Math.sign(sw || 1) * 2.4, ay + hg * 0.62)
        }
      } else if (d < 0.18) {
        for (let k = 0; k < 3; k++) {
          const px = ax + wd * (0.15 + hash(k1, k2, 50 + k) * 0.7)
          const py = ay + hg * (0.25 + hash(k1, k2, 53 + k) * 0.5)
          const rad = 0.35 + hash(k1, k2, 56 + k) * 0.45
          hollow.moveTo(px + rad * 1.4, py)
          hollow.ellipse(px, py, rad * 1.4, rad, 0, 0, Math.PI * 2)
        }
      } else if (d > 0.92 && hg > 10) {
        const px = ax + wd * (0.15 + hash(k1, k2, 35) * 0.4)
        for (let k = 0; k < 3; k++) {
          glint.moveTo(px + k * 2.8, ay + hg * 0.34)
          glint.lineTo(px + k * 2.8 + 1.8, ay + hg * 0.6)
        }
      }
      const f = hash(k1, k2, 47)
      if (mat === 'rock' || f < 0.3) {
        // sol üstten ışık alan düzlem
        const cut = 0.45 + f * 0.4
        facet.moveTo(ax + 1, ay + 1)
        facet.lineTo(ax + wd * cut, ay + 1 + (by - ay) * cut)
        facet.lineTo(ax + wd * cut * 0.55, ay + hg * (0.35 + f * 0.3))
        facet.lineTo(dx + 1 + (ax - dx) * 0.45, ay + hg * 0.55)
        facet.closePath()
      }
      if (mat === 'marble' && hash(k1, k2, 110) < 0.6) {
        // mermer damarı: taşı çapraz geçen ince, kıvrık iz ve bir kolu
        const u = hash(k1, k2, 111)
        const sx = lerp(ax, bx, 0.05 + u * 0.4)
        const ex2 = lerp(dx, ex, 0.55 + hash(k1, k2, 112) * 0.4)
        const bend = (hash(k1, k2, 113) - 0.5) * hg
        vein.moveTo(sx, ay + 0.8)
        vein.bezierCurveTo(sx + wd * 0.2, ay + hg * 0.3 + bend * 0.4, ex2 - wd * 0.25, ay + hg * 0.6 - bend * 0.3, ex2, dy - 0.8)
        if (hash(k1, k2, 114) < 0.5) {
          const mx = lerp(sx, ex2, 0.45)
          const my = ay + hg * 0.45
          vein.moveTo(mx, my)
          vein.quadraticCurveTo(mx + wd * 0.12, my + hg * 0.1, mx + wd * (0.18 + u * 0.12), my + hg * 0.32)
        }
      } else if ((mat === 'mossy' || mat === 'schist') && hash(k1, k2, 115) < (mat === 'mossy' ? 0.5 : 0.13)) {
        // yosun yastığı: taşın üst kenarına oturur, aşağı doğru yuvarlak loblarla sarkar
        const ua = 0.05 + hash(k1, k2, 116) * 0.35
        const ub = Math.min(0.97, ua + 0.35 + hash(k1, k2, 117) * 0.45)
        const xa = lerp(ax, bx, ua)
        const xb = lerp(ax, bx, ub)
        const ya = lerp(ay, by, ua)
        const yb = lerp(ay, by, ub)
        // lob genişliği ve sarkması düzensiz: kimi yerde yalnız ince bir şerit, kimi yerde iri bir yastık
        const n = Math.max(2, Math.round((xb - xa) / 3.6))
        moss.moveTo(xa, ya - 0.3)
        moss.lineTo(xb, yb - 0.3)
        let q0 = 1
        for (let k = n; k > 0; k--) {
          const q = k === 1 ? 0 : Math.max(0, q0 - (0.5 + hash(k1 + k, k2, 119)) / n)
          const h = hash(k1 + k, k2, 118)
          const drop = h < 0.3 ? 0.6 : 1 + h * h * Math.min(5, hg * 0.38)
          const mq = (q0 + q) / 2
          moss.quadraticCurveTo(lerp(xa, xb, mq), lerp(ya, yb, mq) + drop * 1.7, lerp(xa, xb, q), lerp(ya, yb, q) + 0.6)
          q0 = q
          if (q <= 0) break
        }
        moss.closePath()
        mossLit.moveTo(xa + 1, ya + 0.6)
        mossLit.lineTo(lerp(xa, xb, 0.7), lerp(ya, yb, 0.7) + 0.6)
      }
      if (mat === 'schist') {
        // yapraklanma: taşı eğik geçen kısa, ince çizgiler (sağa doğru yükselir); ışık çizgisi altında
        for (let k = 0; k < (hg > 7 ? 2 : 1); k++) {
          const u = 0.08 + hash(k1, k2, 130 + k) * 0.3
          const len = wd * (0.3 + hash(k1, k2, 132 + k) * 0.4)
          const v = 0.5 + k * 0.28 + (hash(k1, k2, 134 + k) - 0.5) * 0.16
          const px = lerp(ax, bx, u)
          fol.moveTo(px, ay + hg * Math.min(0.9, v))
          fol.lineTo(px + len, ay + hg * Math.min(0.9, v) - Math.min(hg * 0.3, len * 0.2))
        }
        if (hash(k1, k2, 136) < 0.1) {
          // gümüşi damar: kırık kırık ilerleyen parlak iz, köşelerinde ışık zerresi
          let px = lerp(ax, bx, 0.1 + hash(k1, k2, 137) * 0.2)
          let py = ay + hg * (0.55 + hash(k1, k2, 138) * 0.3)
          silver.moveTo(px, py)
          for (let k = 0; k < 3; k++) {
            px += wd * (0.16 + hash(k1, k2, 139 + k) * 0.12)
            py = Math.max(ay + 1.2, Math.min(dy - 1.2, py + (hash(k1, k2, 142 + k) - 0.62) * hg * 0.5))
            silver.lineTo(px, py)
            if (hash(k1, k2, 145 + k) < 0.3) {
              spark.moveTo(px + 0.5, py)
              spark.arc(px, py, 0.5, 0, Math.PI * 2)
            }
          }
        }
      } else if (mat === 'granite') {
        // granit beneği: koyu mika pulları ve açık feldispat taneleri (taşın içine serpilir)
        const n = Math.min(7, 3 + Math.floor((wd * hg) / 90))
        for (let k = 0; k < n; k++) {
          const px = ax + wd * (0.12 + hash(k1, k2, 150 + k) * 0.76)
          const py = ay + hg * (0.16 + hash(k1, k2, 158 + k) * 0.68)
          const rad = 0.35 + hash(k1, k2, 166 + k) * 0.5
          const p = k % 3 ? spark : silver
          p.moveTo(px + rad * 1.3, py)
          p.ellipse(px, py, rad * 1.3, rad, hash(k1, k2, 174 + k) * 3, 0, Math.PI * 2)
        }
      } else if (mat === 'karst') {
        // yağmur yivi: taşın tepesinden aşağı inen sığ oluklar (solu ışıkta), dipte oyuklar
        if (hash(k1, k2, 130) < 0.6) {
          const n = 1 + Math.floor(hash(k1, k2, 131) * 3)
          for (let k = 0; k < n; k++) {
            const px = lerp(ax, bx, (k + 0.5 + (hash(k1, k2, 132 + k) - 0.5) * 0.6) / n)
            const len = hg * (0.3 + hash(k1, k2, 135 + k) * 0.4)
            const sw = (hash(k1, k2, 138 + k) - 0.5) * 1.6
            groove.moveTo(px, ay + 1.4)
            groove.quadraticCurveTo(px + sw, ay + 1.4 + len * 0.5, px + sw * 0.4, ay + 1.4 + len)
            grooveLit.moveTo(px - 0.75, ay + 1.6)
            grooveLit.quadraticCurveTo(px + sw - 0.75, ay + 1.4 + len * 0.5, px + sw * 0.4 - 0.75, ay + 1.4 + len * 0.85)
          }
        }
        if (hash(k1, k2, 141) < 0.32)
          for (let k = 0; k < 3; k++) {
            const px = ax + wd * (0.2 + hash(k1, k2, 142 + k) * 0.6)
            const py = ay + hg * (0.6 + hash(k1, k2, 145 + k) * 0.28)
            const rad = 0.4 + hash(k1, k2, 148 + k) * 0.6
            hollow.moveTo(px + rad * 1.3, py)
            hollow.ellipse(px, py, rad * 1.3, rad, 0, 0, Math.PI * 2)
          }
      }
    }

    for (let j = Math.floor((y0 - P.jy) / P.bh) - 1; j * P.bh - P.jy < y1; j++) {
      const o = off(j)
      for (let i = Math.floor((x0 - o) / P.bw) - 1; i * P.bw + o - P.bw < x1; i++) {
        const xa = top(i, j)
        const xb = top(i + 1, j)
        const xd = bot(i, j)
        const xe = bot(i + 1, j)
        const ya = lineY(j, xa) + g
        const yb = lineY(j, xb) + g
        const ye = lineY(j + 1, xe) - g
        const yd = lineY(j + 1, xd) - g
        const sp = hash(i, j, 45)
        if (sp < P.split && mat === 'ashlar') {
          // iki ince sıra
          const m = 0.42 + hash(i, j, 48) * 0.16
          const ym = ya + (yd - ya) * m
          const yn = yb + (ye - yb) * m
          stone(xa + g, ya, xb - g, yb, xb - g, yn - g, xa + g, ym - g, i * 2, j)
          stone(xa + g, ym + g, xb - g, yn + g, xe - g, ye, xd + g, yd, i * 2 + 1, j)
        } else if (sp < P.split && xb - xa > P.bw * 0.8) {
          // yan yana iki küçük taş
          const m = 0.36 + hash(i, j, 48) * 0.28
          const xm = xa + (xb - xa) * m
          const xn = xd + (xe - xd) * m + (hash(i, j, 49) - 0.5) * P.lean
          const ym = lineY(j, xm) + g
          const yn = lineY(j + 1, xn) - g
          stone(xa + g, ya, xm - g, ym, xn - g, yn, xd + g, yd, i * 2, j)
          stone(xm + g, ym, xb - g, yb, xe - g, ye, xn + g, yn, i * 2 + 1, j)
        } else stone(xa + g, ya, xb - g, yb, xe - g, ye, xd + g, yd, i * 2, j)
      }
    }
    for (let t = 0; t < fills.length; t++) {
      c.fillStyle = tones[t]
      c.fill(fills[t])
    }
    // boyalı hacim: her sıranın üstü ılık ışıkta, altı serin gölgede (gradyan yok: sıra başına dört düz, soluk bant; dört dolgu)
    const warmA = new Path2D()
    const warmB = new Path2D()
    const coolA = new Path2D()
    const coolB = new Path2D()
    for (let j = Math.floor(y0 / P.bh) - 1; j * P.bh < y1; j++) {
      const ry = j * P.bh
      warmA.rect(x0, ry, x1 - x0, P.bh * 0.34)
      warmB.rect(x0, ry, x1 - x0, P.bh * 0.14)
      coolA.rect(x0, ry + P.bh * 0.7, x1 - x0, P.bh * 0.3)
      coolB.rect(x0, ry + P.bh * 0.88, x1 - x0, P.bh * 0.12)
    }
    c.fillStyle = 'rgba(255,224,176,0.06)'
    c.fill(warmA)
    c.fillStyle = 'rgba(255,224,176,0.07)'
    c.fill(warmB)
    c.fillStyle = 'rgba(34,36,74,0.07)'
    c.fill(coolA)
    c.fillStyle = 'rgba(34,36,74,0.09)'
    c.fill(coolB)
    c.fillStyle = 'rgba(255,236,200,0.08)'
    c.fill(facet)
    c.fillStyle = 'rgba(34,30,66,0.2)'
    c.fill(belly)
    c.fillStyle = 'rgba(255,232,192,0.17)'
    c.fill(crown)
    if (mat === 'marble') {
      // damar: koyu-sıcak iz, yanında cilanın açık izi
      c.lineWidth = 0.55
      c.strokeStyle = 'rgba(122,92,96,0.3)'
      c.stroke(vein)
      c.save()
      c.translate(-0.6, -0.4)
      c.lineWidth = 0.45
      c.strokeStyle = 'rgba(255,250,236,0.3)'
      c.stroke(vein)
      c.restore()
    }
    if (mat === 'schist') {
      c.lineWidth = 0.45
      c.strokeStyle = 'rgba(16,14,26,0.26)'
      c.stroke(fol)
      // damar boyalı dursun: önce geniş, soluk serin hale, üstünde ince gümüş
      c.lineWidth = 1.6
      c.strokeStyle = 'rgba(150,170,200,0.16)'
      c.stroke(silver)
      c.lineWidth = 0.5
      c.strokeStyle = 'rgba(206,218,234,0.62)'
      c.stroke(silver)
      c.fillStyle = 'rgba(255,255,255,0.9)'
      c.fill(spark)
    } else if (mat === 'granite') {
      c.fillStyle = 'rgba(44,36,46,0.3)'
      c.fill(spark)
      c.fillStyle = 'rgba(255,244,226,0.34)'
      c.fill(silver)
    } else if (mat === 'karst') {
      c.lineWidth = 0.9
      c.strokeStyle = 'rgba(40,36,52,0.22)'
      c.stroke(groove)
      c.lineWidth = 0.55
      c.strokeStyle = 'rgba(255,246,226,0.26)'
      c.stroke(grooveLit)
    }
    if (mat === 'mossy' || mat === 'schist') {
      c.fillStyle = 'rgba(32,52,30,0.35)'
      c.save()
      c.translate(0.3, 0.9)
      c.fill(moss)
      c.restore()
      c.fillStyle = mix(mix('#5f7e45', tones[0], 0.3), tones[4], 0.15)
      c.globalAlpha = 0.85
      c.fill(moss)
      c.globalAlpha = 1
      c.lineWidth = 0.9
      c.strokeStyle = 'rgba(190,214,128,0.34)'
      c.stroke(mossLit)
    }
    c.lineWidth = 2.4
    c.strokeStyle = 'rgba(255,232,190,0.07)'
    c.stroke(dabL)
    c.strokeStyle = 'rgba(30,22,40,0.08)'
    c.stroke(dabD)
    c.fillStyle = 'rgba(36,20,22,0.3)'
    c.fill(hollow)
    c.lineWidth = 0.8
    c.strokeStyle = 'rgba(255,232,192,0.24)'
    c.stroke(lit)
    c.strokeStyle = 'rgba(30,26,56,0.3)'
    c.stroke(dim)
    c.lineWidth = 0.5
    c.strokeStyle = 'rgba(36,20,26,0.34)'
    c.stroke(mark)
    c.strokeStyle = 'rgba(255,238,205,0.22)'
    c.stroke(glint)
  }

  /**
   * Katmanlı zemin (tüf, traverten, toprak): kalınlığı ve tonu sıradan sıraya değişen dalgalı tabakalar; aralarında koyu
   * dikiş ve altında ince ışık çizgisi. Tüfte tabaka boyunca uzanan oyuklar, toprakta gömülü çakıllar; kömürde şeyl
   * tabakalarının arasında kapkara damarlar ve damarın içinde ışığı yakalayan küçük elmas yüzleri.
   */
  private strata(c: Ctx, mat: Layered, s: Pal, x0: number, x1: number, y0: number, y1: number) {
    const band = mat === 'earth' ? 13 : mat === 'coal' ? 9 : mat === 'canyon' ? 12 : mat === 'sand' ? 11 : 10
    const STEP = 6
    const xa = Math.floor(x0 / STEP) * STEP
    const xb = Math.ceil(x1 / STEP) * STEP
    const lineY = (k: number, x: number) =>
      k * band + (hash(k, 3, 25) - 0.5) * band * 0.5 + Math.sin(x * 0.045 + k * 1.7) * 2.2 + Math.sin(x * 0.13 + k) * 0.9 + (lnoise(x / 9, k, 26) - 0.5) * 1.3
    const tones = [s.tile, mix(s.tile, s.tileLight, 0.5), mix(s.tile, s.tileDark, 0.38), mix(s.tile, s.tileLight, 0.22), mix(s.tile, s.tileDark, 0.18)]
    // kanyon: tabakaların bir kısmı demir oksitle kızıla, bir kısmı kireçle açığa çalar
    if (mat === 'canyon') tones.push(mix(s.tile, '#a44a2c', 0.32), mix(s.tile, '#7a3a26', 0.3, s.tileDark, 0.2), mix(s.tileLight, '#e6c49a', 0.3))
    // kumtaşı: tabakaların kimi güneşte sararmış oker, kimi deniz tuzuyla ağarmış
    if (mat === 'sand') tones.push(mix(s.tile, '#d6a462', 0.3), mix(s.tile, '#b07a4c', 0.26), mix(s.tileLight, '#f4e2c0', 0.35))
    const seam = new Path2D()
    const glow = new Path2D()
    const bed = new Path2D()
    const seams: number[] = []
    // rocky beds (sandstone, tuff, canyon) get carved depth: an undercut of changing height, a worn lit lip, a darker foot
    const rocky = mat === 'sand' || mat === 'canyon' || mat === 'strata'
    const under = new Path2D()
    const foot = new Path2D()
    const lip = new Path2D()
    // each seam's height at the lattice nodes, worked out once: neighbouring beds and the ribbons read it again
    const nodes = Math.round((xb - xa) / STEP) + 1
    const heights = (k: number) => {
      const row = new Float64Array(nodes)
      for (let i = 0; i < nodes; i++) row[i] = lineY(k, xa + i * STEP)
      return row
    }
    let next = heights(Math.floor(y0 / band) - 2)
    for (let k = Math.floor(y0 / band) - 2; (k - 1) * band < y1; k++) {
      const row = next
      next = heights(k + 1)
      const seamBand = mat === 'coal' && hash(k, 5, 31) < 0.34
      if (seamBand) seams.push(k)
      c.fillStyle = seamBand ? mix(s.tileDark, '#0e0e12', 0.55) : tones[Math.floor(hash(k, 5, 27) * tones.length)]
      c.beginPath()
      c.moveTo(xa, y1 + 8)
      for (let i = 0; i < nodes; i++) {
        const x = xa + i * STEP
        const y = row[i]
        c.lineTo(x, y)
        if (rocky) {
          // the ribbons below draw this seam
        } else if (x === xa) {
          seam.moveTo(x, y)
          glow.moveTo(x, y + 0.75)
        } else {
          seam.lineTo(x, y)
          glow.lineTo(x, y + 0.75)
        }
        // tabakanın içinde yer yer ince yatak çizgisi
        const cell = Math.floor(x / 30)
        if (i > 0 && hash(cell, k, 28) < 0.45 && x % 30 !== 0 && Math.floor((x - STEP) / 30) === cell) {
          const f = 0.4 + hash(cell, k, 29) * 0.3
          bed.moveTo(x - STEP, row[i - 1] * (1 - f) + next[i - 1] * f)
          bed.lineTo(x, y * (1 - f) + next[i] * f)
        }
      }
      c.lineTo(xb, y1 + 8)
      c.closePath()
      c.fill()
      if (!rocky) continue
      // three ribbons hang on the same seam; their other edge is angular, so the stone looks broken instead of poured
      for (let i = 0; i < nodes; i++) {
        const x = xa + i * STEP
        const y = row[i]
        if (x === xa) {
          under.moveTo(x, y - 0.2)
          foot.moveTo(x, y)
          lip.moveTo(x, y + 0.5)
        } else {
          under.lineTo(x, y - 0.2)
          foot.lineTo(x, y)
          lip.lineTo(x, y + 0.5)
        }
      }
      for (let j = nodes - 1; j >= 0; j--) {
        const x = xa + j * STEP
        const y = row[j]
        const i = x / STEP
        const wear = lnoise(x / 21, k, 310)
        under.lineTo(x, y + 0.45 + Math.max(0, wear - 0.38) * 2.6 + hash(i, k, 311) * 0.35)
        foot.lineTo(x, y - 1.2 - (1 - wear) * 2.6 - hash(i, k, 312) * 1.5)
        lip.lineTo(x, y + 1.3 + wear * 2 + hash(i, k, 313) * 0.9)
      }
      under.closePath()
      foot.closePath()
      lip.closePath()
    }
    if (rocky) {
      c.fillStyle = 'rgba(34,24,54,0.15)'
      c.fill(foot)
      c.fillStyle = 'rgba(255,230,184,0.2)'
      c.fill(lip)
      c.fillStyle = 'rgba(40,20,32,0.54)'
      c.fill(under)
    } else {
      // tabakanın hacmi: altı (bir alttakinin üstüne bindiği yer) serin gölgede, üstü ılık ışıkta; iki soluk, geniş darbe
      c.save()
      c.translate(0, -1.6)
      c.lineWidth = 3.2
      c.strokeStyle = 'rgba(34,28,58,0.12)'
      c.stroke(seam)
      c.restore()
      c.save()
      c.translate(0, 1.8)
      c.lineWidth = 2.6
      c.strokeStyle = 'rgba(255,226,180,0.1)'
      c.stroke(seam)
      c.restore()
    }
    // the rocky ribbons already carry the seam's dark line and its lit edge
    if (!rocky) {
      c.lineWidth = 0.6
      c.strokeStyle = 'rgba(40,22,26,0.3)'
      c.stroke(seam)
      c.strokeStyle = 'rgba(255,240,212,0.17)'
      c.stroke(glow)
    }
    c.lineWidth = 0.5
    c.strokeStyle = 'rgba(40,22,26,0.12)'
    c.stroke(bed)
    // kaya tabakaları: kırık yüzler, sekide birikmiş moloz ve tabakayı dikine kesen çatlaklar (kanyonda sık); çatlağın solu (ışığa bakan kırık yüz) açık, sağı gölgede
    if (rocky) {
      const often = mat === 'canyon' ? 0.42 : 0.24
      const crack = new Path2D()
      const face = new Path2D()
      const shadow = new Path2D()
      const planeL = new Path2D()
      const planeD = new Path2D()
      const edge = new Path2D()
      const stone = new Path2D()
      const stoneLit = new Path2D()
      const stoneShade = new Path2D()
      for (let k = Math.floor(y0 / band) - 2; (k - 1) * band < y1; k++)
        for (let gx = Math.floor(x0 / 17) - 1; gx * 17 < x1; gx++) {
          // split planes between the joints: one leaf turns to the light, another away from it
          const t = hash(gx, k, 314)
          if (t < 0.44) {
            const px = gx * 17 + hash(gx, k, 315) * 9
            const wd = 7 + hash(gx, k, 316) * 11
            const pa = lineY(k, px) + 1.4
            const pb = lineY(k + 1, px) - 1
            const h = (pb - pa) * (0.34 + hash(gx, k, 317) * 0.36)
            if (h > 1.5) {
              const q = t < 0.24 ? planeL : planeD
              const at = t < 0.24 ? pa : pb - h
              q.moveTo(px, at + h * 0.25)
              q.lineTo(px + wd * 0.3, at)
              q.lineTo(px + wd, at + h * 0.16)
              q.lineTo(px + wd * 0.86, at + h * 0.72)
              q.lineTo(px + wd * 0.4, at + h)
              q.lineTo(px + wd * 0.12, at + h * 0.8)
              q.closePath()
              edge.moveTo(px + wd * 0.12, at + h * 0.8)
              edge.lineTo(px + wd * 0.4, at + h)
              edge.lineTo(px + wd * 0.86, at + h * 0.72)
            }
          } else if (t > 0.84) {
            // rubble caught on the ledge: a few small stones that share one shadow
            const n = 1 + Math.floor(t * 97) % 4
            let px = gx * 17 + hash(gx, k, 318) * 10
            for (let m = 0; m < n; m++) {
              const size = hash(gx * 5 + m, k, 319)
              const rx = 0.55 + size * size * 2.3
              const ry = rx * (0.56 + hash(gx * 5 + m, k, 321) * 0.26)
              const py = lineY(k + 1, px) - ry * 0.7
              stoneShade.rect(px - rx, py + ry * 0.35, rx * 2.5, ry * 0.85)
              stone.moveTo(px - rx, py + ry * 0.5)
              stone.lineTo(px - rx * 0.6, py - ry * 0.7)
              stone.lineTo(px + rx * 0.35, py - ry)
              stone.lineTo(px + rx, py + ry * 0.1)
              stone.lineTo(px + rx * 0.7, py + ry * 0.9)
              stone.closePath()
              stoneLit.moveTo(px - rx * 0.7, py - ry * 0.25)
              stoneLit.lineTo(px - rx * 0.45, py - ry * 0.6)
              stoneLit.lineTo(px + rx * 0.3, py - ry * 0.8)
              px += rx * 1.9 + hash(gx * 5 + m, k, 320) * 1.6
            }
          }
          if (hash(gx, k, 120) > often) continue
          const cx = gx * 17 + hash(gx, k, 121) * 12
          const ya = lineY(k, cx) + 0.6
          const yb = lineY(k + 1, cx) - 0.4
          if (yb - ya < 3) continue
          const sw = (hash(gx, k, 122) - 0.5) * 2.4
          const ym = ya + (yb - ya) * (0.35 + hash(gx, k, 123) * 0.3)
          crack.moveTo(cx, ya)
          crack.lineTo(cx + sw, ym)
          crack.lineTo(cx + sw * 0.4, yb)
          face.moveTo(cx - 0.7, ya + 0.4)
          face.lineTo(cx + sw - 0.7, ym)
          face.lineTo(cx + sw * 0.4 - 0.7, yb - 0.3)
          // çatlağın sağında gölgeli düzlem: sıranın altına doğru genişleyen soluk kama
          const wd = 2 + hash(gx, k, 124) * 3
          shadow.moveTo(cx + 0.4, ya)
          shadow.lineTo(cx + sw + 0.4 + wd * 0.6, ym)
          shadow.lineTo(cx + sw * 0.4 + 0.4 + wd, yb)
          shadow.lineTo(cx + sw * 0.4 + 0.4, yb)
          shadow.lineTo(cx + sw + 0.4, ym)
          shadow.closePath()
        }
      c.fillStyle = 'rgba(255,230,186,0.19)'
      c.fill(planeL)
      c.fillStyle = 'rgba(44,26,50,0.17)'
      c.fill(planeD)
      c.lineWidth = 0.4
      c.strokeStyle = 'rgba(48,24,34,0.22)'
      c.stroke(edge)
      c.fillStyle = 'rgba(46,24,40,0.14)'
      c.fill(shadow)
      c.fillStyle = 'rgba(36,18,34,0.3)'
      c.fill(stoneShade)
      c.fillStyle = mix(s.tile, s.tileLight, 0.14)
      c.fill(stone)
      c.lineWidth = 0.35
      c.strokeStyle = 'rgba(40,20,32,0.5)'
      c.stroke(stone)
      c.strokeStyle = 'rgba(255,238,204,0.42)'
      c.stroke(stoneLit)
      c.lineWidth = 0.6
      c.strokeStyle = 'rgba(40,18,20,0.42)'
      c.stroke(crack)
      c.lineWidth = 0.5
      c.strokeStyle = 'rgba(255,226,186,0.22)'
      c.stroke(face)
    }
    // kumtaşı: tabakanın içinde eğik çapraz katman (eski kumulların izi) ve rüzgârın oyduğu petek oyuk öbekleri
    if (mat === 'sand') {
      const cross = new Path2D()
      const pit = new Path2D()
      const lip = new Path2D()
      for (let k = Math.floor(y0 / band) - 2; (k - 1) * band < y1; k++)
        for (let gx = Math.floor(x0 / 26) - 1; gx * 26 < x1; gx++) {
          const h = hash(gx, k, 150)
          if (h < 0.34) {
            const cx = gx * 26 + hash(gx, k, 151) * 10
            for (let m = 0; m < 3; m++) {
              const x = cx + m * 3.2
              const ya = lineY(k, x) + 1.5
              const yb = lineY(k + 1, x + 6) - 1.2
              if (yb - ya < 3) continue
              cross.moveTo(x, ya)
              cross.quadraticCurveTo(x + 2, ya + (yb - ya) * 0.6, x + 6, yb)
            }
          } else if (h > 0.8) {
            const cx = gx * 26 + 4 + hash(gx, k, 152) * 16
            const cy = (lineY(k, cx) + lineY(k + 1, cx)) / 2
            const n = 3 + Math.floor(hash(gx, k, 153) * 3)
            for (let m = 0; m < n; m++) {
              const px = cx + (hash(gx, k, 154 + m) - 0.5) * 9
              const py = cy + (hash(gx, k, 160 + m) - 0.5) * 4
              const rx = 0.8 + hash(gx, k, 166 + m) * 1.3
              const ry = rx * 0.75
              pit.moveTo(px + rx, py)
              pit.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2)
              lip.moveTo(px - rx * 0.8, py + ry * 0.7)
              lip.quadraticCurveTo(px, py + ry * 1.6, px + rx * 0.8, py + ry * 0.7)
            }
          }
        }
      c.lineWidth = 0.45
      c.strokeStyle = 'rgba(70,40,30,0.16)'
      c.stroke(cross)
      c.fillStyle = 'rgba(60,34,36,0.34)'
      c.fill(pit)
      c.lineWidth = 0.5
      c.strokeStyle = 'rgba(255,238,206,0.38)'
      c.stroke(lip)
    }
    // fırça izi: tabaka boyunca uzanan kısa, geniş, soluk darbeler (açık ve koyu)
    const dabL = new Path2D()
    const dabD = new Path2D()
    for (let gx = Math.floor(x0 / 11) - 1; gx * 11 < x1; gx++)
      for (let gy = Math.floor(y0 / 5) - 1; gy * 5 < y1; gy++) {
        const h = hash(gx, gy, 14)
        if (h > 0.26) continue
        const px = gx * 11 + hash(gx, gy, 15) * 8
        const py = gy * 5 + hash(gx, gy, 16) * 3
        const len = 5 + hash(gx, gy, 17) * 9
        const p = h < 0.12 ? dabL : dabD
        p.moveTo(px, py)
        p.quadraticCurveTo(px + len * 0.5, py + (hash(gx, gy, 18) - 0.5) * 1.6, px + len, py + Math.sin((px + len) * 0.045) * 0.8)
      }
    c.lineWidth = 2
    c.strokeStyle = 'rgba(255,232,190,0.08)'
    c.stroke(dabL)
    c.strokeStyle = 'rgba(40,24,30,0.08)'
    c.stroke(dabD)

    // kömür damarı: kırık yüzler (açık kurşuni eşkenar dörtgen) ve tek tük beyaz parıltı
    if (seams.length) {
      const facet = new Path2D()
      const glint = new Path2D()
      for (const k of seams)
        for (let gx = Math.floor(xa / 9); gx * 9 < xb; gx++) {
          if (hash(gx, k, 32) > 0.42) continue
          const px = gx * 9 + hash(gx, k, 33) * 6
          const top = lineY(k, px)
          const py = top + (lineY(k + 1, px) - top) * (0.3 + hash(gx, k, 34) * 0.4)
          const r = 0.9 + hash(gx, k, 35) * 1.1
          facet.moveTo(px, py - r)
          facet.lineTo(px + r * 0.9, py)
          facet.lineTo(px, py + r * 0.7)
          facet.lineTo(px - r * 0.9, py)
          facet.closePath()
          if (hash(gx, k, 36) < 0.35) {
            glint.moveTo(px - r * 0.4, py - r * 0.2)
            glint.lineTo(px + r * 0.1, py - r * 0.55)
          }
        }
      c.fillStyle = mix(s.tileLight, '#9aa4c0', 0.45)
      c.fill(facet)
      c.strokeStyle = 'rgba(14,12,18,0.55)'
      c.lineWidth = 0.4
      c.stroke(facet)
      c.strokeStyle = 'rgba(255,255,255,0.85)'
      c.lineWidth = 0.55
      c.stroke(glint)
    }

    // tüfte oyuklar (üstü gölgeli, alt dudağı ışıklı), toprakta çakıllar (üstü ışıklı, mürekkep hatlı)
    const body = new Path2D()
    const rim = new Path2D()
    const spark = new Path2D()
    for (let gx = Math.floor(x0 / 14) - 1; gx * 14 < x1; gx++)
      for (let gy = Math.floor(y0 / 14) - 1; gy * 14 < y1; gy++) {
        const r = hash(gx, gy, 21)
        if (r > (mat === 'earth' ? 0.26 : mat === 'coal' || mat === 'canyon' || mat === 'sand' ? 0.1 : 0.2)) continue
        const px = gx * 14 + hash(gx, gy, 22) * 11
        const py = gy * 14 + hash(gx, gy, 23) * 11
        const big = hash(gx, gy, 24)
        if (mat !== 'earth') {
          const rx = 1.5 + big * 2.6
          const ry = 0.7 + big * 0.9
          body.moveTo(px + rx, py)
          body.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2)
          rim.moveTo(px - rx * 0.8, py + ry * 0.75)
          rim.quadraticCurveTo(px, py + ry * 1.7, px + rx * 0.85, py + ry * 0.7)
        } else {
          const rx = 1 + big * 1.7
          const ry = rx * (0.62 + hash(gx, gy, 20) * 0.2)
          body.moveTo(px + rx, py)
          body.ellipse(px, py, rx, ry, (hash(gx, gy, 19) - 0.5) * 0.8, 0, Math.PI * 2)
          spark.moveTo(px - rx * 0.5, py - ry * 0.35)
          spark.lineTo(px + rx * 0.1, py - ry * 0.5)
        }
      }
    if (mat !== 'earth') {
      c.fillStyle = 'rgba(40,22,40,0.36)'
      c.fill(body)
      c.strokeStyle = 'rgba(255,240,212,0.3)'
      c.lineWidth = 0.55
      c.stroke(rim)
    } else {
      c.fillStyle = mix(s.tileLight, '#ffffff', 0.1)
      c.fill(body)
      c.strokeStyle = 'rgba(30,16,36,0.5)'
      c.lineWidth = 0.5
      c.stroke(body)
      c.strokeStyle = 'rgba(255,250,235,0.55)'
      c.stroke(spark)
    }
  }

  /**
   * Üst örtü: taş silme (derzli kapak taşları), çimen (sarkan yumuşak saçak, tutamlar, tek tük çiçek) ya da kar (yumuşak
   * loblarla sarkan örtü). Altında tek kademe temas gölgesi, üstünde yürünen kenarı okutan parlak çizgi. Alt kenar dünyadaki
   * konumdan türer (mutlak kafes): koşu hangi hücrede kesilirse kesilsin aynıdır. ra, rb: uçlardaki yenmiş köşe yarıçapı.
   */
  private cap(c: Ctx, cap: Cap, kind: number, a: number, b: number, ty: number, ra: number, rb: number, s: Pal) {
    const x0 = a * T
    const x1 = (b + 1) * T
    const y = ty * T
    // örtünün zarları şehre göre kayar: aynı satırda aynı çiçek her şehirde aynı yere düşmesin
    const hy = ty + this.seed[1]
    if (kind === ICE) {
      // kırağı: üst kenarda yumuşak beyaz şerit, altında serin gölge; tek tük kırağı benekleri
      c.fillStyle = 'rgba(244,250,255,0.55)'
      c.beginPath()
      c.moveTo(x0, y)
      c.lineTo(x1, y)
      wline(c, x1, y + 2.2, x0, y + 2.2, 0.6, 46, true)
      c.closePath()
      c.fill()
      c.strokeStyle = 'rgba(96,140,196,0.35)'
      c.lineWidth = 0.6
      c.beginPath()
      wline(c, x0 + 0.5, y + 2.6, x1 - 0.5, y + 2.6, 0.6, 46)
      c.stroke()
      c.strokeStyle = 'rgba(255,255,255,0.95)'
      c.lineWidth = 1.1
      c.beginPath()
      wline(c, x0 + 0.5, y + 0.9, x1 - 0.5, y + 0.9, 0.25, 41)
      c.stroke()
      c.fillStyle = '#ffffff'
      c.beginPath()
      for (let k = Math.floor(x0 / 5); k * 5 < x1; k++) {
        if (hash(k, hy, 215) > 0.35) continue
        const fx = k * 5 + hash(k, hy, 216) * 4
        if (fx < x0 + 1 || fx > x1 - 1) continue
        c.moveTo(fx + 0.4, y + 1.6)
        c.arc(fx, y + 1.6, 0.4, 0, Math.PI * 2)
      }
      c.fill()
      return
    }
    if (cap === 'merlon') {
      this.merlons(c, x0, x1, y, s)
      cap = 'stone'
    }
    if (cap === 'cini') {
      this.cini(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'calcada') {
      this.calcada(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'pflaster') {
      this.pflaster(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'zsolnay') {
      this.zsolnay(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'dancheong') {
      seulDancheong(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'tamagaki') {
      kyotoTamagaki(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'rivet') {
      chicagoGirder(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'jade') {
      hongkongJade(c, x0, x1, y)
      cap = 'stone'
    }
    // desert and salt: no moss grows in the joints of the kerb
    const barren = cap === 'geo' || cap === 'salt'
    if (cap === 'geo') {
      nazcaLine(c, x0, x1, y, hy)
      cap = 'stone'
    }
    if (cap === 'salt') {
      uyuniCrust(c, x0, x1, y, hy)
      cap = 'stone'
    }
    if (cap === 'aguayo') {
      uyuniRunner(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'dune') {
      duneCap(c, x0, x1, y, s)
      cap = 'stone'
    }
    if (cap === 'mud') {
      bakuCrust(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'brass') {
      houstonBrass(c, x0, x1, y)
      cap = 'stone'
    }
    if (cap === 'thunder') {
      sianThunder(c, x0, x1, y)
      cap = 'stone'
    }
    const sakura = cap === 'sakura'
    if (sakura) cap = 'stone'
    const color = cap === 'snow' ? '#eef5fc' : cap === 'dry' ? mix(DRY, s.tileTop, 0.18) : s.tileTop
    const grassy = cap === 'grass' || cap === 'dry'
    // örtünün kalınlığı (x'e göre): taşta düz; çimende yuvarlak öbekler, yer yer sarkan tutam; karda yumuşak, iri sarkmalar
    const thick = (x: number): number => {
      if (cap === 'stone') return 3 + (lnoise(x / 5, hy, 42) - 0.5) * 0.5
      if (cap === 'snow') {
        // yumuşak, iri sarkmalar; yer yer kenardan taşan ağır bir lob
        const u = x / 8.5 + hash(hy, 9, 40)
        const k = Math.floor(u)
        const f = u - k
        const heavy = hash(k, hy, 47) < 0.22 ? Math.sin(f * Math.PI) ** 2 * (1.6 + hash(k, hy, 46) * 1.4) : 0
        return (3.3 + snoise(x / 6.5, hy, 42) * 2.7 + snoise(x / 2.7, hy, 48) * 0.9 + heavy) * this.capK
      }
      const u = x / 5.6 + hash(hy, 9, 40)
      const k = Math.floor(u)
      const f = u - k
      const d = hash(k, hy, 48)
      return (1.9 + Math.sqrt(4 * f * (1 - f)) * (1.3 + hash(k, hy, 42) * 1.9 + (d < 0.05 ? 3.4 : d < 0.18 ? 1.8 : 0)) + snoise(x / 9, hy, 49) * 0.8) * this.capK
    }
    const STEP = 1.15
    const xs: number[] = [x0]
    for (let k = Math.floor(x0 / STEP) + 1; k * STEP < x1; k++) xs.push(k * STEP)
    xs.push(x1)
    const ys = xs.map(thick)
    /** alt kenar, sağdan sola: örneklerin ortalarından geçen yumuşak eğri */
    const under = (p: Pen, dy: number) => {
      const n = xs.length - 1
      p.lineTo(xs[n], y + ys[n] + dy)
      for (let i = n - 1; i > 0; i--) p.quadraticCurveTo(xs[i], y + ys[i] + dy, (xs[i] + xs[i - 1]) / 2, y + (ys[i] + ys[i - 1]) / 2 + dy)
      p.lineTo(xs[0], y + ys[0] + dy)
    }
    const outline = (dy: number) => {
      c.beginPath()
      c.moveTo(x0 + ra, y)
      c.lineTo(x1 - rb, y)
      if (rb) c.quadraticCurveTo(x1, y, x1, y + rb)
      under(c, dy)
      if (ra) {
        c.lineTo(x0, y + ra)
        c.quadraticCurveTo(x0, y, x0 + ra, y)
      }
      c.closePath()
    }
    // güneş alan üst sıra: örtünün altında, yüzeyden bir karo derine sönen ılık ışık
    const sun = c.createLinearGradient(0, y, 0, y + T)
    sun.addColorStop(0, cap === 'snow' ? 'rgba(220,236,255,0.16)' : 'rgba(255,214,160,0.2)')
    sun.addColorStop(1, 'rgba(255,214,160,0)')
    c.fillStyle = sun
    // duvara dayanan uçta ışık birden kesilmez, iç köşenin gölgesine doğru söner (dikine ek yeri kalmaz)
    const wallL = this.solid(a - 1, ty - 1)
    const wallR = this.solid(b + 1, ty - 1)
    const sa = wallL ? x0 + 6 : x0 + ra * 0.5
    const sb = wallR ? x1 - 6 : x1 - rb * 0.5
    c.fillRect(sa, y, sb - sa, T)
    for (let k = 0; k < 3; k++) {
      c.globalAlpha = 0.72 - k * 0.24
      if (wallL) c.fillRect(sa - 2 * (k + 1), y, 2, T)
      if (wallR) c.fillRect(sb + 2 * k, y, 2, T)
    }
    c.globalAlpha = 1
    // temas gölgesi: örtünün biçimi, aşağıda iki soluk kat (yumuşak ortam gölgesi)
    const shadowTint = cap === 'snow' ? '52,70,112' : '30,20,34'
    c.fillStyle = `rgba(${shadowTint},0.14)`
    outline(cap === 'stone' ? 2.6 : 3.2)
    c.fill()
    c.fillStyle = `rgba(${shadowTint},0.2)`
    outline(cap === 'stone' ? 1.2 : 1.5)
    c.fill()
    const body = cap === 'grass' ? mix(color, '#2e5a2c', 0.24) : cap === 'dry' ? mix(color, '#7a5428', 0.14) : color
    c.fillStyle = body
    outline(0)
    c.fill()
    // sarkma: açık uçta örtü kenardan taşar, yan yüze yumuşak bir lobla iner (karda iri, otta ince)
    if (cap !== 'stone') {
      const lobe = new Path2D()
      for (const [on, xe, dir, k] of [[ra > 0, x0, 1, a], [rb > 0, x1, -1, b]] as const) {
        if (!on) continue
        const len = (cap === 'snow' ? 3.5 : 2) + hash(k, hy, 125 + dir) * (cap === 'snow' ? 3.5 : 3)
        const wd = cap === 'snow' ? 3 : 2
        lobe.moveTo(xe + dir * (wd + 2.5), y + 0.8)
        lobe.lineTo(xe - dir * 0.6, y + 1.2)
        lobe.quadraticCurveTo(xe - dir * 1.3, y + 2.5 + len * 0.5, xe - dir * 0.1, y + 2.5 + len)
        lobe.quadraticCurveTo(xe + dir * wd * 0.8, y + 2.5 + len * 0.9, xe + dir * wd, y + 3.2)
        lobe.closePath()
      }
      c.fillStyle = `rgba(${shadowTint},0.18)`
      c.save()
      c.translate(0.5, 1.1)
      c.fill(lobe)
      c.restore()
      c.fillStyle = body
      c.fill(lobe)
    }
    // sarmaşık: çimenli örtünün açık ucundan yan yüze inen ince dal, iki yanında küçük yapraklar (taşın içinde kalır)
    if (cap === 'grass') {
      const stem = new Path2D()
      const leafD = new Path2D()
      const leafL = new Path2D()
      for (const [on, xe, dir, k] of [[ra > 0, x0, 1, a], [rb > 0, x1, -1, b]] as const) {
        if (!on || hash(k, hy, 222 + dir) > 0.42) continue
        const len = 8 + hash(k, hy, 224 + dir) * 14
        const vx = xe + dir * (2 + hash(k, hy, 226 + dir) * 1.6)
        const sway = (t: number) => Math.sin(t * 0.55 + k) * 0.9
        stem.moveTo(vx, y + 2)
        for (let t = 3; t <= len; t += 3) stem.lineTo(vx + sway(t), y + 2 + t)
        for (let t = 2.5, m = 0; t <= len; t += 2.6 + hash(k + m, hy, 228) * 1.6, m++) {
          const side = m % 2 ? -1 : 1
          const lx = vx + sway(t) + side * 1.3
          const ly = y + 2 + t
          const p = hash(k + m, hy, 229) < 0.4 ? leafL : leafD
          p.moveTo(lx + 1.5, ly)
          p.ellipse(lx, ly, 1.5, 0.85, side * 0.7, 0, Math.PI * 2)
        }
      }
      c.strokeStyle = mix(body, '#16301a', 0.55)
      c.lineWidth = 0.55
      c.stroke(stem)
      c.fillStyle = mix(body, '#1e3a1a', 0.25)
      c.fill(leafD)
      c.fillStyle = mix(body, '#d8f090', 0.25)
      c.fill(leafL)
    }
    // hacim: örtünün alt yarısı gölgeye döner (iki kademe boya; karda mavi, otta koyu yeşil, taşta serin)
    c.beginPath()
    c.moveTo(xs[0], y + ys[0] * 0.48)
    for (let i = 1; i < xs.length; i++) c.lineTo(xs[i], y + ys[i] * 0.48 + 0.4)
    under(c, 0)
    c.closePath()
    c.fillStyle = cap === 'snow' ? 'rgba(150,178,226,0.34)' : cap === 'stone' ? 'rgba(40,32,66,0.12)' : mix(body, s.tileDark, 0.3, '#24304a', 0.1)
    if (grassy) c.globalAlpha = 0.5
    c.fill()
    c.globalAlpha = 1
    // örtünün gölgede kalan alt yüzü: serin, yumuşak (siyah hat yok)
    c.strokeStyle = cap === 'snow' ? 'rgba(140,168,210,0.8)' : mix(body, s.tileDark, grassy ? 0.45 : 0.38, '#2a3a6a', 0.12)
    c.lineWidth = cap === 'snow' ? 1.5 : 1.3
    c.beginPath()
    c.moveTo(xs[xs.length - 1], y + ys[ys.length - 1] - 0.7)
    under(c, -0.7)
    c.stroke()
    // üst yüz ılık ışıkta: yürünen kenarın hemen altında açık bant
    c.fillStyle = cap === 'snow' ? 'rgba(255,255,255,0.9)' : mix(body, '#fff2c4', grassy ? 0.32 : 0.4)
    c.globalAlpha = 0.75
    c.beginPath()
    c.moveTo(x0 + ra, y)
    c.lineTo(x1 - rb, y)
    wline(c, x1 - rb - 0.4, y + 1.5, x0 + ra + 0.4, y + 1.5, 0.35, 45, true)
    c.closePath()
    c.fill()
    c.globalAlpha = 1
    if (cap === 'stone') {
      // kapak taşlarının derzi: yumuşak koyu çizgi, sağında ince ışık
      const joint = new Path2D()
      const shine = new Path2D()
      const weed = new Path2D()
      for (let k = Math.floor(x0 / 11); k * 11 < x1; k++) {
        if (hash(k, hy, 45) < 0.22) continue
        const jx = k * 11 + hash(k, hy, 46) * 6
        if (jx < x0 + 2.5 || jx > x1 - 2.5) continue
        joint.moveTo(jx, y + 0.9)
        joint.lineTo(jx + (hash(k, hy, 47) - 0.5) * 0.8, y + 2.9)
        shine.moveTo(jx + 0.6, y + 1.1)
        shine.lineTo(jx + 0.6, y + 2.3)
        // derzden çıkan tek tük ot: üç kısa, yana yatık yaprak (diken gibi dik ve sivri değil)
        if (hash(k, hy, 226) < 0.13) {
          for (let m = -1; m <= 1; m++) {
            const tip = 1.5 + hash(k + m, hy, 227) * 1.3
            weed.moveTo(jx + m * 0.5 - 0.45, y + 0.9)
            weed.quadraticCurveTo(jx + m * 0.9, y - tip * 0.5, jx + m * 1.7, y - tip)
            weed.quadraticCurveTo(jx + m * 0.9 + 0.4, y - tip * 0.3, jx + m * 0.5 + 0.45, y + 0.9)
            weed.closePath()
          }
        }
      }
      c.fillStyle = mix('#6f8a40', s.tileTop, 0.3, s.tileDark, 0.15)
      c.fill(weed)
      c.strokeStyle = 'rgba(40,24,28,0.3)'
      c.lineWidth = 0.6
      c.stroke(joint)
      c.strokeStyle = 'rgba(255,248,230,0.35)'
      c.lineWidth = 0.45
      c.stroke(shine)
    }
    // dış köşede kenar ışığı: sol üst köşe güneşi tam alır (ılık), sağ üst köşe gökten soluk serin ışık
    if (ra || rb) {
      c.lineWidth = 0.8
      if (ra) {
        c.strokeStyle = cap === 'snow' ? 'rgba(255,255,255,0.95)' : 'rgba(255,240,204,0.75)'
        c.beginPath()
        c.moveTo(x0 + 0.5, y + ra + 2.6)
        c.quadraticCurveTo(x0 + 0.5, y + 0.5, x0 + ra + 3, y + 0.5)
        c.stroke()
      }
      if (rb) {
        c.strokeStyle = 'rgba(214,228,255,0.4)'
        c.beginPath()
        c.moveTo(x1 - rb - 2.5, y + 0.6)
        c.quadraticCurveTo(x1 - 0.6, y + 0.6, x1 - 0.6, y + rb + 2)
        c.stroke()
      }
    }
    // yürünen kenar: ince, ılık parıltı (basılacak yer her zaman okunur)
    c.strokeStyle = cap === 'snow' ? '#ffffff' : cap === 'grass' ? mix(color, '#f6ffc0', 0.55) : mix(color, '#fff6e0', 0.6)
    c.lineWidth = 0.7
    c.beginPath()
    wline(c, x0 + 0.8 + ra * 0.5, y + 0.6, x1 - 0.8 - rb * 0.5, y + 0.6, 0.2, 43)
    c.stroke()
    if (kind === WET) {
      // ıslak taş: örtünün üstünde su tabakası ve parıltılar (kaygan olduğu okunmalı)
      // koyu turkuaz su tabakası, altında ince koyu kenar: beyaz travertende (Denizli) ve açık taşta da seçilsin
      c.fillStyle = 'rgba(40,150,190,0.78)'
      c.fillRect(x0, y + 0.5, x1 - x0, 2.4)
      c.fillStyle = 'rgba(20,80,110,0.45)'
      c.fillRect(x0, y + 2.9, x1 - x0, 0.6)
      c.strokeStyle = 'rgba(255,255,255,0.85)'
      c.lineWidth = 0.7
      c.beginPath()
      for (let tx = a; tx <= b; tx++) {
        const o = hash(tx, hy, 71) * 7
        c.moveTo(tx * T + 1.5 + o, y + 1.3)
        c.lineTo(tx * T + 6.5 + o, y + 1.3)
      }
      c.stroke()
      return
    }
    // küçük ayrıntı: çakıl, yosun lekesi, kuru yaprak (yüzeye oturur, toplanan bir şeyle karışmayacak kadar küçük ve soluk)
    const pebble = new Path2D()
    const pebbleLit = new Path2D()
    const moss = new Path2D()
    const leafs: Path2D[] = [new Path2D(), new Path2D(), new Path2D()]
    for (let tx = a; tx <= b; tx++) {
      const x = tx * T
      const r = hash(tx, hy, 74)
      const px = x + 2.5 + hash(tx, hy, 75) * 11
      if (cap === 'stone' && r < 0.22) {
        const rx = 0.9 + hash(tx, hy, 76) * 1.1
        const ry = rx * 0.62
        pebble.moveTo(px + rx, y + 2.6)
        pebble.ellipse(px, y + 2.6, rx, ry, 0, 0, Math.PI * 2)
        pebbleLit.moveTo(px - rx * 0.1, y + 2.6 - ry * 0.35)
        pebbleLit.ellipse(px - rx * 0.35, y + 2.6 - ry * 0.35, rx * 0.4, ry * 0.32, 0, 0, Math.PI * 2)
      } else if (cap === 'stone' && !barren && r < 0.36) {
        const rx = 1.6 + hash(tx, hy, 76) * 2
        moss.moveTo(px + rx, y + 2.2)
        moss.ellipse(px, y + 2.2, rx, 0.9, 0, 0, Math.PI * 2)
      } else if (grassy && r < 0.14) {
        const ang = (hash(tx, hy, 77) - 0.5) * 1.6
        const l = leafs[Math.floor(hash(tx, hy, 78) * 3)]
        l.moveTo(px + Math.cos(ang) * 1.5, y + 1 + Math.sin(ang) * 1.5)
        l.ellipse(px, y + 1, 1.5, 0.7, ang, 0, Math.PI * 2)
      }
    }
    c.fillStyle = mix(s.tileDark, s.tile, 0.45)
    c.fill(pebble)
    c.fillStyle = 'rgba(255,240,214,0.5)'
    c.fill(pebbleLit)
    c.fillStyle = 'rgba(92,120,56,0.42)'
    c.fill(moss)
    const LEAF = ['#c9732e', '#a8502a', '#d8a63c']
    for (let k = 0; k < 3; k++) {
      c.fillStyle = LEAF[k]
      c.fill(leafs[k])
    }
    if (sakura) tokyoSakura(c, x0 + ra * 0.5, x1 - rb * 0.5, y, hy)
    if (grassy) {
      const dry = cap === 'dry'
      // çimen: kenardan sarkan tutamlar (koyu, sivrilen), üstte alçak, yana yatık yaprak öbekleri (dipte koyu, uçta ışık).
      // Dik, sivri ve açık renkli çizgiler uzaktan diken gibi okunuyordu: tutamlar yana yatar, kısa kalır, yeşile çalar.
      const hang = new Path2D()
      for (let k = Math.floor(x0 / 3.2); k * 3.2 < x1; k++) {
        const h = hash(k, hy, 55)
        if (h > 0.6) continue
        const x = k * 3.2 + hash(k, hy, 56) * 1.6
        if (x < x0 + 1.2 || x > x1 - 1.2) continue
        const base = y + thick(x) - 0.8
        // tek tük uzun sarkan tutam: kenar düz bir saçak gibi değil, yer yer dökülen ot gibi dursun
        const len = 1.6 + h * 5.4 + (hash(k, hy, 58) < 0.1 ? 3.5 : 0)
        const lean = (hash(k, hy, 57) - 0.5) * 1.6
        hang.moveTo(x - 1.1, base)
        hang.quadraticCurveTo(x - 0.4 + lean * 0.3, base + len * 0.6, x + lean, base + len)
        hang.quadraticCurveTo(x + 0.5 + lean * 0.3, base + len * 0.5, x + 1.1, base)
        hang.closePath()
      }
      c.fillStyle = mix(body, s.tileDark, 0.32, dry ? '#4a2e14' : '#22401e', 0.2)
      c.fill(hang)
      // tümsekler: üst kenarda alçak, yumuşak ot yastıkları (siluet düz bir çizgi olmasın; yürünen çizgiyi ~1 pikselden çok aşmaz)
      const mound = new Path2D()
      const moundLit = new Path2D()
      for (let k = Math.floor(x0 / 9); k * 9 < x1; k++) {
        if (hash(k, hy, 230) > 0.55) continue
        const mx = k * 9 + hash(k, hy, 231) * 5
        const rw = 3 + hash(k, hy, 232) * 3.6
        if (mx - rw < x0 + 1.5 || mx + rw > x1 - 1.5) continue
        const up = 1.5 + hash(k, hy, 233) * 1.3
        mound.moveTo(mx - rw, y + 0.9)
        mound.quadraticCurveTo(mx - rw * 0.15, y + 0.9 - up * 2, mx + rw, y + 0.9)
        mound.closePath()
        moundLit.moveTo(mx - rw * 0.7, y + 0.5 - up * 0.42)
        moundLit.quadraticCurveTo(mx - rw * 0.2, y + 0.75 - up, mx + rw * 0.3, y + 0.55 - up * 0.6)
      }
      c.fillStyle = body
      c.fill(mound)
      c.strokeStyle = mix(body, dry ? '#fff0b8' : '#e8f4a0', 0.4)
      c.lineWidth = 0.55
      c.stroke(moundLit)
      const dark = new Path2D()
      const light = new Path2D()
      const mid = new Path2D()
      const stalk = new Path2D()
      const heart = new Path2D()
      const ear = new Path2D()
      const clover = new Path2D()
      const petals: Record<string, Path2D> = {}
      for (let k = Math.floor(x0 / 4); k * 4 < x1; k++) {
        const r = hash(k, hy, 44)
        const x = k * 4 + hash(k, hy, 50) * 2.4
        if (x < x0 + 2 || x > x1 - 2) continue
        if (r >= 0.3) {
          // öbekler düzensiz: çoğu alçak, tek tük gür ve uzun öbek (siluet canlı dursun)
          const tall = r > 0.9
          const hgt = (1.4 + (r - 0.3) * 3.6) * (dry ? 1.3 : 1) * (tall ? 1.35 : 1)
          const n = tall ? 5 : r > 0.75 ? 4 : 3
          for (let m = 0; m < n; m++) {
            const dx = (m - (n - 1) / 2) * 0.95
            const lean = dx * 2 + (hash(k, hy, 51 + m) - 0.5) * 1.4
            const tip = hgt * (m === 1 ? 1 : 0.62 + hash(k, hy, 60 + m) * 0.25)
            const p = m === 1 || m === 3 ? light : m === 4 || hash(k, hy, 70 + m) < 0.3 ? mid : dark
            p.moveTo(x + dx - 0.6, y + 1.2)
            p.quadraticCurveTo(x + dx + lean * 0.25, y - tip * 0.6, x + dx + lean, y - tip)
            p.quadraticCurveTo(x + dx + lean * 0.35 + 0.4, y - tip * 0.4, x + dx + 0.6, y + 1.2)
            p.closePath()
          }
        } else if (r < (dry ? 0.03 : 0.07)) {
          // çiçek: ince sap, beş taç yaprak, koyu göbek (kuru otta soluk papatya); yanında bazen bir ikincisi, daha kısa
          const hue = dry ? '#fff3dc' : ['#fff3dc', '#ffd866', '#f4a8bc', '#c8b4f0'][Math.floor(hash(k, hy, 54) * 4)]
          for (let m = 0; m < (hash(k, hy, 234) < 0.4 ? 2 : 1); m++) {
            const fx = x + m * 2.3
            const fy = y - 2.2 + m * 0.9
            stalk.moveTo(fx - 0.2, y + 0.6)
            stalk.quadraticCurveTo(fx - 0.3, y - 0.8, fx, fy)
            const petal = petals[hue] ?? (petals[hue] = new Path2D())
            for (let q = 0; q < 5; q++) {
              const ang = (q / 5) * Math.PI * 2 + k
              petal.moveTo(fx + Math.cos(ang) * 0.62 + 0.48, fy + Math.sin(ang) * 0.62)
              petal.arc(fx + Math.cos(ang) * 0.62, fy + Math.sin(ang) * 0.62, 0.48, 0, Math.PI * 2)
            }
            heart.moveTo(fx + 0.36, fy)
            heart.arc(fx, fy, 0.36, 0, Math.PI * 2)
          }
        } else if (r < 0.14 && dry) {
          // başak: yana eğilen ince sap, ucunda dolgun tane
          const lean = (hash(k, hy, 235) - 0.5) * 3.4
          const top = 3.4 + hash(k, hy, 236) * 1.6
          stalk.moveTo(x, y + 0.6)
          stalk.quadraticCurveTo(x + lean * 0.2, y - top * 0.6, x + lean, y - top)
          const ang = Math.atan2(-top * 0.4, lean * 0.8)
          ear.moveTo(x + lean + Math.cos(ang) * 1.5, y - top + Math.sin(ang) * 1.5)
          ear.ellipse(x + lean, y - top, 1.5, 0.6, ang, 0, Math.PI * 2)
        } else if (r < 0.13) {
          // yonca: yere yakın, yuvarlak üç yaprak
          for (let q = 0; q < 3; q++) {
            const ang = -Math.PI / 2 + (q - 1) * 1.15
            clover.moveTo(x + Math.cos(ang) * 0.9 + 0.75, y - 0.5 + Math.sin(ang) * 0.9)
            clover.arc(x + Math.cos(ang) * 0.9, y - 0.5 + Math.sin(ang) * 0.9, 0.75, 0, Math.PI * 2)
          }
        }
      }
      c.fillStyle = mix(body, dry ? '#5a3a16' : '#1e3a1a', 0.3)
      c.fill(dark)
      c.fillStyle = mix(body, dry ? '#e8c070' : '#8cb850', 0.22)
      c.fill(mid)
      c.fillStyle = mix(body, dry ? '#fff0b8' : '#e8f4a0', dry ? 0.42 : 0.3)
      c.fill(light)
      c.fillStyle = mix(body, '#bfe07a', 0.3)
      c.fill(clover)
      c.strokeStyle = mix(color, dry ? '#4a3014' : '#1e3a1a', 0.5)
      c.lineWidth = 0.5
      c.stroke(stalk)
      c.fillStyle = mix(DRY, '#fff0c0', 0.4)
      c.fill(ear)
      for (const hue in petals) {
        c.fillStyle = hue
        c.fill(petals[hue])
      }
      c.fillStyle = 'rgba(150,84,30,0.85)'
      c.fill(heart)
    } else if (cap === 'snow') {
      // kar: ışıkta tek tük parıltı
      const glit = new Path2D()
      for (let k = Math.floor(x0 / 6); k * 6 < x1; k++) {
        if (hash(k, hy, 58) > 0.3) continue
        const gx = k * 6 + hash(k, hy, 59) * 4
        if (gx < x0 + 1 || gx > x1 - 1) continue
        glit.moveTo(gx + 0.45, y + 2.2)
        glit.arc(gx, y + 2.2, 0.45, 0, Math.PI * 2)
      }
      // savrulmuş kar: üst kenarda alçak, yumuşak tümsekler (altı serin gölge); yürünen çizgiyi bir pikselden çok aşmaz
      const drift = new Path2D()
      const driftShade = new Path2D()
      for (let k = Math.floor(x0 / 11); k * 11 < x1; k++) {
        if (hash(k, hy, 217) > 0.3) continue
        const dx = k * 11 + hash(k, hy, 218) * 6
        const rw = 2.5 + hash(k, hy, 219) * 3
        if (dx - rw < x0 + 1.5 || dx + rw > x1 - 1.5) continue
        drift.moveTo(dx - rw, y + 0.8)
        drift.quadraticCurveTo(dx, y - 1.4, dx + rw, y + 0.8)
        drift.closePath()
        driftShade.moveTo(dx - rw * 0.2, y + 0.9)
        driftShade.quadraticCurveTo(dx + rw * 0.6, y + 0.1, dx + rw, y + 0.9)
      }
      // kardan baş veren kuru ot: seyrek, kısa, yana yatık iki üç yaprak (bembeyaz şeridi kırar)
      const poke = new Path2D()
      for (let k = Math.floor(x0 / 13); k * 13 < x1; k++) {
        if (hash(k, hy, 237) > 0.24) continue
        const px = k * 13 + hash(k, hy, 238) * 9
        if (px < x0 + 3 || px > x1 - 3) continue
        for (let m = -1; m <= 1; m++) {
          if (m === 0 && hash(k, hy, 239) < 0.5) continue
          const tip = 1.6 + hash(k + m, hy, 240) * 1.6
          poke.moveTo(px + m * 0.5 - 0.4, y + 1.1)
          poke.quadraticCurveTo(px + m, y - tip * 0.5, px + m * 2, y - tip)
          poke.quadraticCurveTo(px + m + 0.4, y - tip * 0.3, px + m * 0.5 + 0.4, y + 1.1)
          poke.closePath()
        }
      }
      c.fillStyle = mix('#b89c58', s.tileDark, 0.22)
      c.fill(poke)
      c.fillStyle = '#f6faff'
      c.fill(drift)
      c.strokeStyle = 'rgba(150,178,226,0.5)'
      c.lineWidth = 0.5
      c.stroke(driftShade)
      c.fillStyle = 'rgba(255,255,255,0.95)'
      c.fill(glit)
    }
  }

  /**
   * Burç dişleri: taş silmenin hemen altında, mutlak kafese oturan sıra; dişler (açık, sol kenarı ışıklı) ve aralarındaki
   * mazgallar (koyu oyuk, içinde sağ yanı ışık alan tek kademe). Yürünen yüz düzdür: çizim örtünün altında kalır.
   */
  /**
   * Kütahya çinisi: taş silmenin hemen altında kare çini şeridi. Beyaz sır zemin, kobalt ve firuze sırayla, ortada kırmızı
   * lale beneği; sol üst köşede sır parıltısı. Kareler mutlak kafeste: koşu hangi hücrede kesilirse kesilsin aynı.
   */
  private cini(c: Ctx, x0: number, x1: number, y: number) {
    const P = 6
    const top = y + 3.2
    const h = 5.6
    const a = x0 + 1.5
    const b = x1 - 1.5
    if (b - a < 3) return
    c.fillStyle = '#f2ede0'
    c.fillRect(a, top, b - a, h)
    const cob = new Path2D()
    const tur = new Path2D()
    const dot = new Path2D()
    const glint = new Path2D()
    for (let k = Math.floor(a / P); k * P < b; k++) {
      const ka = Math.max(a, k * P + 0.7)
      const kb = Math.min(b, k * P + P - 0.7)
      if (kb - ka < 1.2) continue
      ;(k % 2 ? cob : tur).rect(ka, top + 0.7, kb - ka, h - 1.4)
      const cx = k * P + P / 2
      if (cx > a + 1 && cx < b - 1) {
        dot.ellipse(cx, top + h / 2, 1, 1.25, 0, 0, Math.PI * 2)
        glint.rect(ka + 0.4, top + 1, 1, 0.7)
      }
    }
    c.fillStyle = '#2f6fb4'
    c.fill(cob)
    c.fillStyle = '#3aa6b4'
    c.fill(tur)
    c.fillStyle = '#d4462e'
    c.fill(dot)
    c.fillStyle = 'rgba(255,255,255,0.7)'
    c.fill(glint)
    // şeridin altında ince koyu derz: taşa oturmuş dursun
    c.strokeStyle = 'rgba(40,26,30,0.35)'
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(a, top + h + 0.3)
    c.lineTo(b, top + h + 0.3)
    c.stroke()
  }

  /** Lizbon kaldırımı (calçada portuguesa): kireçtaşı beyazı küçük küp taşlar, içinden Rossio'nun siyah bazalt dalgası geçer; desen
   *  dünya x'ine bağlı, karodan karoya kesintisiz akar */
  private calcada(c: Ctx, x0: number, x1: number, y: number) {
    const top = y + 3.2
    const h = 5.6
    const a = x0 + 1.5
    const b = x1 - 1.5
    if (b - a < 3) return
    const Q = 1.4
    c.fillStyle = '#efe8d8'
    c.fillRect(a, top, b - a, h)
    const joint = new Path2D()
    const ink = new Path2D()
    for (let k = Math.ceil(a / Q); k * Q < b - 1; k++) {
      const gx = k * Q
      for (let j = 0; j < 4; j++) if ((k + j) % 2 === 0) joint.rect(gx, top + j * Q, Q - 0.25, Q - 0.25)
      const wy = top + h / 2 + Math.sin(gx / 4.6) * 1.5 - 0.9
      ink.rect(gx, wy, Q - 0.2, 1.9)
    }
    c.fillStyle = 'rgba(176,164,140,0.35)'
    c.fill(joint)
    c.fillStyle = '#2a282c'
    c.fill(ink)
    c.strokeStyle = 'rgba(40,26,30,0.35)'
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(a, top + h + 0.3)
    c.lineTo(b, top + h + 0.3)
    c.stroke()
  }

  /** Berlin kaldırımı (Mosaikpflaster): granit küp taşlar yelpaze (Segmentbogen) yaylarıyla dizilir; taş başına konumdan türeyen ılık
   *  gri, pembe ya da serin ton, tepesinde ışık; desen dünya x'ine bağlı, karodan karoya kesintisiz akar */
  private pflaster(c: Ctx, x0: number, x1: number, y: number) {
    // every edge lies on a whole device pixel (pitch, gap, rows): a 1.25 px pitch at 2-4x scale left sub-pixel gaps that beat into a moire mesh
    const sc = this.scale
    const top = y + Math.round(3.2 * sc) / sc
    const h = Math.round(5.6 * sc) / sc
    const a = x0 + 1.5
    const b = x1 - 1.5
    if (b - a < 3) return
    const Q = Math.max(2, Math.round(1.25 * sc)) / sc
    const g = 1 / sc
    const P = Q * 7
    c.fillStyle = '#7e7870'
    c.fillRect(a, top, b - a, h)
    const tone = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]
    const lit = new Path2D()
    for (let k = Math.ceil(a / Q); k * Q < b - 1; k++) {
      const gx = k * Q
      const u = (((gx % P) + P) % P) / P
      // yay: her yelpazenin ortası yukarı kabarır, iki yayın birleştiği yerde taşlar aşağı iner
      const off = Math.round(((1 - Math.sin(u * Math.PI)) * 2.6) / Q) * Q
      for (let j = -2; j < 5; j++) {
        const sy = top + j * Q + off - Q / 2
        const y0 = Math.max(top, sy)
        const y1 = Math.min(top + h, sy + Q - g)
        if (y1 - y0 < 0.4) continue
        // sıralar dönüşümlü açık-koyu: yaylar okunsun; taş başına küçük ton sapması
        const v = hash(k, j + 7, 231)
        tone[(j & 1) === 0 ? (v < 0.75 ? 1 : 3) : v < 0.8 ? 0 : 2].rect(gx, y0, Q - g, y1 - y0)
        if (y0 === sy) lit.rect(gx, y0, Q - g, g)
      }
    }
    const COL = ['#99938a', '#c2baae', '#86807a', '#cab2a6']
    for (let i = 0; i < 4; i++) {
      c.fillStyle = COL[i]
      c.fill(tone[i])
    }
    c.fillStyle = 'rgba(255,250,240,0.45)'
    c.fill(lit)
    c.strokeStyle = 'rgba(40,30,30,0.35)'
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(a, top + h + 0.3)
    c.lineTo(b, top + h + 0.3)
    c.stroke()
  }

  /** Zsolnay çinisi (Budapeşte): krem sır zeminde altın kenarlı baklavalar, sırayla eozin yeşili ve bal altını, ortasında kiremit
   *  beneği; aralarda küçük firuze üçgenler. Kareler mutlak kafeste: koşu hangi hücrede kesilirse kesilsin aynı */
  private zsolnay(c: Ctx, x0: number, x1: number, y: number) {
    const P = 6
    const top = y + 3.2
    const h = 5.6
    const a = x0 + 1.5
    const b = x1 - 1.5
    if (b - a < 3) return
    c.fillStyle = '#f0e6cc'
    c.fillRect(a, top, b - a, h)
    const green = new Path2D()
    const gold = new Path2D()
    const dot = new Path2D()
    const tri = new Path2D()
    const glint = new Path2D()
    const cy = top + h / 2
    for (let k = Math.floor(a / P); k * P < b; k++) {
      const cx = k * P + P / 2
      if (cx - 2.6 < a || cx + 2.6 > b) continue
      const p = k % 2 ? green : gold
      p.moveTo(cx, top + 0.5)
      p.lineTo(cx + 2.6, cy)
      p.lineTo(cx, top + h - 0.5)
      p.lineTo(cx - 2.6, cy)
      p.closePath()
      dot.ellipse(cx, cy, 0.8, 0.9, 0, 0, Math.PI * 2)
      glint.rect(cx - 1.2, top + 1.6, 0.8, 0.5)
      const ex = k * P
      if (ex - 1 > a && ex + 1 < b) {
        tri.moveTo(ex - 1, top)
        tri.lineTo(ex + 1, top)
        tri.lineTo(ex, top + 1.4)
        tri.closePath()
        tri.moveTo(ex - 1, top + h)
        tri.lineTo(ex + 1, top + h)
        tri.lineTo(ex, top + h - 1.4)
        tri.closePath()
      }
    }
    c.fillStyle = '#2e8a5e'
    c.fill(green)
    c.fillStyle = '#d8a83a'
    c.fill(gold)
    c.strokeStyle = 'rgba(200,150,50,0.9)'
    c.lineWidth = 0.5
    c.stroke(green)
    c.fillStyle = '#c8502e'
    c.fill(dot)
    c.fillStyle = '#3a9ab4'
    c.fill(tri)
    c.fillStyle = 'rgba(255,255,255,0.65)'
    c.fill(glint)
    c.strokeStyle = 'rgba(40,26,30,0.35)'
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(a, top + h + 0.3)
    c.lineTo(b, top + h + 0.3)
    c.stroke()
  }

  private merlons(c: Ctx, x0: number, x1: number, y: number, s: Pal) {
    const P = 16
    const hole = new Path2D()
    const face = new Path2D()
    const lit = new Path2D()
    const sill = new Path2D()
    const top = y + 3
    const bot = y + 11
    for (let k = Math.floor(x0 / P) - 1; k * P < x1; k++) {
      const ma = k * P + 3
      const ha = ma + 9
      const hb = ma + P
      // diş
      const fa = Math.max(ma, x0)
      const fb = Math.min(ha, x1)
      if (fb - fa > 1.5) {
        face.rect(fa, top, fb - fa, bot - top)
        if (fa === ma) {
          lit.moveTo(fa + 0.5, top)
          lit.lineTo(fa + 0.5, bot - 0.5)
        }
      }
      // mazgal: yalnız koşunun içinde tam kalanı
      if (ha < x0 + 1.5 || hb > x1 - 1.5) continue
      hole.roundRect(ha + 0.3, top, hb - ha - 0.6, bot - top - 0.4, [0, 0, 1.2, 1.2])
      sill.moveTo(ha + 1, bot - 1)
      sill.lineTo(hb - 1, bot - 1)
      sill.moveTo(hb - 1, top + 1)
      sill.lineTo(hb - 1, bot - 1.2)
    }
    c.fillStyle = mix(s.tile, s.tileLight, 0.45)
    c.fill(face)
    c.strokeStyle = 'rgba(255,244,214,0.5)'
    c.lineWidth = 0.6
    c.stroke(lit)
    c.fillStyle = mix(s.tileDark, '#1c1226', 0.35)
    c.fill(hole)
    c.strokeStyle = 'rgba(26,14,36,0.55)'
    c.lineWidth = 0.55
    c.stroke(hole)
    c.strokeStyle = mix(s.tile, s.tileDark, 0.25)
    c.lineWidth = 0.6
    c.stroke(sill)
    // diş sırasının altında ince silme çizgisi
    c.strokeStyle = 'rgba(26,14,36,0.35)'
    c.lineWidth = 0.6
    c.beginPath()
    wline(c, x0 + 0.5, bot + 0.3, x1 - 0.5, bot + 0.3, 0.2, 44)
    c.stroke()
  }

  private plank(c: Ctx, x: number, y: number, left: boolean, right: boolean, base: string, tx: number, ty: number) {
    // her tahta kendi tonunda (biri güneşte açılmış, biri koyu): iskele tek renk bant gibi durmasın
    const a = tx + this.seed[0]
    const b = ty + this.seed[1]
    const tone = hash(a, b, 220)
    const color = tone < 0.33 ? mix(base, '#f0d4a0', 0.12) : tone < 0.66 ? base : mix(base, '#2a1810', 0.12)
    const dark = mix(color, '#1a0e14', 0.45)
    // hat siyah mürekkep değil, ahşabın kendi koyusu (siyah yalnız tehlikede)
    const ink = mix(color, '#1a0e14', 0.7)
    // dirsekler
    c.fillStyle = dark
    c.strokeStyle = ink
    c.lineWidth = 0.9
    if (left) {
      c.beginPath()
      c.moveTo(x + 1, y + 5)
      c.lineTo(x + 6, y + 5)
      c.lineTo(x + 1.6, y + 10)
      c.closePath()
      c.fill()
      c.stroke()
    }
    if (right) {
      c.beginPath()
      c.moveTo(x + T - 1, y + 5)
      c.lineTo(x + T - 6, y + 5)
      c.lineTo(x + T - 1.6, y + 10)
      c.closePath()
      c.fill()
      c.stroke()
    }
    c.fillStyle = color
    c.fillRect(x - 0.05, y + 0.4, T + 0.1, 5)
    const walnut = this.textured && materialPattern(c, 'wood')
    if (walnut) {
      c.fillStyle = walnut
      c.fillRect(x, y + 0.4, T, 5)
    }
    c.fillStyle = mix(color, '#fff0d0', 0.35)
    c.fillRect(x - 0.05, y + 0.4, T + 0.1, 1.2)
    c.fillStyle = dark
    c.fillRect(x - 0.05, y + 4.4, T + 0.1, 1)
    // ahşabın damarı: iki dalgalı lif, yer yer bir budak (lifler çevresinden dolanır)
    c.strokeStyle = 'rgba(26,14,20,0.22)'
    c.lineWidth = 0.45
    c.beginPath()
    if (hash(a, b, 55) < 0.35) {
      const kx = x + 4 + hash(a, b, 56) * 8
      // Lifler budağı iki yandan sarar. Aynı sütundaki farklı iskelelerde desen yinelenmez.
      c.moveTo(x, y + 2.3)
      c.bezierCurveTo(kx - 2, y + 2.3, kx, y + 0.9, x + T, y + 2.3)
      c.moveTo(x, y + 3.6)
      c.bezierCurveTo(kx - 2, y + 3.6, kx, y + 5.1, x + T, y + 3.6)
      c.stroke()
      c.fillStyle = mix(color, '#1a0e14', 0.4)
      c.beginPath()
      c.ellipse(kx, y + 2.9, 1.3, 0.7, 0, 0, Math.PI * 2)
      c.fill()
      c.strokeStyle = 'rgba(255,236,200,0.3)'
      c.lineWidth = 0.35
      c.beginPath()
      c.ellipse(kx - 0.2, y + 2.6, 2, 1.1, 0, Math.PI * 1.05, Math.PI * 1.9)
      c.stroke()
    } else {
      wline(c, x, y + 2.3, x + T, y + 2.3, 0.6, 53)
      wline(c, x, y + 3.6, x + T, y + 3.6, 0.5, 54)
      c.stroke()
    }
    c.strokeStyle = ink
    c.lineWidth = 0.8
    c.beginPath()
    wline(c, x - 0.2, y + 0.4, x + T + 0.2, y + 0.4, 0.25, 51)
    wline(c, x - 0.2, y + 5.5, x + T + 0.2, y + 5.5, 0.25, 52)
    if (left) {
      c.moveTo(x + 0.4, y + 0.4)
      c.lineTo(x + 0.4, y + 5.5)
    }
    if (right) {
      c.moveTo(x + T - 0.4, y + 0.4)
      c.lineTo(x + T - 0.4, y + 5.5)
    }
    c.stroke()
    // açık uçta kesik yüz: ahşabın açık halkası
    c.strokeStyle = 'rgba(255,230,190,0.45)'
    c.lineWidth = 0.5
    c.beginPath()
    if (left) {
      c.moveTo(x + 1.3, y + 1.6)
      c.quadraticCurveTo(x + 2.1, y + 3, x + 1.3, y + 4.4)
    }
    if (right) {
      c.moveTo(x + T - 1.3, y + 1.6)
      c.quadraticCurveTo(x + T - 0.6, y + 3, x + T - 1.3, y + 4.4)
    }
    c.stroke()
    // tahta derzi ve çivi
    c.strokeStyle = 'rgba(26,14,20,0.5)'
    c.lineWidth = 0.6
    c.beginPath()
    const jx = x + (tx % 2 ? 10 : 5)
    c.moveTo(jx, y + 1)
    c.lineTo(jx + 0.3, y + 5)
    c.stroke()
    // çivi: koyu baş, sol üstünde ışık zerresi
    c.fillStyle = mix(color, '#1a0e14', 0.62)
    c.beginPath()
    c.arc(x + 2.6, y + 2.9, 0.6, 0, Math.PI * 2)
    c.moveTo(x + 13.8, y + 2.9)
    c.arc(x + 13.2, y + 2.9, 0.6, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = 'rgba(255,240,210,0.8)'
    c.beginPath()
    c.arc(x + 2.4, y + 2.7, 0.3, 0, Math.PI * 2)
    c.moveTo(x + 13.3, y + 2.7)
    c.arc(x + 13, y + 2.7, 0.3, 0, Math.PI * 2)
    c.fill()
    // açık uçta ip bağı: iki eğik sargı (altında gölgesi), iskele elle bağlanmış dursun
    if (left || right) {
      const rope = new Path2D()
      for (const ex of [...(left ? [x + 4.6] : []), ...(right ? [x + T - 6.8] : [])])
        for (let k = 0; k < 2; k++) {
          rope.moveTo(ex + k * 1.3, y + 0.5)
          rope.lineTo(ex + k * 1.3 + 0.9, y + 5.4)
        }
      c.save()
      c.translate(0.45, 0.2)
      c.strokeStyle = 'rgba(26,14,20,0.35)'
      c.lineWidth = 0.8
      c.stroke(rope)
      c.restore()
      c.strokeStyle = mix('#e2c896', color, 0.2)
      c.lineWidth = 0.7
      c.stroke(rope)
    }
    // şehrin örtüsü tahtaya da konar: karlı şehirde ince kar (dünyaya oturan dalga: tahtadan tahtaya kesilmez), çimenlide tek tük yosun
    const cap = this.regionAt(tx, ty).look.cap
    if (cap === 'snow') {
      const xa = left ? x + 0.8 : x - 0.05
      const xb = right ? x + T - 0.8 : x + T + 0.05
      c.fillStyle = '#f4f8fd'
      c.beginPath()
      c.moveTo(xb, y + 1.5)
      c.lineTo(xa, y + 1.5)
      for (let px = xa; px < xb; px += 1.6) c.lineTo(px, y + 0.3 - snoise(px / 4.5, ty, 244) * 1.3)
      c.lineTo(xb, y + 0.3 - snoise(xb / 4.5, ty, 244) * 1.3)
      c.closePath()
      c.fill()
      c.strokeStyle = 'rgba(140,168,210,0.7)'
      c.lineWidth = 0.5
      c.beginPath()
      wline(c, xa, y + 1.6, xb, y + 1.6, 0.3, 55)
      c.stroke()
    } else if (cap === 'grass' && hash(tx, ty, 245) < 0.3) {
      const mx = x + 3 + hash(tx, ty, 246) * 10
      c.fillStyle = 'rgba(92,128,58,0.75)'
      c.beginPath()
      c.ellipse(mx, y + 0.9, 2 + hash(tx, ty, 247) * 1.6, 0.85, 0, 0, Math.PI * 2)
      c.fill()
    }
  }

  /** Kırılma çizgisi taşın kendisiyle aynı kalır. Baskı arttıkça dallanıp iki yüze ayrılır. */
  private fault(c: Ctx, pattern: number, k: number, dark: string) {
    const mid = 8 + (pattern - 1) * 1.45
    const d = pattern === 1 ? -1 : 1
    c.beginPath()
    c.moveTo(mid, 0.55)
    c.lineTo(mid - 2.2 * d, 5.1)
    c.lineTo(mid + 1.35 * d, 6.5)
    c.lineTo(mid - 1.3 * d, 11 + 3 * k)
    c.moveTo(mid + 1.35 * d, 6.5)
    c.lineTo(mid + 4.4 * d, 5.2)
    if (k > 0.3) {
      c.lineTo(mid + 5.2 * d, 2.3)
      c.moveTo(mid - 2.2 * d, 5.1)
      c.lineTo(mid - 4.8 * d, 8.5)
      c.lineTo(mid - 4 * d, 11.8)
    }
    if (k > 0.65) {
      c.moveTo(mid + 1.35 * d, 6.5)
      c.lineTo(mid + 4 * d, 10.8)
      c.lineTo(mid + 6 * d, 10.2)
    }
    c.strokeStyle = dark
    c.lineWidth = 1.3 + k * 1.45
    c.stroke()
    if (k > 0) {
      c.strokeStyle = cbc('#ff9a4a')
      c.lineWidth = 0.55 + k * 0.75
      c.stroke()
    }
  }

  /** Her bölgeye üç ayrı kırık yüz yeter. Çöken Dünya'da yan yana onlarca taş olsa da temel resim bir kez boyanır. */
  private stone(tx: number, ty: number, pattern: number) {
    const ri = this.regAt(tx, ty)
    const key = pattern + ri * 3
    if (this.stones[key]) return this.stones[key]
    const cv = document.createElement('canvas')
    cv.width = cv.height = Math.max(1, Math.round(T * this.scale))
    const c = cv.getContext('2d')!
    const p = this.regions[ri].pal
    const dark = mix(p.tileDark, '#301e28', 0.58)
    c.scale(cv.width / T, cv.height / T)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    // Üst kenar düzdür, alttaki iki köşe ufalanır. Alt ve sağ yüz serin, sol üst sıcak.
    c.beginPath()
    c.moveTo(0.5, 1.2)
    c.lineTo(1.4, 0.45)
    c.lineTo(14.9, 0.45)
    c.lineTo(15.55, 1.5)
    c.lineTo(15.3, 12.1 + pattern)
    c.lineTo(12.4, 15.3)
    c.lineTo(5 + pattern, 14.6)
    c.lineTo(3.6, 15.2)
    c.lineTo(0.5, 12.2)
    c.closePath()
    c.fillStyle = mix(p.tile, '#392640', 0.32)
    c.fill()
    c.lineWidth = 0.95
    c.strokeStyle = dark
    c.stroke()
    c.beginPath()
    c.moveTo(1.05, 1.2)
    c.lineTo(14.75, 1.2)
    c.lineTo(13.8, 10.7)
    c.lineTo(11 + pattern, 12)
    c.lineTo(3.6, 11.8)
    c.lineTo(1.1, 10.4)
    c.closePath()
    c.fillStyle = mix(p.tileLight, '#e8a263', 0.32)
    c.fill()
    // Ana duvarla aynı boya dokusu. Yalnız üç önbellek yüzü hazırlanırken örneklenir.
    const grain = this.textured && materialPattern(c, this.regions[ri].look.mat)
    if (grain) {
      c.save()
      c.translate(-pattern * 18, -pattern * 11)
      c.fillStyle = grain
      c.fill()
      c.restore()
    }
    // Oyuk alt yüz ve sağdan kopmuş parça. Ana çatlağın koyu çizgisinden daha soluk kalsın.
    c.beginPath()
    c.moveTo(1.4, 10.4)
    c.lineTo(4.5, 11.7)
    c.lineTo(10.9, 11.6)
    c.lineTo(7 + pattern, 13.7)
    c.lineTo(3.3, 13.2)
    c.closePath()
    c.moveTo(13.8, 2.6)
    c.lineTo(12.3, 9.1 - pattern)
    c.lineTo(10.6, 10.1)
    c.lineTo(13.6, 10.5)
    c.closePath()
    c.fillStyle = 'rgba(43,29,57,0.34)'
    c.fill()
    c.fillStyle = mix(p.tileTop, '#ffe9a6', 0.55)
    c.fillRect(1, 0.95, 14, 1.55)
    c.fillStyle = 'rgba(63,27,27,0.28)'
    c.fillRect(1.2, 2.5, 13.4, 0.75)
    c.beginPath()
    c.moveTo(1.5, 9)
    c.lineTo(1.5, 1.5)
    c.lineTo(6.2, 1.5)
    c.moveTo(4, 11.1)
    c.lineTo(6, 10.9)
    c.moveTo(10.6, 10.1)
    c.lineTo(12.3, 9.1 - pattern)
    c.lineWidth = 0.85
    c.strokeStyle = '#fff3c8'
    c.stroke()
    this.fault(c, pattern, 0, dark)
    this.stones[key] = cv
    return cv
  }

  /** Simülasyonun durumunu okur. Çökmeye 0,42 sn, geri dönüşe 2,6 sn. Saydam bir yüzey üzerine basılabilir sanılmasın
   * diye son yarım saniyede yalnız köşeler geri gelir. Azaltılmış harekette çatlak ve köşeler kalır, sarsıntı ve toz yoktur. */
  private drawCrumbles(c: Ctx, camX: number, camY: number, devW: number, devH: number, still: boolean) {
    const sc = this.scale
    const x0 = Math.max(0, Math.floor(camX / T))
    const x1 = Math.min(this.crumbleRows.length - 1, Math.floor((camX + devW / sc) / T))
    const bottom = camY + devH / sc
    c.save()
    c.transform(sc, 0, 0, sc, -camX * sc, -camY * sc)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    for (let tx = x0; tx <= x1; tx++) {
      const rows = this.crumbleRows[tx]
      if (!rows) continue
      const x = tx * T
      for (const ty of rows) {
        const y = ty * T
        if (y > bottom || y + T * 2 < camY) continue
        const st = this.w.crumbles.get(ty * this.w.cols + tx)
        const pattern = Math.floor(hash(tx, ty, 306) * 3)
        if (!st) {
          c.drawImage(this.stone(tx, ty, pattern), x, y, T, T)
          continue
        }
        const p = this.regionAt(tx, ty).pal
        if (st.broken) {
          if (st.respawn < 0.5) {
            const k = Math.min(1, 1 - st.respawn * 2)
            const w = 1.4 + k * 3.8
            c.beginPath()
            c.moveTo(x + 0.8, y + 4)
            c.lineTo(x + 0.8, y + 0.8)
            c.lineTo(x + w, y + 0.8)
            c.moveTo(x + T - w, y + 0.8)
            c.lineTo(x + T - 0.8, y + 0.8)
            c.lineTo(x + T - 0.8, y + 4)
            c.lineWidth = 1.25
            c.strokeStyle = '#fff0bf'
            c.globalAlpha = 0.22 + 0.52 * k
            c.stroke()
            c.globalAlpha = 1
          } else if (!still && st.respawn > 2.28) {
            // Üç kırık parça kendi eğrisi boyunca düşer. Zaman dışında çizim durumu tutulmaz.
            const f = (2.6 - st.respawn) / 0.32
            c.globalAlpha = 1 - f * f
            for (let i = 0; i < 3; i++) {
              const cx = x + 2.6 + i * 5.3 + (i - 1) * f * 3
              const cy = y + 7 + 23 * f * f - (i === 1 ? 7 : 11) * f
              const r = 2.8 - f * 1.4
              c.fillStyle = i === 1 ? p.tileLight : p.tile
              c.beginPath()
              c.moveTo(cx - r, cy - r)
              c.lineTo(cx + r, cy - r * f)
              c.lineTo(cx + r * f, cy + r)
              c.lineTo(cx - r, cy + r * 0.4)
              c.fill()
            }
            c.globalAlpha = 1
          }
          continue
        }
        const k = Math.min(1, st.t / 0.42)
        const shake = still ? 0 : Math.sin(st.t * 62 + tx * 1.7) * k * 0.65
        c.save()
        c.translate(x + shake, y + (still ? 0 : k * 0.7))
        c.drawImage(this.stone(tx, ty, pattern), 0, 0, T, T)
        this.fault(c, pattern, k, '#331d27')
        if (!still) {
          c.fillStyle = p.tileLight
          for (let i = 0; i < 3; i++) {
            const drop = Math.max(0, k - i * 0.25)
            if (drop > 0) c.fillRect(2 + i * 5.4, 13 + drop * drop * 15, 1.4, 1.3)
          }
        }
        c.restore()
      }
    }
    c.restore()
  }

  /** Diken üstündeki boşluk ile gerçekten dipsiz sütunlar. Harita dışı fizikte katı olsa da duvar değildir. */
  private findPits(wall: (tx: number, ty: number) => boolean) {
    const w = this.w
    const cols = w.cols
    const base = (x: number, y: number) => x >= 0 && x < cols && wall(x, y)
    // Ham karo kullanılır. Suyun çekilmesi, köprünün açılması veya buzun erimesi yeni bir uçurum yaratmaz.
    // Şelale oyuncuyu aşağı iter. Kapı, yay ve varış noktalarıysa ham karoda hava görünür.
    const air = (x: number, y: number) => {
      const tile = w.raw(x, y)
      return tile === WATERFALL || (tile === EMPTY && !'1230@&ESPF'.includes(w.level.map[y][x] ?? ' '))
    }
    const edgeTop = (x: number, top: number, h: number) => {
      for (let y = top; y < h; y++) {
        if (!base(x, y)) continue
        // Köprü ya da geçit çukuru aşağıdan başlatabilir. Devam eden duvarın
        // ortasında veya suyun altında basılabilir bir son kenar yok.
        const above = w.raw(x, y - 1)
        if (y > 0 && (base(x, y - 1) || above === SWIM || above === WATER)) return -1
        return y
      }
      return -1
    }
    const mark = (a: number, b: number, h: number) => {
      // ağız: koşunun üstündeki hava, yanlarından biri duvar oldukça yukarı
      let top = h
      for (let y = h - 1; y >= 0; y--) {
        let open = true
        for (let x = a; x <= b && open; x++) if (!air(x, y)) open = false
        if (!open || !(base(a - 1, y) || base(b + 1, y))) break
        top = y
      }
      // bir yanı dipte de açık (çıkıntının ucundaki dikenler): çukur değildir, ışığı keskin kenarlı bir perde olurdu
      if (h < w.rows && !(base(a - 1, h - 1) && base(b + 1, h - 1))) return
      const depth = h - top
      if (depth < 1) return
      this.pitRuns.push({ a, b, top, h, leftTop: edgeTop(a - 1, top, h), rightTop: edgeTop(b + 1, top, h) })
    }
    const bottomGap = (a: number, b: number) => {
      // Yalnızca dipten duvarların bittiği ağza kadar bak. Yukarıdaki teleferik teli
      // (Meteor Çukuru) veya şelalenin çıktığı kaya (Tomara) uçurumu kapatmaz.
      let lip = w.rows
      while (lip > 0 && (base(a - 1, lip - 1) || base(b + 1, lip - 1))) lip--
      if (lip === w.rows) return
      // Ağzı kısmen kapatan platformu veya havuzu boyama. Yanında kalan açıklık
      // kendi kaya kenarı ve yüksekliğiyle ayrı bir çukur olabilir.
      let start = a
      for (let x = a; x <= b; x++) {
        let y = w.rows - 2 // son sıranın açık olduğu zaten biliniyor
        while (y >= lip && air(x, y)) y--
        if (y < lip) continue
        if (start < x) mark(start, x - 1, w.rows)
        start = x + 1
      }
      if (start <= b) mark(start, b, w.rows)
    }
    // Görünmez Dikenler kuralında da gerçek dipsiz uçurumlar görünür kalır.
    for (let ty = this.hideSpikes ? w.rows : 0; ty <= w.rows; ty++) {
      let a = -1
      for (let tx = 0; tx <= cols; tx++) {
        const hz = tx < cols && (ty === w.rows ? air(tx, ty - 1) : w.raw(tx, ty) === SPIKE_UP)
        if (hz && a < 0) a = tx
        if (!hz && a >= 0) {
          if (ty === w.rows) bottomGap(a, tx - 1)
          else mark(a, tx - 1, ty)
          a = -1
        }
      }
    }
  }

  /** Üst üste sarkan dikenler bir billur perdedir: arkalarındaki cam levha onları havada asılı üçgen olmaktan çıkarır. */
  private crystalPane(c: Ctx, x: number, y: number, left: boolean, right: boolean) {
    c.fillStyle = 'rgba(214,240,255,0.34)'
    c.fillRect(x, y, T, T)
    c.fillStyle = 'rgba(255,255,255,0.42)'
    c.beginPath()
    c.moveTo(x + 3, y)
    c.lineTo(x + 6, y)
    c.lineTo(x + 3, y + T)
    c.lineTo(x, y + T)
    c.closePath()
    c.fill()
    c.fillStyle = 'rgba(70,96,132,0.8)'
    if (left) c.fillRect(x, y, 1, T)
    if (right) c.fillRect(x + T - 1, y, 1, T)
  }

  /** Dikenler iki yönde de aynı dilde. Karo üstünden ölçülen uç, yerde 9 ve tavanda 7 pikseldeki hasar eşiğine denk gelir.
   * Karanlık taşta ve karda da seçilsin diye şehir tonunu sıcak bir yüzden ve koyu dış hattan ayır. */
  private spikes(c: Ctx, x: number, y: number, up: boolean, col: [string, string], tx: number) {
    const dir = up ? -1 : 1
    const foot = up ? y + T : y
    // Temas sınırına kadar çizginin merkezi değil, dış kenarı uzanır.
    const ink = 1.15
    const tip = foot + dir * (7 - ink / 2)
    const root = foot + dir * (ink / 2)
    const light = cb.mode === 'yok' ? mix(col[0], '#ff5f52', 0.85) : col[0]
    const dark = cb.mode === 'yok' ? mix(col[1], '#8a222c', 0.7) : col[1]
    // Taşla birleşen kısa, kesintisiz koyu yuva. Yürünebilir düz üst kenar gibi ışık almaz.
    c.fillStyle = INK
    c.fillRect(x, up ? foot - 1.15 : foot, T, 1.15)
    const a = x + 4 + (hash(tx, y, 61) - 0.5) * 0.8
    const b = x + 12 + (hash(tx, y, 62) - 0.5) * 0.8
    c.beginPath()
    c.moveTo(x + 0.5, root)
    c.lineTo(a, tip)
    c.lineTo(x + 7.5, root)
    c.closePath()
    c.moveTo(x + 8.5, root)
    c.lineTo(b, tip)
    c.lineTo(x + 15.5, root)
    c.closePath()
    c.fillStyle = dark
    c.fill()
    c.strokeStyle = INK
    c.lineWidth = ink
    c.stroke()
    // Aydınlık kesit solda, sağ yan serin gölge. Uçtan köke doğru genişleyen ince ışık.
    c.beginPath()
    for (let i = 0; i < 2; i++) {
      const left = x + i * 8
      const px = i ? b : a
      c.moveTo(left + 1.45, root + dir * 0.55)
      c.lineTo(px, tip - dir * 0.62)
      c.lineTo(left + 4.9, root + dir * 1.55)
      c.lineTo(left + 4.25, root + dir * 0.55)
      c.closePath()
    }
    c.fillStyle = light
    c.fill()
    c.beginPath()
    for (let i = 0; i < 2; i++) {
      const px = i ? b : a
      c.moveTo(px, tip - dir * 0.32)
      c.lineTo(px - 1.6, foot + dir * 3.1)
      c.lineTo(px - 0.5, foot + dir * 3.5)
      c.closePath()
    }
    c.fillStyle = '#fff2cf'
    c.fill()
    // Renk körü paletinde sivri ucun hemen altında belirgin ikinci işaret.
    if (cb.mode !== 'yok') {
      const cy = tip - dir * 1.75
      c.beginPath()
      c.arc(a, cy, 1, 0, Math.PI * 2)
      c.moveTo(b + 1, cy)
      c.arc(b, cy, 1, 0, Math.PI * 2)
      c.fillStyle = '#fff8e0'
      c.fill()
    }
  }
}

/** parça tuvalinin kenar payı (dünya pikseli): dış hat ve çimen taşsın */
const MARGIN = 4

/** Seul: saray saçaklarının dancheong şeridi; yeşil-mavi (noerok) zeminde mutlak kafeste dizili kızıl lotus beneği, ak halkası ve
 *  sarı göbeği, aralarında lacivert-ak kuşak çizgileri. Kareler mutlak kafeste: koşu hangi hücrede kesilirse kesilsin aynı */
function seulDancheong(c: Ctx, x0: number, x1: number, y: number) {
  const P = 7
  const top = y + 3.2
  const h = 5.2
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  c.fillStyle = '#2e7a6e'
  c.fillRect(a, top, b - a, h)
  c.fillStyle = '#1e3e6a'
  c.fillRect(a, top, b - a, 0.8)
  c.fillRect(a, top + h - 0.8, b - a, 0.8)
  c.fillStyle = 'rgba(255,255,255,0.75)'
  c.fillRect(a, top + 0.8, b - a, 0.4)
  c.fillRect(a, top + h - 1.2, b - a, 0.4)
  const ring = new Path2D()
  const lotus = new Path2D()
  const core = new Path2D()
  const bar = new Path2D()
  const cy = top + h / 2
  for (let k = Math.floor(a / P); k * P < b; k++) {
    const cx = k * P + P / 2
    if (cx - 2.2 >= a && cx + 2.2 <= b) {
      ring.moveTo(cx + 2.1, cy)
      ring.arc(cx, cy, 2.1, 0, Math.PI * 2)
      lotus.moveTo(cx + 1.5, cy)
      lotus.arc(cx, cy, 1.5, 0, Math.PI * 2)
      core.moveTo(cx + 0.6, cy)
      core.arc(cx, cy, 0.6, 0, Math.PI * 2)
    }
    const ex = k * P
    if (ex - 0.5 > a && ex + 0.5 < b) bar.rect(ex - 0.4, top + 1.4, 0.8, h - 2.8)
  }
  c.fillStyle = '#f4eee0'
  c.fill(ring)
  c.fillStyle = '#c83a2e'
  c.fill(lotus)
  c.fillStyle = '#f2c84a'
  c.fill(core)
  c.fillStyle = '#e88a5a'
  c.fill(bar)
  c.strokeStyle = 'rgba(40,26,30,0.35)'
  c.lineWidth = 0.6
  c.beginPath()
  c.moveTo(a, top + h + 0.3)
  c.lineTo(b, top + h + 0.3)
  c.stroke()
}

/** Tokyo: taş silmenin üstüne dökülmüş kiraz yaprakları; mutlak kafeste serpilmiş beş tonlu pembe yaprak (biri yamuk, biri ters),
 *  yer yer kenardan sarkan ve küme olmuş yaprak. Kafes mutlak: koşu nerede kesilirse kesilsin aynı yaprak aynı yerde */
function tokyoSakura(c: Ctx, x0: number, x1: number, y: number, hy: number) {
  const PINK = ['#f8c8d8', '#f2a6c0', '#fde4ec', '#e88aa8', '#ffffff']
  const paths = PINK.map(() => new Path2D())
  for (let k = Math.floor(x0 / 2.6); k * 2.6 < x1; k++) {
    const h = hash(k, hy, 251)
    if (h > 0.42) continue
    const px = k * 2.6 + hash(k, hy, 252) * 2.2
    if (px < x0 + 1 || px > x1 - 1) continue
    // çoğu yaprak yüzde, azı silmenin alnına dökülür
    const py = y + (h < 0.07 ? 2.2 + hash(k, hy, 253) * 1.4 : 0.4 + hash(k, hy, 254) * 1.1)
    const ang = (hash(k, hy, 255) - 0.5) * 2.4
    const rx = 0.75 + hash(k, hy, 256) * 0.45
    const p = paths[Math.floor(hash(k, hy, 257) * PINK.length)]
    p.moveTo(px + Math.cos(ang) * rx, py + Math.sin(ang) * rx)
    p.ellipse(px, py, rx, rx * 0.55, ang, 0, Math.PI * 2)
  }
  for (let i = 0; i < PINK.length; i++) {
    c.fillStyle = PINK[i]
    c.fill(paths[i])
  }
}

/** Kyoto: taş silmenin altında tapınak çiti (tamagaki) şeridi; kızıl lake (shu) kuşak, siyah alt kuşak, mutlak kafeste dizili
 *  ak başlıklı kısa kazıklar ve aralarında altın çivi beneği. Kazıklar mutlak kafeste: koşu hangi hücrede kesilirse kesilsin aynı */
function kyotoTamagaki(c: Ctx, x0: number, x1: number, y: number) {
  const P = 6
  const top = y + 3.2
  const h = 4.6
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  c.fillStyle = '#d4432a'
  c.fillRect(a, top, b - a, h)
  c.fillStyle = 'rgba(255,170,130,0.55)'
  c.fillRect(a, top + 0.5, b - a, 0.5)
  c.fillStyle = '#231c20'
  c.fillRect(a, top + h - 1.1, b - a, 1.1)
  const post = new Path2D()
  const cap = new Path2D()
  const nail = new Path2D()
  for (let k = Math.floor(a / P); k * P < b; k++) {
    const px = k * P + P / 2
    if (px - 0.6 > a && px + 0.6 < b) {
      post.rect(px - 0.55, top + 0.9, 1.1, h - 2)
      cap.rect(px - 0.75, top + 0.5, 1.5, 0.7)
    }
    const nx = k * P
    if (nx - 0.4 > a && nx + 0.4 < b) {
      nail.moveTo(nx + 0.45, top + h / 2 - 0.4)
      nail.arc(nx, top + h / 2 - 0.4, 0.45, 0, Math.PI * 2)
    }
  }
  c.fillStyle = '#a82e1e'
  c.fill(post)
  c.fillStyle = '#f6efe2'
  c.fill(cap)
  c.fillStyle = '#e8c45a'
  c.fill(nail)
  c.strokeStyle = 'rgba(40,26,30,0.35)'
  c.lineWidth = 0.6
  c.beginPath()
  c.moveTo(a, top + h + 0.3)
  c.lineTo(b, top + h + 0.3)
  c.stroke()
}

/** Chicago: taş silmenin altında L treninin perçinli çelik kirişi: koyu mavi-gri lama, üstte ışık, altta koyu flanş, aralıklı perçin başları */
function chicagoGirder(c: Ctx, x0: number, x1: number, y: number) {
  const P = 5
  const top = y + 3.2
  const h = 4
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  c.fillStyle = '#4e5a66'
  c.fillRect(a, top, b - a, h)
  c.fillStyle = 'rgba(190,206,214,0.55)'
  c.fillRect(a, top + 0.4, b - a, 0.6)
  c.fillStyle = '#28303a'
  c.fillRect(a, top + h - 0.9, b - a, 0.9)
  const head = new Path2D()
  const glint = new Path2D()
  for (let k = Math.floor(a / P); k * P < b; k++) {
    const nx = k * P + P / 2
    if (nx - 0.6 < a || nx + 0.6 > b) continue
    head.moveTo(nx + 0.6, top + h / 2)
    head.arc(nx, top + h / 2, 0.6, 0, Math.PI * 2)
    glint.rect(nx - 0.45, top + h / 2 - 0.5, 0.4, 0.35)
  }
  c.fillStyle = '#2e3640'
  c.fill(head)
  c.fillStyle = 'rgba(220,232,240,0.85)'
  c.fill(glint)
  c.strokeStyle = 'rgba(30,20,24,0.4)'
  c.lineWidth = 0.6
  c.beginPath()
  c.moveTo(a, top + h + 0.3)
  c.lineTo(b, top + h + 0.3)
  c.stroke()
}

/** Hong Kong: taş silmenin altında yeşil sırlı çini kuşak: koyu ve açık yeşil karolar sırayla, ortada yuvarlak oyma, sır parıltısı */
function hongkongJade(c: Ctx, x0: number, x1: number, y: number) {
  const P = 6
  const top = y + 3.2
  const h = 4.8
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  c.fillStyle = '#2e6a4e'
  c.fillRect(a, top, b - a, h)
  const light = new Path2D()
  const ring = new Path2D()
  const glint = new Path2D()
  for (let k = Math.floor(a / P); k * P < b; k++) {
    const ka = Math.max(a, k * P + 0.6)
    const kb = Math.min(b, k * P + P - 0.6)
    if (kb - ka < 1.2) continue
    if (k % 2) light.rect(ka, top + 0.6, kb - ka, h - 1.2)
    const cx = k * P + P / 2
    if (cx > a + 1.2 && cx < b - 1.2) {
      ring.moveTo(cx + 1.1, top + h / 2)
      ring.arc(cx, top + h / 2, 1.1, 0, Math.PI * 2)
      glint.rect(ka + 0.4, top + 0.9, 1.1, 0.6)
    }
  }
  c.fillStyle = '#4e9a6e'
  c.fill(light)
  c.strokeStyle = '#1e4a36'
  c.lineWidth = 0.5
  c.stroke(ring)
  c.fillStyle = 'rgba(255,255,240,0.6)'
  c.fill(glint)
  c.strokeStyle = 'rgba(30,26,30,0.35)'
  c.lineWidth = 0.6
  c.beginPath()
  c.moveTo(a, top + h + 0.3)
  c.lineTo(b, top + h + 0.3)
  c.stroke()
}

/** Nazca: under the kerb the pebbles are dark with desert varnish; one pale line, cleared down to the light soil, walks through them in
 *  steps, zigzags and small spirals. The motif hangs on the world x, so it runs on from tile to tile */
function nazcaLine(c: Ctx, x0: number, x1: number, y: number, row: number) {
  const a = x0 + 1.5
  const b = x1 - 1.5
  const top = y + 3.2
  const h = 7.4
  if (b - a < 3) return
  c.fillStyle = 'rgba(62,26,30,0.82)'
  c.beginPath()
  c.moveTo(a, top)
  c.lineTo(b, top)
  wline(c, b, top + h, a, top + h, 1.1, 97 + row, true)
  c.closePath()
  c.fill()
  const warm = new Path2D()
  const cold = new Path2D()
  for (let k = Math.floor(a / 2.6); k * 2.6 < b; k++) {
    const px = k * 2.6 + hash(k, row, 401) * 1.8
    if (px < a + 1 || px > b - 1) continue
    const r = 0.5 + hash(k, row, 402) * 0.55
    const py = top + 1 + hash(k, row, 403) * (h - 2)
    const p = hash(k, row, 404) < 0.5 ? warm : cold
    p.moveTo(px + r, py)
    p.ellipse(px, py, r, r * 0.7, 0, 0, Math.PI * 2)
  }
  c.fillStyle = 'rgba(196,112,80,0.62)'
  c.fill(warm)
  c.fillStyle = 'rgba(124,80,92,0.72)'
  c.fill(cold)
  // the line: one motif per 64 px, chosen by place
  const P = 64
  const mid = top + h / 2
  const line = new Path2D()
  const at = (u: number, m: number) => {
    if (m === 0) return u < 16 || u > 48 ? 0 : (Math.abs(((u - 16) % 8) - 4) / 4) * 4.4 - 2.2
    if (m === 1) return u < 12 || u > 52 ? 0 : [-1.1, -2.2, -1.1, 0, 1.1, 2.2, 1.1][Math.min(6, Math.floor((u - 12) / 5.8))]
    return 0
  }
  let open = false
  for (let x = Math.ceil(a + 0.8); x <= b - 0.8; x++) {
    const k = Math.floor(x / P)
    const m = Math.floor(hash(k, row, 405) * 3)
    const u = x - k * P
    const q = mid + at(u, m)
    if (open) line.lineTo(x, q)
    else line.moveTo(x, q)
    open = true
  }
  for (let k = Math.floor(a / P); k * P < b; k++) {
    if (Math.floor(hash(k, row, 405) * 3) !== 2) continue
    for (const u of [20, 44]) {
      const cx = k * P + u
      if (cx < a + 4 || cx > b - 4) continue
      for (let i = 0; i <= 22; i++) {
        const t = (i / 22) * Math.PI * 3.6
        const r = 2.9 * (1 - i / 26)
        const px = cx + Math.cos(t + Math.PI / 2) * r
        const py = mid - 0.1 + Math.sin(t + Math.PI / 2) * r
        if (i) line.lineTo(px, py)
        else line.moveTo(px, py)
      }
    }
  }
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.strokeStyle = 'rgba(40,16,24,0.5)'
  c.lineWidth = 1.9
  c.stroke(line)
  c.strokeStyle = '#f4d09a'
  c.lineWidth = 1.05
  c.stroke(line)
}

/** Xi'an: one tile of a roof edge under an overhang, all inside the stone: rounded roof tiles over a bracketed beam, a bright rim; at a free
 *  end (`l`, `r`) the corner lifts in a small upturned tip */
function roofEdge(c: Ctx, x: number, y: number, kind: Eave, l: boolean, r: boolean) {
  const [tile, lit, beam, block, rim] = EAVES[kind]
  const a = l ? x + 0.8 : x
  const b = r ? x + T - 0.8 : x + T
  // tile field; the shadow it throws on the beam below
  c.fillStyle = tile
  c.beginPath()
  c.moveTo(a, y - 6.4)
  c.lineTo(a, y - (l ? 14.6 : 12.4))
  if (l) c.quadraticCurveTo(x + 2, y - 12.2, x + 6, y - 12.4)
  if (r) {
    c.lineTo(x + T - 6, y - 12.4)
    c.quadraticCurveTo(x + T - 2, y - 12.2, b, y - 14.6)
  } else c.lineTo(b, y - 12.4)
  c.lineTo(b, y - 6.4)
  c.closePath()
  c.fill()
  c.fillStyle = lit
  c.fillRect(a, y - 12.4, b - a, 0.9)
  for (let k = 0; k < 4; k++) c.fillRect(x + k * 4 + 1, y - 11.4, 1.3, 4.6)
  c.fillStyle = beam
  c.fillRect(a, y - 6.4, b - a, 5)
  c.fillStyle = 'rgba(24,10,28,0.38)'
  c.fillRect(a, y - 6.4, b - a, 1.2)
  // round tile ends along the lip
  for (let k = 0; k < 4; k++) {
    c.beginPath()
    c.arc(x + k * 4 + 2, y - 6.8, 1.55, 0, Math.PI * 2)
    c.fillStyle = tile
    c.fill()
    c.beginPath()
    c.arc(x + k * 4 + 1.7, y - 7.1, 0.75, 0, Math.PI * 2)
    c.fillStyle = lit
    c.fill()
  }
  c.fillStyle = block
  for (const k of [2, 10]) {
    c.fillRect(x + k, y - 4.8, 4, 1.4)
    c.fillRect(x + k + 1, y - 3.5, 2, 2)
  }
  c.fillStyle = rim
  c.fillRect(a, y - 1.5, b - a, 1.5)
  for (const [on, px] of [[l, x + 2.4], [r, x + T - 2.4]] as const) {
    if (!on) continue
    c.beginPath()
    c.arc(px, y - 9.6, 1.5, 0, Math.PI * 2)
    c.fill()
  }
}

/** Xi'an's Afang: a black polished band with a square bronze spiral running on from tile to tile, a bronze rule above and below */
function sianThunder(c: Ctx, x0: number, x1: number, y: number) {
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  const top = y + 3.2
  const h = 7.6
  c.fillStyle = '#1c1626'
  c.fillRect(a, top, b - a, h)
  const P = 8
  const line = new Path2D()
  c.save()
  c.beginPath()
  c.rect(a, top, b - a, h)
  c.clip()
  for (let k = Math.floor(a / P); k * P < b; k++) {
    const x = k * P
    line.moveTo(x, top + 6)
    line.lineTo(x + 6.4, top + 6)
    line.lineTo(x + 6.4, top + 1.9)
    line.lineTo(x + 2, top + 1.9)
    line.lineTo(x + 2, top + 4.2)
    line.lineTo(x + 4.4, top + 4.2)
    line.moveTo(x + 6.4, top + 6)
    line.lineTo(x + P, top + 6)
  }
  c.lineWidth = 1
  c.strokeStyle = '#d09048'
  c.stroke(line)
  c.restore()
  c.fillStyle = '#f4c478'
  c.fillRect(a, top, b - a, 0.7)
  c.fillStyle = '#8a5c34'
  c.fillRect(a, top + h - 0.7, b - a, 0.7)
}

/** Houston's training pool: 8 px glazed tiles in pale blues, a lit corner on some, dark grout */
function poolTiles(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const P = 8
  c.fillStyle = mix(pal.tile, pal.tileDark, 0.42)
  c.fillRect(x0, y0, x1 - x0, y1 - y0)
  const tone = [new Path2D(), new Path2D(), new Path2D()]
  const lit = new Path2D()
  for (let j = Math.floor(y0 / P); j * P < y1; j++)
    for (let k = Math.floor(x0 / P); k * P < x1; k++) {
      const v = hash(k, j, 441)
      tone[j % 12 === 3 ? 2 : v < 0.6 ? 0 : 1].rect(k * P + 0.5, j * P + 0.5, P - 1, P - 1)
      if (v > 0.3) lit.rect(k * P + 1.1, j * P + 1.1, v > 0.85 ? 4.4 : 2.4, 0.9)
    }
  for (const [i, col] of [pal.tile, mix(pal.tile, pal.tileLight, 0.32), '#3c78b0'].entries()) {
    c.fillStyle = col
    c.fill(tone[i])
  }
  c.fillStyle = 'rgba(255,255,255,0.55)'
  c.fill(lit)
}

/** Houston's ship channel: stacked shipping boxes, 96 x 48 px, ribbed sides, steel corner posts, door bars at the right end */
function seaBoxes(c: Ctx, x0: number, x1: number, y0: number, y1: number) {
  const PW = 96
  const PH = 48
  const PAINT = ['#4c80a0', '#c8643c', '#d0a048', '#5c8c74', '#a84850', '#7c86a0']
  const rib = new Path2D()
  const lit = new Path2D()
  const post = new Path2D()
  const bar = new Path2D()
  for (let j = Math.floor(y0 / PH); j * PH < y1; j++)
    for (let k = Math.floor(x0 / PW) - 1; k * PW < x1; k++) {
      const x = k * PW + (j % 2) * 32
      const y = j * PH
      if (x > x1 || x + PW < x0) continue
      c.fillStyle = PAINT[(((k * 2 + j * 3 + Math.floor(hash(k, j, 451) * 2)) % 6) + 6) % 6]
      c.fillRect(x, y, PW, PH)
      for (let q = 5; q < PW - 20; q += 5) {
        rib.rect(x + q, y + 5, 2, PH - 10)
        lit.rect(x + q + 2, y + 5, 0.8, PH - 10)
      }
      post.rect(x, y, 3.4, PH)
      post.rect(x + PW - 3, y, 3, PH)
      post.rect(x, y, PW, 3.2)
      post.rect(x, y + PH - 3.4, PW, 3.4)
      lit.rect(x + 3.4, y + 3.2, PW - 6.4, 0.9)
      for (const q of [PW - 15, PW - 8]) bar.rect(x + q, y + 5, 1.5, PH - 10)
      bar.rect(x + PW - 17, y + 24, 5, 1.6)
      bar.rect(x + PW - 10, y + 24, 5, 1.6)
    }
  c.fillStyle = 'rgba(24,18,48,0.26)'
  c.fill(rib)
  c.fillStyle = 'rgba(24,18,48,0.42)'
  c.fill(post)
  c.fillStyle = 'rgba(255,240,214,0.34)'
  c.fill(lit)
  c.fillStyle = 'rgba(255,244,224,0.62)'
  c.fill(bar)
}

/** Houston's orbital girder: 32 px bays of pale lattice over dark foil: chords, posts, one diagonal per bay, ball joints, a gold blanket here and there */
function trussBays(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const P = 32
  c.fillStyle = mix(pal.tileDark, pal.tile, 0.28)
  c.fillRect(x0, y0, x1 - x0, y1 - y0)
  const beam = new Path2D()
  const ball = new Path2D()
  const foil = new Path2D()
  for (let j = Math.floor(y0 / P); j * P < y1; j++)
    for (let k = Math.floor(x0 / P); k * P < x1; k++) {
      const x = k * P
      const y = j * P
      if (hash(k, j, 461) < 0.24) foil.rect(x + 4, y + 4, P - 8, P - 8)
      beam.moveTo(x, y + P)
      beam.lineTo(x, y)
      beam.lineTo(x + P, y)
      if ((k + j) % 2) {
        beam.moveTo(x, y)
        beam.lineTo(x + P, y + P)
      } else {
        beam.moveTo(x + P, y)
        beam.lineTo(x, y + P)
      }
      ball.moveTo(x + 3.2, y)
      ball.arc(x, y, 3.2, 0, Math.PI * 2)
    }
  c.fillStyle = '#b08448'
  c.fill(foil)
  c.strokeStyle = mix(pal.tileDark, '#101428', 0.5)
  c.lineWidth = 4.6
  c.stroke(beam)
  c.strokeStyle = pal.tile
  c.lineWidth = 3.1
  c.stroke(beam)
  c.save()
  c.translate(-0.6, -0.7)
  c.strokeStyle = pal.tileLight
  c.lineWidth = 0.9
  c.stroke(beam)
  c.restore()
  c.fillStyle = pal.tileLight
  c.fill(ball)
}

/** Houston's tunnels: a polished dark kerb band with a brass strip let into it, a thin glint on the brass */
function houstonBrass(c: Ctx, x0: number, x1: number, y: number) {
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  for (const [dy, h, col] of [[3.2, 6.6, '#3a2e40'], [5, 2.6, '#c08c40'], [5, 0.8, '#ffe09c'], [9.2, 0.6, '#8a7488']] as const) {
    c.fillStyle = col
    c.fillRect(a, y + dy, b - a, h)
  }
  c.fillStyle = '#6c4a2c'
  for (let k = Math.ceil(a / 24); k * 24 < b; k++) c.fillRect(k * 24, y + 5, 0.7, 2.6)
}

/** Boards on edge between round piles (Geneva's jetty, Nuremberg's market stalls): 8 px planks, butt joints behind the piles, a pile every 48 px */
function pierBoards(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const P = 48
  const H = 8
  const W = 8
  c.fillStyle = mix(pal.tile, pal.tileDark, 0.86)
  c.fillRect(x0, y0, x1 - x0, y1 - y0)
  const tone = [new Path2D(), new Path2D(), new Path2D()]
  const lit = new Path2D()
  const grain = new Path2D()
  const nail = new Path2D()
  for (let j = Math.floor(y0 / H); j * H < y1; j++)
    for (let k = Math.floor(x0 / P) - 1; k * P < x1; k++) {
      const x = k * P
      const y = j * H
      tone[Math.floor(hash(k, j, 481) * 3)].rect(x, y + 0.6, P, H - 1.3)
      lit.rect(x, y + 0.6, P, 0.8)
      const q = x + 12 + hash(k, j, 482) * 14
      grain.rect(q, y + 3.4, 12 + hash(k, j, 483) * 8, 0.6)
      nail.rect(x + W + 2, y + 3.6, 1, 1)
      nail.rect(x + P - 3, y + 3.6, 1, 1)
    }
  for (const [i, k] of [0.14, 0.24, 0.34].entries()) {
    c.fillStyle = mix(pal.tile, pal.tileDark, k)
    c.fill(tone[i])
  }
  c.fillStyle = mix(pal.tile, pal.tileLight, 0.34)
  c.fill(lit)
  c.fillStyle = mix(pal.tile, pal.tileDark, 0.5)
  c.fill(grain)
  c.fill(nail)
  for (let k = Math.floor(x0 / P); k * P < x1; k++) {
    const x = k * P
    // the pile: its shadow on the boards, a round body in four flat steps, an iron strap
    for (const [dx, w, col] of [[W, 2.4, mix(pal.tile, pal.tileDark, 0.72)], [0, W, mix(pal.tile, pal.tileDark, 0.46)], [0, W - 2.4, pal.tile], [1, 2.6, mix(pal.tile, pal.tileLight, 0.62)]] as const) {
      c.fillStyle = col
      c.fillRect(x + dx, y0, w, y1 - y0)
    }
    c.fillStyle = mix(pal.tileDark, pal.tile, 0.16)
    c.fillRect(x - 0.6, y0, 0.8, y1 - y0)
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) c.fillRect(x, j * 64 + 26 + hash(k, j, 484) * 12, W, 2)
  }
}

/** Half-timbering (Durer House): pale plaster in 32 px bays, dark posts and rails, a brace or a saltire in every other bay */
function timberFrame(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const P = 32
  c.fillStyle = mix(pal.tile, pal.tileDark, 0.12)
  c.fillRect(x0, y0, x1 - x0, y1 - y0)
  const patch = new Path2D()
  const beam = new Path2D()
  const lit = new Path2D()
  const shade = new Path2D()
  const brace = new Path2D()
  for (let j = Math.floor(y0 / P); j * P < y1; j++)
    for (let k = Math.floor(x0 / P); k * P < x1; k++) {
      const x = k * P
      const y = j * P
      const v = hash(k, j, 491)
      if (v > 0.5) patch.rect(x + 8, y + 9, 12, 7)
      shade.rect(x + 5, y + 5, P - 5, 1.8)
      shade.rect(x + 5, y + 5, 1.6, P - 5)
      if (v < 0.3 || v > 0.84) {
        brace.moveTo(x + 5, y + P)
        brace.lineTo(x + P, y + 5)
      }
      if (v < 0.52 && v > 0.12) {
        brace.moveTo(x + 5, y + 5)
        brace.lineTo(x + P, y + P)
      }
      beam.rect(x, y, 5, P)
      beam.rect(x, y, P, 5)
      lit.rect(x + 0.4, y + 5, 0.9, P - 5)
      lit.rect(x, y + 0.4, P, 0.9)
    }
  c.fillStyle = mix(pal.tile, pal.tileLight, 0.5)
  c.fill(patch)
  c.fillStyle = mix(pal.tile, pal.tileDark, 0.42)
  c.fill(shade)
  c.lineWidth = 4
  c.lineCap = 'butt'
  c.strokeStyle = mix(pal.tileDark, pal.tile, 0.14)
  c.stroke(brace)
  c.fillStyle = mix(pal.tileDark, pal.tile, 0.08)
  c.fill(beam)
  c.fillStyle = mix(pal.tileDark, pal.tileLight, 0.4)
  c.fill(lit)
}

/** Giant wooden toy bricks (Nuremberg's Toy Museum): 32 px, muted paints, a pale inlaid shape on some faces, rows shifted by half a brick */
function toyBlocks(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const P = 32
  const HUES = ['#a84c44', '#48749c', '#c4984c', '#588a6c', '#b88c68']
  c.fillStyle = mix(pal.tileDark, pal.tile, 0.1)
  c.fillRect(x0, y0, x1 - x0, y1 - y0)
  const face = HUES.map(() => new Path2D())
  const lit = new Path2D()
  const dark = new Path2D()
  const mark = new Path2D()
  for (let j = Math.floor(y0 / P); j * P < y1; j++)
    for (let k = Math.floor(x0 / P) - 1; k * P < x1; k++) {
      const x = k * P + (j & 1) * 16
      const y = j * P
      if (x > x1 || x + P < x0) continue
      face[(((k * 2 + j * 3 + Math.floor(hash(k, j, 501) * 2)) % 5) + 5) % 5].rect(x + 0.7, y + 0.7, P - 1.4, P - 1.4)
      lit.rect(x + 0.7, y + 0.7, P - 1.4, 1.8)
      lit.rect(x + 0.7, y + 2.5, 1.5, P - 3.2)
      dark.rect(x + 0.7, y + P - 3.4, P - 1.4, 2.7)
      dark.rect(x + P - 3, y + 2.5, 2.3, P - 5.9)
      const [mx, my] = [x + 15.6, y + 15.6]
      const s = Math.floor(hash(k, j, 502) * 6)
      if (s === 0) {
        mark.moveTo(mx + 6.6, my)
        mark.arc(mx, my, 6.6, 0, Math.PI * 2)
      } else if (s === 1) {
        mark.moveTo(mx - 7, my + 5.6)
        mark.lineTo(mx, my - 6.6)
        mark.lineTo(mx + 7, my + 5.6)
        mark.closePath()
      } else if (s === 2) mark.rect(mx - 5.4, my - 5.4, 10.8, 10.8)
      else if (s === 3)
        for (let q = 0; q <= 10; q++) {
          const a = q * Math.PI * 0.2 - Math.PI / 2
          const r = q % 2 ? 3.4 : 7.8
          mark[q ? 'lineTo' : 'moveTo'](mx + Math.cos(a) * r, my + Math.sin(a) * r)
        }
    }
  face.forEach((p, i) => {
    c.fillStyle = mix(HUES[i], pal.tileDark, 0.24)
    c.fill(p)
  })
  c.fillStyle = 'rgba(255,236,204,0.2)'
  c.fill(mark)
  c.fillStyle = 'rgba(255,240,212,0.3)'
  c.fill(lit)
  c.fillStyle = 'rgba(34,16,40,0.26)'
  c.fill(dark)
}

/** Baku's miniature books: walnut shelves 16 px apart, tiny spines in muted leather, a leaning one here and there, uprights every 64 px */
function bookShelves(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const P = 16
  const HUES = ['#8c4a3c', '#3c6c74', '#a8783c', '#5c5074', '#58704c', '#b89a74', '#743848']
  c.fillStyle = mix(pal.tileDark, pal.tile, 0.22)
  c.fillRect(x0, y0, x1 - x0, y1 - y0)
  const spines = HUES.map(() => new Path2D())
  const gilt = new Path2D()
  const lit = new Path2D()
  const wood = new Path2D()
  const edge = new Path2D()
  for (let j = Math.floor(y0 / P); j * P < y1; j++) {
    const base = j * P + P - 2.6
    for (let k = Math.floor(x0 / 4); k * 4 < x1; k++) {
      const v = hash(k, j, 471)
      if ((k & 15) === 0 || v < 0.1) continue
      const h = 7.4 + hash(k, j, 472) * 4.6
      const x = k * 4 + 0.3
      spines[Math.floor(hash(k >> 1, j, 473) * HUES.length)].rect(x, base - h, 3.4, h)
      lit.rect(x, base - h, 0.8, h)
      if (v > 0.5) gilt.rect(x + 0.7, base - h * 0.76, 2, 0.8)
      if (v > 0.8) gilt.rect(x + 0.7, base - h * 0.3, 2, 0.7)
    }
    wood.rect(x0, base, x1 - x0, 2.6)
    edge.rect(x0, base, x1 - x0, 0.7)
  }
  for (let k = Math.ceil(x0 / 64) - 1; k * 64 < x1; k++) {
    wood.rect(k * 64, y0, 3.6, y1 - y0)
    edge.rect(k * 64, y0, 0.8, y1 - y0)
  }
  spines.forEach((p, i) => {
    c.fillStyle = mix(HUES[i], pal.tileDark, 0.34)
    c.fill(p)
  })
  c.fillStyle = 'rgba(255,232,196,0.14)'
  c.fill(lit)
  c.fillStyle = 'rgba(228,184,96,0.55)'
  c.fill(gilt)
  c.fillStyle = pal.tile
  c.fill(wood)
  c.fillStyle = pal.tileLight
  c.fill(edge)
}

/** Gobustan: ochre-pale figures pecked into the rock, one to a 72 x 56 px field: a ring of dancers, an aurochs, a long boat with a sun */
function petroglyphs(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const PW = 72
  const PH = 56
  const p = new Path2D()
  const poly = (x: number, y: number, q: readonly number[]) => {
    p.moveTo(x + q[0], y + q[1])
    for (let i = 2; i < q.length; i += 2) p.lineTo(x + q[i], y + q[i + 1])
  }
  for (let j = Math.floor(y0 / PH) - 1; j * PH < y1; j++)
    for (let k = Math.floor(x0 / PW) - 1; k * PW < x1; k++) {
      const v = hash(k, j, 481)
      if (v < 0.36) continue
      const x = k * PW + 14 + hash(k, j, 482) * 16
      const y = j * PH + 18 + hash(k, j, 483) * 12
      if (v < 0.6) {
        // dancers hand in hand
        for (let q = 0; q < 4; q++) {
          const a = x + q * 9
          p.moveTo(a + 1.5, y - 8)
          p.arc(a, y - 8, 1.5, 0, Math.PI * 2)
          poly(a, y, [0, -6, 0, 0, -2.6, 6])
          poly(a, y, [0, 0, 2.6, 6])
          poly(a, y, [-4.5, -7 + (q % 2) * 4, 0, -4, 4.5, -3 - (q % 2) * 4])
        }
      } else if (v < 0.82) {
        // aurochs, long horns
        poly(x, y, [0, 8, 1, -2, 5, -5, 14, -3, 22, -6, 27, -3, 25, 1, 21, 1, 20, 8])
        poly(x, y, [5, 8, 6, 2, 15, 2, 16, 8])
        poly(x, y, [24, -6, 25, -11, 30, -13])
        poly(x, y, [26, -5, 29, -8, 33, -8])
        poly(x, y, [1, -2, -3, 2])
      } else {
        // boat of reeds with rowers, a sun at its bow
        poly(x, y, [-1, -3, 3, 4, 27, 4, 32, -5])
        for (let q = 0; q < 6; q++) poly(x + 6 + q * 3.8, y, [0, 3, 0, -3])
        p.moveTo(x + 36, y - 9)
        p.arc(x + 33, y - 9, 3, 0, Math.PI * 2)
      }
    }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.lineWidth = 2.4
  c.strokeStyle = mix(pal.tileDark, pal.tile, 0.35)
  c.stroke(p)
  c.lineWidth = 1.3
  c.strokeStyle = mix(pal.tileLight, '#f0c08c', 0.4)
  c.stroke(p)
}

/** The Flame Towers: leaning blue panes, 24 x 32 px, each second diagonal band glowing like fire behind the glass */
function flamePanes(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const PW = 24
  const PH = 32
  const tone = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()]
  const glint = new Path2D()
  const quad = (p: Path2D, x: number, y: number) => {
    p.moveTo(x + 6, y)
    p.lineTo(x + PW + 6, y)
    p.lineTo(x + PW, y + PH)
    p.lineTo(x, y + PH)
    p.closePath()
  }
  for (let j = Math.floor(y0 / PH); j * PH < y1; j++)
    for (let k = Math.floor((x0 + j * 6) / PW) - 1; k * PW - j * 6 < x1; k++) {
      const x = k * PW - j * 6
      const y = j * PH
      const m = (((k * 2 + j * 3) % 11) + 11) % 11
      quad(tone[m === 0 ? 2 : m === 2 ? 3 : m === 5 ? 4 : hash(k, j, 491) < 0.5 ? 0 : 1], x, y)
      if (hash(k, j, 492) > 0.45) {
        glint.moveTo(x + 11, y + 3)
        glint.lineTo(x + 15, y + 3)
        glint.lineTo(x + 7, y + PH - 5)
        glint.lineTo(x + 4.6, y + PH - 5)
        glint.closePath()
      }
    }
  const cols = [pal.tile, mix(pal.tile, pal.tileLight, 0.26), '#e07c40', '#f0b050', mix(pal.tile, '#c85a50', 0.55)]
  tone.forEach((p, i) => {
    c.fillStyle = cols[i]
    c.fill(p)
    c.lineWidth = 1.8
    c.strokeStyle = mix(pal.tileDark, pal.tile, 0.2)
    c.stroke(p)
  })
  c.fillStyle = 'rgba(240,255,255,0.3)'
  c.fill(glint)
}

/** Baku's mud volcanoes: a dried pale crust in plates that curl at their edges, dark cracks between, a slow drip here and there */
function bakuCrust(c: Ctx, x0: number, x1: number, y: number) {
  const P = 13
  const plate = new Path2D()
  const gap = new Path2D()
  for (let k = Math.floor(x0 / P); k * P < x1; k++) {
    const a = Math.max(x0 + 1, k * P + hash(k, 3, 501) * 3)
    const b = Math.min(x1 - 1, (k + 1) * P + hash(k + 1, 3, 501) * 3 - 1.3)
    if (b - a < 2.5) continue
    const h = 7.5 + hash(k, 4, 501) * 3
    const drip = hash(k, 5, 501) > 0.62 ? 5 + hash(k, 6, 501) * 5 : 0
    plate.moveTo(a, y + 2)
    plate.lineTo(b, y + 2)
    plate.lineTo(b, y + h - 1.6)
    plate.quadraticCurveTo(b - 0.6, y + h + 0.6, b - 2.4, y + h)
    const m = (a + b) / 2
    if (drip && b - a > 8) {
      plate.lineTo(m + 2, y + h)
      plate.lineTo(m + 1.5, y + h + drip)
      plate.arc(m, y + h + drip, 1.5, 0, Math.PI)
      plate.lineTo(m - 2, y + h)
    }
    plate.lineTo(a + 2, y + h)
    plate.quadraticCurveTo(a, y + h, a, y + h - 2)
    plate.closePath()
    gap.rect(b, y + 2, 1.3, h - 1)
  }
  c.fillStyle = 'rgba(44,36,56,0.5)'
  c.fill(gap)
  c.fillStyle = '#b8b4b8'
  c.fill(plate)
  c.lineWidth = 0.8
  c.strokeStyle = '#5c5666'
  c.stroke(plate)
}

/** flat fills batched by colour: one path per colour, painted in the order the colours first appear */
function colourBatch(c: Ctx) {
  const fills = new Map<string, Path2D>()
  return {
    on: (col: string) => {
      let p = fills.get(col)
      if (!p) fills.set(col, (p = new Path2D()))
      return p
    },
    flush: () => {
      for (const [col, p] of fills) {
        c.fillStyle = col
        c.fill(p)
      }
    },
  }
}

/** Dunhuang's surfaces; all hang on world positions */
function dunhuangSheet(c: Ctx, kind: Sheet, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const { on, flush } = colourBatch(c)
  const W = x1 - x0
  const base = (col: string) => {
    c.fillStyle = col
    c.fillRect(x0, y0, W, y1 - y0)
  }
  /** wavy band between two heights, clipped by the region */
  const band = (col: string, top: (x: number) => number, h: (x: number) => number) => {
    const p = on(col)
    const a = Math.floor(x0 / 8) * 8
    const b = Math.ceil(x1 / 8) * 8
    p.moveTo(a, top(a))
    for (let x = a + 8; x <= b; x += 8) p.lineTo(x, top(x))
    for (let x = b; x >= a; x -= 8) p.lineTo(x, top(x) + h(x))
    p.closePath()
  }
  if (kind === 'rammed') {
    // beds a hand high, each tamped flat; a mat of reeds between every fourth, putlog holes, straw flecks
    base(pal.tile)
    const tones = [mix(pal.tile, pal.tileLight, 0.42), mix(pal.tile, pal.tileDark, 0.16), mix(pal.tile, pal.tileLight, 0.12), mix(pal.tile, '#a4685c', 0.34)]
    for (let j = Math.floor(y0 / 12); j * 12 < y1; j++) {
      const y = j * 12
      on(tones[Math.floor(hash(j, 1, 571) * 4)]).rect(x0, y, W, 12)
      on('rgba(60,44,62,0.34)').rect(x0, y + 11, W, 1)
      on('rgba(255,246,220,0.4)').rect(x0, y, W, 0.9)
      if (j % 4 === 0) for (let k = Math.floor(x0 / 5); k * 5 < x1; k++) on('rgba(92,66,58,0.6)').rect(k * 5 + hash(k, j, 572) * 2, y + 9.6 + hash(k, j, 573) * 1.4, 3.8, 0.9)
      for (let k = Math.floor(x0 / 18); k * 18 < x1; k++) {
        const v = hash(k, j, 574)
        if (v < 0.4) on('#f0dca0').rect(k * 18 + v * 24, y + 3 + hash(k, j, 575) * 5, 4.4, 0.8)
      }
      if (j % 6 === 2)
        for (let k = Math.floor(x0 / 72); k * 72 < x1; k++) {
          const p = on('rgba(54,38,58,0.55)')
          const x = k * 72 + 30 + (j % 12) * 3
          p.moveTo(x + 2.2, y + 6)
          p.arc(x, y + 6, 2.2, 0, Math.PI * 2)
        }
    }
  } else if (kind === 'yardang') {
    // the wind's flutes: long bands of uneven depth, lit lip above, cool hollow below
    base(pal.tile)
    for (let j = Math.floor(y0 / 26) - 1; j * 26 < y1; j++) {
      const f = 0.6 + hash(j, 1, 581) * 0.7
      const top = (x: number) => j * 26 + Math.sin(x * 0.021 * f + j * 2.1) * 6 + Math.sin(x * 0.053 + j) * 1.6
      const fat = (x: number) => 5 + 4.4 * Math.sin(x * 0.034 * f + j * 1.3)
      band('rgba(64,24,60,0.34)', (x) => top(x) + 5, (x) => 3 + fat(x))
      band(mix(pal.tile, pal.tileLight, 0.55), top, (x) => 2.2 + fat(x) * 0.36)
      band('rgba(255,214,150,0.6)', top, () => 0.9)
    }
  } else if (kind === 'dune') {
    // slip faces: broad slanting planes, gold where the moon reaches, violet in the lee; fine wind ripples on the lit ones
    base(pal.tile)
    for (let k = Math.floor((x0 - y1) / 120) - 1; k * 120 < x1 + 80; k++) {
      const x = k * 120
      const at = (y: number) => x + y * 0.9 + Math.sin(y * 0.03 + k) * 9
      const p = on('rgba(98,78,150,0.42)')
      p.moveTo(at(y0), y0)
      for (let y = y0; y <= y1 + 8; y += 8) p.lineTo(at(y), y)
      for (let y = y1 + 8; y >= y0; y -= 8) p.lineTo(at(y) + 34 + Math.sin(y * 0.05 + k * 2) * 8, y)
      p.closePath()
      const q = on('rgba(255,244,196,0.7)')
      for (let y = y0; y < y1; y += 8) {
        q.moveTo(at(y) - 1.4, y)
        q.lineTo(at(y), y)
        q.lineTo(at(y + 8), y + 8)
        q.lineTo(at(y + 8) - 1.4, y + 8)
        q.closePath()
      }
    }
    for (let j = Math.floor(y0 / 9); j * 9 < y1; j++) band('rgba(255,240,190,0.3)', (x) => j * 9 + Math.sin(x * 0.09 + j * 0.8) * 1.6, () => 0.9)
  } else if (kind === 'fresco') {
    // bays 64 x 64: a red post, a beam with painted brackets, a faded panel; the painting stays far quieter than the stones and signs
    base(mix('#d0a684', pal.tile, 0.24))
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++)
      for (let k = Math.floor(x0 / 64); k * 64 < x1; k++) {
        const x = k * 64
        const y = j * 64
        const v = hash(k, j, 591)
        if (v < 0.5) {
          // rows of tiny niches, the thousand-fold pattern
          for (let q = 0; q < 12; q++) {
            const nx = x + 20 + (q % 4) * 11
            const ny = y + 28 + Math.floor(q / 4) * 13
            const p = on(q % 3 === 1 ? '#8c9c8c' : q % 3 ? '#b87c60' : '#8c92a8')
            p.moveTo(nx, ny + 7)
            p.arc(nx + 3.4, ny, 3.4, Math.PI, 0)
            p.lineTo(nx + 6.8, ny + 7)
            p.closePath()
          }
        } else {
          // cloud scrolls
          for (const [dx, dy, r] of [[24, 34, 6], [34, 30, 7.4], [45, 35, 6], [32, 52, 5], [42, 54, 6]] as const) {
            const p = on(dy > 40 ? '#8c9c8c' : '#8c92a8')
            p.moveTo(x + dx + r, y + dy)
            p.arc(x + dx, y + dy, r, 0, Math.PI * 2)
            const g = on('#d8b894')
            g.moveTo(x + dx + r * 0.5, y + dy)
            g.arc(x + dx, y + dy, r * 0.5, 0, Math.PI * 2)
          }
        }
        on(mix(pal.tile, pal.tileDark, 0.5)).rect(x + 11, y, 2.4, 64)
        on(pal.tile).rect(x, y, 11, 64)
        on(mix(pal.tile, pal.tileLight, 0.5)).rect(x + 1.4, y, 2.2, 64)
        on(mix(pal.tile, pal.tileDark, 0.2)).rect(x, y, 64, 12)
        on('#3f6c84').rect(x, y + 12, 64, 4)
        for (let q = 0; q < 4; q++) on('#d8b070').rect(x + 4 + q * 16, y + 3.4, 8, 5)
        on(mix(pal.tile, pal.tileLight, 0.5)).rect(x, y, 64, 1)
      }
  } else if (kind === 'scrolls') {
    // racks 48 x 24: round scroll ends in twos and threes, a wrapped bundle here and there
    base(mix(pal.tileDark, pal.tile, 0.25))
    for (let j = Math.floor(y0 / 24); j * 24 < y1; j++)
      for (let k = Math.floor(x0 / 48); k * 48 < x1; k++) {
        const x = k * 48
        const y = j * 24
        const v = hash(k, j, 601)
        if (v > 0.7) {
          on(v > 0.85 ? '#4c7078' : '#84504c').rect(x + 6, y + 10, 37, 11)
          on('rgba(255,236,200,0.3)').rect(x + 6, y + 10, 37, 1)
          for (const q of [15, 32]) on('#c0a070').rect(x + q, y + 10, 1.6, 11)
        } else
          for (let q = 0; q < 9; q++) {
            const row = q < 5 ? 0 : 1
            if (row && hash(k * 9 + q, j, 602) < 0.4) continue
            const cx = x + 9 + (row ? (q - 5) * 8 + 4 : q * 8)
            const cy = y + 17.6 - row * 6.6
            for (const [r, col] of [[3.8, ['#c4ac84', '#b49a7c', '#ccbc98'][q % 3]], [2.2, '#8a6c5c'], [1, '#e4d0a8']] as const) {
              const p = on(col)
              p.moveTo(cx + r, cy)
              p.arc(cx, cy, r, 0, Math.PI * 2)
            }
          }
        on(pal.tile).rect(x, y, 48, 3.4)
        on(mix(pal.tile, pal.tileLight, 0.4)).rect(x, y, 48, 0.9)
        on(pal.tile).rect(x, y, 3.4, 24)
        on(mix(pal.tile, pal.tileLight, 0.26)).rect(x, y, 0.9, 24)
      }
  } else if (kind === 'coffer') {
    // painted ceiling: nested square coffers 48 px wide with a small lotus; thin dull gold lines only, so the walked edge below stays the brightest
    base(pal.tile)
    const gold = mix('#c89c50', pal.tile, 0.36)
    for (let j = Math.floor(y0 / 48); j * 48 < y1; j++)
      for (let k = Math.floor(x0 / 48); k * 48 < x1; k++) {
        const x = k * 48 + 24
        const y = j * 48 + 24
        on(mix(pal.tile, pal.tileDark, 0.3)).rect(x - 24, y - 24, 48, 48)
        on(gold).rect(x - 24, y - 24, 48, 1)
        on(gold).rect(x - 24, y - 24, 1, 48)
        const p = on(mix(pal.tile, (k + j) % 2 ? '#3c8c8c' : pal.tileLight, 0.2))
        p.moveTo(x, y - 20)
        p.lineTo(x + 20, y)
        p.lineTo(x, y + 20)
        p.lineTo(x - 20, y)
        p.closePath()
        for (let q = 0; q < 8; q++) {
          const a = (q * Math.PI) / 4
          const g = on(q % 2 ? gold : mix(pal.tile, pal.tileLight, 0.55))
          const [px, py] = [x + Math.cos(a) * 6.4, y + Math.sin(a) * 6.4]
          g.moveTo(px + 2.4, py)
          g.arc(px, py, 2.4, 0, Math.PI * 2)
        }
      }
  }
  flush()
}

/** Dunhuang's dunes: loose sand lies over the edge in soft lobes */
function duneCap(c: Ctx, x0: number, x1: number, y: number, pal: Pal) {
  const a = x0 + 0.8
  const b = x1 - 0.8
  if (b - a < 3) return
  const deep = (x: number) => 8.4 + Math.sin(x * 0.11) * 2.4 + Math.sin(x * 0.047 + 1) * 2
  for (const [k, col] of [[1.6, mix(pal.tile, pal.tileDark, 0.42)], [0, mix(pal.tileTop, pal.tile, 0.3)]] as const) {
    c.beginPath()
    c.moveTo(a, y + 1)
    c.lineTo(b, y + 1)
    for (let x = b; x > a; x -= 4) c.lineTo(x, y + deep(x) + k)
    c.lineTo(a, y + deep(a) + k)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
}

/** built surfaces of Naples, Dublin, Valencia, Panama and Tbilisi; everything comes from the world position, one fill per colour */
function voyageSheet(c: Ctx, kind: Sheet, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const { on, flush } = colourBatch(c)
  const W = x1 - x0
  const H = y1 - y0
  const base = (col: string) => {
    c.fillStyle = col
    c.fillRect(x0, y0, W, H)
  }
  const dark = mix(pal.tile, pal.tileDark, 0.5)
  const lit = mix(pal.tile, pal.tileLight, 0.5)
  if (kind === 'net') {
    // opus reticulatum: lozenges 12 px across, two courses of flat brick every 64 px
    base(mix(pal.tileDark, pal.tile, 0.34))
    const tones = [pal.tile, mix(pal.tile, pal.tileLight, 0.2), mix(pal.tile, pal.tileDark, 0.18), mix(pal.tile, '#c8a878', 0.34)]
    for (let j = Math.floor(y0 / 6) - 1; j * 6 < y1 + 6; j++)
      for (let k = Math.floor(x0 / 12) - 1; k * 12 < x1 + 12; k++) {
        const x = k * 12 + (j & 1) * 6
        const y = j * 6
        const p = on(tones[Math.floor(hash(k, j, 601) * 4)])
        p.moveTo(x, y - 5.4)
        p.lineTo(x + 5.4, y)
        p.lineTo(x, y + 5.4)
        p.lineTo(x - 5.4, y)
        p.closePath()
        const q = on('rgba(255,226,190,0.26)')
        q.moveTo(x - 5.4, y)
        q.lineTo(x, y - 5.4)
        q.lineTo(x + 0.8, y - 4.4)
        q.lineTo(x - 4, y + 0.6)
        q.closePath()
      }
    // the courses use colours of their own, so they are filled after the net
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
      on(mix(pal.tileDark, '#1c0c14', 0.2)).rect(x0, j * 64 + 34, W, 13)
      for (const r of [0, 1]) for (let k = Math.floor(x0 / 18) - 1; k * 18 < x1; k++) {
        const x = k * 18 + r * 9
        on(hash(k, j * 2 + r, 602) < 0.5 ? '#c88a5e' : '#b87850').rect(x + 0.6, j * 64 + 35 + r * 6, 16.8, 5)
        on('rgba(255,232,196,0.34)').rect(x + 0.6, j * 64 + 35 + r * 6, 16.8, 0.9)
      }
    }
  } else if (kind === 'doors') {
    // the brick stays; one bay in three carries a painted Georgian door: white frame, fanlight, brass letter plate, a granite step
    const HUES = ['#2f7c5c', '#c23c3a', '#2f5c9c', '#e0a42e', '#6a4684', '#34949c']
    for (let j = Math.floor(y0 / 80) - 1; j * 80 < y1; j++)
      for (let k = Math.floor(x0 / 48) - 1; k * 48 < x1; k++) {
        if (hash(k, j, 611) > 0.44) continue
        const x = k * 48 + 8 + (j & 1) * 24
        const y = j * 80 + 14
        const hue = mix(HUES[Math.floor(hash(k, j, 612) * 6)], pal.tileDark, 0.16)
        const arch = (inset: number) => {
          const p = new Path2D()
          p.moveTo(x + inset, y + 50)
          p.lineTo(x + inset, y + 14)
          p.arc(x + 15, y + 14, 15 - inset, Math.PI, Math.PI * 2)
          p.lineTo(x + 30 - inset, y + 50)
          p.closePath()
          return p
        }
        c.fillStyle = 'rgba(24,12,24,0.34)'
        c.fillRect(x + 1.6, y + 14, 31, 38)
        c.fillStyle = mix('#ece6d8', pal.tileDark, 0.12)
        c.fill(arch(0))
        c.fillStyle = '#46566a'
        c.fill(arch(4))
        c.fillStyle = hue
        c.fillRect(x + 5, y + 17, 20, 33)
        c.fillStyle = 'rgba(255,240,216,0.24)'
        c.fillRect(x + 5, y + 17, 1.4, 33)
        c.fillStyle = 'rgba(24,12,30,0.24)'
        for (const [dx, dy, h] of [[2.6, 3, 11], [11.4, 3, 11], [2.6, 18, 12], [11.4, 18, 12]] as const) c.fillRect(x + 5 + dx, y + 17 + dy, 6, h)
        c.fillStyle = '#f0c860'
        c.fillRect(x + 12, y + 31.6, 6, 1.6)
        c.fillRect(x + 22, y + 34, 1.8, 1.8)
        c.strokeStyle = '#ece6d8'
        c.lineWidth = 0.9
        c.beginPath()
        for (const a of [-2.5, -2, -1.57, -1.14, -0.64]) {
          c.moveTo(x + 15, y + 15)
          c.lineTo(x + 15 + Math.cos(a) * 11, y + 15 + Math.sin(a) * 11)
        }
        c.stroke()
        c.fillStyle = '#b8bcb8'
        c.fillRect(x - 3, y + 50, 36, 4)
        c.fillStyle = 'rgba(255,250,236,0.5)'
        c.fillRect(x - 3, y + 50, 36, 1)
      }
  } else if (kind === 'citrus') {
    // slatted crates 48 x 24, a heap of oranges in each (now and then lemons or a leafy one)
    base(mix(pal.tileDark, pal.tile, 0.24))
    for (let j = Math.floor(y0 / 24); j * 24 < y1; j++)
      for (let k = Math.floor(x0 / 48) - 1; k * 48 < x1; k++) {
        const x = k * 48 + (((j % 2) + 2) % 2) * 24
        const y = j * 24
        const fruit = hash(k, j, 621) < 0.8 ? ['#e88428', '#c8641c'] : ['#ecc438', '#c49a24']
        for (let q = 0; q < 6; q++) {
          const fx = x + 7 + q * 6.8
          const fy = y + 8.6 - (q % 2) * 1.6 - hash(k * 9 + q, j, 622)
          for (const [col, d, r] of [[fruit[1], 0, 4.2], [fruit[0], -0.5, 3.4], ['rgba(255,238,180,0.5)', -1.5, 1]] as const) {
            const p = on(col)
            p.moveTo(fx + d + r, fy + d)
            p.arc(fx + d, fy + d, r, 0, Math.PI * 2)
          }
          if (hash(k * 9 + q, j, 623) > 0.74) {
            const p = on('#5c9040')
            p.moveTo(fx, fy - 3)
            p.quadraticCurveTo(fx + 4, fy - 6.4, fx + 6, fy - 2.6)
            p.closePath()
          }
        }
        const wood = hash(k, j, 624) < 0.5 ? pal.tile : mix(pal.tile, pal.tileLight, 0.16)
        for (const dy of [10.6, 17.2]) {
          on(wood).rect(x + 1, y + dy, 46, 5.6)
          on('rgba(255,238,204,0.42)').rect(x + 1, y + dy, 46, 0.9)
        }
        on(dark).rect(x + 1, y + 8, 4, 15)
        on(dark).rect(x + 43, y + 8, 4, 15)
      }
  } else if (kind === 'papier') {
    // papier-mache under work: overlapping torn newspaper, painted flesh, coral and turquoise creeping over part of it
    base(pal.tile)
    for (let j = Math.floor(y0 / 22) - 1; j * 22 < y1; j++)
      for (let k = Math.floor(x0 / 30) - 1; k * 30 < x1; k++) {
        const v = hash(k, j, 631)
        const x = k * 30 + hash(k, j, 632) * 8
        const y = j * 22 + hash(k, j, 633) * 6
        const col = v < 0.3 ? mix(pal.tile, pal.tileLight, 0.5) : v < 0.62 ? mix(pal.tile, pal.tileDark, 0.1) : v < 0.74 ? '#e0937c' : v < 0.86 ? '#6cb0b0' : v < 0.95 ? '#e8bc58' : '#b8607c'
        const p = on(col)
        p.moveTo(x, y + 2)
        p.lineTo(x + 17, y - 1)
        p.lineTo(x + 34, y + 3)
        p.lineTo(x + 32, y + 24)
        p.lineTo(x + 14, y + 26)
        p.lineTo(x - 1, y + 23)
        p.closePath()
        on('rgba(80,60,74,0.26)').rect(x + 1, y + 23.4, 30, 1)
        if (v < 0.62) for (let q = 0; q < 4; q++) on('rgba(70,60,76,0.32)').rect(x + 4, y + 6 + q * 3.6, 9 + hash(k * 5 + q, j, 634) * 14, 1)
        else on('rgba(255,250,232,0.34)').rect(x + 4, y + 4, 13, 2)
      }
    for (let k = Math.floor(x0 / 96); k * 96 < x1; k++) {
      on(mix('#a8743e', pal.tileDark, 0.1)).rect(k * 96 + 40, y0, 6, H)
      on('rgba(255,232,190,0.42)').rect(k * 96 + 40, y0, 1.2, H)
    }
  } else if (kind === 'shards') {
    // trencadis: small broken white tiles in pale grout, long shallow ribs of shade every 64 px
    base(mix(pal.tile, pal.tileDark, 0.2))
    const tones = [pal.tileLight, mix(pal.tile, pal.tileLight, 0.66), mix(pal.tile, pal.tileLight, 0.4), mix(pal.tile, pal.tileLight, 0.12)]
    for (let j = Math.floor(y0 / 9) - 1; j * 9 < y1; j++)
      for (let k = Math.floor(x0 / 11) - 1; k * 11 < x1; k++) {
        const x = k * 11 + hash(k, j, 641) * 2 + (j & 1) * 5
        const y = j * 9 + hash(k, j, 642) * 1.6
        const p = on(tones[Math.floor(hash(k, j, 643) * 4)])
        p.moveTo(x + 0.6, y + 0.8 + hash(k, j, 644) * 2)
        p.lineTo(x + 9.6, y + 0.4)
        p.lineTo(x + 10.2 - hash(k, j, 645) * 2.6, y + 8)
        p.lineTo(x + 1 + hash(k, j, 646) * 2.4, y + 8.2)
        p.closePath()
      }
    for (let k = Math.floor(x0 / 64); k * 64 < x1; k++) {
      on('rgba(60,100,136,0.14)').rect(k * 64 + 38, y0, 26, H)
      on('rgba(60,100,136,0.16)').rect(k * 64 + 54, y0, 10, H)
      on('rgba(255,255,255,0.5)').rect(k * 64 + 2, y0, 5, H)
    }
  } else if (kind === 'lock') {
    // poured concrete in 64 x 48 lifts; tide stains, a pipe recess every 192 px (a ladder there read as climbable), painted draught marks beside it
    base(pal.tile)
    for (let j = Math.floor(y0 / 48); j * 48 < y1; j++)
      for (let k = Math.floor(x0 / 64) - 1; k * 64 < x1; k++) {
        const x = k * 64
        const v = hash(k, j, 651)
        on(v < 0.4 ? mix(pal.tile, pal.tileLight, 0.14) : v < 0.75 ? mix(pal.tile, pal.tileDark, 0.1) : pal.tile).rect(x, j * 48, 64, 48)
        on(lit).rect(x, j * 48, 64, 1.2)
        on('rgba(26,26,36,0.3)').rect(x, j * 48 + 46.6, 64, 1.4)
        on('rgba(26,26,36,0.24)').rect(x, j * 48, 1.2, 48)
        for (const [dx, dy] of [[8, 10], [56, 10], [8, 38], [56, 38]] as const) on('rgba(26,26,36,0.34)').rect(x + dx, j * 48 + dy, 2, 2)
        if (v > 0.6) {
          const h = 16 + v * 22
          const s = on('rgba(74,60,40,0.2)')
          s.moveTo(x + 18, j * 48 + 1)
          s.lineTo(x + 27, j * 48 + 1)
          s.lineTo(x + 24, j * 48 + h)
          s.lineTo(x + 20, j * 48 + h)
          s.closePath()
        }
      }
    for (let k = Math.floor(x0 / 192); k * 192 < x1; k++) {
      const x = k * 192 + 84
      on(mix(pal.tileDark, pal.tile, 0.3)).rect(x, y0, 18, H)
      for (const d of [2.4, 10]) {
        on(mix(pal.tileTop, pal.tileDark, 0.5)).rect(x + d, y0, 5.6, H)
        on(mix(pal.tileTop, pal.tileDark, 0.22)).rect(x + d + 1, y0, 1.6, H)
      }
      for (let q = Math.floor(y0 / 48); q * 48 < y1; q++) on(mix(pal.tileDark, pal.tileTop, 0.24)).rect(x + 1, q * 48 + 21, 16, 5)
      for (let q = Math.floor(y0 / 16); q * 16 < y1; q++) on('rgba(255,252,236,0.62)').rect(x + 25, q * 16 + 2, q % 4 ? 5 : 11, 2)
    }
  } else {
    // lace: balcony bays 48 x 64: a pierced valance, slim turned posts, stained glass behind, a rail of close balusters
    base(mix(pal.tileDark, pal.tile, 0.26))
    const GLASS = ['#c8963c', '#a85048', '#4c7c8c', '#7c8c50']
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
      const y = j * 64
      for (let k = Math.floor(x0 / 48) - 1; k * 48 < x1; k++) {
        const x = k * 48
        for (let q = 0; q < 8; q++) if (hash(k * 8 + q, j, 661) < 0.6) on(mix(GLASS[Math.floor(hash(k * 8 + q, j, 662) * 4)], pal.tileDark, 0.3)).rect(x + 6 + (q % 4) * 9.4, y + 17 + (q >> 2) * 12, 8, 10.6)
        // two scalloped arches between posts
        for (const d of [4, 25]) {
          const p = on(pal.tile)
          p.moveTo(x + d, y + 8)
          p.lineTo(x + d + 20, y + 8)
          p.lineTo(x + d + 20, y + 22)
          for (let q = 1; q <= 5; q++) p.quadraticCurveTo(x + d + 21 - q * 4, y + 21 - Math.sin((q / 5) * Math.PI) * 9, x + d + 20 - q * 4, y + 22 - Math.sin((q / 5) * Math.PI) * 9)
          p.closePath()
          const o = on(mix(pal.tileDark, pal.tile, 0.2))
          for (const q of [4, 10, 16]) {
            o.moveTo(x + d + q + 1.4, y + 11.4)
            o.arc(x + d + q, y + 11.4, 1.4, 0, Math.PI * 2)
          }
        }
        for (const d of [1, 24.4]) {
          on(lit).rect(x + d, y + 6, 3.2, 38)
          on(pal.tile).rect(x + d + 1.6, y + 6, 1.6, 38)
          on(lit).rect(x + d - 1, y + 24, 5.2, 2)
        }
        for (let q = 0; q < 12; q++) {
          on(mix(pal.tile, pal.tileLight, 0.22)).rect(x + q * 4 + 1, y + 44, 2, 14)
          on(pal.tile).rect(x + q * 4 + 0.4, y + 49, 3.2, 3)
        }
      }
      on(lit).rect(x0, y + 42, W, 3)
      on(dark).rect(x0, y + 57, W, 7)
      on(pal.tile).rect(x0, y, W, 8)
      on(lit).rect(x0, y, W, 1.2)
      on('rgba(20,16,34,0.3)').rect(x0, y + 7, W, 1.4)
    }
  }
  flush()
}

const FAIR: Record<FairSheet, true> = { mural: true, court: true, fossil: true, boards: true, spice: true, batik: true, relief: true, lanes: true, steps: true, peranakan: true }
const isFair = (s: Sheet): s is FairSheet => s in FAIR
const KEEP: Record<KeepSheet, true> = { logs: true, balcony: true, arcade: true, gears: true, crystal: true }
const isKeep = (s: Sheet): s is KeepSheet => s in KEEP
const WONDER: Record<WonderSheet, true> = { inlay: true, plinth: true, sheesh: true, ward: true, bands: true, sawn: true, glowice: true, weave: true, parasol: true, stencil: true }
const isWonder = (s: Sheet): s is WonderSheet => s in WONDER

/** built surfaces of Los Angeles, Montreal, Chongqing, Yogyakarta and Kuala Lumpur; world positions only, one fill per colour */
function fairSheet(c: Ctx, kind: FairSheet, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const { on, flush } = colourBatch(c)
  const W = x1 - x0
  const H = y1 - y0
  const base = (col: string) => {
    c.fillStyle = col
    c.fillRect(x0, y0, W, H)
  }
  const dark = mix(pal.tile, pal.tileDark, 0.5)
  const lit = mix(pal.tile, pal.tileLight, 0.5)
  /** every cell of a w x h grid (rows shifted by `shift`) that touches the cell being painted */
  const cells = (w: number, h: number, shift: number, draw: (x: number, y: number, k: number, j: number) => void) => {
    for (let j = Math.floor(y0 / h) - 1; j * h < y1; j++) for (let k = Math.floor(x0 / w) - 1; k * w < x1; k++) draw(k * w + (j & 1) * shift, j * h, k, j)
  }
  const dot = (col: string, x: number, y: number, rx: number, ry = rx) => {
    const p = on(col)
    p.moveTo(x + rx, y)
    p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  }
  /** colours fill in the order they first appear: grounds are named before what lies on them, or a late ground hides the drawing */
  const under = (...cols: string[]) => cols.forEach((q) => on(q))
  if (kind === 'mural') {
    // poured slabs 96 x 64; over some of them big soft sprayed waves, discs and a run of drips
    base(pal.tile)
    const HUES = ['#e8785c', '#f0b448', '#b85c94', '#58b0ac', '#f4dcc0'].map((q) => mix(q, pal.tile, 0.36))
    under(mix(pal.tile, pal.tileLight, 0.12), mix(pal.tile, pal.tileDark, 0.12), pal.tile, ...HUES)
    cells(96, 64, 48, (x, y, k, j) => {
      const v = hash(k, j, 701)
      on(v < 0.4 ? mix(pal.tile, pal.tileLight, 0.12) : v < 0.7 ? mix(pal.tile, pal.tileDark, 0.12) : pal.tile).rect(x, y, 96, 64)
    })
    cells(96, 64, 48, (x, y, k, j) => {
      const v = hash(k, j, 702)
      const hue = HUES[Math.floor(hash(k, j, 703) * 5)]
      const hue2 = HUES[Math.floor(hash(k, j, 704) * 5)]
      if (v < 0.36) {
        for (const [d, col] of [[0, hue], [11, hue2]] as const) {
          const p = on(col)
          p.moveTo(x + 4, y + 36 + d)
          p.bezierCurveTo(x + 26, y + 4 + d, x + 50, y + 62 + d * 0.4, x + 92, y + 20 + d)
          p.lineTo(x + 92, y + 28 + d)
          p.bezierCurveTo(x + 52, y + 70 + d * 0.3, x + 28, y + 14 + d, x + 4, y + 45 + d)
          p.closePath()
        }
      } else if (v < 0.58) {
        // the inner rings carry a shade of their own: colours are filled in the order they first appear
        dot(hue, x + 50, y + 34, 21)
        dot(mix(pal.tile, pal.tileDark, 0.03), x + 50, y + 34, 13.5)
        dot(mix(hue2, pal.tileLight, 0.06), x + 50, y + 34, 8)
        on(hue).rect(x + 38, y + 50, 1.4, 11)
        on(hue).rect(x + 57, y + 52, 1.4, 8)
      }
    })
    cells(96, 64, 48, (x, y) => {
      on('rgba(255,240,216,0.3)').rect(x, y, 96, 1.3)
      on('rgba(16,16,36,0.3)').rect(x, y + 62.6, 96, 1.4)
      on('rgba(16,16,36,0.22)').rect(x, y, 1.3, 64)
    })
  } else if (kind === 'court') {
    // padded panels 64 x 48 between two gold lines; a drawn ball seam or a plain star on every few of them
    base(dark)
    const GOLD = mix('#f4b83c', pal.tileDark, 0.08)
    under(pal.tile, mix(pal.tile, pal.tileLight, 0.12), GOLD)
    cells(64, 48, 0, (x, y, k, j) => {
      const v = hash(k, j, 711)
      on(v < 0.5 ? pal.tile : mix(pal.tile, pal.tileLight, 0.12)).roundRect(x + 1.4, y + 7, 61.2, 39, 4)
      on('rgba(232,208,255,0.32)').rect(x + 5, y + 8.4, 54, 1.8)
      on('rgba(16,6,40,0.32)').rect(x + 4, y + 40, 56, 4.6)
      if (v > 0.74) {
        dot(GOLD, x + 32, y + 25, 11)
        const p = on(mix(pal.tile, pal.tileDark, 0.03))
        p.rect(x + 31.2, y + 14, 1.7, 22)
        p.rect(x + 21, y + 24.2, 22, 1.7)
        for (const s of [-1, 1]) {
          const X = x + 32 + s * 12.6
          p.moveTo(X, y + 16)
          p.quadraticCurveTo(X - s * 9.4, y + 25, X, y + 34)
          p.quadraticCurveTo(X - s * 12.4, y + 25, X, y + 16)
        }
      } else if (v < 0.24) {
        const p = on(GOLD)
        for (let q = 0; q < 10; q++) {
          const a = -Math.PI / 2 + (q * Math.PI) / 5
          const l = q % 2 ? 4.2 : 9.6
          if (q) p.lineTo(x + 32 + Math.cos(a) * l, y + 26 + Math.sin(a) * l)
          else p.moveTo(x + 32, y + 26 - l)
        }
        p.closePath()
      }
    })
    for (let j = Math.floor(y0 / 48); j * 48 < y1; j++) {
      on(GOLD).rect(x0, j * 48 + 1, W, 2.2)
      on('rgba(255,248,216,0.7)').rect(x0, j * 48 + 1, W, 0.7)
      on(mix(GOLD, pal.tile, 0.4)).rect(x0, j * 48 + 4.4, W, 1)
    }
  } else if (kind === 'fossil') {
    // the strata stay; long black seams of tar, pale bones, a skull-less rib cage, coiled shells
    for (let j = Math.floor(y0 / 40) - 1; j * 40 < y1; j++) {
      const p = on('rgba(14,10,20,0.62)')
      const y = j * 40 + 12
      p.moveTo(x0, y + 5 * Math.sin(x0 * 0.03 + j))
      for (let x = Math.ceil(x0 / 8) * 8; x < x1; x += 8) p.lineTo(x, y + 5 * Math.sin(x * 0.03 + j))
      p.lineTo(x1, y + 5 * Math.sin(x1 * 0.03 + j))
      p.lineTo(x1, y + 11 + 4 * Math.sin(x1 * 0.05 + j * 2))
      for (let x = Math.floor(x1 / 8) * 8; x > x0; x -= 8) p.lineTo(x, y + 11 + 4 * Math.sin(x * 0.05 + j * 2))
      p.lineTo(x0, y + 11 + 4 * Math.sin(x0 * 0.05 + j * 2))
      p.closePath()
    }
    const BONE = mix('#f0dcb4', pal.tile, 0.16)
    const SHADE = mix('#a88864', pal.tile, 0.2)
    cells(72, 48, 36, (x, y, k, j) => {
      const v = hash(k, j, 721)
      const X = x + 10 + hash(k, j, 722) * 16
      const Y = y + 10 + hash(k, j, 723) * 14
      const bone = (col: string, d: number) => {
        const p = on(col)
        p.moveTo(X + 3, Y + 2 + d)
        p.lineTo(X + 27, Y + 9 + d)
        p.lineTo(X + 26, Y + 13 + d)
        p.lineTo(X + 2, Y + 6 + d)
        p.closePath()
        for (const [dx, dy] of [[1, 2], [0, 6], [28, 8.6], [27, 13]] as const) dot(col, X + dx, Y + dy + d, 2.9)
      }
      if (v < 0.3) {
        bone(SHADE, 1.2)
        bone(BONE, 0)
      } else if (v < 0.48) {
        for (const [col, d] of [[SHADE, 1], [BONE, 0]] as const) {
          const p = on(col)
          p.roundRect(X, Y + d, 34, 3, 1.5)
          for (let q = 0; q < 5; q++) {
            const a = X + 3 + q * 6.4
            p.moveTo(a, Y + 2 + d)
            p.quadraticCurveTo(a + 7, Y + 10 + d, a + 1, Y + 19 - q * 1.6 + d)
            p.quadraticCurveTo(a + 4, Y + 10 + d, a - 2, Y + 2 + d)
            p.closePath()
          }
        }
      } else if (v < 0.62) {
        dot(SHADE, X + 9, Y + 10, 8.6)
        dot(BONE, X + 8.4, Y + 9.2, 7.6)
        dot(SHADE, X + 9.4, Y + 10, 4.6)
        dot(mix(BONE, '#ffffff', 0.2), X + 9.4, Y + 9.6, 2.6)
      }
    })
  } else if (kind === 'boards') {
    // dasher boards 80 px wide: a capped top rail, a coloured band, a kick plate, bolts; now and then a scuffed puck mark
    base(pal.tile)
    const BAND = mix(pal.tile, '#d8a02e', 0.8)
    under(pal.tile, mix(pal.tile, pal.tileLight, 0.3))
    cells(80, 64, 0, (x, y, k, j) => {
      const v = hash(k, j, 731)
      on(v < 0.5 ? pal.tile : mix(pal.tile, pal.tileLight, 0.3)).rect(x, y, 80, 64)
      on('rgba(255,255,255,0.42)').rect(x + 2, y + 9, 76, 1.6)
      on('rgba(30,40,70,0.26)').rect(x, y, 1.6, 64)
      for (const q of [14, 46]) for (const d of [6, 73]) dot('rgba(30,40,70,0.34)', x + d, y + q, 1.1)
      if (v > 0.5) dot('rgba(30,30,50,0.2)', x + 20 + v * 40, y + 24 + v * 12, 4.4, 1.6)
      if (v < 0.3) {
        // a plain snow star, no crest
        for (let q = 0; q < 3; q++) {
          const a = (q * Math.PI) / 3
          const p = on(mix('#3c6ca8', pal.tile, 0.3))
          const [cx, sy] = [Math.cos(a), Math.sin(a)]
          p.moveTo(x + 40 - cx * 9 - sy, y + 28 - sy * 9 + cx)
          p.lineTo(x + 40 + cx * 9 - sy, y + 28 + sy * 9 + cx)
          p.lineTo(x + 40 + cx * 9 + sy, y + 28 + sy * 9 - cx)
          p.lineTo(x + 40 - cx * 9 + sy, y + 28 - sy * 9 - cx)
          p.closePath()
        }
      }
    })
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
      on(mix('#3c6ca8', pal.tile, 0.12)).rect(x0, j * 64, W, 7)
      on('rgba(255,255,255,0.5)').rect(x0, j * 64, W, 1.4)
      on(BAND).rect(x0, j * 64 + 50, W, 10)
      on('rgba(255,248,216,0.5)').rect(x0, j * 64 + 50, W, 1.4)
      on('rgba(24,24,48,0.34)').rect(x0, j * 64 + 60, W, 4)
    }
  } else if (kind === 'spice') {
    // shelves 32 px high: glazed jars with red cloth lids, brass pots, bowls, bunches of chillies hanging from the board above
    base(mix(pal.tileDark, pal.tile, 0.3))
    const JAR = ['#a85a34', '#5c7468', '#c8a060', '#7c4438'].map((q) => mix(q, pal.tileDark, 0.1))
    under(...JAR)
    cells(24, 32, 0, (x, y, k, j) => {
      const v = hash(k, j, 741)
      if (v < 0.36) {
        const col = JAR[Math.floor(hash(k, j, 742) * 4)]
        on(col).roundRect(x + 3, y + 11, 18, 17, 6)
        on('rgba(255,232,190,0.34)').roundRect(x + 5, y + 13, 3, 11, 1.5)
        on('#d83c2c').roundRect(x + 6, y + 7, 12, 5.4, 2)
        on('#f4c050').rect(x + 6, y + 11, 12, 1.1)
      } else if (v < 0.68) {
        for (let q = 0; q < 7; q++) {
          const X = x + 4 + q * 2.8
          const Y = y + 7 + (q % 3) * 4
          const p = on(q % 3 ? '#d8301e' : '#f0583a')
          p.moveTo(X, Y)
          p.quadraticCurveTo(X + 4, Y + 5, X + 1.4, Y + 12)
          p.quadraticCurveTo(X - 1.4, Y + 6, X, Y)
          on('#6c9c3c').rect(X - 0.5, Y - 2, 1.4, 2.6)
        }
      } else if (v < 0.86) {
        const p = on('#e0a048')
        p.moveTo(x + 2.6, y + 16)
        p.lineTo(x + 21.4, y + 16)
        p.quadraticCurveTo(x + 20, y + 28, x + 12, y + 28)
        p.quadraticCurveTo(x + 4, y + 28, x + 2.6, y + 16)
        on('rgba(255,244,200,0.6)').rect(x + 2.6, y + 16, 18.8, 1.5)
        on('#b83020').rect(x + 5, y + 14.4, 14, 1.7)
      } else for (let q = 0; q < 4; q++) on(q % 2 ? '#f0e4cc' : '#c8d0cc').roundRect(x + 4 + q * 0.6, y + 24 - q * 4, 16 - q * 1.2, 3.4, 1.2)
    })
    for (let j = Math.floor(y0 / 32); j * 32 < y1; j++) {
      on(pal.tile).rect(x0, j * 32 + 28, W, 5)
      on(lit).rect(x0, j * 32 + 28, W, 1.2)
      on('rgba(16,6,16,0.34)').rect(x0, j * 32 + 33, W, 3)
    }
    for (let k = Math.floor(x0 / 96); k * 96 < x1; k++) {
      on(dark).rect(k * 96 - 2.4, y0, 4.8, H)
      on(lit).rect(k * 96 - 2.4, y0, 1, H)
    }
  } else if (kind === 'batik') {
    // cloth squares 64 px: slanting parang waves, kawung four-petal rounds, plain indigo with stars; wax-cream line on dark dye
    base(pal.tileDark)
    const GROUND = [pal.tile, mix('#7a3c28', pal.tileDark, 0.14), mix('#2c4470', pal.tileDark, 0.1), mix('#a86c38', pal.tileDark, 0.16)]
    const WAX = mix(pal.tileLight, pal.tile, 0.08)
    under(...GROUND)
    cells(64, 64, 0, (x, y, k, j) => {
      const v = hash(k, j, 751)
      on(GROUND[Math.floor(hash(k, j, 752) * 4)]).rect(x + 1, y + 1, 62, 62)
      if (v < 0.36) {
        for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) {
          const X = x + 8 + q * 16
          const Y = y + 8 + i * 16
          for (const [dx, dy, rx, ry] of [[-3.7, 0, 3, 1.9], [3.7, 0, 3, 1.9], [0, -3.7, 1.9, 3], [0, 3.7, 1.9, 3]] as const) dot(WAX, X + dx, Y + dy, rx, ry)
        }
      } else if (v < 0.72) {
        for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) {
          const X = x + 3 + i * 15
          const Y = y + 3 + ((q * 16 + i * 9) % 58)
          const p = on(WAX)
          p.moveTo(X, Y + 9)
          p.bezierCurveTo(X + 1, Y + 1, X + 8, Y + 1, X + 8, Y + 2)
          p.bezierCurveTo(X + 13, Y + 1, X + 12, Y + 7, X + 8, Y + 6)
          p.bezierCurveTo(X + 6, Y + 5, X + 4, Y + 7, X, Y + 9)
        }
      } else {
        for (let q = 0; q < 16; q++) dot(WAX, x + 8 + (q % 4) * 16, y + 8 + (q >> 2) * 16, q % 3 ? 1.2 : 2.6)
      }
      on(WAX).rect(x + 1, y + 1, 62, 1)
      on(WAX).rect(x + 1, y + 61.4, 62, 0.9)
      on('rgba(255,236,196,0.12)').rect(x + 6, y + 1, 9, 62)
      on('rgba(10,4,20,0.2)').rect(x + 46, y + 1, 12, 62)
    })
  } else if (kind === 'relief') {
    // two-storey carved bands 80 px: niches with a lotus or a bell shrine under a pointed arch, a scroll frieze between; the block joints stay visible
    cells(56, 80, 0, (x, y, k, j) => {
      const v = hash(k, j, 761)
      on('rgba(16,8,20,0.32)').rect(x + 6, y + 12, 44, 42)
      const p = on(mix(pal.tile, pal.tileDark, 0.42))
      p.moveTo(x + 12, y + 54)
      p.lineTo(x + 12, y + 32)
      p.bezierCurveTo(x + 12, y + 20, x + 24, y + 20, x + 28, y + 14)
      p.bezierCurveTo(x + 32, y + 20, x + 44, y + 20, x + 44, y + 32)
      p.lineTo(x + 44, y + 54)
      p.closePath()
      const F = mix(pal.tile, pal.tileLight, 0.3)
      if (v < 0.7) {
        // an open lotus on its stem, never a sacred figure: this is ground people run on
        const q = on(F)
        for (const [dx, h, w] of [[-10, 9, 5], [10, 9, 5], [-5.4, 14, 5], [5.4, 14, 5], [0, 17, 5.4]] as const) {
          q.moveTo(x + 28 + dx * 0.3, y + 42)
          q.quadraticCurveTo(x + 28 + dx - w, y + 42 - h * 0.6, x + 28 + dx, y + 42 - h)
          q.quadraticCurveTo(x + 28 + dx + w, y + 42 - h * 0.6, x + 28 + dx * 0.3, y + 42)
        }
        q.rect(x + 27, y + 41, 2, 10)
        dot(F, x + 22, y + 48, 5, 1.8)
        dot(F, x + 34, y + 46, 5, 1.8)
        on('rgba(255,240,214,0.34)').rect(x + 26.4, y + 29, 1.6, 11)
      } else {
        // a bell shrine
        const q = on(F)
        q.moveTo(x + 18, y + 50)
        q.bezierCurveTo(x + 18, y + 34, x + 23, y + 30, x + 28, y + 30)
        q.bezierCurveTo(x + 33, y + 30, x + 38, y + 34, x + 38, y + 50)
        q.closePath()
        q.rect(x + 27, y + 22, 2, 9)
        on('rgba(255,240,214,0.34)').rect(x + 21, y + 38, 2.4, 11)
      }
      on(lit).rect(x + 6, y + 53, 44, 2.4)
      on(mix(pal.tile, pal.tileLight, 0.16)).rect(x + 2, y + 9, 4, 46)
      on(lit).rect(x + 2, y + 9, 1.2, 46)
      for (let q = 0; q < 4; q++) {
        dot(mix(pal.tile, pal.tileLight, 0.34), x + 7 + q * 14, y + 67, 4.6)
        dot(mix(pal.tile, pal.tileDark, 0.4), x + 7.6 + q * 14, y + 67.6, 2.6)
      }
    })
    for (let j = Math.floor(y0 / 80) - 1; j * 80 < y1; j++) for (const d of [5, 58, 75]) {
      on(mix(pal.tile, pal.tileLight, 0.24)).rect(x0, j * 80 + d, W, 3.6)
      on('rgba(16,8,20,0.34)').rect(x0, j * 80 + d + 3.6, W, 1.6)
    }
  } else if (kind === 'lanes') {
    // varnished boards 8 px high, seams broken at random; aiming arrows in rows, a dark gutter with lights every 96 px
    base(pal.tile)
    for (let j = Math.floor(y0 / 8); j * 8 < y1; j++) {
      const v = hash(3, j, 771)
      on(v < 0.36 ? mix(pal.tile, pal.tileLight, 0.2) : v < 0.68 ? mix(pal.tile, pal.tileDark, 0.1) : pal.tile).rect(x0, j * 8, W, 8)
      on('rgba(60,24,20,0.26)').rect(x0, j * 8 + 7.2, W, 0.8)
      const off = Math.floor(hash(5, j, 772) * 9) * 16
      for (let x = Math.floor((x0 - off) / 144) * 144 + off; x < x1; x += 144) on('rgba(60,24,20,0.3)').rect(x, j * 8, 0.9, 8)
    }
    for (let j = Math.floor(y0 / 96) - 1; j * 96 < y1; j++) {
      const y = j * 96
      for (let k = Math.floor(x0 / 36) - 1; k * 36 < x1; k++) {
        const X = k * 36 + 10
        const Y = y + 36 + Math.abs((((k % 6) + 6) % 6) - 3) * 5
        const p = on(mix('#a8342c', pal.tile, 0.12))
        p.moveTo(X, Y)
        p.lineTo(X + 11, Y + 4)
        p.lineTo(X, Y + 8)
        p.lineTo(X + 3, Y + 4)
        p.closePath()
      }
      on(mix(pal.tileDark, '#1a1030', 0.4)).rect(x0, y + 78, W, 14)
      on('rgba(255,236,190,0.5)').rect(x0, y + 77, W, 1.3)
      for (let k = Math.floor(x0 / 24) - 1; k * 24 < x1; k++) dot(k % 2 ? '#f0688c' : '#58c4d0', k * 24 + 12, y + 85, 2.2)
    }
  } else if (kind === 'steps') {
    // risers 16 px high, each painted a run of colour that changes along the flight; pale worn treads between
    base(pal.tile)
    const HUES = ['#e07070', '#e8a850', '#e8d068', '#78b880', '#58a4b8', '#8c80c0', '#d480a8'].map((q) => mix(q, pal.tile, 0.24))
    under(...HUES)
    cells(48, 16, 24, (x, y, k, j) => {
      const h = HUES[(((k + j * 2 + Math.floor(hash(k, j, 781) * 2)) % 7) + 7) % 7]
      on(h).rect(x, y + 4, 48, 12)
      on('rgba(40,20,50,0.18)').rect(x, y + 4, 0.9, 12)
      if (hash(k, j, 782) > 0.66) for (let q = 0; q < 3; q++) dot('rgba(255,250,232,0.5)', x + 10 + q * 14, y + 10.4, 2)
    })
    for (let j = Math.floor(y0 / 16); j * 16 < y1; j++) {
      on(mix(pal.tile, pal.tileLight, 0.62)).rect(x0, j * 16, W, 3.6)
      on('rgba(40,20,50,0.28)').rect(x0, j * 16 + 3.6, W, 1.6)
    }
  } else {
    // peranakan: glazed 16 px tiles, a round flower on each, corners meeting in small stars, a relief dado every 96 px
    base(mix(pal.tile, pal.tileDark, 0.35))
    const PINK = mix('#f08ca0', pal.tile, 0.1)
    const YEL = mix('#f8d470', pal.tile, 0.1)
    under(mix(pal.tile, '#f0c4a8', 0.62), mix(pal.tile, pal.tileLight, 0.5), mix(pal.tile, pal.tileLight, 0.38), 'rgba(255,255,255,0.4)', dark, YEL)
    cells(16, 16, 0, (x, y, k, j) => {
      const row = ((j % 6) + 6) % 6
      const v = hash(k, j, 791)
      on(row === 0 ? mix(pal.tile, '#f0c4a8', 0.62) : v < 0.5 ? mix(pal.tile, pal.tileLight, 0.5) : mix(pal.tile, pal.tileLight, 0.38)).rect(x + 0.4, y + 0.4, 15.2, 15.2)
      on('rgba(255,255,255,0.4)').rect(x + 0.4, y + 0.4, 15.2, 1)
      if (row === 0) {
        dot(dark, x + 8, y + 8, 4.6)
        dot(YEL, x + 8, y + 8, 2.6)
        return
      }
      if (v < 0.86) for (const [dx, dy] of [[0, -3.4], [3.2, -1], [2, 2.8], [-2, 2.8], [-3.2, -1]] as const) dot((k + j) % 2 ? PINK : YEL, x + 8 + dx, y + 8 + dy, 2.1)
      dot(dark, x + 8, y + 8, 1.5)
      const p = on(mix(pal.tile, pal.tileDark, 0.16))
      for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [16, 0, -1, 1], [0, 16, 1, -1], [16, 16, -1, -1]] as const) {
        p.moveTo(x + cx, y + cy)
        p.lineTo(x + cx + sx * 4, y + cy)
        p.lineTo(x + cx, y + cy + sy * 4)
        p.closePath()
      }
    })
  }
  flush()
}

/** Kanazawa's built surfaces; all hang on world positions, flat fills batched by colour */
function kanazawaSheet(c: Ctx, kind: Sheet, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const { on, flush } = colourBatch(c)
  const W = x1 - x0
  const base = (col: string) => {
    c.fillStyle = col
    c.fillRect(x0, y0, W, y1 - y0)
  }
  const dark = mix(pal.tile, pal.tileDark, 0.55)
  const lit = mix(pal.tile, pal.tileLight, 0.5)
  if (kind === 'twist') {
    // posts 32 px wide, each wound of six laminated staves; neighbours turn the other way
    base(mix(pal.tile, pal.tileDark, 0.75))
    for (let k = Math.floor(x0 / 32); k * 32 < x1; k++) {
      const x = k * 32 + 1
      const s = k % 2 ? 1 : -1
      for (let q = Math.floor(y0 / 11) - 3; q * 11 < y1 + 33; q++) {
        const y = q * 11
        const col = hash(k, q, 511)
        const p = on(col < 0.4 ? pal.tile : col < 0.7 ? mix(pal.tile, pal.tileLight, 0.2) : mix(pal.tile, pal.tileDark, 0.16))
        p.moveTo(x, y + (s > 0 ? 0 : 20))
        p.quadraticCurveTo(x + 15, y + 10 + s * 3, x + 30, y + (s > 0 ? 20 : 0))
        p.lineTo(x + 30, y + (s > 0 ? 29.6 : 9.6))
        p.quadraticCurveTo(x + 15, y + 19.6 + s * 3, x, y + (s > 0 ? 9.6 : 29.6))
        p.closePath()
      }
      on('rgba(255,236,196,0.24)').rect(x + 3, y0, 5, y1 - y0)
      on('rgba(40,18,36,0.24)').rect(x + 22, y0, 8, y1 - y0)
    }
  } else if (kind === 'fish') {
    // boxes 48 x 24: crushed ice heaped over two slats, a fish tail or a crab claw peeping out of some
    base(mix(pal.tileDark, pal.tile, 0.3))
    for (let j = Math.floor(y0 / 24); j * 24 < y1; j++)
      for (let k = Math.floor(x0 / 48) - 1; k * 48 < x1; k++) {
        const x = k * 48 + (j % 2) * 24
        const y = j * 24
        const v = hash(k, j, 521)
        const ice = on(mix(pal.tileLight, '#ffffff', 0.4))
        ice.moveTo(x + 2, y + 12)
        for (let q = 0; q <= 6; q++) ice.lineTo(x + 2 + q * 7.3, y + 4.4 + hash(k * 7 + q, j, 522) * 3.4)
        ice.lineTo(x + 46, y + 12)
        ice.closePath()
        for (let q = 0; q < 4; q++) on('rgba(255,255,255,0.7)').rect(x + 6 + q * 10 + hash(k + q, j, 523) * 5, y + 7.4 + (q % 2) * 1.4, 3, 1.1)
        if (v > 0.66) {
          const p = on('#d4684c')
          p.moveTo(x + 18, y + 9)
          p.quadraticCurveTo(x + 24, y + 2, x + 31, y + 9)
          p.closePath()
          for (const s of [-1, 1]) p.rect(x + 24 + s * 8, y + 5, 1.6, 4)
        } else if (v > 0.33) {
          const p = on('#94b4c4')
          p.moveTo(x + 10, y + 9)
          p.quadraticCurveTo(x + 20, y + 2.6, x + 32, y + 8)
          p.lineTo(x + 38, y + 4)
          p.lineTo(x + 37, y + 10)
          p.closePath()
          on('#24344a').rect(x + 14, y + 6.4, 1.2, 1.2)
        }
        const wood = on(['#a47c5c', '#946c54', '#b08a66'][Math.floor(hash(k, j, 524) * 3)])
        wood.rect(x + 1, y + 11, 46, 5.4)
        wood.rect(x + 1, y + 17.4, 46, 5.4)
        on('rgba(255,236,204,0.4)').rect(x + 1, y + 11, 46, 0.8)
        on('rgba(34,22,40,0.36)').rect(x + 1, y + 11, 3, 12)
        on('rgba(34,22,40,0.36)').rect(x + 44, y + 11, 3, 12)
      }
  } else if (kind === 'lattice') {
    // bays 48 x 48: close vertical bars, warm paper or a leaf of gold behind them, beams between
    base(mix(pal.tileDark, pal.tile, 0.2))
    for (let j = Math.floor(y0 / 48); j * 48 < y1; j++)
      for (let k = Math.floor(x0 / 48); k * 48 < x1; k++) {
        const v = hash(k, j, 531)
        if (v > 0.52) on(v > 0.8 ? '#c8963c' : '#a4704a').rect(k * 48 + 4, j * 48 + 6, 40, 40)
      }
    for (let k = Math.floor(x0 / 6); k * 6 < x1; k++) {
      on(pal.tile).rect(k * 6, y0, 3.4, y1 - y0)
      on(lit).rect(k * 6, y0, 0.7, y1 - y0)
    }
    for (let j = Math.floor(y0 / 48); j * 48 < y1; j++) {
      on(dark).rect(x0, j * 48, W, 6)
      on(lit).rect(x0, j * 48, W, 0.9)
      on(pal.tile).rect(x0, j * 48 + 26, W, 2.4)
    }
  } else if (kind === 'namako') {
    // only the upper storey (above row 12): grey tiles set as lozenges in raised white plaster; cut stone shows below
    const foot = Math.min(y1, 192)
    if (foot <= y0) return
    c.save()
    c.beginPath()
    c.rect(x0, y0, W, foot - y0)
    c.clip()
    c.fillStyle = '#75849a'
    c.fillRect(x0, y0, W, foot - y0)
    const p = new Path2D()
    const h = foot - y0
    for (let k = Math.floor((x0 + y0 - h) / 24) - 1; k * 24 < x1 + foot; k++) {
      p.moveTo(k * 24 - y0, y0)
      p.lineTo(k * 24 - foot, foot)
    }
    for (let k = Math.floor((x0 - foot) / 24) - 1; k * 24 < x1 - y0; k++) {
      p.moveTo(k * 24 + y0, y0)
      p.lineTo(k * 24 + foot, foot)
    }
    for (const [w, col] of [[5, '#a8b4c0'], [3.4, '#f4f6f0']] as const) {
      c.lineWidth = w
      c.strokeStyle = col
      c.stroke(p)
    }
    c.fillStyle = '#eef0ea'
    c.fillRect(x0, 186, W, 6)
    c.restore()
  } else if (kind === 'komo') {
    // straw mats 40 px wide hung in two rows on the earth wall, tied with rope; bare earth in the gaps and lower down
    for (let j = Math.floor(y0 / 80); j * 80 < y1; j++)
      for (let k = Math.floor(x0 / 44); k * 44 < x1; k++) {
        if (hash(k, j, 541) < 0.24) continue
        const x = k * 44 + 2
        const y = j * 80 + 14
        on('#dcb468').rect(x, y, 40, 50)
        for (let q = 0; q < 10; q++) {
          on('rgba(120,74,40,0.42)').rect(x + 2.4 + q * 4, y, 0.8, 50 + hash(k * 11 + q, j, 542) * 5)
          on('#dcb468').rect(x + q * 4, y + 48, 2.8, 2 + hash(k * 11 + q, j, 543) * 4.4)
        }
        for (const d of [7, 25, 42]) on('#7c4c34').rect(x - 1, y + d, 42, 1.8)
        on('rgba(255,244,200,0.45)').rect(x, y, 40, 1.4)
        on('#7c4c34').rect(x - 2, y - 2.6, 44, 2.6)
      }
  } else if (kind === 'dojo') {
    // boards 16 px wide with knots, dark beams every 64 px; some bays carry the outline of a door that opens nowhere
    base(pal.tile)
    for (let k = Math.floor(x0 / 16); k * 16 < x1; k++) {
      for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
        const v = hash(k, j, 551)
        if (v < 0.36) on(mix(pal.tile, pal.tileDark, 0.24)).rect(k * 16, j * 64, 16, 64)
        else if (v > 0.74) on(mix(pal.tile, pal.tileLight, 0.12)).rect(k * 16, j * 64, 16, 64)
        if (v > 0.6) {
          const p = on('rgba(28,14,24,0.4)')
          p.moveTo(k * 16 + 10, j * 64 + 20 + v * 24)
          p.ellipse(k * 16 + 8, j * 64 + 20 + v * 24, 2, 3, 0, 0, Math.PI * 2)
        }
      }
      on('rgba(24,12,22,0.6)').rect(k * 16, y0, 1, y1 - y0)
      on('rgba(255,220,176,0.12)').rect(k * 16 + 1, y0, 0.8, y1 - y0)
    }
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
      for (let k = Math.floor(x0 / 64); k * 64 < x1; k++) {
        if (hash(k, j, 552) < 0.7) continue
        const x = k * 64 + 16
        const y = j * 64 + 14
        for (const [a, b, w, h] of [[0, 0, 32, 1.4], [0, 0, 1.4, 50], [30.6, 0, 1.4, 50]]) on(mix(pal.tileLight, pal.tile, 0.45)).rect(x + a, y + b, w, h)
        on('#d8a848').rect(x + 25, y + 26, 2.4, 2.4)
      }
      on(mix(pal.tileDark, pal.tile, 0.3)).rect(x0, j * 64, W, 7)
      on(mix(pal.tile, pal.tileLight, 0.34)).rect(x0, j * 64, W, 1)
    }
  } else if (kind === 'cast') {
    // panels 64 x 48 with four tie holes, a faint second tone, the grain of the formwork boards and a few rain streaks. Every line is the
    // body's own shade (1 Jan 2027): white joints and strong second tones cut dark walls into pasted rectangles (played by hand: Seoul)
    base(pal.tile)
    const pale = mix(pal.tile, pal.tileLight, 0.13)
    const deep = mix(pal.tile, pal.tileDark, 0.09)
    const joint = mix(pal.tile, pal.tileDark, 0.42)
    const lit = mix(pal.tile, pal.tileLight, 0.4)
    const grain = mix(pal.tile, pal.tileDark, 0.15)
    const streak = mix(pal.tile, pal.tileDark, 0.1)
    // colours paint in the order first used: fixed here, or a panel would hide its own joints in one cell and show them in the next
    for (const col of [pale, deep, streak, grain, joint, lit]) on(col)
    for (let j = Math.floor(y0 / 48); j * 48 < y1; j++)
      for (let k = Math.floor(x0 / 64); k * 64 < x1; k++) {
        const x = k * 64
        const y = j * 48
        const v = hash(k, j, 561)
        if (v > 0.66) on(pale).rect(x, y, 64, 48)
        else if (v < 0.3) on(deep).rect(x, y, 64, 48)
        for (let q = 1; q < 6; q++) on(grain).rect(x + 1, y + q * 8 + (hash(k * 7 + q, j, 562) - 0.5) * 2, 62, 0.45)
        for (let q = 0; q < 3; q++) {
          const s = hash(k * 5 + q, j, 563)
          if (s > 0.45) on(streak).rect(x + 6 + s * 50, y + 1, 1.2 + s * 1.6, 8 + hash(k, j * 5 + q, 564) * 26)
        }
        on(joint).rect(x, y, 64, 0.9)
        on(joint).rect(x, y, 0.9, 48)
        on(lit).rect(x + 0.9, y + 0.9, 63, 0.6)
        for (const [a, b] of [[12, 11], [52, 11], [12, 37], [52, 37]]) {
          const p = on(joint)
          p.moveTo(x + a + 1.5, y + b)
          p.arc(x + a, y + b, 1.5, 0, Math.PI * 2)
        }
      }
  }
  flush()
}

/** Uyuni's train cemetery: hull sheets, 48 x 32 px, each row shifted by half a sheet: a lit top and left edge, a dark lap below and right,
 *  rivets along the seams, rust runs under some of them. Everything hangs on world positions, so cells join */
function ironPlates(c: Ctx, x0: number, x1: number, y0: number, y1: number, pal: Pal, rust: boolean) {
  const PW = 48
  const PH = 32
  const lit = new Path2D()
  const lap = new Path2D()
  const head = new Path2D()
  const glint = new Path2D()
  const run = new Path2D()
  for (let j = Math.floor(y0 / PH); j * PH < y1; j++)
    for (let k = Math.floor(x0 / PW) - 1; k * PW < x1; k++) {
      const x = k * PW + (j % 2) * (PW / 2)
      const y = j * PH
      if (x > x1 || x + PW < x0) continue
      const v = hash(k, j, 431)
      c.globalAlpha = rust ? 0.5 : 0.95
      c.fillStyle = v < 0.34 ? mix(pal.tile, pal.tileLight, 0.34) : v < 0.68 ? pal.tile : mix(pal.tile, rust ? '#6a5468' : pal.tileDark, rust ? 0.45 : 0.2)
      c.fillRect(x, y, PW, PH)
      c.globalAlpha = 1
      lit.rect(x + 1, y + 1.1, PW - 2, 0.9)
      lit.rect(x + 1, y + 1.1, 0.8, PH - 2)
      lap.rect(x, y + PH - 1.1, PW, 1.9)
      lap.rect(x + PW - 0.9, y, 1.7, PH)
      const nail = (rx: number, ry: number) => {
        head.moveTo(rx + 1.25, ry)
        head.arc(rx, ry, 1.25, 0, Math.PI * 2)
        glint.rect(rx - 0.8, ry - 0.8, 0.8, 0.7)
      }
      for (let q = 4; q < PW; q += 8) nail(x + q, y + 5)
      for (let q = 13; q < PH - 2; q += 8) nail(x + 4, y + q)
      if (rust && hash(k, j, 432) < 0.6) {
        const rx = x + 4 + Math.floor(hash(k, j, 433) * 6) * 8
        run.rect(rx - 0.8, y + 6.2, 1.7, 7 + hash(k, j, 434) * 12)
      }
    }
  c.fillStyle = 'rgba(226,120,56,0.4)'
  c.fill(run)
  c.fillStyle = mix(pal.tileDark, pal.tile, 0.25)
  c.fill(lap)
  c.fill(head)
  c.fillStyle = mix(pal.tileLight, pal.tile, 0.25)
  c.fill(lit)
  c.fillStyle = pal.tileLight
  c.fill(glint)
}

/** Uyuni's salt mirror: the slab's wet underside holds the sky: deep blue thinning to a bright horizon at the walked edge, clouds lying
 *  upside down in it, a thin salt rim. Clouds hang on the world x, so they run on from tile to tile */
function skyMirror(c: Ctx, a: number, b: number, y: number, row: number) {
  const H = 11
  for (const [k, h, col] of [[0, H, '#4c74bc'], [1, H - 2.4, '#6c98d4'], [2, H - 5, '#96c0e8'], [3, H - 7.6, '#c8e4f6']] as const) {
    c.fillStyle = col
    c.fillRect(a, y - h, b - a, h - (k === 3 ? 0 : 0.2))
  }
  c.save()
  c.beginPath()
  c.rect(a, y - H, b - a, H)
  c.clip()
  const P = 30
  for (let k = Math.floor(a / P) - 1; k * P < b + P; k++) {
    const cx = k * P + hash(k, row, 421) * 14
    const cy = y - 4 - hash(k, row, 422) * 2.4
    for (const [dx, dy, rx, ry] of [[-6, 0.4, 5, 1.5], [0, 1, 6.4, 2.3], [6, 0.3, 4.4, 1.3]] as const) {
      c.beginPath()
      c.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, Math.PI * 2)
      c.fillStyle = 'rgba(255,250,246,0.72)'
      c.fill()
    }
  }
  c.restore()
  c.fillStyle = 'rgba(38,48,92,0.5)'
  c.fillRect(a, y - H - 0.8, b - a, 0.8)
  c.fillStyle = '#ffffff'
  c.fillRect(a, y - 1.5, b - a, 1.5)
}

/** Uyuni's salt hotel: a woven runner (aguayo) hangs under the kerb: crimson with thin sky, gold and green stripes and a row of diamonds.
 *  The straight hem ends in short round tassels */
function uyuniRunner(c: Ctx, x0: number, x1: number, y: number) {
  const a = x0 + 1.5
  const b = x1 - 1.5
  if (b - a < 3) return
  const top = y + 3.2
  c.fillStyle = 'rgba(40,20,48,0.32)'
  c.fillRect(a, top + 8, b - a, 1.5)
  for (const [dy, h, col] of [[0, 8, '#b8344e'], [0.7, 0.9, '#f4c050'], [2, 0.6, '#3f98b4'], [6, 0.7, '#5ca45c'], [7, 1, '#f4c050']] as const) {
    c.fillStyle = col
    c.fillRect(a, top + dy, b - a, h)
  }
  const P = 5
  const gem = new Path2D()
  const knot = new Path2D()
  for (let k = Math.floor(a / P); k * P < b; k++) {
    const x = k * P + P / 2
    if (x < a + 1.6 || x > b - 1.6) continue
    gem.moveTo(x - 1.6, top + 4.3)
    gem.lineTo(x, top + 2.9)
    gem.lineTo(x + 1.6, top + 4.3)
    gem.lineTo(x, top + 5.7)
    gem.closePath()
    knot.moveTo(x + 0.8, top + 8.6)
    knot.arc(x, top + 8.6, 0.8, 0, Math.PI * 2)
  }
  c.fillStyle = '#fff0d8'
  c.fill(gem)
  c.fillStyle = '#d8506a'
  c.fill(knot)
}

/** Uyuni: the salt crust breaks in blunt polygon plates over the edge: white rims pushed up between the cells, a rose shadow under each
 *  plate, a few crystals that catch the light. Blunt angles only: nothing here may read as a spike */
function uyuniCrust(c: Ctx, x0: number, x1: number, y: number, row: number) {
  const a = x0 + 0.8
  const b = x1 - 0.8
  const top = y + 2.4
  if (b - a < 3) return
  const P = 9
  const knot = (k: number): [number, number] => [k * P + (hash(k, row, 411) - 0.5) * 4, 7.6 + hash(k, row, 412) * 1.8]
  const hem = (k: number) => 9.2 + hash(k, row, 413) * 2.2
  const at = (x: number) => {
    const k = Math.floor(x / P)
    const pts: [number, number][] = [knot(k - 1), [k * P - P / 2, hem(k - 1)], knot(k), [k * P + P / 2, hem(k)], knot(k + 1), [k * P + P * 1.5, hem(k + 1)], knot(k + 2)]
    for (let i = 0; i + 1 < pts.length; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) return pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * (x - pts[i][0])) / Math.max(0.01, pts[i + 1][0] - pts[i][0])
    return 9
  }
  const body = (dy: number) => {
    c.beginPath()
    c.moveTo(a, top)
    for (let x = a; x < b; x += 1.5) c.lineTo(x, y + at(x) + dy)
    c.lineTo(b, y + at(b) + dy)
    c.lineTo(b, top)
    c.closePath()
  }
  body(1.6)
  c.fillStyle = 'rgba(34,22,64,0.36)'
  c.fill()
  body(0)
  c.fillStyle = '#e4d6e6'
  c.fill()
  c.strokeStyle = 'rgba(96,74,128,0.75)'
  c.lineWidth = 0.6
  c.stroke()
  body(-1.8)
  c.fillStyle = '#f8f0f4'
  c.fill()
  // cell walls from the knots up to the kerb, and the short crossbars that close the polygons
  const rim = new Path2D()
  const dim = new Path2D()
  const gem = new Path2D()
  for (let k = Math.floor(a / P) - 1; k * P < b + P; k++) {
    const [kx, ky] = knot(k)
    const [nx, ny] = knot(k + 1)
    const seg = (p: Path2D, xa: number, ya: number, xb: number, yb: number) => {
      if (Math.min(xa, xb) < a + 0.4 || Math.max(xa, xb) > b - 0.4) return
      p.moveTo(xa, y + ya)
      p.lineTo(xb, y + yb)
    }
    const j = (hash(k, row, 414) - 0.5) * 2.4
    seg(dim, kx + 0.6, ky - 0.6, kx + 1 + j, 3)
    seg(rim, kx, ky - 0.8, kx + j, 3)
    if (hash(k, row, 415) < 0.45) seg(dim, kx + 0.8, ky - 2.6, nx - 0.8, ny - 2.8)
    if (hash(k, row, 416) < 0.5) {
      const gx = kx + 2.4 + hash(k, row, 417) * 4
      if (gx > a + 1 && gx < b - 1) gem.rect(gx, y + 4 + hash(k, row, 418) * 2.6, 0.9, 0.9)
    }
  }
  c.lineCap = 'round'
  c.strokeStyle = 'rgba(150,120,170,0.6)'
  c.lineWidth = 0.75
  c.stroke(dim)
  c.strokeStyle = '#ffffff'
  c.lineWidth = 0.9
  c.stroke(rim)
  c.fillStyle = '#ffffff'
  c.fill(gem)
}

/** built surfaces of Oslo, Valletta, Bern and Karlovy Vary; world positions only, one fill per colour (`under` names grounds first) */
function keepSheet(c: Ctx, kind: KeepSheet, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const { on, flush } = colourBatch(c)
  const base = (col: string) => {
    c.fillStyle = col
    c.fillRect(x0, y0, x1 - x0, y1 - y0)
  }
  const dark = mix(pal.tile, pal.tileDark, 0.5)
  const lit = mix(pal.tile, pal.tileLight, 0.5)
  const cells = (w: number, h: number, shift: number, draw: (x: number, y: number, k: number, j: number) => void) => {
    for (let j = Math.floor(y0 / h) - 1; j * h < y1; j++) for (let k = Math.floor(x0 / w) - 1; k * w < x1; k++) draw(k * w + (j & 1) * shift, j * h, k, j)
  }
  const dot = (col: string, x: number, y: number, rx: number, ry = rx) => {
    const p = on(col)
    p.moveTo(x + rx, y)
    p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  }
  const under = (...cols: string[]) => cols.forEach((q) => on(q))
  if (kind === 'logs') {
    // round logs 12 px high with moss chinking; every 96 px the crossed ends of the side wall stick out in a stack
    base(mix(pal.tile, pal.tileDark, 0.62))
    const END = mix(pal.tileLight, '#f0c088', 0.3)
    const MOSS = mix('#86a060', pal.tileDark, 0.26)
    under(pal.tile, mix(pal.tile, pal.tileLight, 0.16), mix(pal.tile, pal.tileDark, 0.16), lit, MOSS)
    cells(72, 12, 36, (x, y, k, j) => {
      const v = hash(k, j, 801)
      on(v < 0.4 ? pal.tile : v < 0.72 ? mix(pal.tile, pal.tileLight, 0.16) : mix(pal.tile, pal.tileDark, 0.16)).rect(x, y + 0.6, 71, 10.4)
      on(lit).rect(x, y + 1.6, 71, 1.7)
      on('rgba(26,12,22,0.24)').rect(x, y + 7.8, 71, 3.2)
      if (v > 0.5) {
        dot('rgba(40,16,20,0.42)', x + 12 + v * 40, y + 5.6, 2.5, 1.5)
        dot(mix(pal.tile, pal.tileLight, 0.3), x + 12 + v * 40, y + 5.6, 1.1, 0.7)
      }
      if (v < 0.5) on('rgba(26,12,22,0.26)').rect(x + 8 + v * 60, y + 5, 18, 0.8)
      if (hash(k, j, 802) > 0.6) on(MOSS).rect(x + v * 30, y + 10.6, 16, 1.8)
    })
    const ring = dark
    under(ring, END)
    for (let k = Math.floor(x0 / 96) - 1; k * 96 < x1 + 8; k++) for (let j = Math.floor(y0 / 12) - 1; j * 12 < y1; j++) {
      const x = k * 96 + 24 + (j & 1) * 1.6
      dot(ring, x, j * 12 + 6, 6.6, 6)
      dot(END, x - 0.4, j * 12 + 5.6, 5, 4.6)
      dot('rgba(110,56,36,0.5)', x - 0.2, j * 12 + 5.8, 2.9, 2.7)
      dot(mix(END, pal.tileLight, 0.4), x - 0.4, j * 12 + 5.6, 1.5, 1.4)
    }
  } else if (kind === 'balcony') {
    // honey ashlar with closed wooden balconies hung on corbels, each house its own colour
    base(pal.tile)
    const HUES = ['#3f8a68', '#c44a44', '#3e78b4', '#d08a34', '#7c4a6c', '#4a9aa4'].map((q) => mix(q, pal.tile, 0.12))
    const PANE = mix('#30405c', pal.tileDark, 0.3)
    under(mix(pal.tile, pal.tileLight, 0.26), mix(pal.tile, pal.tileDark, 0.1), 'rgba(60,34,30,0.24)', mix(pal.tile, pal.tileDark, 0.34), ...HUES)
    cells(32, 16, 16, (x, y, k, j) => {
      const v = hash(k, j, 811)
      if (v < 0.3) on(mix(pal.tile, pal.tileLight, 0.26)).rect(x, y, 32, 16)
      else if (v > 0.74) on(mix(pal.tile, pal.tileDark, 0.1)).rect(x, y, 32, 16)
      on('rgba(60,34,30,0.24)').rect(x, y + 15.2, 32, 0.8)
      on('rgba(60,34,30,0.24)').rect(x, y, 0.8, 16)
    })
    cells(72, 64, 36, (x, y, k, j) => {
      const v = hash(k, j, 812)
      if (v > 0.84) {
        // a shuttered window instead
        on(mix(pal.tile, pal.tileDark, 0.34)).rect(x + 22, y + 12, 24, 34)
        const h = on(HUES[Math.floor(hash(k, j, 813) * 6)])
        h.rect(x + 24, y + 14, 9.4, 30)
        h.rect(x + 34.6, y + 14, 9.4, 30)
        for (let q = 0; q < 7; q++) on('rgba(24,14,34,0.26)').rect(x + 24, y + 17 + q * 4, 20, 1)
        return
      }
      const h = HUES[Math.floor(hash(k, j, 813) * 6)]
      for (const dx of [16, 44]) on(mix(pal.tile, pal.tileDark, 0.34)).rect(x + dx, y + 46, 5, 8)
      on(h).rect(x + 10, y + 8, 46, 39)
      on('rgba(255,244,220,0.4)').rect(x + 8, y + 5.6, 50, 2.6)
      on('rgba(24,14,34,0.3)').rect(x + 8, y + 8.2, 50, 1.6)
      for (let q = 0; q < 3; q++) {
        on(hash(k * 3 + q, j, 814) > 0.7 ? '#ffd890' : PANE).rect(x + 13.4 + q * 13.6, y + 12, 11.4, 15)
        on('rgba(255,250,236,0.34)').rect(x + 14.4 + q * 13.6, y + 13, 2, 13)
        on('rgba(255,244,220,0.3)').rect(x + 13.4 + q * 13.6, y + 31, 11.4, 1)
        on('rgba(24,14,34,0.22)').rect(x + 13.4 + q * 13.6, y + 41, 11.4, 1)
      }
      on('rgba(24,14,34,0.26)').rect(x + 10, y + 44, 46, 3)
    })
  } else if (kind === 'arcade') {
    // green-grey sandstone arcades: a low round arch with a lamp deep inside, above it a window pair over a box of geraniums
    base(pal.tile)
    // the arch stays close to the stone: a dark one reads as a passage to walk into
    const DEEP = mix(pal.tileDark, pal.tile, 0.46)
    const RED = mix('#e8483c', pal.tile, 0.06)
    const LEAF = mix('#4e8c46', pal.tile, 0.08)
    const SHUT = mix('#4a7c68', pal.tile, 0.12)
    under(mix(pal.tile, pal.tileLight, 0.2), mix(pal.tile, pal.tileDark, 0.12), 'rgba(22,26,24,0.22)', lit, DEEP, SHUT, LEAF, RED)
    cells(32, 16, 16, (x, y, k, j) => {
      const v = hash(k, j, 821)
      if (v < 0.32) on(mix(pal.tile, pal.tileLight, 0.2)).rect(x, y, 32, 16)
      else if (v > 0.72) on(mix(pal.tile, pal.tileDark, 0.12)).rect(x, y, 32, 16)
      on('rgba(22,26,24,0.22)').rect(x, y + 15.2, 32, 0.8)
      on('rgba(22,26,24,0.22)').rect(x, y, 0.8, 16)
    })
    cells(64, 96, 32, (x, y, k, j) => {
      const v = hash(k, j, 822)
      // window pair, open shutters, flower box
      on(DEEP).rect(x + 22, y + 8, 9, 18)
      on(DEEP).rect(x + 34, y + 8, 9, 18)
      if (v > 0.7) on(mix('#ffd890', pal.tile, 0.35)).rect(x + 34, y + 8, 9, 18)
      on(SHUT).rect(x + 14, y + 8, 7, 18)
      on(SHUT).rect(x + 44, y + 8, 7, 18)
      on(lit).rect(x + 20, y + 5.4, 25, 2)
      on(LEAF).rect(x + 17, y + 27, 31, 4)
      for (let q = 0; q < 7; q++) dot(RED, x + 19 + q * 4.5, y + 26.4 + (q % 2) * 1.6, 2)
      on('rgba(22,26,24,0.3)').rect(x, y + 36, 64, 1.6)
      on(lit).rect(x, y + 34, 64, 2)
      // the arch
      const a = on(lit)
      a.moveTo(x + 5, y + 92)
      a.lineTo(x + 5, y + 66)
      a.ellipse(x + 32, y + 66, 27, 25, 0, Math.PI, Math.PI * 2)
      a.lineTo(x + 59, y + 92)
      a.closePath()
      const p = on(DEEP)
      p.moveTo(x + 9, y + 92)
      p.lineTo(x + 9, y + 67)
      p.ellipse(x + 32, y + 67, 23, 21, 0, Math.PI, Math.PI * 2)
      p.lineTo(x + 55, y + 92)
      p.closePath()
      // a hanging lantern on its chain, a shop door and a bright window behind it
      const LAMP = mix(mix('#ffd88c', pal.tile, 0.4), pal.tileDark, 0.16)
      const WOOD = mix(mix('#7c5038', pal.tile, 0.3), pal.tileDark, 0.2)
      on(WOOD).rect(x + 13, y + 70, 12, 22)
      on(WOOD).rect(x + 30, y + 72, 21, 14)
      on(LAMP).rect(x + 15, y + 72, 8, 8)
      on(LAMP).rect(x + 32, y + 74, 8, 10)
      on(LAMP).rect(x + 41.4, y + 74, 8, 10)
      dot('rgba(255,206,120,0.16)', x + 32, y + 60, 11, 9)
      on('#fff0c0').rect(x + 29.8, y + 56, 4.4, 6.6)
      const l = on(mix(pal.tileDark, '#0c0a14', 0.4))
      l.rect(x + 31.6, y + 46, 0.8, 9)
      l.rect(x + 28.6, y + 54.6, 6.8, 1.6)
      l.rect(x + 28.6, y + 62.4, 6.8, 1.4)
      l.rect(x + 31.7, y + 56, 0.7, 6.6)
    })
  } else if (kind === 'gears') {
    // inside the clock: dark riveted plates, brass wheels of three sizes meshing across them
    base(mix(pal.tile, pal.tileDark, 0.4))
    const G1 = mix(pal.tile, '#e8b04a', 0.72)
    const G2 = mix(pal.tile, '#c88a4c', 0.7)
    const HOLE = mix(pal.tile, pal.tileDark, 0.52)
    under(mix(pal.tile, pal.tileDark, 0.3), mix(pal.tile, pal.tileDark, 0.46), 'rgba(12,10,24,0.3)', G2, G1, HOLE)
    cells(64, 48, 32, (x, y, k, j) => {
      on(hash(k, j, 831) < 0.5 ? mix(pal.tile, pal.tileDark, 0.3) : mix(pal.tile, pal.tileDark, 0.46)).rect(x, y, 63, 47)
      on('rgba(255,226,170,0.22)').rect(x, y, 63, 1.2)
      for (const [dx, dy] of [[4, 4], [59, 4], [4, 43], [59, 43]] as const) dot('rgba(255,226,170,0.42)', x + dx, y + dy, 1.3)
    })
    const wheel = (col: string, x: number, y: number, r: number, n: number, a0: number) => {
      const p = on(col)
      for (let k = 0; k < n; k++) {
        const a = a0 + (k / n) * Math.PI * 2
        const w = (Math.PI / n) * 0.62
        p.moveTo(x + Math.cos(a - w) * r * 0.9, y + Math.sin(a - w) * r * 0.9)
        p.lineTo(x + Math.cos(a - w * 0.6) * r * 1.14, y + Math.sin(a - w * 0.6) * r * 1.14)
        p.lineTo(x + Math.cos(a + w * 0.6) * r * 1.14, y + Math.sin(a + w * 0.6) * r * 1.14)
        p.lineTo(x + Math.cos(a + w) * r * 0.9, y + Math.sin(a + w) * r * 0.9)
        p.closePath()
      }
      dot(col, x, y, r)
      const s = r > 14 ? 5 : 4
      for (let k = 0; k < s; k++) {
        const a = a0 + 0.3 + (k / s) * Math.PI * 2
        dot(HOLE, x + Math.cos(a) * r * 0.54, y + Math.sin(a) * r * 0.54, r * 0.24)
      }
      dot('rgba(255,240,200,0.6)', x, y, r * 0.17)
      const h = on('rgba(255,240,200,0.42)')
      h.moveTo(x + Math.cos(3.4) * r * 0.86, y + Math.sin(3.4) * r * 0.86)
      h.ellipse(x, y, r * 0.86, r * 0.86, 0, 3.4, 5)
      h.ellipse(x, y, r * 0.78, r * 0.78, 0, 5, 3.4, true)
      h.closePath()
    }
    cells(112, 96, 56, (x, y, k, j) => {
      const a = hash(k, j, 832) * 1.2
      wheel(G2, x + 66, y + 62, 14, 12, a)
      wheel(G1, x + 34, y + 36, 24, 18, a * 0.6)
      wheel(G1, x + 88, y + 24, 10, 10, a + 0.2)
    })
  } else {
    // the glassworks: dark shelves 32 px apart, on them cut goblets, bowls and vases in deep colours with a bright edge
    base(mix(pal.tile, pal.tileDark, 0.56))
    const HUES = ['#d83c60', '#3c78d0', '#38a884', '#e8a43c', '#8c58c0', '#f0e8f4'].map((q) => mix(q, pal.tile, 0.14))
    under(mix(pal.tile, pal.tileDark, 0.46), pal.tile, lit, ...HUES)
    cells(96, 32, 0, (x, y, k) => {
      if (k & 1) on(mix(pal.tile, pal.tileDark, 0.46)).rect(x, y, 96, 27)
      on(pal.tile).rect(x, y + 27, 96, 5)
      on(lit).rect(x, y + 27, 96, 1.4)
      on('rgba(14,8,24,0.32)').rect(x, y, 96, 3)
      on(pal.tile).rect(x, y, 3, 32)
      on('rgba(255,226,180,0.3)').rect(x + 0.4, y, 0.9, 32)
    })
    cells(24, 32, 0, (x, y, k, j) => {
      const v = hash(k, j, 841)
      const col = HUES[Math.floor(hash(k, j, 842) * 6)]
      const X = x + 13.4
      const Y = y + 27
      const p = on(col)
      if (v < 0.34) {
        // goblet
        p.moveTo(X - 5.4, Y - 20)
        p.quadraticCurveTo(X - 5, Y - 10, X - 0.9, Y - 9)
        p.lineTo(X - 0.9, Y - 2)
        p.lineTo(X - 4, Y)
        p.lineTo(X + 4, Y)
        p.lineTo(X + 0.9, Y - 2)
        p.lineTo(X + 0.9, Y - 9)
        p.quadraticCurveTo(X + 5, Y - 10, X + 5.4, Y - 20)
        p.closePath()
        on('rgba(255,255,255,0.5)').rect(X - 5.4, Y - 20.6, 10.8, 1.2)
      } else if (v < 0.66) {
        // vase
        p.moveTo(X - 3.4, Y - 21)
        p.quadraticCurveTo(X - 1.4, Y - 16, X - 5.8, Y - 9)
        p.quadraticCurveTo(X - 6, Y - 3, X - 3, Y)
        p.lineTo(X + 3, Y)
        p.quadraticCurveTo(X + 6, Y - 3, X + 5.8, Y - 9)
        p.quadraticCurveTo(X + 1.4, Y - 16, X + 3.4, Y - 21)
        p.closePath()
        on('rgba(255,255,255,0.5)').rect(X - 3.6, Y - 21.4, 7.2, 1.2)
      } else if (v < 0.92) {
        // cut bowl
        p.moveTo(X - 9, Y - 11)
        p.quadraticCurveTo(X - 7.4, Y - 2, X - 3, Y)
        p.lineTo(X + 3, Y)
        p.quadraticCurveTo(X + 7.4, Y - 2, X + 9, Y - 11)
        p.closePath()
        on('rgba(255,255,255,0.5)').rect(X - 9, Y - 11.8, 18, 1.2)
      } else return
      const g = on('rgba(255,255,255,0.4)')
      for (const d of [-2.6, 0.6]) {
        g.moveTo(X + d, Y - 8.6)
        g.lineTo(X + d + 1.4, Y - 5.6)
        g.lineTo(X + d, Y - 2.6)
        g.lineTo(X + d - 1.4, Y - 5.6)
        g.closePath()
      }
    })
  }
  flush()
}

/** surfaces of Agra, Ushuaia, Harbin and Chiang Mai; all hang on world positions */
function wonderSheet(c: Ctx, kind: WonderSheet, x0: number, x1: number, y0: number, y1: number, pal: Pal) {
  const { on, flush } = colourBatch(c)
  const W = x1 - x0
  const base = (col: string) => {
    c.fillStyle = col
    c.fillRect(x0, y0, W, y1 - y0)
  }
  const dark = mix(pal.tile, pal.tileDark, 0.5)
  const lit = mix(pal.tile, pal.tileLight, 0.5)
  const cells = (w: number, h: number, shift: number, draw: (x: number, y: number, k: number, j: number) => void) => {
    for (let j = Math.floor(y0 / h) - 1; j * h < y1; j++) for (let k = Math.floor(x0 / w) - 1; k * w < x1; k++) draw(k * w + (j & 1) * shift, j * h, k, j)
  }
  const dot = (col: string, x: number, y: number, rx: number, ry = rx) => {
    const p = on(col)
    p.moveTo(x + rx, y)
    p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  }
  const gem = (col: string, x: number, y: number, a: number, b: number) => {
    const p = on(col)
    p.moveTo(x, y - b)
    p.lineTo(x + a, y)
    p.lineTo(x, y + b)
    p.lineTo(x - a, y)
    p.closePath()
  }
  const under = (...cols: string[]) => cols.forEach((q) => on(q))
  if (kind === 'inlay') {
    // polished slabs 48 x 64: a flowering spray of coloured stones in one, a pierced lattice screen in the next
    base(pal.tile)
    const RED = mix('#b8402c', pal.tile, 0.12)
    const JADE = mix('#2c7860', pal.tile, 0.14)
    const LAPIS = mix('#2c549c', pal.tile, 0.14)
    const HOLE = mix(pal.tile, pal.tileDark, 0.62)
    const PANEL = mix(pal.tile, pal.tileLight, 0.34)
    under(mix(pal.tile, pal.tileLight, 0.14), PANEL, HOLE, dark, JADE, RED, LAPIS)
    cells(48, 64, 0, (x, y, k, j) => {
      if ((k + j) & 1) on(mix(pal.tile, pal.tileLight, 0.14)).rect(x, y, 48, 64)
      on('rgba(52,30,52,0.34)').rect(x, y, 0.9, 64)
      on('rgba(52,30,52,0.34)').rect(x, y + 63, 48, 1)
      on('rgba(255,250,236,0.55)').rect(x + 1, y + 0.4, 47, 1)
      if ((k + j) & 1) {
        on(PANEL).rect(x + 6, y + 7, 36, 50)
        for (let q = 0; q < 8; q++) for (let i = 0; i < (q & 1 ? 4 : 5); i++) gem(HOLE, x + 10.4 + i * 6.8 + (q & 1 ? 3.4 : 0), y + 11.4 + q * 5.9, 2.5, 3.6)
        return
      }
      const p = on(dark)
      p.rect(x + 5, y + 6, 38, 0.9)
      p.rect(x + 5, y + 57, 38, 0.9)
      p.rect(x + 5, y + 6, 0.9, 51)
      p.rect(x + 42.1, y + 6, 0.9, 51)
      const f = hash(k, j, 861) < 0.5 ? RED : LAPIS
      const g = f === RED ? LAPIS : RED
      on(JADE).rect(x + 23.4, y + 22, 1.3, 30)
      for (const s of [-1, 1]) {
        const l = on(JADE)
        l.moveTo(x + 24, y + 48)
        l.quadraticCurveTo(x + 24 + s * 9, y + 45, x + 24 + s * 11, y + 34)
        l.quadraticCurveTo(x + 24 + s * 5, y + 40, x + 24, y + 48)
        l.moveTo(x + 24, y + 36)
        l.quadraticCurveTo(x + 24 + s * 6, y + 34, x + 24 + s * 8, y + 25)
        l.quadraticCurveTo(x + 24 + s * 3, y + 29, x + 24, y + 36)
        for (let q = 0; q < 5; q++) dot(g, x + 24 + s * 11 + Math.cos(q * 1.257) * 2, y + 30 + Math.sin(q * 1.257) * 2, 1.5)
      }
      for (let q = 0; q < 6; q++) dot(f, x + 24 + Math.cos(q * 1.047) * 3.8, y + 17 + Math.sin(q * 1.047) * 3.8, 2.5)
      dot('#f0c46c', x + 24, y + 17, 1.9)
    })
  } else if (kind === 'plinth') {
    // the terrace of the long pool: broad white slabs, a net of slim rose stones drawing stars where the slabs meet
    base(pal.tile)
    const ROSE = mix('#c4746c', pal.tile, 0.4)
    const VEIN = mix(pal.tile, pal.tileDark, 0.16)
    under(mix(pal.tile, pal.tileLight, 0.5), mix(pal.tile, pal.tileDark, 0.07), VEIN, ROSE)
    cells(64, 48, 0, (x, y, k, j) => {
      const v = hash(k, j, 865)
      if (v < 0.4) on(mix(pal.tile, pal.tileLight, 0.5)).rect(x, y, 64, 48)
      else if (v > 0.74) on(mix(pal.tile, pal.tileDark, 0.07)).rect(x, y, 64, 48)
      const p = on(VEIN)
      const s = 14 + v * 24
      p.moveTo(x + s, y + 3)
      p.lineTo(x + s + 9, y + 18)
      p.lineTo(x + s + 5, y + 31)
      p.lineTo(x + s + 16, y + 45)
      p.lineTo(x + s + 6.4, y + 31.4)
      p.lineTo(x + s + 7.6, y + 18.4)
      p.closePath()
      on('rgba(60,60,100,0.3)').rect(x, y + 47, 64, 1)
      on('rgba(60,60,100,0.3)').rect(x + 63, y, 1, 48)
      on('rgba(255,255,255,0.7)').rect(x, y, 64, 1.2)
      // a star on every joint
      gem(ROSE, x, y, 3, 10)
      gem(ROSE, x, y, 10, 3)
      gem(ROSE, x + 32, y, 7, 2.2)
      gem(ROSE, x, y + 24, 2.2, 7)
      gem('#fffaf4', x, y, 3, 3)
    })
  } else if (kind === 'sheesh') {
    // the mirror palace: gilt stems on deep green plaster, hundreds of small convex mirrors
    base(mix(pal.tile, pal.tileDark, 0.24))
    const GOLD = mix('#d0a04c', pal.tile, 0.2)
    const GLASS = ['#c4dcd8', '#8cbcc0', '#ecd8a4']
    under(pal.tile, GOLD, ...GLASS, 'rgba(255,255,255,0.75)')
    cells(48, 48, 0, (x, y, k, j) => {
      if ((k + j) & 1) on(pal.tile).rect(x, y, 48, 48)
      on(GOLD).rect(x, y, 48, 1.2)
      on(GOLD).rect(x, y, 1.2, 48)
      const m = x + 24.6
      const n = y + 24.6
      for (let q = 0; q < 8; q++) {
        const a = (q * Math.PI) / 4
        const p = on(GOLD)
        const u = Math.cos(a)
        const v = Math.sin(a)
        p.moveTo(m + u * 5 - v * 0.6, n + v * 5 + u * 0.6)
        p.lineTo(m + u * 15 - v * 0.6, n + v * 15 + u * 0.6)
        p.lineTo(m + u * 15 + v * 0.6, n + v * 15 - u * 0.6)
        p.lineTo(m + u * 5 + v * 0.6, n + v * 5 - u * 0.6)
        p.closePath()
        const g = GLASS[(q + k + j * 3) & 1 ? 0 : 1]
        gem(q & 1 ? g : GLASS[2], m + u * 16.6, n + v * 16.6, 3.4, 3.4)
      }
      dot(GLASS[Math.floor(hash(k, j, 871) * 3)], m, n, 6)
      dot(mix(GLASS[0], pal.tileDark, 0.3), m + 1, n + 1.2, 3.8)
      dot('rgba(255,255,255,0.75)', m - 2, n - 2.2, 1.7)
      for (const [dx, dy] of [[4.4, 4.4], [44, 4.4], [4.4, 44], [44, 44]] as const) dot(GLASS[1], x + dx, y + dy, 2.1)
    })
  } else if (kind === 'ward') {
    // the old prison, a museum now: warm lime plaster worn to the brick, green iron doors along a gallery rail
    base(pal.tile)
    const DOOR = mix('#5c7c74', pal.tile, 0.36)
    const DOOR_L = mix(DOOR, pal.tileLight, 0.3)
    const BRICK = mix('#a8604c', pal.tile, 0.4)
    const HOLE = mix(pal.tileDark, DOOR, 0.4)
    under(mix(pal.tile, pal.tileLight, 0.2), BRICK, lit, DOOR, DOOR_L, HOLE, dark)
    cells(64, 96, 0, (x, y, k, j) => {
      const v = hash(k, j, 881)
      if (v > 0.6) on(mix(pal.tile, pal.tileLight, 0.2)).rect(x, y, 64, 78)
      if (v < 0.42) {
        const bx = x + 40
        const by = y + 10 + Math.floor(v * 60)
        for (let q = 0; q < 4; q++) on(BRICK).rect(bx + (q & 1) * 5 - (q === 3 ? -4 : 0), by + q * 5, 9, 4), on(BRICK).rect(bx + 10 + (q & 1) * 5, by + q * 5, q > 1 ? 4 : 8, 4)
      }
      on(lit).rect(x + 7, y + 25, 30, 53)
      on(DOOR).rect(x + 10, y + 28, 24, 50)
      on(DOOR_L).rect(x + 10, y + 28, 24, 1.4)
      on(DOOR_L).rect(x + 10, y + 28, 1.4, 50)
      on(HOLE).rect(x + 17, y + 35, 10, 8)
      for (const d of [2, 4.6, 7.2]) on(DOOR_L).rect(x + 17 + d, y + 35, 1, 8)
      on(HOLE).rect(x + 28.6, y + 54, 3, 5)
      for (const q of [48, 66]) {
        on(HOLE).rect(x + 10, y + q, 24, 1)
        for (const d of [13, 19, 25, 31]) dot(DOOR_L, x + d, y + q + 3, 0.9)
      }
      on(dark).rect(x, y + 78, 64, 3)
      on(lit).rect(x, y + 78, 64, 1)
      on(dark).rect(x, y + 87, 64, 1.4)
      for (let q = 0; q < 8; q++) on(dark).rect(x + q * 8 + 3, y + 81, 1.2, 15)
    })
  } else if (kind === 'bands') {
    // the lighthouse: broad red and white limewash over its brick, thin enough that the courses still show
    const RED = 'rgba(196,48,44,0.74)'
    const WHITE = 'rgba(250,244,232,0.8)'
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
      const r = ((j % 2) + 2) % 2 === 0
      on(r ? RED : WHITE).rect(x0, j * 64, W, 64)
      on('rgba(40,20,44,0.3)').rect(x0, j * 64 + 62.6, W, 1.4)
      on('rgba(255,246,226,0.4)').rect(x0, j * 64, W, 1.2)
    }
    cells(56, 32, 28, (x, y, k, j) => {
      const v = hash(k, j, 885)
      if (v < 0.14) dot('rgba(120,60,56,0.13)', x + 12 + v * 200, y + 13 + v * 40, 6 + v * 30, 3)
      if (v > 0.7) on('rgba(110,70,60,0.24)').rect(x + 8 + v * 20, y, 1.6, 20 * v)
    })
  } else if (kind === 'sawn') {
    // blocks sawn out of the river: clear blue ice, rows of trapped bubbles, the saw's upright strokes, frosted joints
    base(pal.tile)
    const PALE = mix(pal.tile, pal.tileLight, 0.26)
    const DEEP = mix(pal.tile, pal.tileDark, 0.24)
    under(PALE, DEEP, 'rgba(236,250,255,0.24)', 'rgba(16,44,92,0.2)')
    cells(80, 48, 40, (x, y, k, j) => {
      const v = hash(k, j, 891)
      if (v < 0.36) on(PALE).rect(x, y, 80, 48)
      else if (v > 0.68) on(DEEP).rect(x, y, 80, 48)
      const p = on('rgba(236,250,255,0.24)')
      const s = 10 + v * 34
      p.moveTo(x + s, y)
      p.lineTo(x + s + 16, y)
      p.lineTo(x + s - 6, y + 48)
      p.lineTo(x + s - 18, y + 48)
      p.closePath()
      for (let q = 0; q < 9; q++) on('rgba(16,44,92,0.2)').rect(x + 5 + q * 8.6, y + 3 + hash(k * 9 + q, j, 892) * 8, 0.7, 16 + hash(k * 9 + q, j, 893) * 22)
      for (let q = 0; q < 5; q++) dot('rgba(240,252,255,0.6)', x + 60 + ((q * 7) % 11) + v * 4, y + 10 + q * 7, 1 + ((q * 3) % 4) * 0.35)
      on('rgba(244,252,255,0.8)').rect(x, y, 80, 1.7)
      on('rgba(244,252,255,0.8)').rect(x, y, 1.7, 48)
      on('rgba(12,36,84,0.4)').rect(x, y + 46.6, 80, 1.4)
      on('rgba(12,36,84,0.4)').rect(x + 78.8, y, 1.2, 48)
    })
  } else if (kind === 'glowice') {
    // ice bricks with lamps frozen inside: the colour drifts from field to field, every brick has a bright heart
    base(mix(pal.tile, pal.tileDark, 0.2))
    const HUES = ['#e85cb0', '#5ce0ec', '#f8c45c', '#8c7cf0', '#6ce0a0'].map((q) => mix(q, pal.tile, 0.42))
    under(pal.tile, ...HUES, 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0.34)')
    cells(48, 24, 24, (x, y, k, j) => {
      const f = Math.floor(hash(Math.floor((k + (j & 1) * 0.5) / 3), Math.floor(j / 3), 895) * 8)
      const col = f < 5 ? HUES[f] : pal.tile
      on(col).rect(x + 0.8, y + 0.8, 46.4, 22.4)
      dot('rgba(255,255,255,0.2)', x + 24, y + 12, 18, 7.6)
      dot('rgba(255,255,255,0.34)', x + 24, y + 12, 9, 3.6)
      on('rgba(248,252,255,0.72)').rect(x + 0.8, y + 0.8, 46.4, 1.3)
      on('rgba(248,252,255,0.72)').rect(x + 0.8, y + 0.8, 1.2, 22.4)
      on('rgba(24,16,72,0.34)').rect(x + 0.8, y + 21.4, 46.4, 1.8)
    })
  } else if (kind === 'parasol') {
    // paper umbrellas drying on the wall, seen from above: bamboo ribs, painted rings, a flower or two
    base(mix(pal.tile, pal.tileDark, 0.3))
    for (let k = Math.floor(x0 / 8); k * 8 < x1; k++) on(mix(pal.tile, pal.tileDark, 0.44)).rect(k * 8, y0, 1.2, y1 - y0)
    flush()
    const HUES = ['#d8483c', '#e8a03c', '#3c94a0', '#d86c94', '#5c9c5c', '#7c64b0'].map((q) => mix(q, pal.tile, 0.2))
    // back row first: each cell paints whole circles, so its own batch keeps them overlapping
    for (let j = Math.floor(y0 / 44) - 1; j * 44 < y1 + 30; j++) for (let k = Math.floor(x0 / 52) - 1; k * 52 < x1 + 30; k++) {
      const x = k * 52 + (j & 1) * 26 + 26
      const y = j * 44 + 22
      if (x + 28 < x0 || x - 28 > x1 || y + 28 < y0 || y - 28 > y1) continue
      const h = Math.floor(hash(k, j, 897) * 6)
      const ring = (r: number, col: string) => {
        c.beginPath()
        c.arc(x, y, r, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
      ring(27.4, 'rgba(48,20,32,0.5)')
      ring(26, HUES[h])
      ring(18.6, mix(HUES[h], pal.tileLight, 0.44))
      ring(16.6, HUES[h])
      c.beginPath()
      for (let q = 0; q < 8; q++) {
        const a = (q * Math.PI) / 8 + 0.2
        c.moveTo(x - Math.cos(a) * 26, y - Math.sin(a) * 26)
        c.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26)
      }
      c.lineWidth = 0.8
      c.strokeStyle = 'rgba(48,20,32,0.36)'
      c.stroke()
      c.beginPath()
      c.arc(x, y, 25, Math.PI * 0.95, Math.PI * 1.6)
      c.lineWidth = 1.4
      c.strokeStyle = 'rgba(255,244,214,0.6)'
      c.stroke()
      if (h % 2) for (let q = 0; q < 5; q++) {
        c.beginPath()
        c.arc(x + 9 + Math.cos(q * 1.257) * 2.8, y - 8 + Math.sin(q * 1.257) * 2.8, 2.1, 0, Math.PI * 2)
        c.fillStyle = '#fff0dc'
        c.fill()
      }
      ring(3, mix(pal.tileDark, HUES[h], 0.3))
      ring(1.5, pal.tileLight)
    }
    return
  } else if (kind === 'stencil') {
    // Lanna lacquer: gold leaf stencilled on deep red, lotus lozenges between beaded bands
    base(pal.tile)
    const GOLD = mix('#f0b848', pal.tile, 0.14)
    const DIM = mix('#d09038', pal.tile, 0.3)
    under(mix(pal.tile, pal.tileDark, 0.22), DIM, pal.tile, GOLD)
    cells(48, 64, 0, (x, y, k) => {
      if (k & 1) on(mix(pal.tile, pal.tileDark, 0.22)).rect(x, y + 10, 48, 54)
      on(DIM).rect(x, y, 48, 10)
      on(GOLD).rect(x, y, 48, 1.4)
      on('rgba(40,8,24,0.4)').rect(x, y + 9, 48, 1.4)
      for (let q = 0; q < 6; q++) gem('rgba(96,20,28,0.8)', x + 4 + q * 8, y + 5.2, 2.6, 2.6)
      const m = x + 24
      const n = y + 37
      gem(DIM, m, n, 18, 22)
      gem(pal.tile, m, n, 16, 19.6)
      for (const [dx, dy, a, b] of [[0, -4, 3.6, 11], [-6.4, 0, 3, 8], [6.4, 0, 3, 8], [0, 9, 9, 2.6]] as const) gem(GOLD, m + dx, n + dy, a, b)
      dot(GOLD, m, n - 21, 1.6)
      for (const s of [-1, 1]) for (const q of [-18, 18]) {
        dot(DIM, x + 24 + s * 20, n + q, 2.6)
        dot(GOLD, x + 24 + s * 20 - 0.6, n + q - 0.6, 1.2)
      }
    })
  } else {
    // hill weaving on the night stalls: indigo cloth crossed by bright bands, zigzags and small diamonds
    base(pal.tile)
    const PINK = mix('#e85888', pal.tile, 0.16)
    const YEL = mix('#f4b840', pal.tile, 0.16)
    const TEAL = mix('#3cb0a4', pal.tile, 0.2)
    const RED = mix('#d8442c', pal.tile, 0.16)
    under(dark, PINK, TEAL, YEL, RED)
    for (let j = Math.floor(y0 / 64); j * 64 < y1; j++) {
      const y = j * 64
      on(dark).rect(x0, y, W, 5)
      on(PINK).rect(x0, y + 6, W, 3)
      on(YEL).rect(x0, y + 10, W, 1.4)
      on(TEAL).rect(x0, y + 30, W, 2.4)
      on(RED).rect(x0, y + 34, W, 6)
      on(YEL).rect(x0, y + 41, W, 1.4)
      on('rgba(20,10,40,0.34)').rect(x0, y + 62.4, W, 1.6)
    }
    cells(16, 64, 0, (x, y, k) => {
      gem(YEL, x + 8, y + 20, 5, 6.4)
      gem(k & 1 ? PINK : TEAL, x + 8, y + 20, 2.8, 3.8)
      gem('#fff0d0', x + 8, y + 37, 3, 2.2)
      const p = on(k & 1 ? TEAL : PINK)
      p.moveTo(x, y + 58)
      p.lineTo(x + 8, y + 47)
      p.lineTo(x + 16, y + 58)
      p.lineTo(x + 16, y + 54)
      p.lineTo(x + 8, y + 43.4)
      p.lineTo(x, y + 54)
      p.closePath()
    })
    cells(96, 256, 0, (x) => {
      on('rgba(20,10,40,0.24)').rect(x, y0, 2.4, y1 - y0)
      on('rgba(255,240,220,0.18)').rect(x + 2.4, y0, 1.2, y1 - y0)
    })
  }
  flush()
}
