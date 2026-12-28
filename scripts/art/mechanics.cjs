/**
 * Mekanik föyü: bütün mekanik karoları ve nesneleri küçük bir deneme haritasına kurar, oyunun kendi çizicisiyle (Renderer)
 * yan yana basar. Sunucu gerekmez. Çizim değişince önce/sonra karşılaştırması için.
 *
 *   node scripts/art/mechanics.cjs <çıktı.png> [--sehir=toronto] [--olcek=3] [--sec=rit,asansör] [--temel] [--durgun] [--sutun=6]
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const val = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=').slice(1).join('=')
const out = args.find((a) => !a.startsWith('--')) || '/tmp/seksek-mekanik.png'

// [ad, satırlar (alttaki zeminin hemen üstünden yukarı doğru değil, yukarıdan aşağı), ayar]; hücre 10 karo geniş
const CELLS = [
  ['yukarı akım', ['', '   VVV', '   VVV', '   VVV', '   VVV', '   VVV', '   VVV']],
  ['aşağı akım (şelale)', ['   ;;;', '   ;;;', '   ;;;', '   ;;;', '   ;;;', '   ;;;', '   ;;;']],
  ['şelale suya', ['   ;;;', '   ;;;', '   ;;;', '   ;;;', '   ;;;'], { floor: ['##WWWWWW##', '##WWWWWW##'] }],
  ['ritim A dolu', ['', '  {{ }}', '  {{ }}', '', '  {{{ }}}'], { clock: 0.35 }],
  ['ritim B dolu', ['', '  {{ }}', '  {{ }}', '', '  {{{ }}}'], { clock: 'B' }],
  ['ritim uyarı', ['', '  {{ }}', '  {{ }}', '', '  {{{ }}}'], { clock: 'warn' }],
  ['renkli blok + plaka', ['', '  [[ ]]', '  [[ ]]', '  [[ ]]', '', '    _']],
  ['renkli blok (düğme açık)', ['', '  [[ ]]', '  [[ ]]', '  [[ ]]', '', '    _'], { sw: true }],
  ['kapı (kilitli)', ['   #', '   #', '   D', '   D', '   D', '   D']],
  ['kapı (anahtarla)', ['   #', '   #', '   D', '   D', '   D', '   D'], { key: true }],
  ['meydan parmaklığı', ['   ##', '   ##', '   GG', '   GG', '   GG', '   GG  Q']],
  ['donan su (buz)', [''], { floor: ['##ZZZZZZ##', '##ZZZZZZ##'], clock: 'ice' }],
  ['donan su (çatlıyor)', [''], { floor: ['##ZZZZZZ##', '##ZZZZZZ##'], clock: 'crack' }],
  ['donan su (su, donacak)', [''], { floor: ['##ZZZZZZ##', '##ZZZZZZ##'], clock: 'freeze' }],
  ['gelgit (yüksek)', [''], { floor: ['##AAAAAA##', '##AAAAAA##', '##AAAAAA##'], tide: 'high' }],
  ['gelgit (çekiliyor)', [''], { floor: ['##AAAAAA##', '##AAAAAA##', '##AAAAAA##'], tide: 'ebb' }],
  ['gelgit (alçak, uyarı)', [''], { floor: ['##AAAAAA##', '##AAAAAA##', '##AAAAAA##'], tide: 'low' }],
  ['derin su', [''], { floor: ['##WWWWWW##', '##WWWWWW##'] }],
  ['öldüren su', [''], { floor: ['##~~~~~~##', '##~~~~~~##'] }],
  ['raylı tahta', ['', '', '  MMM', '', '']],
  ['dikey tahta', ['', '', '    NNN', '', '']],
  ['sema tepsisi', ['', '', '   OOO', '', '', '']],
  ['yüzen ada', [''], { floor: ['##WWWWWW##', '##WWWWWW##'], top: '    +++' }],
  ['horon', ['', '', '  HHHH', '', '']],
  ['koçari', ['', '', '  JJJJ', '', '']],
  ['balon', ['', '', '   BBB', '', '']],
  ['yay ve sandık', ['', '', '', '  S   5']],
  ['itilen kasa', ['', '', '', '  p  p']],
  ['dash halkası, nitro', ['', '  *  T', '', '']],
  ['tüy, kanat', ['', '  4  9', '', '']],
  ['anahtar, hatıra', ['', '  K  C', '', '']],
  ['pul, nazar', ['', '  $  !', '', '']],
  ['gizli köprü', ['', '  666666', '', ''], {}],
  ['gizli köprü (açık)', ['', '  666666', '', '  5'], { chest: true }],
  ['bant', [''], { floor: ['#7777#888#'] }],
  ['vals pisti', [''], { floor: ['##şşşşşş##'] }],
  ['çatlak taş', ['', '  XXXXX', '', '']],
  ['buz, ıslak', [''], { floor: ['#IIII#iii#'] }],
  ['tek yönlü', ['', '  =====', '', '']],
  ['diken', ['  ####', '  vvvv', '', '', '  ^^^^']],
  ['ok tuzağı', ['', '', ' >', '        <']],
  ['tokmak', [' ########', '    Y', '', '', ''], { clock: 1.4 }],
  ['halat, tel', ['  #RRRRR#', '    L', '    L', '    L', '']],
  ['yangın merdiveni', ['', '   ####', '    `', '    `', '    `', '']],
  ['açılır köprü', [''], { floor: ['##,,,,,,##', '##      ##'] }],
  ['evren kapısı', ['', '  0  0', '  (( ))', '  (( ))', '']],
  ['kapı çifti', ['', '', '  1    1', '']],
  ['saat dişlisi', ['', '', '', '  ççççç', '', '', '']],
  ['bambu yayı', ['', '', '    ı', '', '']],
  ['sarkaç halat', ['  ######', '    ö', '    ö', '    ö', '    ö', '', '']],
  ['tahterevalli', ['', '', '  ëëïëë', '', '']],
  ['ışın, ayna, alıcı', ['     Ü', '', '', '  Ş  ñ', '', '']],
  ['ışın kapısı', ['   ##   Ü', '   ÄÄ', '   ÄÄ', '   ÄÄ']],
  ['nöbetçi taşlar', ['', '  éé ÉÉ', '  éé ÉÉ', '']],
  ['çan ve çan kapısı', ['', '  ß  ø  Š', '        Š', '        Š']],
  ['hâl kapıları', ['', '  à  ò', '  à  ò', '', '  í  Í', '  í  Í']],
  ['fare deliği, yaprak', ['  ÓÓÓÓ', '', '  ######', '  óóóóóó']],
  ['mıknatıslar', ['  ìììÌÌÌ', '', '', '  ìììÌÌÌ']],
  ['yankı', ['      #', '      Á', '      Á', '  á   Á']],
  ['kum saati', ['', '   ô', '', '']],
  ['hafıza taşı (parlıyor)', ['', '  êêÊÊêê', '', ''], { clock: 0.6 }],
  ['hafıza taşı', ['', '  êêÊÊêê', '', ''], { clock: 3 }],
  ['çözülen köprü', [''], { floor: ['##õõõõõõ##', '##      ##', '##      ##'] }],
  ['çözülen köprü (kopuyor)', [''], { floor: ['##õõõõõõ##', '##      ##', '##      ##'], poke: 'bridge' }],
  ['jimnastik çubuğu', ['', '', '  °   °', '', '', ''], { poke: 'near' }],
  ['jimnastik çubuğu (tutunan)', ['', '', '  °   °', '', '', ''], { poke: 'bar' }],
  ['jimnastik çubuğu (yükselen)', ['', '', '  °   °', '', '', ''], { poke: 'barUp' }],
  ['havuz inik, vana', ['', ' ý'], { floor: ['##ÿÿùùùù##', '##ùùùùùù##', '##ùùùùùù##', '##ÙÙÙÙÙÙ##'] }],
  ['havuz doluyor', ['', ' ý'], { floor: ['##ÿÿùùùù##', '##ùùùùùù##', '##ùùùùùù##', '##ÙÙÙÙÙÙ##'], poke: 'pool' }],
  ['havuz dolu', ['', ' Ý'], { floor: ['##ÿÿùùùù##', '##ùùùùùù##', '##ùùùùùù##', '##ÙÙÙÙÙÙ##'] }],
  ['sütun', ['', '  þ', '  þ', '  þ', '  þ', '  þ'], { floor: ['###    ###', '###    ###'], poke: 'near' }],
  ['sütun (devriliyor)', ['', '  þ', '  þ', '  þ', '  þ', '  þ'], { floor: ['###    ###', '###    ###'], poke: 'fall' }],
  ['sütun (köprü)', ['', '  þ', '  þ', '  þ', '  þ', '  þ'], { floor: ['###    ###', '###    ###'], poke: 'rest' }],
  ['basket', ['  ÅÅÅ', '', '', '        ã', '', '', 'å         Ð']],
  ['basket (atış)', ['  ÅÅÅ', '', '', '        ã', '', '', 'å         Ð'], { poke: 'aim' }],
  ['basket (sayı, raylı)', ['  ÅÅÅ', '', '   |  Ã  |', '', '      ã', '', 'å        Ð'], { poke: 'score' }],
  ['bowling', [' ÆÆÆ', '      :', '', '', '      ķ', '', 'æ     : ł łÐ'], { clock: 1.1 }],
  ['bowling (elde)', [' ÆÆÆ', '      :', '', '', '      ķ', '', 'æ     : ł łÐ'], { poke: 'aim', feet: true }],
  ['bowling (devrilen)', [' ÆÆÆ', '', '', '', '', '', 'æ     ł ł łÐ'], { poke: 'pin' }],
  ['hokey', [' ĦĦĦ', '      :', '', '', '      ķ', '', ' ħ    :  Ł Ð'], { poke: 'near' }],
  ['hokey (yatay kaleci, gol)', [' ĦĦĦ', '', '', '', '', '', ' ħ  | ķ| Ł Ð'], { poke: 'goal' }],
  ['masa tenisi (servis)', ['   ŦŦŦ', '', '', '', '', '', '          ŧÐ'], { clock: 2.1, poke: 'near' }],
  ['masa tenisi (vuruş anı)', ['   ŦŦŦ', '', '', '', '', '', '          ŧÐ'], { poke: 'serve' }],
  ['sek sek', [' ŒŒŒ', '', '', '', '', ''], { floor: ['œœ#œ#œ#œ#œœ'], poke: 'hop' }],
  ['sek sek (havada, 2. tur)', [' ŒŒŒ', '', '', '    œ', '  œ   œ', 'œœ      œœ', '', ''], { poke: 'round' }],
  // on şehrin mekanikleri (wonders.ts). `me`: yolcunun hâli (c sütun, r zeminden yukarı karo), `h`: World.harika, `all`: bütün parçaların hâli
  ['ray', ['ž', ' ž', '  ž', '   ž', '    ž', '     žž', '       žžžž', '', '']],
  ['ray (inen)', ['ž', ' ž', '  ž', '   ž', '    ž', '     žž', '       žžžž', '', ''], { me: { c: 3.6, rail: true, ride: 1, rideI: 0, rideV: 320 } }],
  ['ray (düzlükte, sola)', ['ž', ' ž', '  ž', '   ž', '    ž', '     žž', '       žžžž', '', ''], { me: { c: 8.4, rail: true, ride: 1, rideI: 0, rideV: -150, facing: -1 } }],
  ['top (sallanan, dönen)', ['', '', '', '  č    Č', '', ''], { clock: 0.3 }],
  ['top (dolu)', ['', '', '', '', '', ' č', ''], { clock: 1.8, me: { c: 1, r: 2, ride: 2, rideI: 0, rideT: 1.4 } }],
  ['top (dolu, çapraz aşağı)', ['', ' Č', '', '', '', ''], { clock: 1.8, me: { c: 1, r: 5, ride: 2, rideI: 0, rideT: 3 } }],
  ['toptan uçan', ['', '', '', '', '', ' č', ''], { clock: 1.8, me: { c: 6, r: 4.4, ride: 3, rideI: 0, vx: 346, vy: -200 } }],
  ['izafiyet (akıyor)', ['', '', '', '', '', '', ' ī       ī'], { clock: 1.3, me: { c: 4.5, r: 1, vx: 80, grounded: true } }],
  ['izafiyet (duruyor)', ['', '', '', '', '', '', ' ī       ī'], { clock: 1.3, me: { c: 4.5, r: 1, grounded: true } }],
  ['baloncuk', ['', '', '', '  ē    ē', '', ''], { all: { bubbles: [{}, { active: false, timer: 1 }] } }],
  ['baloncukta', ['', '', '', '', '  ē', ''], { me: { c: 5, r: 4.4, ride: 4, rideI: 0, rideT: 3, vx: 60 }, all: { bubbles: [{ active: false, timer: 2.2 }] } }],
  ['baloncukta (patlayacak)', ['', '', '', '', '  ē', ''], { me: { c: 5, r: 5, ride: 4, rideI: 0, rideT: 0.3 }, all: { bubbles: [{ active: false, timer: 2.2 }] } }],
  ['boyalar, çeşme', ['', '', '', '', ' ą  ę  į ų']],
  ['boyalı taşlar', ['ĄĄ ĘĘ ĮĮ', 'ĄĄ ĘĘ ĮĮ', 'ĄĄ ĘĘ ĮĮ', '', 'ŏŏ ĝĝ ůů', 'ŏŏ ĝĝ ůů', 'ŏŏ ĝĝ ůů']],
  ['boyalı taş (turuncu yolcu)', ['', '    ŏ  Ą', '    ŏ  Ą', '    ŏ  Ą', '    ŏ  Ą', '    ŏ  Ą'], { me: { c: 1.6, r: 1, paint: 3, grounded: true } }],
  ['boyalı taş (renk körü)', ['Ą Ę Į', 'Ą Ę Į ŏ ĝ ů', 'Ą Ę Į ŏ ĝ ů', '      ŏ ĝ ů', '', ' ą  ę  į ų'], { cb: 'kirmizi-yesil', me: { c: 9, r: 1, paint: 6, grounded: true } }],
  ['rüzgâr gülü (durgun)', ['', '    |ŴŴŴ  |', '', '', '', ' ŵ'], { h: { vane: 0 } }],
  ['rüzgâr gülü (sağ)', ['', '    |ŴŴŴ  |', '', '', '', ' ŵ'], { h: { vane: 1 }, me: { c: 6, r: 6, grounded: true } }],
  ['rüzgâr gülü (sol)', ['', '    |ŴŴŴ  |', '', '', '', ' ŵ'], { h: { vane: -1 } }],
  ['kanca (tutabilir)', ['   ########', '', '      ŝ', '', '', '', ''], { me: { c: 1.6, r: 1.5, vy: 20 } }],
  ['kanca (çekiliyor)', ['', '', '       ŝ', '', '', '', ''], { me: { c: 3, r: 2.6, ride: 5, rideI: 0, rideV: 1 } }],
  ['kanca (uzak)', ['   ########', '', '      ŝ', '', '', '', ''], { me: { c: 9.6, r: 1, grounded: true } }],
  ['yansı', ['     ĭ', '        ĩ', '', '', ' ĩ', '', '         Ĭ', '         Ĭ'], { me: { c: 2.4, r: 1, vx: 90, grounded: true } }],
  ['yansı (biri yandı)', ['     ĭ', '        ĩ', '', '', ' ĩ', '', '         Ĭ', '         Ĭ'], { me: { c: 3, r: 3, vy: -120 }, lit: [1] }],
  ['yansı (açıldı)', ['     ĭ', '        ĩ', '', '', ' ĩ', '', '         Ĭ', '         Ĭ'], { me: { c: 2, r: 1, grounded: true }, lit: [0, 1] }],
  ['buz bloğu, kurma taşı', ['', '', '', '  Ō  Ō  ō']],
  ['buz bloğu (kayıyor)', ['', '', '', '      Ō'], { ice: 1, me: { c: 1.6, r: 1, grounded: true } }],
  ['buz bloğu (yüzüyor)', [''], { floor: ['##WWWWWW##', '##WWWWWW##', '##WWWWWW##'], top: '     Ō', iceDrop: true }],
  ['ateş, dilek feneri', ['     :', '', '', '', '', '     ŊŊŊ', '', ' ŋ'], {}],
  ['fener (yanık), alev', ['     :', '', '', '', '', '     ŊŊŊ', '', ' ŋ'], { lantern: 3, me: { c: 6, r: 6.5, grounded: true, flame: 6.5 } }],
  ['alev (bitiyor)', ['', '', '', '', ' ŋ'], { me: { c: 5, r: 1, grounded: true, flame: 1 } }],
  // ikinci on şehrin mekanikleri (marvels.ts). `v`: bütün parçaların hâli (World.marvel)
  ['şemsiyelik', ['', '', '', '', '  ū'], { me: { c: 6, r: 4, brolly: 7, canopy: true, vy: 44 } }],
  ['altın, kâse, plaka, kapı', ['         Ņ', '         Ņ', '         Ņ', '         Ņ', ' ġ  Ġ  ņ Ņ']],
  ['altın yük', ['         Ņ', '         Ņ', '         Ņ', '         Ņ', ' ġ  Ġ  ņ Ņ'], { me: { c: 5.4, r: 1, load: true, grounded: true } }],
  ['balonlar', ['', '', '', '  ő    Ő', '', '']],
  ['balonda (alev)', ['', '', '', '', ' ő', ''], { me: { c: 6, r: 3, ride: 6, rideI: 0, rideT: 6, vy: -60, vx: 60 }, v: { balloons: [{ active: false }] } }],
  ['mochi (tavanda)', ['', '  ńńńńńń', '', '', '', ''], { me: { c: 4, r: 4, ride: 7, rideV: 2, rideT: 2, vy: 0 } }],
  ['mochi (yan yüzde)', ['', '      ń', '      ń', '      ń', '', ''], { me: { c: 5.1, r: 4, ride: 7, rideV: 1, rideT: 0.6, facing: -1 } }],
  ['kilit taşı', ['', '', '  ťťťť', '  ťťťť', '', ''], { me: { c: 3.6, r: 6.4, vy: 290, drop: 60 } }],
  ['dantel (yatay)', ['', '', '', ' ļ     ļ', '', ''], { lace: [0, 1], me: { c: 4, r: 4, grounded: true } }],
  ['dantel (dikey, sırada)', ['', '   ļ   ļ', '', '', '', '   ļ'], { lace: [0, 1] }],
  ['taş yılan', ['', '', '', 'Źźźźźźźźźź', '', '']],
  ['taş yılan (yürüyor)', ['', '', '', 'Źźźźźźźźźź', '', ''], { v: { snakes: [{ head: 7 }] }, me: { c: 6, r: 4, grounded: true } }],
  ['okçu yayı', ['', '', '', '         #', 'ĵ        #', '         #', ''], { clock: 0.5, me: { c: 4.6, r: 3.6, grounded: true } }],
  ['vitray', ['Ř        Ř', '', '', '', '', ' řřřřřřřř', ''], { clock: 1, me: { c: 4.6, r: 3, grounded: true } }],
  ['dublör', ['         Ś', '         Ś', '         Ś', '         Ś', ' Ď  ś  ď Ś'], { me: { c: 2.4, r: 1, grounded: true } }],
  ['nefes bacası', ['   û  Û', '   û  Û', '   û  Û', '   û  Û', '']],
  ['terazi', ['', '  ââ  ââ', '', '', '']],
  ['tramvay', ['', '', ' ///    |', ''], {}],
  ['tekne', [''], { floor: ['##WWWWWW##', '##WWWWWW##'], top: '  ---' }],
  ['bayrak, tabela', ['', '', ' F  ?', '']],
  ['meydan kapısı', ['', '', '', '    @']],
  ['çıkış', ['', '', '', '    E']],
]

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-mek-'))
  const g = (f) => JSON.stringify(path.join(root, 'game', f))
  fs.writeFileSync(path.join(dir, 'e.ts'), `export {Renderer} from ${g('render')}\nexport * as sim from ${g('sim')}\nexport {railY} from ${g('wonders')}\nexport {cb} from ${g('colorBlind')}\nexport {ALL_LEVELS} from ${g('levels')}\n`)
  await esbuild.build({ entryPoints: [path.join(dir, 'e.ts')], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'error', alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"' } })
  const b = await chromium.launch()
  const pg = await b.newPage({ viewport: { width: 800, height: 640 } })
  pg.on('pageerror', (e) => console.log('HATA', e.message))
  pg.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)))
  await pg.route('http://x.local/**', (r) => {
    const p = new URL(r.request().url()).pathname
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf-8><body><canvas id=c></canvas><script src="/s.js"></script>' })
    if (p === '/s.js') return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: fs.readFileSync(path.join(dir, 's.js')) })
    const f = path.join(root, 'public', p)
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' })
  })
  await pg.goto('http://x.local/')
  const sec = val('sec', '')
  const cells = sec ? CELLS.filter(([n]) => sec.split(',').some((k) => n.includes(k))) : CELLS
  const url = await pg.evaluate(
    async ({ cells, city, sc, tier, still, cols }) => {
      const { World, RHYTHM, FROST_CYCLE, tidePhase, tideFill } = S.sim
      const base = S.ALL_LEVELS.find((l) => l.city === city)
      const CW = 12, CH = 11, ROWS = 24, GROUND = 18
      const sheet = document.createElement('canvas')
      const cw = CW * 16 * sc, ch = CH * 16 * sc
      sheet.width = cols * cw
      sheet.height = Math.ceil(cells.length / cols) * ch
      const g = sheet.getContext('2d')
      for (let n = 0; n < cells.length; n++) {
        const [name, rows, o = {}] = cells[n]
        const W = 60, x0 = 24
        const m = Array.from({ length: ROWS }, (_, y) => (y >= GROUND ? '#' : ' ').repeat(W).split(''))
        const put = (s, y) => [...s].forEach((k, i) => (m[y][x0 + i] = k))
        const up = [...rows]
        if (o.top) put(o.top, GROUND - 1)
        else up.forEach((s, i) => put(s, GROUND - up.length + i))
        ;(o.floor || []).forEach((s, i) => put(s, GROUND + i))
        if (o.top) for (let i = 0; i < 6; i++) m[GROUND][x0 + 2 + i] = 'W'
        m[GROUND - 1][2] = 'P'
        if (!m.some((r) => r.includes('E'))) m[GROUND - 1][W - 3] = 'E'
        let cv
        try {
          const w = new World({ ...base, map: m.map((r) => r.join('')), parts: undefined, wind: 0, signs: [], npcs: [] })
          cv = document.createElement('canvas')
          const r = new S.Renderer(cv, tier)
          r.still = still
          // en küçük kenar / 208 = ölçek
          r.resize(CW * 16 * sc < 260 * sc ? 260 * sc : cw, 208 * sc, 1)
          r.setLevel(w)
          r.still = still
          if (o.sw) w.switchOn = true
          if (o.key) w.hasKey = true
          if (o.chest) w.chestOpen = true
          const d = w.duzenek, gx = (n) => (x0 + n) * 16, pl = w.player, feet = GROUND * 16 - 14
          if (o.poke === 'bridge') { Object.assign(d.bridges[0], { dir: 1, t: 0.98 }); Object.assign(pl, { x: gx(5), y: feet }) }
          if (o.poke === 'bar' || o.poke === 'barUp') {
            const a = o.poke === 'bar' ? 0.75 : 2.1, b = d.bars[0]
            Object.assign(pl, { hang: 5, bar: 0, barAng: a, barSpin: 1, facing: 1, x: b.x + Math.sin(a) * 18 - 6, y: b.y + Math.cos(a) * 18 - 7, grounded: false })
          }
          if (o.poke === 'pool') { Object.assign(d.pools[0], { full: true, y: GROUND * 16 + 30 }); Object.assign(pl, { x: gx(0.2), y: feet }) }
          if (o.poke === 'near') Object.assign(pl, { x: gx(0.4), y: feet })
          if (o.poke === 'fall') Object.assign(d.pillars[0], { s: 2, dir: 1, t: 0.24 })
          if (o.poke === 'rest') { Object.assign(d.pillars[0], { s: 3, dir: 1, rest: 1 }); Object.assign(pl, { x: gx(5), y: feet - 16 }) }
          if (o.poke === 'aim') { w.spor.toplar[0].s = 1; Object.assign(pl, { x: gx(1.5), y: feet - 44, vy: 0, facing: 1, grounded: false }) }
          if (o.feet) Object.assign(pl, { y: feet, grounded: true })
          if (o.poke === 'pin') w.spor.sinavlar[0].hedefler.forEach((h, i) => i < 2 && Object.assign(h, { hit: true, at: w.clock - 0.12 - (1 - i) * 0.6 }))
          if (o.poke === 'goal') { const h = w.spor.sinavlar[0].hedefler[0]; h.hit = true; h.at = w.clock - 0.1; Object.assign(w.spor.toplar[0], { s: 2, x: h.mx, y: h.my + 4, in: true }) }
          if (o.poke === 'serve') { const b = w.spor.toplar[0]; Object.assign(pl, { x: gx(0.9), y: feet, facing: 1, grounded: true }); Object.assign(b, { s: 2, x: gx(2.9), y: feet - 6, vx: -118, vy: 20 }) }
          if (o.poke === 'hop') { Object.assign(w.spor.sinavlar[0].sek, { step: 2, t: 0.6 }); Object.assign(pl, { x: gx(3.1), y: feet, grounded: true }) }
          if (o.poke === 'round') w.spor.sinavlar[0].hedefler[0].hit = true
          if (o.poke === 'score') { const h = w.spor.sinavlar[0].hedefler[0]; h.hit = true; h.at = w.clock - 0.1; Object.assign(w.spor.toplar[0], { s: 2, x: h.mx, y: h.my + 9, in: true }) }
          if (typeof o.clock === 'number') w.clock = o.clock
          S.cb.mode = o.cb || 'yok'
          if (o.h) Object.assign(w.harika, o.h)
          if (o.ice) w.crates[0].vx = 230 * o.ice
          if (o.iceDrop) w.crates[0].y += 16
          for (const [k, list] of Object.entries(o.all || {})) list.forEach((v, i) => Object.assign(w.harika[k][i], v))
          for (const i of o.lit || []) Object.assign(w.harika.twins[0].lotus[i], { lit: true, at: w.clock - 2 })
          if (o.lit && o.lit.length === w.harika.twins[0].lotus.length) w.harika.twins[0].done = true
          for (const [k, list] of Object.entries(o.v || {})) list.forEach((v, i) => Object.assign(w.marvel[k][i], v))
          if (o.lace) { w.marvel.lace = o.lace; w.marvel.last = o.lace[1] }
          if (o.lantern) { const q = w.platforms.find((q) => q.axis === 'l'); Object.assign(q, { vs: 1, y: q.y - o.lantern * 16 }) }
          if (o.me) {
            const { c, r, rail, ...rest } = o.me
            Object.assign(pl, { x: gx(c), y: (GROUND - (r || 1)) * 16 + 2, grounded: false, facing: 1 }, rest)
            if (rail) pl.y = S.railY(w.harika.rails[0], pl.x + pl.w / 2) - pl.h
          }
          const seek = (f) => { for (let c = 0; c < 60; c += 0.05) { w.clock = c; if (f(c)) return } }
          if (o.clock === 'B') w.clock = RHYTHM.half + 0.35
          if (o.clock === 'warn') w.clock = RHYTHM.half - RHYTHM.warn * 0.55
          if (o.clock === 'ice') seek(() => w.tile(x0 + 3, GROUND) === S.sim.ICE)
          if (o.clock === 'crack') { seek(() => w.tile(x0 + 3, GROUND) === S.sim.ICE); w.clock = (Math.floor(w.clock / FROST_CYCLE.half) + 1) * FROST_CYCLE.half - FROST_CYCLE.warn * 0.2 }
          if (o.clock === 'freeze') { seek(() => w.tile(x0 + 3, GROUND) !== S.sim.ICE); w.clock = (Math.floor(w.clock / FROST_CYCLE.half) + 1) * FROST_CYCLE.half - FROST_CYCLE.warn * 0.3 }
          if (o.tide === 'high') seek((c) => tidePhase(c).phase === 'high')
          if (o.tide === 'ebb') seek((c) => tidePhase(c).phase === 'ebb' && tideFill(c) < 0.55)
          if (o.tide === 'low') seek((c) => tidePhase(c).phase === 'low' && tidePhase(c).next < 0.6)
          const cx = (x0 + 5) * 16, cy = (GROUND - 2.5) * 16
          r.photo = { x: cx - r.viewW / 2, y: cy - r.viewH / 2 }
          r.camX = r.photo.x
          r.camY = r.photo.y
          for (let i = 0; i < 12; i++) {
            r.render(w, 1 / 20, 1, false)
            if (i % 4 === 3) await new Promise((s) => setTimeout(s, 15))
          }
          const s = r.scale
          g.drawImage(cv, (cx - r.camX - (CW * 16) / 2) * s, (cy - r.camY - (CH * 16) / 2) * s, CW * 16 * s, CH * 16 * s, (n % cols) * cw, Math.floor(n / cols) * ch, cw - 3, ch - 3)
        } catch (e) {
          console.error(name, e)
          g.fillStyle = '#803'
          g.fillRect((n % cols) * cw, Math.floor(n / cols) * ch, cw - 3, ch - 3)
        }
        g.font = '600 15px sans-serif'
        g.lineWidth = 4
        g.strokeStyle = '#1a1020'
        g.fillStyle = '#fff'
        g.strokeText(name, (n % cols) * cw + 6, Math.floor(n / cols) * ch + 18)
        g.fillText(name, (n % cols) * cw + 6, Math.floor(n / cols) * ch + 18)
      }
      return sheet.toDataURL('image/png')
    },
    { cells, city: val('sehir', 'toronto'), sc: +val('olcek', 3), tier: args.includes('--temel') ? 'light' : 'rich', still: args.includes('--durgun'), cols: +val('sutun', 6) },
  )
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'))
  await b.close()
  fs.rmSync(dir, { recursive: true })
  console.log(out)
})()
