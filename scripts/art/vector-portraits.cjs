/**
 * Resmi (el boyaması portresi) olmayan şehirlerin boss portresini ve hatıra görselini oyundaki vektör çizimden basar
 * (13 Aralık 2026, San Francisco ve Jaipur). Boss `drawBoss` ile büyük boyda, şehre göre sıcak boyalı bir fonun (koyu ılık
 * gradyan, yumuşak ışık, bulanık simge yapı silueti, ışık zerreleri) önüne çizilir; hatıra `paintKeepsake` ile saydam zemine.
 *
 *   node scripts/art/vector-portraits.cjs <şehir ...>            → public/resimler/boss/<şehir>.webp (256×256 RGB)
 *                                                                public/resimler/hatira/<şehir>.webp (144×144 RGBA)
 *   node scripts/art/vector-portraits.cjs <şehir ...> --foy out.png   yalnız inceleme föyü: her hareketin işareti ve saldırısı,
 *                                                                yorgun, uyku; portre ve hatıra (dosya yazmaz)
 *
 * Şehrin el boyaması portresi gelince bu çıktıların üstüne yazılır; fon `SCENE` tablosundan (yoksa şehrin gök paletinden).
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const foyAt = args.indexOf('--foy')
const foy = foyAt >= 0 ? args[foyAt + 1] : null
const cities = args.filter((a, i) => !a.startsWith('--') && (foyAt < 0 || i !== foyAt + 1))
if (!cities.length) {
  console.log('kullanım: node scripts/art/vector-portraits.cjs <şehir ...> [--foy out.png]')
  process.exit(1)
}

/**
 * Şehre göre fon: gradyan (üst, alt), ışık rengi ve arkadaki simge yapının bulanık silueti (256×256 tuvalde, alt kenar 256).
 * Siluet tek renkle çizilir, sonra bulanıklaştırılır: boss önde keskin kalır.
 */
const SCENE = {
  chicago: {
    sky: ['#1e2e52', '#5a6a94', '#f0a874'],
    light: 'rgba(255,214,160,0.5)',
    back: `(c) => {
      // Loop silueti: Willis Kulesi'nin kademeleri ve iki anteni, Hancock'un sivrilen gövdesi, önde L treni rayı
      c.fillStyle = '#2a3048'
      for (const [x, w, h] of [[0, 26, 90], [30, 20, 120], [130, 22, 100], [204, 24, 80], [236, 20, 110]]) c.fillRect(x, 256 - h, w, h)
      c.fillRect(64, 106, 34, 150); c.fillRect(74, 70, 24, 40); c.fillRect(80, 46, 12, 30)
      c.fillRect(82, 20, 2, 28); c.fillRect(89, 20, 2, 28)
      c.beginPath(); c.moveTo(166, 256); c.lineTo(174, 92); c.lineTo(198, 92); c.lineTo(206, 256); c.fill()
      c.fillRect(178, 66, 2, 28); c.fillRect(192, 66, 2, 28)
      c.fillStyle = '#1a1e2e'; c.fillRect(0, 214, 256, 10)
      for (let x = 10; x < 256; x += 60) c.fillRect(x, 224, 8, 32)
    }`,
  },
  hongkong: {
    sky: ['#24204a', '#8a4a74', '#f29a74'],
    light: 'rgba(255,200,160,0.5)',
    back: `(c) => {
      // Victoria Tepesi'nin sırtı, sık kuleler ve sokağa taşan neon tabelalar
      c.fillStyle = '#2e4a46'
      c.beginPath(); c.moveTo(0, 120); c.quadraticCurveTo(80, 60, 150, 100); c.quadraticCurveTo(210, 70, 256, 96); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#3a3454'
      for (let x = 0; x < 256; x += 22) c.fillRect(x, 150 - ((x * 37) % 60), 18, 120)
      c.beginPath(); c.moveTo(118, 256); c.lineTo(118, 70); c.lineTo(140, 40); c.lineTo(140, 256); c.fill()
      const neon = [['#ff5a8a', 20, 150, 12, 40], ['#5ae8f0', 210, 140, 30, 12], ['#ffd25a', 180, 170, 12, 36], ['#ff7a3a', 40, 200, 30, 12]]
      for (const [col, x, y, w, h] of neon) { c.fillStyle = col; c.fillRect(x, y, w, h) }
    }`,
  },
  sanfrancisco: {
    sky: ['#2c2c52', '#7a5a7e', '#e88a5e'],
    light: 'rgba(255,214,150,0.55)',
    back: `(c) => {
      // sisin içinden Golden Gate kulesi ve sarkık kablo
      c.fillStyle = '#9a3a2c'
      for (const x of [58, 74]) c.fillRect(x, 40, 9, 216)
      for (const y of [60, 100, 140]) c.fillRect(56, y, 28, 6)
      c.strokeStyle = '#9a3a2c'; c.lineWidth = 3
      c.beginPath(); c.moveTo(70, 44); c.quadraticCurveTo(170, 170, 270, 120); c.stroke()
      c.beginPath(); c.moveTo(70, 44); c.quadraticCurveTo(20, 120, -10, 150); c.stroke()
      c.fillStyle = 'rgba(255,236,226,0.55)'
      for (const [x, y, rx] of [[30, 190, 70], [150, 200, 90], [240, 185, 60]]) { c.beginPath(); c.ellipse(x, y, rx, 18, 0, 0, Math.PI * 2); c.fill() }
    }`,
  },
  jaipur: {
    sky: ['#34204a', '#9a4a5e', '#f0a066'],
    light: 'rgba(255,206,140,0.55)',
    back: `(c) => {
      // Hawa Mahal'in kubbeli cumbaları, kat kat
      c.fillStyle = '#b8566a'
      c.fillRect(0, 150, 256, 106)
      for (let row = 0; row < 3; row++)
        for (let x = 8 + row * 10; x < 256; x += 30) {
          const y = 160 + row * 32
          c.beginPath(); c.arc(x + 9, y, 10, Math.PI, 0); c.fill()
        }
      c.fillStyle = '#ffcf8a'
      for (let row = 0; row < 3; row++) for (let x = 8 + row * 10; x < 256; x += 30) c.fillRect(x + 4, 162 + row * 32, 10, 14)
      // gökte iki uçurtma
      c.fillStyle = '#f2b030'
      for (const [x, y, s] of [[40, 50, 9], [214, 34, 7]]) { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.8, y); c.lineTo(x, y + s); c.lineTo(x - s * 0.8, y); c.fill() }
    }`,
  },
  edinburgh: {
    sky: ['#2a3a5c', '#8a8aa2', '#f0c890'],
    light: 'rgba(255,224,170,0.5)',
    back: `(c) => {
      // kale kayalığı ve surların kuleleri, yanında Scott Anıtı'nın sivri kulesi
      c.fillStyle = '#4a4658'
      c.beginPath(); c.moveTo(0, 256); c.lineTo(0, 150); c.quadraticCurveTo(60, 120, 90, 100); c.lineTo(190, 100); c.quadraticCurveTo(230, 130, 256, 190); c.lineTo(256, 256); c.fill()
      c.fillStyle = '#5a5668'
      c.fillRect(92, 64, 98, 40)
      for (const [x, w, h] of [[98, 22, 64], [134, 16, 48], [164, 22, 78]]) { c.fillRect(x, 100 - h + 20, w, h); for (let k = 0; k < w; k += 6) c.fillRect(x + k, 100 - h + 14, 4, 7) }
      c.fillStyle = '#3a3646'
      c.beginPath(); c.moveTo(226, 256); c.lineTo(230, 80); c.lineTo(234, 30); c.lineTo(238, 80); c.lineTo(244, 256); c.fill()
    }`,
  },
  honolulu: {
    sky: ['#1e5a8a', '#58a8c8', '#f8c888'],
    light: 'rgba(255,220,150,0.55)',
    back: `(c) => {
      // Diamond Head'in yeşil konisi, önde iki palmiye
      c.fillStyle = '#3a7a58'
      c.beginPath(); c.moveTo(60, 256); c.quadraticCurveTo(110, 110, 150, 96); c.lineTo(190, 100); c.quadraticCurveTo(230, 150, 256, 256); c.fill()
      c.strokeStyle = '#4a3422'; c.lineWidth = 4
      for (const [x, lean] of [[22, 14], [236, -14]]) {
        c.beginPath(); c.moveTo(x, 256); c.quadraticCurveTo(x + lean * 0.2, 170, x + lean, 100); c.stroke()
        c.fillStyle = '#1e6a3a'
        for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.4; c.beginPath(); c.ellipse(x + lean + Math.cos(a) * 18, 100 + Math.sin(a) * 10 + 8, 20, 4, a * 0.5, 0, Math.PI * 2); c.fill() }
      }
    }`,
  },
  kopenhag: {
    sky: ['#4a84c0', '#a8cce4', '#fbeccc'],
    light: 'rgba(255,240,196,0.5)',
    back: `(c) => {
      // Nyhavn: renkli kanal evleri, kayık direkleri ve eski şehrin bakır yeşili kulesi
      const cols = ['#e6c050', '#c8483a', '#5a86b4', '#eab48a', '#e2d6a8']
      for (let i = 0; i < 7; i++) { c.fillStyle = cols[i % 5]; c.fillRect(i * 38 - 6, 256 - 100 - (i % 3) * 14, 36, 140) }
      c.fillStyle = '#3e7ea8'; c.fillRect(0, 206, 256, 50)
      c.fillStyle = '#e8e0cc'; for (const x of [40, 110, 190]) c.fillRect(x, 150, 2, 60)
      c.fillStyle = '#5aa090'; c.beginPath(); c.moveTo(128, 20); c.lineTo(136, 120); c.lineTo(120, 120); c.fill()
    }`,
  },
  quebec: {
    sky: ['#5a7aa8', '#b0c4dc', '#f6e8d8'],
    light: 'rgba(255,238,214,0.5)',
    back: `(c) => {
      // Chateau Frontenac: kiremit kırmızı gövde, bakır yeşili dik çatılar ve kuleler, karlı yamaç
      c.fillStyle = '#e4ecf6'; c.fillRect(0, 214, 256, 42)
      c.fillStyle = '#b48a5e'; c.fillRect(30, 130, 196, 90)
      c.fillStyle = '#4e8e7c'; c.beginPath(); c.moveTo(24, 132); c.lineTo(60, 96); c.lineTo(196, 96); c.lineTo(232, 132); c.fill()
      c.fillStyle = '#a87e54'; c.fillRect(112, 60, 36, 80)
      c.fillStyle = '#4e8e7c'; c.beginPath(); c.moveTo(108, 62); c.lineTo(130, 8); c.lineTo(152, 62); c.fill()
      for (const x of [40, 204]) { c.fillStyle = '#4e8e7c'; c.beginPath(); c.moveTo(x - 10, 130); c.lineTo(x, 80); c.lineTo(x + 10, 130); c.fill() }
    }`,
  },
  cartagena: {
    sky: ['#1e88c8', '#7acce4', '#fde6b0'],
    light: 'rgba(255,240,190,0.55)',
    back: `(c) => {
      // Surlar, sarı Torre del Reloj ve renkli sömürge cepheleri, palmiye
      c.fillStyle = '#c8a47a'; c.fillRect(0, 190, 256, 66)
      for (let x = 0; x < 256; x += 16) c.fillRect(x, 182, 9, 10)
      c.fillStyle = '#f2c640'; c.fillRect(108, 70, 40, 130)
      c.fillStyle = '#f6f0dc'; c.beginPath(); c.arc(128, 110, 12, 0, 7); c.fill()
      c.fillStyle = '#e8d8a8'; c.beginPath(); c.arc(128, 70, 22, Math.PI, 0); c.fill()
      c.fillStyle = '#e8307a'; c.fillRect(190, 150, 50, 50); c.fillStyle = '#e4803a'; c.fillRect(10, 140, 60, 60)
      c.fillStyle = '#2e6e3e'; for (let i = 0; i < 5; i++) c.fillRect(214 + i * 4 - 14, 108 + i * 2, 24, 4)
    }`,
  },
  valparaiso: {
    sky: ['#4a7cb4', '#a0c4dc', '#f4dcb8'],
    light: 'rgba(255,232,186,0.5)',
    back: `(c) => {
      // Tepelere yayılmış renkli teneke evler, ascensör hattı ve liman vinci
      const cols = ['#e07a9a', '#2fb0b8', '#f0b830', '#3e68b8', '#d8483e', '#7ac06a']
      for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { c.fillStyle = cols[(i + r * 2) % 6]; c.fillRect(i * 30 - r * 8, 100 + r * 26 - i * 4, 26, 30) }
      c.strokeStyle = '#2e3640'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 230); c.lineTo(130, 110); c.stroke()
      c.fillStyle = '#d8483e'; c.fillRect(196, 40, 6, 100); c.fillRect(170, 40, 70, 6); c.fillRect(226, 40, 3, 40)
    }`,
  },
  hanoi: {
    sky: ['#5a8a9c', '#a8cac0', '#f4e4b8'],
    light: 'rgba(255,230,170,0.5)',
    back: `(c) => {
      // Hoàn Kiếm: göl, Kaplumbağa Kulesi, Thê Húc'un kırmızı kemeri ve sarı Fransız cepheler
      c.fillStyle = '#c89c3c'; for (const [x, w, h] of [[0, 30, 90], [34, 26, 110], [196, 28, 100], [228, 28, 80]]) c.fillRect(x, 256 - h, w, h)
      c.fillStyle = '#2e6a60'; c.fillRect(0, 196, 256, 60)
      c.fillStyle = '#bcb898'; for (let k = 0; k < 3; k++) c.fillRect(124 - (12 - k * 3) / 2, 176 - k * 18, 12 - k * 3, 18)
      c.fillStyle = '#c8382a'; c.beginPath(); c.arc(130, 156, 4, 0, 7); c.fill()
      c.strokeStyle = '#c8382a'; c.lineWidth = 6; c.beginPath(); c.moveTo(150, 204); c.quadraticCurveTo(190, 150, 236, 204); c.stroke()
    }`,
  },
  isfahan: {
    sky: ['#1e4a98', '#5aa0cc', '#f4e4c4'],
    light: 'rgba(255,226,170,0.5)',
    back: `(c) => {
      // Nakş-ı Cihan: turkuaz İmam Camii kubbesi, iki minare ve krem-pembe Şeyh Lütfullah kubbesi
      c.fillStyle = '#b88a6a'; c.fillRect(0, 206, 256, 50)
      c.fillStyle = '#22a8b8'; c.beginPath(); c.ellipse(150, 170, 52, 60, 0, Math.PI, 0); c.fill(); c.fillRect(98, 168, 104, 40)
      c.fillStyle = '#2a4ea0'; for (let x = 100; x < 200; x += 12) c.fillRect(x, 168, 6, 38)
      c.fillStyle = '#c4966a'; for (const x of [70, 214]) { c.fillRect(x, 96, 10, 112); c.fillStyle = '#22a8b8'; c.fillRect(x - 2, 90, 14, 10); c.fillStyle = '#c4966a' }
      c.fillStyle = '#e8c8b4'; c.beginPath(); c.ellipse(34, 204, 26, 34, 0, Math.PI, 0); c.fill()
    }`,
  },
  dubai: {
    sky: ['#3a7ec0', '#92c4e0', '#f8e8c0'],
    light: 'rgba(255,238,190,0.55)',
    back: `(c) => {
      // Burj Khalifa'nın basamaklı iğnesi, soluk cam kuleler ve kerpiç rüzgâr kuleleri
      c.fillStyle = '#c4d2dc'; for (const [x, w, h] of [[0, 22, 80], [26, 18, 110], [196, 22, 100], [224, 24, 70]]) c.fillRect(x, 256 - h, w, h)
      c.fillStyle = '#e4ecf2'; for (const [w, y] of [[22, 256], [18, 200], [14, 150], [10, 110], [6, 70]]) c.fillRect(128 - w / 2, y - 70, w, 74)
      c.fillRect(127, 4, 2, 50)
      c.fillStyle = '#d8b886'; c.fillRect(0, 214, 256, 42)
      for (const x of [18, 200, 232]) { c.fillRect(x, 180, 14, 40); c.fillStyle = '#3a2a22'; c.fillRect(x + 3, 186, 8, 8); c.fillStyle = '#d8b886' }
    }`,
  },
}

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-vektor-'))
  const entry = path.join(dir, 'entry.ts')
  fs.writeFileSync(
    entry,
    `export { drawBoss } from ${JSON.stringify(path.join(root, 'game/bossDraw'))}\nexport { BOSSES, makeBoss } from ${JSON.stringify(path.join(root, 'game/boss'))}\nexport { paintKeepsake } from ${JSON.stringify(path.join(root, 'game/enemyDraw'))}\nexport { CITY } from ${JSON.stringify(path.join(root, 'game/art'))}\n`,
  )
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'silent' })
  const scenes = Object.entries(SCENE)
    .map(([k, v]) => `${JSON.stringify(k)}: { sky: ${JSON.stringify(v.sky)}, light: ${JSON.stringify(v.light)}, back: ${v.back} }`)
    .join(',\n')
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    `<!doctype html><body style="margin:0;background:#4a3550"><script src="s.js"></script><script>
const SCENE = {${scenes}}
/** 256×256 boss portresi: fon + bulanık siluet + ışık + boss (sağa bakar, sakin) */
window.portrait = (city, state = 'move', move) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256
  const c = cv.getContext('2d')
  const sc = SCENE[city] ?? { sky: S.CITY[city].sky.slice().reverse(), light: 'rgba(255,220,160,0.5)', back: null }
  const g = c.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, sc.sky[0]); g.addColorStop(0.55, sc.sky[1]); g.addColorStop(1, sc.sky[2])
  c.fillStyle = g; c.fillRect(0, 0, 256, 256)
  if (sc.back) {
    const b = document.createElement('canvas'); b.width = b.height = 256
    const bc = b.getContext('2d'); sc.back(bc)
    c.save(); c.globalAlpha = 0.7; c.filter = 'blur(2.4px)'; c.drawImage(b, 0, 0); c.restore()
  }
  const r = c.createRadialGradient(150, 110, 10, 150, 110, 150)
  r.addColorStop(0, sc.light); r.addColorStop(1, 'rgba(255,200,140,0)')
  c.fillStyle = r; c.fillRect(0, 0, 256, 256)
  // ışık zerreleri
  for (let i = 0; i < 28; i++) {
    const x = (i * 97) % 256, y = (i * 61) % 200, s = 0.6 + (i % 4) * 0.5
    c.fillStyle = 'rgba(255,236,200,' + (0.15 + (i % 3) * 0.12) + ')'
    c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill()
  }
  // zemin: alt kenarda koyu ılık yer
  c.fillStyle = 'rgba(40,20,30,0.45)'; c.beginPath(); c.ellipse(128, 246, 150, 26, 0, 0, Math.PI * 2); c.fill()
  const def = S.BOSSES[city]
  const boss = S.makeBoss(def, 0, 0, -100, 100)
  boss.state = state; boss.hidden = false; boss.dir = 1
  if (move) boss.move = move
  const k = Math.min(150 / def.h, 170 / def.w)
  S.drawBoss(c, city, boss, 128, 236, k, 0.3)
  // vinyet
  const v = c.createRadialGradient(128, 128, 90, 128, 128, 190)
  v.addColorStop(0, 'rgba(20,10,30,0)'); v.addColorStop(1, 'rgba(20,10,30,0.5)')
  c.fillStyle = v; c.fillRect(0, 0, 256, 256)
  return cv
}
/** 144×144 hatıra: saydam zemin, ortada büyük */
window.keepsake = (city) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 144
  S.paintKeepsake(cv.getContext('2d'), city, 72, 74, 9.4)
  return cv
}
/** inceleme föyü: her şehir bir sıra (hareketlerin işareti ve saldırısı, yorgun, uyku, portre, hatıra) */
window.sheet = (list) => {
  const cell = 220, rows = list.length
  const cols = 10
  const cv = document.createElement('canvas'); cv.width = cols * cell; cv.height = rows * (cell + 30)
  const c = cv.getContext('2d'); c.fillStyle = '#5a4660'; c.fillRect(0, 0, cv.width, cv.height)
  list.forEach((city, i) => {
    const def = S.BOSSES[city]
    const y0 = i * (cell + 30)
    const shots = []
    for (const m of def.moves) for (const st of ['warn', 'attack']) shots.push([m + ' ' + st, st, m])
    shots.push(['tired', 'tired', def.moves[0]], ['sleep', 'sleep', def.moves[0]])
    shots.forEach(([label, st, m], k) => {
      const x = k * cell + cell / 2
      c.fillStyle = '#8a95a8'; c.fillRect(x - 90, y0 + cell - 20, 180, 4)
      const b = S.makeBoss(def, 0, 0, -100, 100); b.state = st; b.move = m; b.hidden = false; b.dir = 1
      S.drawBoss(c, city, b, x, y0 + cell - 20, 5, 0.3)
      c.fillStyle = '#fff'; c.font = '13px sans-serif'; c.textAlign = 'center'; c.fillText(label, x, y0 + cell + 12)
    })
    c.drawImage(window.portrait(city), (cols - 2) * cell + 10, y0 + 10, 200, 200)
    c.drawImage(window.keepsake(city), (cols - 1) * cell + 38, y0 + 38, 144, 144)
  })
  return cv.toDataURL('image/png')
}
</script>`,
  )
  const b = await chromium.launch()
  const pg = await b.newPage()
  pg.on('pageerror', (e) => console.log('HATA:', e.message))
  await pg.goto('file://' + path.join(dir, 'index.html'))
  const png = async (expr) => Buffer.from((await pg.evaluate(expr)).split(',')[1], 'base64')
  if (foy) {
    fs.writeFileSync(foy, await png(`window.sheet(${JSON.stringify(cities)})`))
    console.log(foy)
  } else
    for (const city of cities) {
      const boss = path.join(root, 'public/resimler/boss', `${city}.webp`)
      const item = path.join(root, 'public/resimler/hatira', `${city}.webp`)
      await sharp(await png(`window.portrait(${JSON.stringify(city)}).toDataURL('image/png')`)).removeAlpha().webp({ quality: 88 }).toFile(boss)
      await sharp(await png(`window.keepsake(${JSON.stringify(city)}).toDataURL('image/png')`)).ensureAlpha().webp({ quality: 90, alphaQuality: 100 }).toFile(item)
      console.log(path.relative(root, boss), path.relative(root, item))
    }
  await b.close()
})()
