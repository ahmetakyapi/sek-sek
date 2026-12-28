/**
 * Bölüm finalleri: meydan kapısı (@) oyuncuyu buraya geçirir.
 *   [duvar] varış + bayrak → meydan yolu (şehre özgü bulmaca / meydan okuma) → bayrak → boss arenası → kapı → çıkış
 * Meydan yolları şehir başına bir dosyada (game/finales/<şehir>.ts); arena burada, boss’un hareketine göre kurulur.
 */
import { BOSSES } from '../boss'
import type { CityKey } from '../types'
import { prelude as istanbul } from './istanbul'
import { prelude as kocaeli } from './kocaeli'
import { prelude as canakkale } from './canakkale'
import { prelude as diyarbakir } from './diyarbakir'
import { prelude as izmir } from './izmir'
import { prelude as sinop } from './sinop'
import { prelude as ankara } from './ankara'
import { prelude as konya } from './konya'
import { prelude as nevsehir } from './nevsehir'
import { prelude as adana } from './adana'
import { prelude as gaziantep } from './gaziantep'
import { prelude as mardin } from './mardin'
import { prelude as malatya } from './malatya'
import { prelude as corum } from './corum'
import { prelude as ordu } from './ordu'
import { prelude as trabzon } from './trabzon'
import { prelude as sivas } from './sivas'
import { prelude as ardahan } from './ardahan'
import { prelude as bayburt } from './bayburt'
import { prelude as edirne } from './edirne'
import { prelude as bursa } from './bursa'
import { prelude as antalya } from './antalya'
import { prelude as sanliurfa } from './sanliurfa'
import { prelude as van } from './van'
import { prelude as erzurum } from './erzurum'
import { prelude as eskisehir } from './eskisehir'
import { prelude as hatay } from './hatay'
import { prelude as kayseri } from './kayseri'
import { prelude as amasya } from './amasya'
import { prelude as mugla } from './mugla'
import { prelude as rize } from './rize'
import { prelude as artvin } from './artvin'
import { prelude as kars } from './kars'
import { prelude as bitlis } from './bitlis'
import { prelude as agri } from './agri'
import { prelude as giresun } from './giresun'
import { prelude as tokat } from './tokat'
import { prelude as denizli } from './denizli'
import { prelude as zonguldak } from './zonguldak'
import { prelude as mersin } from './mersin'
import { prelude as aydin } from './aydin'
import { prelude as balikesir } from './balikesir'
import { prelude as elazig } from './elazig'
import { prelude as afyon } from './afyon'
import { prelude as bingol } from './bingol'
import { prelude as adiyaman } from './adiyaman'
import { prelude as kastamonu } from './kastamonu'
import { prelude as karabuk } from './karabuk'
import { prelude as kutahya } from './kutahya'
import { prelude as samsun } from './samsun'
import { prelude as isparta } from './isparta'
import { prelude as kahramanmaras } from './kahramanmaras'
import { prelude as manisa } from './manisa'
import { prelude as bolu } from './bolu'
import { prelude as erzincan } from './erzincan'
import { prelude as tekirdag } from './tekirdag'
import { prelude as gumushane } from './gumushane'
import { prelude as tunceli } from './tunceli'
import { prelude as burdur } from './burdur'
import { prelude as aksaray } from './aksaray'
import { prelude as hakkari } from './hakkari'
import { prelude as sakarya } from './sakarya'
import { prelude as usak } from './usak'
import { prelude as nigde } from './nigde'
import { prelude as siirt } from './siirt'
import { prelude as kirklareli } from './kirklareli'
import { prelude as yozgat } from './yozgat'
import { prelude as karaman } from './karaman'
import { prelude as batman } from './batman'
import { prelude as bilecik } from './bilecik'
import { prelude as cankiri } from './cankiri'
import { prelude as igdir } from './igdir'
import { prelude as osmaniye } from './osmaniye'
import { prelude as duzce } from './duzce'
import { prelude as kirsehir } from './kirsehir'
import { prelude as mus } from './mus'
import { prelude as kilis } from './kilis'
import { prelude as yalova } from './yalova'
import { prelude as bartin } from './bartin'
import { prelude as kirikkale } from './kirikkale'
import { prelude as sirnak } from './sirnak'
import { prelude as atina } from './atina'
import { prelude as roma } from './roma'
import { prelude as paris } from './paris'
import { prelude as amsterdam } from './amsterdam'
import { prelude as prag } from './prag'
import { prelude as viyana } from './viyana'
import { prelude as barselona } from './barselona'
import { prelude as lizbon } from './lizbon'
import { prelude as londra } from './londra'
import { prelude as berlin } from './berlin'
import { prelude as venedik } from './venedik'
import { prelude as budapeste } from './budapeste'
import { prelude as newyork } from './newyork'
import { prelude as meksiko } from './meksiko'
import { prelude as havana } from './havana'
import { prelude as rio } from './rio'
import { prelude as buenosaires } from './buenosaires'
import { prelude as cusco } from './cusco'
import { prelude as tokyo } from './tokyo'
import { prelude as kyoto } from './kyoto'
import { prelude as seul } from './seul'
import { prelude as pekin } from './pekin'
import { prelude as bangkok } from './bangkok'
import { prelude as semerkant } from './semerkant'
import { prelude as sanfrancisco } from './sanfrancisco'
import { prelude as jaipur } from './jaipur'
import { prelude as hongkong } from './hongkong'
import { prelude as chicago } from './chicago'
import { prelude as reykjavik } from './reykjavik'
import { prelude as neworleans } from './neworleans'
import { prelude as singapur } from './singapur'
import { prelude as edinburgh } from './edinburgh'
import { prelude as honolulu } from './honolulu'
import { prelude as kathmandu } from './kathmandu'
import { prelude as petra } from './petra'
import { prelude as kopenhag } from './kopenhag'
import { prelude as dubrovnik } from './dubrovnik'
import { prelude as sevilla } from './sevilla'
import { prelude as krakov } from './krakov'
import { prelude as quebec } from './quebec'
import { prelude as cartagena } from './cartagena'
import { prelude as valparaiso } from './valparaiso'
import { prelude as hanoi } from './hanoi'
import { prelude as isfahan } from './isfahan'
import { prelude as dubai } from './dubai'
import { prelude as floransa } from './floransa'
import { prelude as salzburg } from './salzburg'
import { prelude as bergen } from './bergen'
import { prelude as porto } from './porto'
import { prelude as montevideo } from './montevideo'
import { prelude as oaxaca } from './oaxaca'
import { prelude as vancouver } from './vancouver'
import { prelude as sanghay } from './sanghay'
import { prelude as varanasi } from './varanasi'
import { prelude as taipei } from './taipei'
import { prelude as stokholm } from './stokholm'
import { prelude as bruksel } from './bruksel'
import { prelude as zurih } from './zurih'
import { prelude as kito } from './kito'
import { prelude as toronto } from './toronto'
import { prelude as lapaz } from './lapaz'
import { prelude as osaka } from './osaka'
import { prelude as ulanbator } from './ulanbator'
import { prelude as manila } from './manila'
import { prelude as siemreap } from './siemreap'
import { prelude as pisa } from './pisa'
import { prelude as nurnberg } from './nurnberg'
import { prelude as cenevre } from './cenevre'
import { prelude as houston } from './houston'
import { prelude as uyuni } from './uyuni'
import { prelude as nazca } from './nazca'
import { prelude as baku } from './baku'
import { prelude as sian } from './sian'
import { prelude as kanazawa } from './kanazawa'
import { prelude as dunhuang } from './dunhuang'
import { prelude as napoli } from './napoli'
import { prelude as dublin } from './dublin'
import { prelude as valensiya } from './valensiya'
import { prelude as losangeles } from './losangeles'
import { prelude as panama } from './panama'
import { prelude as montreal } from './montreal'
import { prelude as chongqing } from './chongqing'
import { prelude as yogyakarta } from './yogyakarta'
import { prelude as tiflis } from './tiflis'
import { prelude as kualalumpur } from './kualalumpur'
import { prelude as oslo } from './oslo'
import { prelude as valletta } from './valletta'
import { prelude as bern } from './bern'
import { prelude as karlovyvary } from './karlovyvary'
import { prelude as guanajuato } from './guanajuato'
import { prelude as ushuaia } from './ushuaia'
import { prelude as sanjose } from './sanjose'
import { prelude as agra } from './agra'
import { prelude as harbin } from './harbin'
import { prelude as chiangmai } from './chiangmai'
import { prelude as selanik } from './selanik'
import { prelude as mostar } from './mostar'
import { prelude as brugge } from './brugge'
import { prelude as merida } from './merida'
import { prelude as bogota } from './bogota'
import { prelude as albuquerque } from './albuquerque'
import { prelude as paro } from './paro'
import { prelude as siraz } from './siraz'
import { prelude as mumbai } from './mumbai'
import { prelude as nara } from './nara'
import type { Prelude } from './types'

export const PRELUDES: Record<CityKey, Prelude> = { istanbul, kocaeli, canakkale, izmir, ankara, konya, nevsehir, adana, gaziantep, diyarbakir, mardin, malatya, corum, sinop, ordu, trabzon, sivas, ardahan, bayburt, kayseri, hatay, eskisehir, edirne, bursa, antalya, sanliurfa, van, erzurum, amasya, mugla, rize, artvin, kars, bitlis, agri, giresun, tokat, denizli, zonguldak, mersin, karabuk, aydin, balikesir, elazig, afyon, bingol, adiyaman, kastamonu, kutahya, samsun, isparta, kahramanmaras, manisa, bolu, erzincan, tekirdag, gumushane, tunceli, burdur, aksaray, hakkari, sakarya, usak, nigde, siirt, kirklareli, yozgat, karaman, batman, bilecik, cankiri, igdir, osmaniye, duzce, kirsehir, mus, kilis, yalova, bartin, kirikkale, sirnak, atina, roma, paris, amsterdam, prag, viyana, barselona, lizbon, londra, berlin, venedik, budapeste, newyork, meksiko, havana, rio, buenosaires, cusco, tokyo, kyoto, seul, pekin, bangkok, semerkant, sanfrancisco, jaipur, hongkong, chicago, reykjavik, neworleans, singapur, edinburgh, honolulu, kathmandu, petra, kopenhag, dubrovnik, sevilla, krakov, quebec, cartagena, valparaiso, hanoi, isfahan, dubai, floransa, salzburg, bergen, porto, montevideo, oaxaca, vancouver, sanghay, varanasi, taipei, stokholm, bruksel, zurih, kito, toronto, lapaz, osaka, ulanbator, manila, siemreap, pisa, nurnberg, cenevre, houston, uyuni, nazca, baku, sian, kanazawa, dunhuang, napoli, dublin, valensiya, losangeles, panama, montreal, chongqing, yogyakarta, tiflis, kualalumpur, oslo, valletta, bern, karlovyvary, guanajuato, ushuaia, sanjose, agra, harbin, chiangmai, selanik, mostar, brugge, merida, bogota, albuquerque, paro, siraz, mumbai, nara }

const H = 24
const ICE: CityKey[] = ['sivas', 'ardahan', 'erzurum']

/** Varış: kapıdan çıkılan yer, hemen yanında bayrak. */
const ARRIVAL = ['      ', ' & F  ', '######', '######', '######', '######']

/**
 * Arena: solda bayrak ve boss’un nasıl yenileceğini söyleyen tabela, ortada 22 karoluk düz meydan (iki ucunda
 * fener, ortasında şehrin simge nesnesi: süsler boss’un arkasında kalır, yolu kesmez)
 * (boss | ile duvar arasında gezer), sağda göğe kadar duvar ve boss yenilince açılan kapı (G), ardında
 * şehrin dost hayvanı ve çıkış.
 */
function arena(city: CityKey): string[] {
  const def = BOSSES[city]
  const moves = def.moves
  const top = ICE.includes(city) ? 'I' : '#'
  const W = 27
  const rows: string[] = []
  for (let y = 0; y < H; y++) {
    let r: string
    if (y < 16) r = ' '.repeat(W) + '##' + ' '.repeat(8)
    else if (y < 19) r = ' '.repeat(W) + 'GG' + ' '.repeat(8)
    else if (y === 19) r = ' F ? |l' + ' '.repeat(6) + 'z' + ' '.repeat(6) + 'Q' + ' '.repeat(5) + 'l' + 'GG' + '  l k E  '
    else if (y === 20) r = '#####' + top.repeat(22) + '##' + '########'
    else r = '#'.repeat(W + 10)
    rows.push(r)
  }
  // toslayan boss’un üstünden atlamak için alçak bir sahanlık; sıçrayan ve atan için meydan boş kalır
  // `quake` (dikenlenen zemin) için de aynı sahanlık: üstüne çıkan oyuncu etkilenmez
  if (moves[0] === 'charge' || moves.includes('quake') || def.fury === 'quake') rows[17] = rows[17].slice(0, 14) + '====' + rows[17].slice(18)
  return rows
}

/** Varış + meydan yolu (arena hariç): scripts/verify-prelude.ts tek başına da dener. */
export function buildRoad(city: CityKey, pad: (rows: string[]) => string[], decorate: (rows: string[]) => string[]): string[] {
  const parts = [pad(ARRIVAL), ...PRELUDES[city].chunks.map(pad)]
  return decorate(Array.from({ length: H }, (_, y) => parts.map((c) => c[y]).join('')))
}

/** Boss Rush: kısa bir giriş ve arena; meydan yolu ve tabela yok. */
export function buildArena(city: CityKey): string[] {
  return arena(city).map((r, y) => (y === 19 ? '  P  ' : y > 19 ? '#####' : '     ') + r.replace('?', ' '))
}

export function buildFinale(city: CityKey, pad: (rows: string[]) => string[], decorate: (rows: string[]) => string[]): string[] {
  const a = arena(city)
  return buildRoad(city, pad, decorate).map((r, y) => '##' + r + a[y])
}
