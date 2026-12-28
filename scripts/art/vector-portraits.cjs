/**
 * Resmi (el boyaması portresi) olmayan şehirlerin boss portresini ve hatıra görselini oyundaki vektör çizimden basar
 * (13 Aralık 2026, San Francisco ve Jaipur). Boss `drawBoss` ile büyük boyda, şehre göre sıcak boyalı bir fonun (koyu ılık
 * gradyan, yumuşak ışık, bulanık simge yapı silueti, ışık zerreleri) önüne çizilir; hatıra `paintKeepsake` ile saydam zemine.
 *
 *   node scripts/art/vector-portraits.cjs <şehir ...>            → public/images/boss/<şehir>.webp (256×256 RGB)
 *                                                                public/images/keepsakes/<şehir>.webp (144×144 RGBA)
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
  losangeles: {
    fit: [122, 0.92],
    sky: ['#5c54a4', '#e08ca4', '#ffd49c'],
    light: 'rgba(255,226,170,0.5)',
    back: `(c) => {
      // tall thin palms on a purple hill, the white observatory with its dome
      c.fillStyle = '#a4689c'; c.beginPath(); c.moveTo(0, 170); c.quadraticCurveTo(70, 110, 150, 146); c.quadraticCurveTo(210, 100, 256, 130); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#ffe8d0'; c.fillRect(176, 92, 70, 28); c.beginPath(); c.arc(211, 92, 19, Math.PI, 0); c.fill()
      for (const [x, y] of [[22, 60], [58, 90], [236, 50]]) { c.strokeStyle = '#7c4c74'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 230); c.lineTo(x + 4, y); c.stroke(); c.fillStyle = '#4c7c64'; for (let k = 0; k < 7; k++) { const a = -Math.PI * 1.1 + k * 0.63; c.beginPath(); c.ellipse(x + 4 + Math.cos(a) * 14, y + Math.sin(a) * 12, 15, 4, a, 0, 7); c.fill() } }
    }`,
  },
  montreal: {
    sky: ['#4c84c0', '#a4cce8', '#f4e6e0'],
    light: 'rgba(240,250,255,0.5)',
    back: `(c) => {
      // the round hill with its firs, the lace sphere, a white rink
      c.fillStyle = '#7ca0bc'; c.beginPath(); c.ellipse(80, 216, 150, 90, 0, Math.PI, 0); c.fill()
      c.fillStyle = '#5c8494'; for (let k = 0; k < 9; k++) { const x = 6 + k * 17; c.beginPath(); c.moveTo(x - 9, 212); c.lineTo(x, 176 - (k % 3) * 8); c.lineTo(x + 9, 212); c.fill() }
      c.fillStyle = '#c8e4f4'; c.beginPath(); c.arc(206, 150, 46, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; for (let k = -3; k < 4; k++) { c.beginPath(); c.moveTo(206 + k * 14 - 20, 104); c.lineTo(206 + k * 14 + 20, 196); c.moveTo(206 + k * 14 + 20, 104); c.lineTo(206 + k * 14 - 20, 196); c.stroke() }
      c.fillStyle = '#f0f8ff'; c.fillRect(0, 208, 256, 48)
    }`,
  },
  chongqing: {
    fit: [128, 0.9],
    sky: ['#3c4c6c', '#b87858', '#ffc474'],
    light: 'rgba(255,214,130,0.5)',
    back: `(c) => {
      // stacked eaves with lit windows, towers in the mist
      c.fillStyle = '#6c7c90'; for (const [x, w, h] of [[4, 24, 150], [34, 18, 184], [204, 22, 176], [232, 24, 140]]) c.fillRect(x, 220 - h, w, h)
      for (let k = 0; k < 4; k++) { const w = 92 - k * 16, y = 210 - k * 40; c.fillStyle = '#a4503c'; c.fillRect(128 - w, y - 30, w * 2, 32); c.fillStyle = '#ffd47c'; for (let q = -w + 6; q < w - 8; q += 16) c.fillRect(128 + q, y - 24, 10, 16); c.fillStyle = '#54445c'; c.beginPath(); c.moveTo(128 - w - 16, y - 36); c.lineTo(128 - w + 6, y - 46); c.lineTo(128 + w - 6, y - 46); c.lineTo(128 + w + 16, y - 36); c.lineTo(128 + w, y - 29); c.lineTo(128 - w, y - 29); c.fill() }
    }`,
  },
  yogyakarta: {
    sky: ['#4c78b0', '#d0a8b8', '#ffdc98'],
    light: 'rgba(255,234,180,0.5)',
    back: `(c) => {
      // the volcano with its thread of smoke, three tall temple spires
      c.fillStyle = '#7c74a8'; c.beginPath(); c.moveTo(10, 220); c.lineTo(118, 60); c.lineTo(138, 60); c.lineTo(250, 220); c.fill(); c.fillStyle = '#f0a080'; c.fillRect(118, 58, 20, 6); c.fillStyle = 'rgba(255,240,230,0.7)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(132 + k * 10, 48 - k * 11, 7 + k * 2, 0, 7); c.fill() }
      for (const [x, h] of [[34, 116], [214, 128], [244, 88]]) { c.fillStyle = '#a8808c'; for (let k = 0; k < 7; k++) c.fillRect(x - 20 + k * 2.6, 224 - (h * (k + 1)) / 7, 40 - k * 5.2, h / 7 - 2) }
    }`,
  },
  kualalumpur: {
    fit: [106, 0.8],
    sky: ['#3c74b8', '#94c8d8', '#fcecb4'],
    light: 'rgba(255,248,210,0.5)',
    back: `(c) => {
      // the twin towers with their bridge, rain-forest crowns
      for (const x of [150, 216]) { c.fillStyle = '#c8dce8'; c.fillRect(x - 15, 84, 30, 140); c.fillRect(x - 11, 56, 22, 30); c.fillRect(x - 6, 36, 12, 22); c.fillRect(x - 1.5, 10, 3, 28); c.fillStyle = '#94b0c8'; for (let y = 64; y < 220; y += 10) c.fillRect(x - 15, y, 30, 3) }
      c.fillStyle = '#94b0c8'; c.fillRect(164, 126, 38, 7)
      c.fillStyle = '#5c9c74'; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(k * 28, 214 - (k % 3) * 10, 25, 0, 7); c.fill() }
    }`,
  },
  oslo: {
    fit: [130, 0.84],
    sky: ['#5e74bc', '#b4a8dc', '#fcd8c8'],
    light: 'rgba(255,226,206,0.5)',
    back: `(c) => {
      // the ski jump against pink snow, spruces on both sides
      c.fillStyle = '#c4bce0'; c.beginPath(); c.moveTo(0, 220); c.quadraticCurveTo(70, 110, 150, 150); c.quadraticCurveTo(210, 176, 256, 130); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#fbf4fa'; c.fillRect(150, 26, 34, 24); c.fillStyle = '#ffd48c'; c.fillRect(154, 32, 26, 7); c.strokeStyle = '#fbf4fa'; c.lineWidth = 7; c.beginPath(); c.moveTo(168, 48); c.quadraticCurveTo(190, 140, 256, 152); c.stroke(); c.strokeStyle = '#7078b0'; c.lineWidth = 11; c.beginPath(); c.moveTo(182, 92); c.lineTo(192, 190); c.stroke()
      for (const [x, h] of [[18, 110], [52, 84], [226, 92], [248, 120]]) for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#5c689c' : '#6c78ac'; c.beginPath(); const w = 28 - k * 5, y = 224 - (k * h) / 5; c.moveTo(x - w, y); c.lineTo(x, y - h * 0.4); c.lineTo(x + w, y); c.fill() }
      c.fillStyle = '#f4eefa'; c.fillRect(0, 214, 256, 42)
    }`,
  },
  valletta: {
    sky: ['#2c84c4', '#8cd0e4', '#fff0cc'],
    light: 'rgba(255,246,206,0.5)',
    back: `(c) => {
      // the great dome and slim spire above honey walls, the harbour below
      c.fillStyle = '#e4c088'; for (let k = 0; k < 9; k++) c.fillRect(k * 30, 156 - ((k * 7) % 4) * 12, 28, 80)
      c.fillStyle = '#f0d4a0'; c.fillRect(84, 104, 76, 44); c.beginPath(); c.ellipse(122, 104, 38, 50, 0, Math.PI, 0); c.fill(); c.fillRect(116, 36, 12, 22); c.fillStyle = '#c89c68'; for (let k = 0; k < 6; k++) c.fillRect(90 + k * 12, 112, 5, 26)
      c.fillStyle = '#f4dcac'; c.beginPath(); c.moveTo(178, 156); c.lineTo(178, 92); c.lineTo(189, 18); c.lineTo(200, 92); c.lineTo(200, 156); c.fill()
      c.fillStyle = '#c4945c'; c.fillRect(0, 186, 256, 30); c.fillStyle = '#e8c488'; c.fillRect(0, 182, 256, 6); c.fillStyle = '#2c90b8'; c.fillRect(0, 214, 256, 42)
    }`,
  },
  bern: {
    sky: ['#5c9cd8', '#b4dcec', '#fdf0cc'],
    light: 'rgba(255,248,214,0.5)',
    back: `(c) => {
      // the clock tower with its pointed roof between arcaded houses, snow peaks far off
      c.fillStyle = '#d0e0ec'; c.beginPath(); c.moveTo(0, 150); c.lineTo(40, 96); c.lineTo(70, 126); c.lineTo(196, 86); c.lineTo(256, 140); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#a8b494'; c.fillRect(0, 128, 84, 100); c.fillRect(176, 120, 80, 110); c.fillStyle = '#b8705c'; c.fillRect(0, 112, 88, 20); c.fillRect(172, 104, 84, 20); c.fillStyle = '#5c6858'; for (const x of [10, 36, 62, 186, 212, 238]) { c.fillRect(x, 144, 10, 18); c.beginPath(); c.arc(x + 5, 208, 11, Math.PI, 0); c.fill(); c.fillRect(x - 6, 208, 22, 20) }
      c.fillStyle = '#c4ccac'; c.fillRect(92, 84, 76, 146); c.fillStyle = '#a4604c'; c.beginPath(); c.moveTo(84, 86); c.lineTo(104, 40); c.lineTo(156, 40); c.lineTo(176, 86); c.fill(); c.beginPath(); c.moveTo(118, 40); c.lineTo(130, 4); c.lineTo(142, 40); c.fill()
      c.fillStyle = '#2c4058'; c.beginPath(); c.arc(130, 122, 27, 0, 7); c.fill(); c.strokeStyle = '#f4cc60'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(130, 122); c.lineTo(130, 102); c.moveTo(130, 122); c.lineTo(144, 130); c.stroke()
    }`,
  },
  karlovyvary: {
    sky: ['#6cacd8', '#c8e0dc', '#fff0d4'],
    light: 'rgba(255,240,210,0.5)',
    back: `(c) => {
      // pastel spa houses under a wooded hill, a white colonnade and the hot spring's plume
      c.fillStyle = '#7ca88c'; c.beginPath(); c.moveTo(0, 130); c.quadraticCurveTo(70, 40, 150, 84); c.quadraticCurveTo(210, 110, 256, 60); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      ;['#f0bca0', '#f8e4a8', '#b8d8c8', '#f4d0c8', '#c8d4ec', '#f8dcb0'].forEach((q, k) => { c.fillStyle = q; c.fillRect(k * 44, 118 - (k % 3) * 10, 42, 100); c.fillStyle = '#b86c60'; c.fillRect(k * 44 - 2, 108 - (k % 3) * 10, 46, 12); c.fillStyle = '#8c90a4'; for (let y = 0; y < 2; y++) for (const d of [6, 18, 30]) c.fillRect(k * 44 + d, 128 + y * 22, 6, 12) })
      c.fillStyle = '#fffaf0'; c.fillRect(0, 176, 256, 12); for (let x = 4; x < 256; x += 22) c.fillRect(x, 186, 8, 36)
      c.fillStyle = 'rgba(255,255,255,0.6)'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(206 + Math.sin(k) * 8, 180 - k * 19, 10 + k * 2.4, 0, 7); c.fill() }
    }`,
  },
  guanajuato: {
    fit: [146, 0.82],
    sky: ['#3f78c0', '#a4c4dc', '#ffdcb0'],
    light: 'rgba(255,232,190,0.5)',
    back: `(c) => {
      // houses of every colour climbing the ravine, the yellow basilica's red dome, strings of cut paper
      c.fillStyle = '#c4b0c4'; c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(60, 40, 128, 82); c.quadraticCurveTo(200, 30, 256, 76); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      const Q = ['#e08c74', '#ecc070', '#88b8c4', '#d47c90', '#f0dcb4', '#9cc094', '#b094c4', '#e8a05c']
      for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const x = i * 31 - (j % 2) * 15, y = 88 + j * 27 + 34 * (1 - Math.abs((x - 128) / 128)) - (i * j) % 7; c.fillStyle = Q[(i * 3 + j * 5) % 8]; c.fillRect(x, y, 31, 60); c.fillStyle = 'rgba(255,246,220,0.55)'; c.fillRect(x, y, 31, 4); c.fillRect(x, y, 5, 60); c.fillStyle = '#7c84a0'; c.fillRect(x + 11, y + 11, 6, 10); c.fillRect(x + 21, y + 11, 6, 10) }
      c.fillStyle = '#ecb454'; c.fillRect(22, 92, 52, 90); c.fillStyle = '#ffdc88'; c.fillRect(22, 92, 14, 90); c.fillStyle = '#c45c50'; c.beginPath(); c.ellipse(48, 92, 25, 34, 0, Math.PI, 0); c.fill(); c.fillStyle = '#fff4dc'; c.fillRect(20, 90, 56, 5); for (const x of [34, 48, 62]) c.fillRect(x - 3, 106, 6, 18)
      for (const [y, d] of [[26, 26], [8, 18]]) for (let k = 0; k < 13; k++) { const x = k * 21 - 4; c.fillStyle = ['#f0809c', '#fcd068', '#78c4bc', '#f49860', '#b094d0'][k % 5]; c.fillRect(x, y + Math.sin((k / 12) * Math.PI) * d, 16, 15) }
    }`,
  },
  ushuaia: {
    fit: [110, 0.92],
    sky: ['#4c7cac', '#a4c4d4', '#fcdcb8'],
    light: 'rgba(255,238,206,0.5)',
    back: `(c) => {
      // broken snowy teeth, rust-red lenga, the red and white light on its rock
      for (const [x, w, h] of [[20, 60, 90], [96, 70, 130], [176, 66, 104], [246, 60, 122]]) { c.fillStyle = '#8c98b0'; c.beginPath(); c.moveTo(x - w, 190); c.lineTo(x, 190 - h); c.lineTo(x + w, 190); c.fill(); c.fillStyle = '#fbf6f0'; c.beginPath(); c.moveTo(x, 190 - h); c.lineTo(x - w * 0.4, 190 - h * 0.6); c.lineTo(x - w * 0.16, 190 - h * 0.66); c.lineTo(x, 190 - h * 0.5); c.lineTo(x + w * 0.14, 190 - h * 0.68); c.lineTo(x + w * 0.4, 190 - h * 0.6); c.fill() }
      for (let k = 0; k < 60; k++) { c.fillStyle = ['#b8745c', '#cc946c', '#a07c6c'][k % 3]; c.beginPath(); c.arc((k * 37) % 262, 180 + (k % 4) * 6, 9, 0, 7); c.fill() }
      c.fillStyle = '#5c8ca4'; c.fillRect(0, 200, 256, 56); c.fillStyle = '#e0f0f0'; c.fillRect(0, 200, 256, 2)
      c.fillStyle = '#54606c'; c.beginPath(); c.moveTo(176, 206); c.lineTo(192, 190); c.lineTo(238, 190); c.lineTo(256, 206); c.fill(); for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? '#fbf4e8' : '#c84c40'; c.fillRect(204 + (2 - k), 88 + k * 34, 22 - 2 * (2 - k), 34) } c.fillStyle = '#ffe8a8'; c.fillRect(207, 72, 16, 16); c.fillStyle = '#b84038'; c.beginPath(); c.arc(215, 72, 10, Math.PI, 0); c.fill()
    }`,
  },
  harbin: {
    fit: [124, 0.88],
    sky: ['#384c94', '#9c8cc0', '#fcc8b0'],
    light: 'rgba(255,220,206,0.5)',
    back: `(c) => {
      // the green dome, towers of lamp-lit ice, fresh snow
      c.fillStyle = '#ac7888'; c.fillRect(96, 116, 64, 90); c.fillRect(74, 146, 108, 60); c.fillStyle = '#e8c4b8'; for (const x of [84, 122, 160]) { c.beginPath(); c.arc(x + 6, 170, 8, Math.PI, 0); c.lineTo(x + 14, 206); c.lineTo(x - 2, 206); c.fill() }
      c.fillStyle = '#5c9c90'; c.beginPath(); c.moveTo(98, 118); c.bezierCurveTo(74, 80, 108, 60, 128, 20); c.bezierCurveTo(148, 60, 182, 80, 158, 118); c.fill(); c.fillStyle = '#94ccb4'; c.beginPath(); c.moveTo(102, 118); c.bezierCurveTo(84, 84, 110, 64, 126, 30); c.bezierCurveTo(116, 70, 108, 90, 116, 118); c.fill()
      const Q = ['#e890c4', '#7cd8ec', '#fcd08c', '#a898ec']; for (const [x, w, h, k] of [[4, 24, 104, 1], [32, 20, 74, 0], [198, 22, 84, 3], [226, 26, 116, 2]]) { c.fillStyle = Q[k]; c.fillRect(x, 206 - h, w, h); c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(x, 206 - h, w * 0.3, h); for (let y = 206 - h; y < 206; y += 10) c.fillRect(x, y, w, 1.4); c.fillStyle = Q[(k + 1) % 4]; c.beginPath(); c.moveTo(x - 3, 206 - h); c.lineTo(x + w / 2, 206 - h - 34); c.lineTo(x + w + 3, 206 - h); c.fill() }
      c.fillStyle = '#e4e0f4'; c.fillRect(0, 204, 256, 52); c.fillStyle = '#ffffff'; c.fillRect(0, 204, 256, 3)
    }`,
  },
  chiangmai: {
    fit: [118, 0.86],
    sky: ['#5c64a8', '#e0a0a4', '#ffdc9c'],
    light: 'rgba(255,236,190,0.5)',
    back: `(c) => {
      // the mountain with its gold chedi, a swept temple roof, paper lanterns going up
      c.fillStyle = '#9088b0'; c.beginPath(); c.moveTo(0, 170); c.quadraticCurveTo(60, 100, 116, 92); c.quadraticCurveTo(190, 84, 256, 160); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#f4c468'; c.beginPath(); c.moveTo(166, 98); c.quadraticCurveTo(178, 84, 180, 42); c.quadraticCurveTo(182, 84, 194, 98); c.fill()
      for (const [x, y, k] of [[26, 52, 1.2], [62, 24, 0.8], [104, 58, 0.7], [222, 40, 1.1], [236, 92, 0.8], [140, 22, 0.6]]) { c.fillStyle = 'rgba(255,214,140,0.24)'; c.beginPath(); c.arc(x, y - 8, 22 * k, 0, 7); c.fill(); c.fillStyle = '#ffc484'; c.beginPath(); c.moveTo(x - 7 * k, y + 6 * k); c.bezierCurveTo(x - 16 * k, y - 14 * k, x - 8 * k, y - 24 * k, x, y - 24 * k); c.bezierCurveTo(x + 8 * k, y - 24 * k, x + 16 * k, y - 14 * k, x + 7 * k, y + 6 * k); c.fill(); c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(x, y - 2, 5 * k, 0, 7); c.fill() }
      c.fillStyle = '#c4705c'; for (const [y, w] of [[190, 118], [166, 84], [144, 52]]) { c.beginPath(); c.moveTo(70 - w, y); c.quadraticCurveTo(50, y - 20, 70, y - w * 0.5); c.quadraticCurveTo(90, y - 20, 70 + w, y); c.fill() }
      c.fillStyle = '#7c8c6c'; c.fillRect(0, 204, 256, 52); c.fillStyle = '#d8c07c'; c.fillRect(0, 204, 256, 3)
    }`,
  },
  selanik: {
    fit: [126, 0.84],
    sky: ['#8c9cd0', '#f0acb8', '#ffdcb0'],
    light: 'rgba(255,226,206,0.5)',
    back: `(c) => {
      // the White Tower over the gulf, the snow of Olympus, steel umbrellas
      c.fillStyle = '#a890bc'; c.beginPath(); c.moveTo(80, 200); c.quadraticCurveTo(150, 170, 176, 128); c.lineTo(192, 136); c.lineTo(210, 120); c.lineTo(228, 134); c.quadraticCurveTo(250, 160, 280, 200); c.fill(); c.fillStyle = '#fbe4e4'; c.beginPath(); c.moveTo(170, 138); c.lineTo(176, 128); c.lineTo(192, 136); c.lineTo(210, 120); c.lineTo(228, 134); c.lineTo(234, 146); c.lineTo(212, 134); c.lineTo(194, 148); c.fill()
      c.fillStyle = '#8c84b0'; c.fillRect(0, 192, 256, 64); c.fillStyle = '#ffe4c0'; for (let k = 0; k < 16; k++) c.fillRect(90 + (k * 53) % 150, 198 + (k * 7) % 40, 26, 2)
      const D = (x, y, w, h) => { c.fillStyle = '#ecd0c0'; c.fillRect(x, y, w, h); c.fillStyle = '#fff2dc'; c.fillRect(x, y, w * 0.32, h); c.fillStyle = '#c49ca8'; c.fillRect(x + w * 0.8, y, w * 0.2, h) }
      D(14, 74, 70, 134); D(8, 66, 82, 12); for (let k = 0; k < 6; k++) D(9 + k * 14, 56, 8, 12); D(27, 28, 44, 40); for (let k = 0; k < 4; k++) D(26 + k * 13, 18, 8, 12); c.fillStyle = '#84648c'; for (const [x, y] of [[36, 96], [60, 116], [42, 142], [62, 168]]) c.fillRect(x, y, 6, 13); c.fillStyle = 'rgba(150,104,124,0.4)'; for (let y = 104; y < 200; y += 24) c.fillRect(14, y, 70, 3)
      for (const [x, y, k] of [[206, 60, 1], [240, 30, 0.8], [166, 30, 0.8]]) { c.strokeStyle = '#9c90b4'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (210 - x) * 0.4, 206); c.stroke(); c.fillStyle = '#fff4ec'; c.beginPath(); c.moveTo(x - 26 * k, y); c.bezierCurveTo(x - 22 * k, y - 30 * k, x + 22 * k, y - 30 * k, x + 26 * k, y); c.quadraticCurveTo(x + 18 * k, y - 7, x + 9 * k, y); c.quadraticCurveTo(x, y - 7, x - 9 * k, y); c.quadraticCurveTo(x - 18 * k, y - 7, x - 26 * k, y); c.fill() }
      c.fillStyle = '#94809c'; c.fillRect(0, 206, 256, 50); c.fillStyle = '#fcdcc8'; c.fillRect(0, 206, 256, 3)
    }`,
  },
  mostar: {
    fit: [124, 0.84],
    sky: ['#4494c8', '#a4d8dc', '#fdf0cc'],
    light: 'rgba(255,248,214,0.5)',
    back: `(c) => {
      // the high arch between its towers, pale mountains, the green river
      c.fillStyle = '#b4c4cc'; c.beginPath(); c.moveTo(0, 120); c.lineTo(40, 74); c.lineTo(70, 82); c.lineTo(112, 46); c.lineTo(150, 50); c.lineTo(190, 84); c.lineTo(256, 104); c.lineTo(256, 256); c.lineTo(0, 256); c.fill(); c.fillStyle = '#f4f0e0'; for (let k = 0; k < 9; k++) { const x = 42 + k * 19; c.beginPath(); c.moveTo(x, 96 - Math.sin(k * 0.8 + 0.6) * 24); c.lineTo(x + 8, 104); c.lineTo(x + 4, 146); c.fill() }
      c.fillStyle = '#a0bc9c'; c.beginPath(); c.moveTo(0, 170); c.quadraticCurveTo(128, 130, 256, 168); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#2ca488'; c.fillRect(0, 194, 256, 62); c.fillStyle = '#b4f0d4'; for (let k = 0; k < 18; k++) c.fillRect((k * 47) % 240, 200 + (k * 11) % 50, 24, 2)
      c.fillStyle = '#ecd8ac'; c.beginPath(); c.moveTo(18, 206); c.lineTo(18, 122); c.quadraticCurveTo(128, 74, 238, 122); c.lineTo(238, 206); c.lineTo(214, 206); c.bezierCurveTo(212, 140, 160, 104, 128, 102); c.bezierCurveTo(96, 104, 44, 140, 42, 206); c.fill(); c.strokeStyle = '#fffae4'; c.lineWidth = 6; c.beginPath(); c.moveTo(18, 121); c.quadraticCurveTo(128, 73, 238, 121); c.stroke()
      for (const [x, y] of [[0, 78], [220, 92]]) { c.fillStyle = '#d8c094'; c.fillRect(x, y, 36, 130); c.fillStyle = '#fbeac0'; c.fillRect(x, y, 12, 130); c.fillStyle = '#9ca4a8'; c.beginPath(); c.moveTo(x - 5, y + 2); c.lineTo(x + 18, y - 30); c.lineTo(x + 41, y + 2); c.fill(); c.fillStyle = '#7c6458'; c.fillRect(x + 15, y + 22, 7, 14) }
      c.fillStyle = '#c0ac84'; c.fillRect(0, 210, 256, 46); c.fillStyle = '#fcecc0'; c.fillRect(0, 210, 256, 3)
    }`,
  },
  brugge: {
    fit: [103, 0.78],
    sky: ['#94acb4', '#e8d4b0', '#ffecc0'],
    light: 'rgba(255,244,212,0.5)',
    back: `(c) => {
      // stepped gables on the canal, the belfry in honey mist, a willow
      c.fillStyle = '#d4b090'; c.fillRect(150, 96, 40, 110); c.fillRect(154, 50, 32, 50); c.fillRect(159, 12, 22, 40); c.fillStyle = '#f4d8b0'; c.fillRect(150, 96, 13, 110); c.fillRect(154, 50, 10, 50); c.fillRect(159, 12, 7, 40); c.fillStyle = '#a48478'; for (const [x, y, w, h] of [[161, 62, 6, 24], [173, 62, 6, 24], [163, 20, 4, 26], [172, 20, 4, 26]]) c.fillRect(x, y, w, h); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(170, 106, 9, 0, 7); c.fill(); for (let k = 0; k < 4; k++) c.fillRect(158 + k * 7, 6, 4, 8)
      const G = (x, w, h, a, b) => { c.fillStyle = a; c.fillRect(x, 206 - h, w, h); for (let k = 0; k < 5; k++) { const q = w - k * w * 0.19; c.fillStyle = a; c.fillRect(x + (w - q) / 2, 206 - h - (k + 1) * 9, q, 10); c.fillStyle = '#fbecd0'; c.fillRect(x + (w - q) / 2 - 1, 206 - h - (k + 1) * 9, w * 0.1, 2.4); c.fillRect(x + (w + q) / 2 - w * 0.1 + 1, 206 - h - (k + 1) * 9, w * 0.1, 2.4) } c.fillStyle = b; c.fillRect(x, 206 - h, w * 0.14, h); for (let y = 206 - h; y < 186; y += 26) for (const u of [0.24, 0.6]) { c.fillStyle = '#f4e4c4'; c.fillRect(x + w * u - 2, y - 2, 15, 20); c.fillStyle = '#7c8488'; c.fillRect(x + w * u, y, 11, 16) } }
      G(-6, 58, 92, '#b87468', '#e0a08c'); G(54, 50, 70, '#ecdcc0', '#fffae4'); G(106, 42, 84, '#c08c6c', '#e8b890'); G(196, 64, 66, '#a86860', '#d09484')
      c.fillStyle = '#6c8c80'; c.fillRect(0, 206, 256, 50); c.fillStyle = 'rgba(250,236,200,0.4)'; for (let k = 0; k < 22; k++) c.fillRect((k * 43) % 246, 210 + (k * 9) % 42, 26, 2)
      c.lineWidth = 4; for (let k = 0; k < 16; k++) { c.strokeStyle = ['#94a470', '#b4b87c', '#7c9468'][k % 3]; c.beginPath(); c.moveTo(262 - k * 3, -4); c.quadraticCurveTo(252 - k * 4, 40, 254 - k * 4.6, 84 + (k * 37) % 60); c.stroke() }
    }`,
  },
  agra: {
    fit: [120, 0.86],
    sky: ['#7898cc', '#d0c4d8', '#ffdcc0'],
    light: 'rgba(255,236,210,0.5)',
    back: `(c) => {
      // the white dome and its four towers beyond the river, once more in the water
      const T = (up) => { c.fillStyle = up ? '#fbf0e8' : '#dccedc'; const y = 176, s = up ? -1 : 1; c.fillRect(84, up ? y - 62 : y, 88, 62); c.beginPath(); c.moveTo(98, y + s * 60); c.bezierCurveTo(78, y + s * 100, 108, y + s * 112, 128, y + s * 138); c.bezierCurveTo(148, y + s * 112, 178, y + s * 100, 158, y + s * 60); c.fill(); for (const x of [34, 58, 194, 218]) c.fillRect(x, up ? y - 104 : y, 7, 104); for (const x of [96, 160]) { c.beginPath(); c.arc(x, y + s * 66, 10, 0, 7); c.fill() } c.fillStyle = up ? '#b8a0b8' : '#c4b4c8'; c.fillRect(114, up ? y - 44 : y, 28, 44) }
      c.fillStyle = '#c4b4cc'; c.fillRect(0, 176, 256, 80); T(true); c.globalAlpha = 0.6; T(false); c.globalAlpha = 1
      c.fillStyle = '#d49c90'; c.fillRect(0, 168, 256, 9)
    }`,
  },
  paro: {
    fit: [120, 0.86],
    sky: ['#4c84c0', '#b4d8e4', '#ffe8b8'],
    light: 'rgba(255,246,212,0.5)',
    back: `(c) => {
      // the monastery on its cliff ledge, a snow peak, prayer flags across the frame
      c.fillStyle = '#e4ecf4'; c.beginPath(); c.moveTo(-6, 170); c.lineTo(34, 92); c.lineTo(58, 74); c.lineTo(84, 104); c.lineTo(120, 150); c.lineTo(120, 210); c.lineTo(0, 210); c.fill()
      c.fillStyle = '#b48c80'; c.beginPath(); c.moveTo(150, 216); c.lineTo(166, 120); c.lineTo(172, 40); c.lineTo(192, 16); c.lineTo(262, 10); c.lineTo(262, 216); c.fill(); c.fillStyle = '#dcb898'; c.beginPath(); c.moveTo(150, 216); c.lineTo(166, 120); c.lineTo(172, 40); c.lineTo(186, 24); c.lineTo(184, 120); c.lineTo(174, 216); c.fill()
      for (const [x, y, w, h] of [[178, 84, 24, 26], [200, 70, 26, 40], [226, 82, 26, 28]]) { c.fillStyle = '#fff8e8'; c.fillRect(x, y, w, h); c.fillStyle = '#b84c3c'; c.fillRect(x, y, w, 5); c.fillStyle = '#fcc858'; c.beginPath(); c.moveTo(x - 5, y + 1); c.lineTo(x + 4, y - 9); c.lineTo(x + w - 4, y - 9); c.lineTo(x + w + 5, y + 1); c.fill() }
      c.fillStyle = '#7ca48c'; c.beginPath(); c.moveTo(0, 180); c.quadraticCurveTo(128, 150, 256, 178); c.lineTo(256, 256); c.lineTo(0, 256); c.fill(); c.fillStyle = '#e4bc5c'; c.fillRect(0, 206, 256, 50); c.fillStyle = '#fce09c'; c.fillRect(0, 206, 256, 5)
      for (let k = 0; k < 13; k++) { const x = 4 + k * 20, y = 20 + Math.sin(k / 12 * Math.PI) * 26; c.fillStyle = ['#3c7cc8', '#fff8e8', '#e8483c', '#4ca464', '#fcc83c'][k % 5]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 1); c.lineTo(x + 16, y + 20); c.lineTo(x + 2, y + 18); c.fill() }
    }`,
  },
  siraz: {
    fit: [130, 0.94],
    sky: ['#3c98a8', '#f0c8b0', '#ffe4b0'],
    light: 'rgba(255,240,204,0.5)',
    back: `(c) => {
      // garden mansion between cypresses, roses along the pool
      c.fillStyle = '#ecb494'; c.fillRect(70, 98, 116, 108); c.fillStyle = '#fff4dc'; c.fillRect(64, 92, 128, 8); c.fillStyle = '#2ca0ac'; c.beginPath(); c.arc(128, 93, 44, Math.PI, 0); c.fill(); c.fillStyle = '#fff0cc'; c.beginPath(); c.arc(128, 93, 32, Math.PI, 0); c.fill(); c.fillStyle = '#f0889c'; c.beginPath(); c.arc(128, 93, 21, Math.PI, 0); c.fill()
      for (const x of [78, 154]) for (const y of [112, 154]) { c.fillStyle = '#fff4dc'; c.fillRect(x - 3, y - 3, 28, 32); c.fillStyle = '#6c84a0'; c.fillRect(x, y, 22, 28) }
      for (const [x, h, w] of [[18, 176, 19], [48, 142, 15], [208, 150, 15], [238, 184, 20]]) { c.fillStyle = '#44806c'; c.beginPath(); c.moveTo(x - w * 0.4, 210); c.bezierCurveTo(x - w * 1.4, 210 - h * 0.3, x - w, 210 - h * 0.7, x, 210 - h); c.bezierCurveTo(x + w, 210 - h * 0.7, x + w * 1.4, 210 - h * 0.3, x + w * 0.4, 210); c.fill(); c.fillStyle = '#84b890'; c.beginPath(); c.ellipse(x - w * 0.4, 210 - h * 0.42, w * 0.3, h * 0.28, 0, 0, 7); c.fill() }
      c.fillStyle = '#7cac84'; c.fillRect(0, 194, 256, 62); for (let k = 0; k < 40; k++) { c.fillStyle = k % 3 ? '#fc94ac' : '#fff0dc'; c.beginPath(); c.arc((k * 61) % 256, 196 + (k * 7) % 14, 5, 0, 7); c.fill() } c.fillStyle = '#38a8b0'; c.fillRect(0, 214, 256, 42); c.fillStyle = '#fff0d4'; c.fillRect(0, 212, 256, 5)
    }`,
  },
  mumbai: {
    fit: [122, 0.88],
    sky: ['#64789c', '#d0a8bc', '#ffcc9c'],
    light: 'rgba(255,230,190,0.5)',
    back: `(c) => {
      // the arch under a monsoon cloud, deco flats round the bay, an arc lamp
      for (const [q, dy, col] of [[1, 0, '#fcd8c0'], [0.94, 6, '#c4a4bc'], [0.84, 16, '#9484ac']]) { c.fillStyle = col; for (const [x, y, r] of [[30, 40, 34], [74, 26, 40], [122, 34, 36], [170, 20, 42], [224, 36, 42]]) { c.beginPath(); c.arc(x, y + dy, r * q, 0, 7); c.fill() } }
      for (const [x, w, h, a] of [[-6, 38, 100, '#a8dccc'], [32, 32, 78, '#fcd8a8'], [206, 30, 84, '#f8b4a4'], [232, 34, 108, '#c8b8dc']]) { c.fillStyle = a; c.fillRect(x, 206 - h, w, h); c.fillRect(x + w * 0.3, 196 - h, w * 0.4, 12); c.fillStyle = '#fff4e0'; for (let y = 212 - h; y < 196; y += 16) c.fillRect(x, y, w, 3); c.fillStyle = '#64849c'; for (let y = 217 - h; y < 196; y += 16) { c.fillRect(x + 3, y, w * 0.32, 8); c.fillRect(x + w * 0.6, y, w * 0.32, 8) } }
      c.fillStyle = '#e4a464'; c.fillRect(76, 122, 104, 84); c.fillRect(96, 84, 64, 122); for (const x of [92, 114, 134, 156]) { c.fillRect(x - 1, 62, 10, 34); c.beginPath(); c.arc(x + 4, 62, 6.4, Math.PI, 0); c.fill() } c.fillStyle = '#fcd49c'; c.fillRect(92, 84, 72, 5); c.fillRect(96, 84, 9, 122); c.fillStyle = '#fcc0a4'; c.beginPath(); c.moveTo(108, 206); c.lineTo(108, 144); c.quadraticCurveTo(110, 118, 128, 108); c.quadraticCurveTo(146, 118, 148, 144); c.lineTo(148, 206); c.fill()
      c.fillStyle = '#5c98a0'; c.fillRect(0, 204, 256, 52); c.fillStyle = 'rgba(255,220,176,0.55)'; for (let k = 0; k < 24; k++) c.fillRect((k * 47) % 240, 209 + (k * 11) % 44, 26, 2)
    }`,
  },
  nara: {
    fit: [120, 0.86],
    sky: ['#7cb4b0', '#dce8c4', '#fff0bc'],
    light: 'rgba(255,252,220,0.5)',
    back: `(c) => {
      // the great hall in morning mist, wisteria overhead, a stone lantern on each side
      c.fillStyle = '#8cb0a0'; c.beginPath(); c.moveTo(0, 150); c.quadraticCurveTo(50, 84, 110, 120); c.quadraticCurveTo(190, 70, 256, 130); c.lineTo(256, 210); c.lineTo(0, 210); c.fill()
      c.fillStyle = '#fff4dc'; c.fillRect(56, 164, 144, 42); c.fillRect(80, 118, 96, 20); c.fillStyle = '#946c54'; for (let k = 0; k < 9; k++) c.fillRect(56 + k * 17.5, 164, 4, 42); for (let k = 0; k < 7; k++) c.fillRect(80 + k * 15.4, 118, 4, 20)
      const R = (y, w, t, h) => { c.fillStyle = '#6c7884'; c.beginPath(); c.moveTo(128 - w, y - 5); c.quadraticCurveTo(128 - w * 0.7, y - h * 0.4, 128 - t, y - h); c.lineTo(128 + t, y - h); c.quadraticCurveTo(128 + w * 0.7, y - h * 0.4, 128 + w, y - 5); c.quadraticCurveTo(128, y + 5, 128 - w, y - 5); c.fill(); c.fillStyle = '#a4b4b4'; c.beginPath(); c.moveTo(128 - w, y - 5); c.quadraticCurveTo(128 - w * 0.7, y - h * 0.4, 128 - t, y - h); c.lineTo(128 - t * 0.4, y - h); c.lineTo(128 - w * 0.4, y); c.fill() }
      R(168, 100, 62, 32); R(122, 82, 44, 46); c.fillStyle = '#fcd064'; for (const x of [84, 166]) c.fillRect(x, 66, 7, 13)
      c.fillStyle = '#a4c070'; c.fillRect(0, 204, 256, 52); c.fillStyle = '#d8e49c'; c.fillRect(0, 204, 256, 4)
      for (const x of [26, 230]) { c.fillStyle = '#c0bcb0'; c.fillRect(x - 6, 160, 12, 50); c.fillRect(x - 15, 152, 30, 9); c.fillRect(x - 11, 130, 22, 24); c.fillStyle = '#ffe498'; c.fillRect(x - 6, 135, 12, 14); c.fillStyle = '#8cac60'; c.beginPath(); c.moveTo(x - 24, 132); c.lineTo(x - 7, 114); c.lineTo(x + 7, 114); c.lineTo(x + 24, 132); c.fill() }
      for (let k = 0; k < 26; k++) { const x = (k * 0.618 % 1) * 256, n = 6 + (k * 5) % 6; for (let j = 0; j < n; j++) { c.fillStyle = ['#a47cd0', '#d0b0f0', '#8c64b8'][(j + k) % 3]; c.beginPath(); c.ellipse(x + (j % 2 ? 3 : -3), j * 7, 6.4 * (1 - j / (n + 2)), 5, 0, 0, 7); c.fill() } }
    }`,
  },
  merida: {
    fit: [126, 0.94],
    sky: ['#2c5c78', '#3c9cac', '#b0ecdc'],
    light: 'rgba(214,255,238,0.5)',
    back: `(c) => {
      // inside the well: pale rock vault, a hole of daylight, roots, blue water
      c.fillStyle = '#48687c'; c.fillRect(0, 0, 256, 200)
      c.fillStyle = '#e4d0b0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 0); c.lineTo(256, 190); c.quadraticCurveTo(226, 150, 232, 96); c.quadraticCurveTo(180, 40, 128, 44); c.quadraticCurveTo(70, 40, 26, 100); c.quadraticCurveTo(30, 150, 0, 186); c.fill()
      c.fillStyle = '#fff4cc'; c.beginPath(); c.ellipse(128, 26, 46, 17, 0, 0, 7); c.fill()
      for (const [w, a] of [[1, 0.16], [0.7, 0.16], [0.4, 0.2]]) { c.fillStyle = 'rgba(255,248,206,' + a + ')'; c.beginPath(); c.moveTo(128 - 44 * w, 28); c.lineTo(128 + 44 * w, 28); c.lineTo(128 + 92 * w, 220); c.lineTo(128 - 92 * w, 220); c.fill() }
      c.lineCap = 'round'; c.strokeStyle = '#a87858'; for (const [x, n, w] of [[52, 70, 3], [66, 104, 4], [78, 60, 2.4], [178, 88, 4], [194, 118, 3], [208, 62, 2.6]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, 40); c.quadraticCurveTo(x + 7, 40 + n * 0.5, x - 3, 44 + n); c.stroke() }
      c.fillStyle = '#28a0b0'; c.fillRect(0, 182, 256, 74); c.fillStyle = '#6cdcd0'; c.beginPath(); c.ellipse(128, 204, 104, 17, 0, 0, 7); c.fill(); c.fillStyle = '#e4d0b0'; c.beginPath(); c.ellipse(128, 244, 130, 26, 0, 0, 7); c.fill()
    }`,
  },
  bogota: {
    fit: [124, 0.9],
    sky: ['#7c9c98', '#b4ccc0', '#eef0dc'],
    light: 'rgba(250,255,240,0.5)',
    back: `(c) => {
      // the hill with its white church in cloud, silver rosettes on the moor
      c.fillStyle = '#6c9c94'; c.beginPath(); c.moveTo(-10, 210); c.quadraticCurveTo(24, 116, 52, 84); c.lineTo(92, 84); c.quadraticCurveTo(140, 140, 180, 120); c.quadraticCurveTo(226, 104, 266, 160); c.lineTo(266, 220); c.fill()
      c.fillStyle = '#fff8ea'; c.fillRect(54, 60, 30, 26); c.fillRect(78, 38, 12, 48); c.fillStyle = '#d87858'; c.beginPath(); c.moveTo(50, 61); c.lineTo(69, 48); c.lineTo(80, 61); c.fill(); c.beginPath(); c.moveTo(75, 39); c.lineTo(84, 22); c.lineTo(93, 39); c.fill()
      for (const [x, y, w] of [[60, 128, 90], [200, 140, 96], [120, 158, 120]]) for (const q of [1, 0.75, 0.5]) { c.fillStyle = 'rgba(244,250,246,0.26)'; c.beginPath(); c.ellipse(x, y, w * q, 17 * q, 0, 0, 7); c.fill() }
      c.fillStyle = '#7ca080'; c.beginPath(); c.moveTo(0, 196); c.quadraticCurveTo(128, 172, 256, 196); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      for (const [x, y, k] of [[26, 176, 1], [232, 170, 1.15]]) { c.fillStyle = '#9c7c64'; c.fillRect(x - 7 * k, y, 14 * k, 44); for (let i = 0; i < 9; i++) { const a = -1.7 + i * 0.425; c.fillStyle = i % 2 ? '#c8dcbc' : '#a0c0a8'; c.beginPath(); c.ellipse(x + Math.sin(a) * 15 * k, y - Math.cos(a) * 15 * k, 5 * k, 17 * k, a, 0, 7); c.fill() } }
    }`,
  },
  albuquerque: {
    fit: [120, 0.92],
    sky: ['#6c78c0', '#f0a0a4', '#ffdca4'],
    light: 'rgba(255,232,190,0.5)',
    back: `(c) => {
      // the melon-pink range, three balloons, adobe walls hung with chiles
      c.fillStyle = '#f0889c'; c.beginPath(); c.moveTo(-6, 190); c.lineTo(20, 122); c.lineTo(58, 96); c.lineTo(92, 104); c.lineTo(120, 88); c.lineTo(158, 102); c.lineTo(196, 94); c.lineTo(262, 128); c.lineTo(262, 200); c.lineTo(0, 200); c.fill()
      c.fillStyle = 'rgba(176,92,140,0.4)'; for (const [x, y, w] of [[44, 116, 14], [86, 120, 12], [130, 108, 16], [172, 116, 13], [214, 118, 15]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, 196); c.lineTo(x - 4, 196); c.fill() }
      for (const [x, y, k, a, b] of [[48, 48, 1.1, '#e8604c', '#ffe4a8'], [206, 40, 1.35, '#38a0a8', '#fff0cc'], [150, 66, 0.6, '#9464b0', '#fcc454']]) for (const [w, col] of [[1, a], [0.64, b], [0.28, a]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 4 * k * w, y + 27 * k); c.bezierCurveTo(x - 30 * k * w, y + 8 * k, x - 26 * k * w, y - 24 * k, x, y - 24 * k); c.bezierCurveTo(x + 26 * k * w, y - 24 * k, x + 30 * k * w, y + 8 * k, x + 4 * k * w, y + 27 * k); c.fill(); c.fillStyle = '#7c5054'; c.fillRect(x - 3 * k, y + 31 * k, 6 * k, 5 * k) }
      for (const [x, y, w] of [[-10, 142, 58], [208, 150, 60]]) { c.fillStyle = '#dc9c6c'; c.beginPath(); c.roundRect(x, y, w, 90, 8); c.fill(); c.fillStyle = '#ffd0a0'; c.fillRect(x + 5, y, w - 10, 4); c.fillStyle = '#d83c3c'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + w * 0.55, y + 20 + k * 9, 7 - k * 0.7, 6, 0, 0, 7); c.fill() } }
      c.fillStyle = '#c88460'; c.fillRect(0, 206, 256, 50); c.fillStyle = '#f0b484'; c.fillRect(0, 206, 256, 5)
    }`,
  },
  sanjose: {
    fit: [124, 0.86],
    sky: ['#4896c6', '#a4d8da', '#fff0cc'],
    light: 'rgba(255,246,206,0.5)',
    back: `(c) => {
      // the volcano with its steam, coffee rows curving over the hill, a pink roble tree on each side
      c.fillStyle = '#94bcc0'; c.beginPath(); c.moveTo(-10, 200); c.quadraticCurveTo(70, 150, 92, 66); c.lineTo(112, 78); c.lineTo(144, 74); c.lineTo(162, 64); c.quadraticCurveTo(190, 150, 270, 196); c.fill()
      c.fillStyle = 'rgba(255,253,244,0.6)'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(128 + k * k * 1.6, 66 - k * 10, 9 + k * 1.6, 0, 7); c.fill() }
      c.fillStyle = '#84b48c'; c.beginPath(); c.moveTo(0, 176); c.quadraticCurveTo(128, 140, 256, 176); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      for (let j = 0; j < 6; j++) for (let x = (j % 2) * 7; x < 262; x += 14) { const y = 178 + j * 13 - 18 * (1 - ((x - 128) / 128) ** 2); c.fillStyle = '#5c9874'; c.beginPath(); c.arc(x, y, 6.4, 0, 7); c.fill(); c.fillStyle = '#a0d098'; c.beginPath(); c.arc(x - 2, y - 2, 3, 0, 7); c.fill() }
      for (const x of [22, 238]) { c.fillStyle = '#94747c'; c.fillRect(x - 4, 140, 8, 66); c.fillStyle = '#e8a4b8'; for (const [dx, dy, r] of [[-16, 0, 19], [16, -4, 20], [0, -20, 22], [-2, 6, 18]]) { c.beginPath(); c.arc(x + dx, 128 + dy, r, 0, 7); c.fill() } c.fillStyle = '#fcd8e0'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(x + Math.sin(k * 2.4) * 26, 122 + Math.cos(k * 1.7) * 22, 4, 0, 7); c.fill() } }
    }`,
  },
  baku: {
    fit: [122, 0.94],
    sky: ['#1c8cb4', '#84d2d6', '#fdf2d0'],
    light: 'rgba(255,250,214,0.5)',
    back: `(c) => {
      // three leaning glass flames, the round tower with its buttress, the bay
      c.fillStyle = '#7cbcca'; for (const [x, h, s] of [[42, 150, 1], [84, 178, -1], [126, 138, -1]]) { c.beginPath(); c.moveTo(x - 16, 214); c.quadraticCurveTo(x - 30, 214 - h * 0.5, x + s * 14, 214 - h); c.quadraticCurveTo(x + 34, 214 - h * 0.4, x + 16, 214); c.fill() }
      c.fillStyle = '#e8d0a0'; c.fillRect(178, 62, 52, 152); c.fillStyle = '#c4a884'; c.fillRect(216, 62, 14, 152); c.fillRect(230, 70, 22, 144); c.fillStyle = '#fbecc8'; for (let k = 0; k < 6; k++) c.fillRect(178 + k * 9, 54, 6, 9); c.fillStyle = 'rgba(140,100,100,0.4)'; for (let y = 104; y < 210; y += 11) c.fillRect(178, y, 52, 4)
      c.fillStyle = '#4cb4bc'; c.fillRect(0, 200, 256, 20); c.fillStyle = '#e2d0a4'; c.fillRect(0, 214, 256, 42); c.fillStyle = '#fff4d0'; c.fillRect(0, 214, 256, 4)
    }`,
  },
  sian: {
    fit: [114, 0.92],
    sky: ['#8c3a40', '#e08a50', '#ffd88c'],
    light: 'rgba(255,226,160,0.5)',
    back: `(c) => {
      // the square brick pagoda, the long crenellated wall, red lanterns on a line
      let y = 214; for (let k = 0; k < 6; k++) { const w = 38 - k * 5, h = 32 - k * 3; c.fillStyle = '#d8986c'; c.fillRect(196 - w, y - h, w * 2, h); c.fillStyle = '#a86a5c'; c.fillRect(196 + w * 0.4, y - h, w * 0.6, h); c.fillRect(192, y - h * 0.6, 8, h * 0.6); c.fillStyle = '#ffd49a'; c.fillRect(196 - w - 5, y - h - 2, w * 2 + 10, 5); y -= h }
      c.fillStyle = '#b08070'; c.fillRect(0, 176, 256, 80); for (let x = 0; x < 256; x += 22) c.fillRect(x, 164, 14, 14); c.fillStyle = '#e8b48c'; c.fillRect(0, 176, 256, 4)
      c.strokeStyle = '#7c3c40'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(128, 74, 256, 26); c.stroke(); for (let k = 0; k < 6; k++) { const x = 20 + k * 43; const v = 30 + Math.sin((x / 256) * Math.PI) * 24; c.fillStyle = '#e04434'; c.beginPath(); c.ellipse(x, v + 14, 14, 12, 0, 0, 7); c.fill(); c.fillStyle = '#ffc060'; c.fillRect(x - 5, v, 10, 4); c.fillRect(x - 5, v + 25, 10, 4) }
    }`,
  },
  kanazawa: {
    fit: [118, 0.9],
    sky: ['#76968a', '#bccfbe', '#f8f0d0'],
    light: 'rgba(255,244,200,0.5)',
    back: `(c) => {
      // snow range, white castle turret, the rope-tented pine
      c.fillStyle = '#dce6e0'; c.beginPath(); c.moveTo(-10, 180); c.lineTo(60, 84); c.lineTo(110, 130); c.lineTo(170, 70); c.lineTo(270, 180); c.fill()
      c.fillStyle = '#f2f4ea'; c.fillRect(158, 118, 84, 60); c.fillRect(174, 72, 50, 36); c.fillStyle = '#8c9ea2'; c.fillRect(158, 150, 84, 28); c.fillStyle = '#6c8088'; for (const [x, y, w] of [[146, 118, 108], [164, 72, 70]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y - 18); c.lineTo(x + w - 16, y - 18); c.lineTo(x + w, y); c.fill() }
      c.fillStyle = '#fafcf6'; c.fillRect(160, 98, 80, 6); c.fillRect(178, 52, 42, 6)
      c.fillStyle = '#6c5c54'; c.fillRect(50, 110, 9, 110); c.fillStyle = '#5c8870'; for (const [x, y, w] of [[54, 180, 52], [40, 150, 38], [66, 126, 32], [54, 104, 22]]) { c.beginPath(); c.ellipse(x, y, w, 13, 0, 0, 7); c.fill() } c.fillStyle = '#fafcf6'; for (const [x, y, w] of [[54, 171, 44], [40, 142, 32], [66, 118, 26]]) { c.beginPath(); c.ellipse(x, y, w, 5, 0, 0, 7); c.fill() }
      c.strokeStyle = '#dcb868'; c.lineWidth = 3; c.beginPath(); for (let k = -4; k < 5; k++) { c.moveTo(54, 34); c.lineTo(54 + k * 13, 178) } c.stroke()
      c.fillStyle = '#e4ece4'; c.fillRect(0, 206, 256, 50)
    }`,
  },
  dunhuang: {
    fit: [104, 0.8],
    sky: ['#0c1642', '#2c4688', '#8ea4d0'],
    light: 'rgba(220,230,255,0.42)',
    back: `(c) => {
      // stars, the full moon over a knife-edged dune, the nine red storeys in lamplight
      c.fillStyle = '#eef2ff'; for (let k = 0; k < 44; k++) { c.beginPath(); c.arc((k * 97) % 256, (k * 41) % 120, 1 + (k % 3) * 0.7, 0, 7); c.fill() } c.fillStyle = '#fdf4d8'; c.beginPath(); c.arc(56, 52, 22, 0, 7); c.fill()
      c.fillStyle = '#a4a2c4'; c.beginPath(); c.moveTo(-20, 210); c.quadraticCurveTo(50, 160, 96, 112); c.quadraticCurveTo(150, 170, 270, 210); c.fill(); c.fillStyle = '#4c5a94'; c.beginPath(); c.moveTo(96, 112); c.quadraticCurveTo(150, 170, 270, 210); c.lineTo(90, 210); c.quadraticCurveTo(120, 170, 100, 150); c.fill()
      for (let k = 0; k < 7; k++) { const w = 40 - k * 4, y = 212 - k * 22; c.fillStyle = '#a85450'; c.fillRect(204 - w, y - 18, w * 2, 18); c.fillStyle = '#ffcc80'; for (let q = 0; q < 4; q++) c.fillRect(204 - w + 5 + q * (w * 2 - 6) / 4, y - 13, (w * 2 - 10) / 4 - 4, 10); c.fillStyle = '#4a5080'; c.beginPath(); c.moveTo(204 - w - 12, y - 18); c.lineTo(204 - w + 4, y - 25); c.lineTo(204 + w - 4, y - 25); c.lineTo(204 + w + 12, y - 18); c.fill() }
      c.fillStyle = '#7c80ac'; c.fillRect(0, 210, 256, 46); c.fillStyle = '#c8cce4'; c.fillRect(0, 210, 256, 3)
    }`,
  },
  pisa: {
    fit: [122, 1],
    sky: ['#4e78a8', '#e0bc96', '#ffd488'],
    light: 'rgba(255,232,164,0.5)',
    back: `(c) => {
      // the leaning tower itself at the right, a domed baptistery at the left, umbrella pines and the lawn
      c.save(); c.translate(206, 214); c.rotate(0.1); for (let k = 0; k < 7; k++) { c.fillStyle = '#d8c8b8'; c.fillRect(-24, -26 - k * 26, 48, 24); c.fillStyle = '#9c8c94'; for (let i = 0; i < 5; i++) c.fillRect(-20 + i * 9, -20 - k * 26, 5, 16); c.fillStyle = '#fff0d4'; c.fillRect(-26, -28 - k * 26, 52, 5) } c.restore()
      c.fillStyle = '#c88a64'; c.beginPath(); c.ellipse(48, 128, 42, 56, 0, Math.PI, 0); c.fill(); c.fillStyle = '#e0d0bc'; c.fillRect(4, 126, 88, 90); c.fillStyle = '#a4949a'; for (let x = 10; x < 88; x += 12) c.fillRect(x, 140, 6, 22)
      c.fillStyle = '#7c9468'; for (const [x, y] of [[128, 146], [150, 156], [106, 158]]) { c.beginPath(); c.ellipse(x, y, 26, 10, 0, 0, 7); c.fill(); c.fillRect(x - 2, y, 4, 62) }
      c.fillStyle = '#9ca860'; c.fillRect(0, 206, 256, 50); c.fillStyle = '#dcd080'; c.fillRect(0, 206, 256, 4)
    }`,
  },
  nurnberg: {
    fit: [120, 0.92],
    sky: ['#34406e', '#a486a8', '#ffc494'],
    light: 'rgba(255,214,150,0.5)',
    back: `(c) => {
      // round keep and square tower under snow, half-timbered gables with lit panes, bulbs on a line
      c.fillStyle = '#a07078'; c.fillRect(176, 62, 44, 160); c.fillRect(20, 84, 36, 130); c.fillStyle = '#e4e2f0'; for (const [x, y, w] of [[198, 62, 32], [38, 84, 28]]) { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - 44); c.lineTo(x + w, y); c.fill() }
      c.fillStyle = '#ffd890'; for (const [x, y] of [[194, 84], [194, 116], [34, 106], [34, 134]]) c.fillRect(x, y, 7, 14)
      for (const [x, k] of [[-14, '#d8bca4'], [66, '#c8a090'], [146, '#d4c0a8'], [214, '#c8a48c']]) { c.fillStyle = k; c.beginPath(); c.moveTo(x, 256); c.lineTo(x, 172); c.lineTo(x + 38, 126); c.lineTo(x + 76, 172); c.lineTo(x + 76, 256); c.fill(); c.strokeStyle = '#7a4a48'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 172); c.lineTo(x + 76, 172); c.moveTo(x, 204); c.lineTo(x + 76, 204); c.moveTo(x + 38, 132); c.lineTo(x + 38, 250); c.moveTo(x + 4, 200); c.lineTo(x + 34, 174); c.stroke(); c.strokeStyle = '#f4f0f8'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 4, 172); c.lineTo(x + 38, 122); c.lineTo(x + 80, 172); c.stroke(); c.fillStyle = '#ffd890'; c.fillRect(x + 46, 180, 14, 18) }
      c.fillStyle = '#ffe8b0'; for (let k = 0; k < 11; k++) { c.beginPath(); c.arc(6 + k * 25, 30 + Math.sin(k * 0.9) * 10, 5, 0, 7); c.fill() }
      c.fillStyle = '#dcdaec'; c.fillRect(0, 226, 256, 30)
    }`,
  },
  cenevre: {
    fit: [122, 1],
    sky: ['#2c78c4', '#9ad2ee', '#fff0cc'],
    light: 'rgba(255,250,214,0.5)',
    back: `(c) => {
      // Mont Blanc's broad dome, the jet's white plume, the cathedral's green spire, the lake
      c.fillStyle = '#e4eef6'; c.beginPath(); c.moveTo(-20, 176); c.lineTo(54, 96); c.lineTo(84, 108); c.lineTo(136, 58); c.lineTo(168, 62); c.lineTo(214, 106); c.lineTo(280, 176); c.fill(); c.fillStyle = '#a8c2dc'; for (const [x, y] of [[54, 96], [150, 58], [204, 98]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y + 44); c.lineTo(x + 12, y + 60); c.fill() }
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.moveTo(26, 200); c.lineTo(22, 40); c.quadraticCurveTo(40, 14, 62, 44); c.quadraticCurveTo(78, 90, 74, 190); c.quadraticCurveTo(54, 80, 34, 70); c.lineTo(32, 200); c.fill()
      c.fillStyle = '#b8bab0'; for (const x of [192, 222]) c.fillRect(x, 108, 20, 100); c.fillStyle = '#78ac9a'; c.beginPath(); c.moveTo(206, 130); c.lineTo(216, 34); c.lineTo(228, 130); c.fill()
      const col = ['#d4d2c2', '#c4c4ba', '#e0d2b8', '#ccc4b8']; for (let i = 0; i < 4; i++) { c.fillStyle = col[i]; c.fillRect(140 + i * 32, 172, 30, 40); c.fillStyle = '#8090a4'; c.fillRect(138 + i * 32, 164, 34, 12) }
      c.fillStyle = '#5cb0ce'; c.fillRect(0, 200, 256, 56); c.fillStyle = 'rgba(244,254,252,0.6)'; for (let k = 0; k < 10; k++) c.fillRect((k * 67) % 230, 206 + (k * 11) % 44, 34, 3)
    }`,
  },
  houston: {
    fit: [122, 0.94],
    sky: ['#2a3868', '#92688c', '#ffaa6a'],
    light: 'rgba(255,214,160,0.46)',
    back: `(c) => {
      // stars, lit towers, a white rocket beside its lattice tower, the hangar's warm doorway
      c.fillStyle = '#fff4dc'; for (let k = 0; k < 30; k++) { c.beginPath(); c.arc((k * 83) % 256, (k * 37) % 90, 1 + (k % 3) * 0.6, 0, 7); c.fill() }
      for (const [x, w, h] of [[10, 26, 96], [40, 22, 130], [66, 28, 82], [98, 20, 112], [150, 24, 74]]) { c.fillStyle = '#7c6088'; c.fillRect(x, 210 - h, w, h); c.fillStyle = '#ffdc9c'; for (let y = 218 - h; y < 200; y += 14) for (let q = 4; q < w - 5; q += 8) if ((y * 7 + q * 3 + x) % 5 < 3) c.fillRect(x + q, y, 4, 6) }
      c.strokeStyle = '#b8645a'; c.lineWidth = 4; c.beginPath(); c.moveTo(226, 210); c.lineTo(226, 40); c.moveTo(246, 210); c.lineTo(246, 40); for (let y = 44; y < 200; y += 24) { c.moveTo(226, y); c.lineTo(246, y + 24); c.moveTo(246, y); c.lineTo(226, y + 24) } c.stroke()
      c.fillStyle = '#f4e4d8'; c.fillRect(192, 92, 24, 118); c.beginPath(); c.moveTo(192, 94); c.lineTo(204, 34); c.lineTo(216, 94); c.fill(); c.fillStyle = '#5a4a68'; c.fillRect(192, 120, 24, 8); c.fillRect(192, 170, 24, 8)
      c.fillStyle = '#a87880'; c.fillRect(0, 206, 256, 50); c.fillStyle = '#ffd098'; c.fillRect(0, 206, 256, 3)
    }`,
  },
  uyuni: {
    fit: [116, 1],
    sky: ['#5c62b0', '#cc9cd0', '#ffd0c4'],
    light: 'rgba(255,236,226,0.5)',
    back: `(c) => {
      // the volcano and its reflection, giant cacti on the island rock, salt cones, polygons underfoot
      const cone = (k, a) => { c.globalAlpha = a; c.fillStyle = '#a87e9e'; c.beginPath(); c.moveTo(16, 170); c.lineTo(100, 170 - 96 * k); c.lineTo(118, 170 - 90 * k); c.lineTo(136, 170 - 100 * k); c.lineTo(236, 170); c.fill(); c.fillStyle = '#e0a8a0'; c.beginPath(); c.moveTo(16, 170); c.lineTo(100, 170 - 96 * k); c.lineTo(92, 170 - 40 * k); c.lineTo(66, 170); c.fill(); c.fillStyle = '#fdeeee'; c.beginPath(); c.moveTo(94, 170 - 90 * k); c.lineTo(100, 170 - 96 * k); c.lineTo(118, 170 - 90 * k); c.lineTo(136, 170 - 100 * k); c.lineTo(146, 170 - 90 * k); c.lineTo(118, 170 - 76 * k); c.fill() }
      c.fillStyle = '#f0c8d0'; c.fillRect(0, 170, 256, 86); cone(1, 1); cone(-0.8, 0.45); c.globalAlpha = 1
      c.fillStyle = '#7c8e78'; for (const [x, h] of [[214, 96], [238, 70], [20, 80], [44, 58]]) { c.beginPath(); c.roundRect(x - 7, 176 - h, 14, h, 7); c.fill(); c.beginPath(); c.roundRect(x + 9, 150 - h * 0.4, 9, 30, 4); c.fill(); c.fillRect(x, 174 - h * 0.4, 16, 7) }
      c.fillStyle = '#fff8f6'; for (const x of [80, 132, 184]) { c.beginPath(); c.moveTo(x - 22, 184); c.lineTo(x, 160); c.lineTo(x + 22, 184); c.fill() }
      c.fillStyle = '#f6e8ee'; c.fillRect(0, 212, 256, 44); c.strokeStyle = '#b494bc'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 7; k++) { c.moveTo(k * 44 - 10, 228); c.lineTo(k * 44 + 12, 216); c.lineTo(k * 44 + 34, 228); c.lineTo(k * 44 + 34, 256) } c.stroke()
    }`,
  },
  nazca: {
    fit: [108, 0.66],
    sky: ['#7c6096', '#f0a48c', '#ffdc9c'],
    light: 'rgba(255,238,190,0.5)',
    back: `(c) => {
      // the white dune, red hills with the pale drawing on them, the steel viewpoint
      c.fillStyle = '#b494b0'; c.beginPath(); c.moveTo(0, 170); c.quadraticCurveTo(70, 116, 140, 160); c.quadraticCurveTo(200, 120, 256, 160); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#f4d6b0'; c.beginPath(); c.moveTo(20, 190); c.lineTo(120, 82); c.lineTo(230, 190); c.fill(); c.fillStyle = '#cc9c9c'; c.beginPath(); c.moveTo(120, 82); c.lineTo(230, 190); c.lineTo(150, 190); c.lineTo(138, 134); c.fill()
      c.strokeStyle = '#80586a'; c.lineWidth = 5; c.beginPath(); c.moveTo(206, 214); c.lineTo(216, 76); c.moveTo(246, 214); c.lineTo(236, 76); for (let y = 90; y < 200; y += 30) { c.moveTo(214, y); c.lineTo(240, y + 30); c.moveTo(238, y); c.lineTo(212, y + 30) } c.stroke(); c.fillStyle = '#c86a54'; c.fillRect(204, 40, 44, 10); c.fillStyle = '#80586a'; c.fillRect(206, 72, 40, 7)
      c.fillStyle = '#c47c64'; c.beginPath(); c.moveTo(0, 196); c.quadraticCurveTo(90, 160, 180, 196); c.quadraticCurveTo(220, 208, 256, 196); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.strokeStyle = '#fff0c8'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.45, r = 3 + i * 0.75; c.lineTo(34 + Math.cos(a) * r, 212 + Math.sin(a) * r * 0.6) } c.lineTo(110, 224); c.lineTo(140, 214); c.lineTo(256, 230); c.stroke()
    }`,
  },
  bruksel: {
    sky: ['#3a5480', '#8a9cb0', '#f2c882'],
    light: 'rgba(255,226,160,0.55)',
    back: `(c) => {
      // guild house gables, the Town Hall spire, two far spheres of the Atomium
      c.fillStyle = '#6a7e94'; c.strokeStyle = '#6a7e94'; c.lineWidth = 5
      c.beginPath(); c.moveTo(30, 60); c.lineTo(76, 24); c.lineTo(84, 84); c.closePath(); c.stroke()
      for (const [x, y] of [[30, 60], [76, 24], [84, 84]]) { c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill() }
      c.fillStyle = '#b89460'; c.fillRect(186, 90, 26, 170); c.beginPath(); c.moveTo(184, 92); c.lineTo(199, 14); c.lineTo(214, 92); c.fill()
      const col = ['#a8704e', '#c8a468', '#94623e', '#b88e58', '#a87a54']
      for (let i = 0; i < 5; i++) { const x = i * 52; c.fillStyle = col[i]; c.fillRect(x, 150, 50, 110); for (let k = 0; k < 4; k++) c.fillRect(x + 6 + k * 5, 142 - k * 9, 38 - k * 10, 10) }
    }`,
  },
  kito: {
    sky: ['#2c4c86', '#7a9ac0', '#f2cc94'],
    light: 'rgba(255,232,176,0.5)',
    back: `(c) => {
      // Cotopaxi's snow cone and the basilica's two spires over tiled roofs
      c.fillStyle = '#6a82a6'; c.beginPath(); c.moveTo(-20, 220); c.lineTo(84, 50); c.lineTo(104, 50); c.lineTo(220, 220); c.fill()
      c.fillStyle = '#eef2f6'; c.beginPath(); c.moveTo(84, 50); c.lineTo(104, 50); c.lineTo(138, 102); c.lineTo(116, 90); c.lineTo(96, 112); c.lineTo(78, 88); c.lineTo(50, 106); c.fill()
      c.fillStyle = '#56607a'
      for (const x of [178, 214]) { c.fillRect(x, 96, 24, 160); c.beginPath(); c.moveTo(x - 2, 98); c.lineTo(x + 12, 26); c.lineTo(x + 26, 98); c.fill() }
      c.fillStyle = '#e0d6c4'; c.fillRect(0, 196, 256, 60)
      c.fillStyle = '#a85a3c'; for (let x = -10; x < 256; x += 54) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x + 10, 180); c.lineTo(x + 44, 180); c.lineTo(x + 54, 200); c.fill() }
    }`,
  },
  zurih: {
    sky: ['#3f7898', '#9cc8cc', '#ffe0a0'],
    light: 'rgba(255,240,184,0.5)',
    back: `(c) => {
      // Alps, the minster's two capped towers, the big blue dial, stepped roofs along the river
      c.fillStyle = '#a4bccc'
      for (const [x, y] of [[40, 90], [128, 66], [214, 88]]) { c.beginPath(); c.moveTo(x - 80, 190); c.lineTo(x, y); c.lineTo(x + 80, 190); c.fill() }
      c.fillStyle = '#f8f6ea'
      for (const [x, y] of [[40, 90], [128, 66], [214, 88]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 36, y + 45); c.lineTo(x + 14, y + 38); c.lineTo(x, y + 52); c.lineTo(x - 14, y + 38); c.lineTo(x - 32, y + 42); c.fill() }
      for (const x of [14, 58]) { c.fillStyle = '#8c9490'; c.fillRect(x, 84, 32, 172); c.fillStyle = '#66747e'; c.beginPath(); c.arc(x + 16, 84, 16, Math.PI, 0); c.fill(); c.fillRect(x + 14, 48, 4, 24); c.fillStyle = '#5a6670'; c.fillRect(x + 6, 100, 7, 26); c.fillRect(x + 19, 100, 7, 26) }
      c.fillStyle = '#c0ae8c'; c.fillRect(190, 96, 44, 160); c.fillStyle = '#7c5a52'; c.beginPath(); c.moveTo(184, 98); c.lineTo(212, 26); c.lineTo(240, 98); c.fill()
      c.fillStyle = '#e6bc4c'; c.beginPath(); c.arc(212, 122, 19, 0, 7); c.fill(); c.fillStyle = '#2c4474'; c.beginPath(); c.arc(212, 122, 16, 0, 7); c.fill()
      const col = ['#d8bc88', '#c08a74', '#a8b8a8', '#d8b070', '#a4b0bc']
      for (let i = 0; i < 5; i++) { const x = i * 52; c.fillStyle = col[i]; c.fillRect(x, 190, 52, 70); c.fillStyle = '#a05a44'; c.beginPath(); c.moveTo(x - 3, 192); c.lineTo(x + 26, 164); c.lineTo(x + 55, 192); c.fill() }
    }`,
  },
  lapaz: {
    sky: ['#1e2f86', '#7c6cc0', '#ffb492'],
    light: 'rgba(255,210,160,0.5)',
    back: `(c) => {
      // Illimani's three white heads, brick houses up both slopes, a red and a yellow cabin on their ropes, lantern strings
      c.fillStyle = '#9486bc'; c.beginPath(); c.moveTo(-10, 170); c.lineTo(66, 84); c.lineTo(96, 104); c.lineTo(132, 48); c.lineTo(166, 98); c.lineTo(194, 72); c.lineTo(270, 170); c.fill()
      c.fillStyle = '#fff2ec'; for (const [x, y] of [[66, 84], [132, 48], [194, 72]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y + 36); c.lineTo(x + 8, y + 28); c.lineTo(x, y + 48); c.lineTo(x - 10, y + 28); c.lineTo(x - 28, y + 34); c.fill() }
      const col = ['#c46a4c', '#b2563e', '#d8865c', '#2e9c84', '#a84e44', '#e0a04a']
      for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const x = i * 29 - 4 + (r % 2) * 9; const y = 146 + r * 20 + (90 - Math.abs(x - 122) * 0.75) * (1 - r / 6); c.fillStyle = col[(i * 5 + r * 3) % 6]; c.fillRect(x, y, 27, 60); c.fillStyle = (i + r) % 3 ? '#4a3258' : '#ffd88c'; c.fillRect(x + 5, y + 5, 6, 7); c.fillRect(x + 16, y + 5, 6, 7) }
      c.strokeStyle = '#4a3a64'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 60); c.lineTo(256, 126); c.moveTo(0, 140); c.lineTo(256, 40); c.stroke()
      for (const [x, y, k] of [[44, 72, '#e0333c'], [218, 56, '#f4c22a']]) { c.fillStyle = k; c.beginPath(); c.roundRect(x - 13, y + 6, 26, 22, 8); c.fill(); c.fillStyle = '#e4f2fa'; c.fillRect(x - 9, y + 11, 18, 8) }
      for (let k = 0; k < 9; k++) { c.fillStyle = ['#ec4a86', '#ffd878', '#38b0a0'][k % 3]; c.beginPath(); c.arc(14 + k * 29, 24 + Math.sin(k * 0.8) * 9, 7, 0, 7); c.fill() }
    }`,
  },
  siemreap: {
    fit: [126, 0.8],
    sky: ['#34706e', '#a0caa0', '#fff0b0'],
    light: 'rgba(255,240,170,0.5)',
    back: `(c) => {
      // three lotus towers with the low sun behind the middle one, sugar palms, the causeway rail
      c.fillStyle = 'rgba(255,246,200,0.5)'; c.beginPath(); c.arc(128, 108, 62, 0, 7); c.fill(); c.fillStyle = '#fff6cc'; c.beginPath(); c.arc(128, 108, 40, 0, 7); c.fill()
      c.fillStyle = '#7ea48a'; c.beginPath(); c.moveTo(-10, 160); for (let x = -10; x < 270; x += 14) c.lineTo(x, 150 - Math.abs(Math.sin(x * 0.07)) * 12); c.lineTo(270, 200); c.lineTo(-10, 200); c.fill()
      for (const [x, y, w, h] of [[60, 158, 38, 62], [196, 158, 38, 62], [128, 150, 50, 98]]) for (let k = 0; k < 9; k++) { const u = k / 9; const q = (w / 2) * Math.pow(Math.cos(u * 1.42), 0.62); c.fillStyle = '#a89a78'; c.fillRect(x - q, y - h * u - h / 9, q * 2, h / 9 + 1); c.fillStyle = '#f0dca4'; c.fillRect(x - q, y - h * u - h / 9, q * 0.6, h / 9 + 1); c.fillRect(x - q - 2, y - h * u - 2, q * 2 + 4, 2.4) }
      c.fillStyle = '#b4a684'; c.fillRect(18, 156, 220, 26); c.fillStyle = '#f0dca4'; c.fillRect(18, 154, 220, 4); c.fillStyle = '#7c7a62'; for (let x = 26; x < 232; x += 14) c.fillRect(x, 162, 6, 18)
      c.lineCap = 'round'; for (const [x, h] of [[20, 118], [238, 96]]) { c.fillStyle = '#7a6a58'; c.fillRect(x - 3, 204 - h, 6, h); for (let k = 0; k < 16; k++) { const a = k * 0.3927; const r = k % 2 ? 36 : 28; c.fillStyle = Math.sin(a) > 0.1 ? '#3c7650' : '#72aa5c'; c.beginPath(); c.moveTo(x, 204 - h); c.lineTo(x + Math.cos(a - 0.16) * r * 0.64, 204 - h + Math.sin(a - 0.16) * r * 0.64); c.lineTo(x + Math.cos(a) * r, 204 - h + Math.sin(a) * r); c.lineTo(x + Math.cos(a + 0.16) * r * 0.64, 204 - h + Math.sin(a + 0.16) * r * 0.64); c.fill() } }
      c.fillStyle = '#7aa48c'; c.fillRect(0, 182, 256, 24); c.fillStyle = 'rgba(255,246,206,0.6)'; for (let k = 0; k < 9; k++) c.fillRect((k * 61) % 230, 186 + (k * 7) % 16, 30, 2)
      c.fillStyle = '#98a294'; c.fillRect(0, 206, 256, 50); c.fillStyle = '#d8dcc0'; c.fillRect(0, 204, 256, 7)
    }`,
  },
  manila: {
    fit: [116, 0.84],
    sky: ['#3a7c9c', '#f0b09c', '#ffe0a0'],
    light: 'rgba(255,226,150,0.5)',
    back: `(c) => {
      // cloud tower over the bay, church front, palms, a string of star lanterns
      for (const [x, y, r] of [[176, 92, 30], [204, 72, 26], [222, 104, 34], [150, 112, 24], [40, 116, 24], [66, 104, 20], [18, 108, 20]]) { c.fillStyle = '#e8b4a8'; c.beginPath(); c.arc(x + 4, y + 6, r, 0, 7); c.fill(); c.fillStyle = '#fbe0c4'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
      c.fillStyle = '#94a8b8'; c.beginPath(); c.moveTo(-10, 150); c.quadraticCurveTo(70, 112, 140, 138); c.quadraticCurveTo(200, 120, 266, 140); c.lineTo(266, 170); c.lineTo(-10, 170); c.fill()
      c.fillStyle = '#6cb0b0'; c.fillRect(0, 146, 256, 60); c.fillStyle = 'rgba(255,238,200,0.6)'; for (let k = 0; k < 14; k++) c.fillRect((k * 53) % 230, 150 + (k * 17) % 40, 26, 2)
      c.fillStyle = '#e8d0a8'; c.fillRect(8, 132, 60, 70); c.beginPath(); c.moveTo(12, 132); c.lineTo(38, 106); c.lineTo(64, 132); c.fill(); c.fillStyle = '#8a8078'; for (const [x, y] of [[20, 142], [48, 142], [32, 172]]) c.fillRect(x, y, 10, 20)
      c.lineCap = 'round'; for (const [x, y, h] of [[226, 210, 104], [196, 210, 76]]) { c.strokeStyle = '#8c7460'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - h * 0.6, x + 10, y - h); c.stroke(); c.fillStyle = '#4a8a68'; for (const [dx, dy] of [[-40, 14], [-34, -12], [-6, -34], [28, -20], [38, 12]]) { c.beginPath(); c.moveTo(x + 10, y - h); c.quadraticCurveTo(x + 10 + dx * 0.5, y - h + dy * 0.4 - 18, x + 10 + dx, y - h + dy); c.quadraticCurveTo(x + 10 + dx * 0.5, y - h + dy * 0.4 - 4, x + 10, y - h); c.fill() } }
      c.strokeStyle = '#6a4a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, 26); c.quadraticCurveTo(128, 66, 260, 22); c.stroke()
      for (const [x, y, a] of [[34, 46, '#f0506a'], [88, 58, '#2f9aa8'], [172, 57, '#f0a03c'], [226, 42, '#f0506a']]) { c.fillStyle = 'rgba(255,220,130,0.3)'; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); for (const [r, col] of [[12, a], [8, '#ffe28a']]) { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 10; k++) { const q = -Math.PI / 2 + (k * Math.PI) / 5; const u = k % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(q) * u, y + Math.sin(q) * u) } c.fill() } }
      c.fillStyle = '#c4b8a4'; c.fillRect(0, 204, 256, 52); c.fillStyle = '#5fae58'; c.fillRect(0, 202, 256, 8)
    }`,
  },
  ulanbator: {
    fit: [120, 0.86],
    sky: ['#175088', '#66b0c0', '#ffd888'],
    light: 'rgba(255,232,160,0.5)',
    back: `(c) => {
      // snowy Bogd Khan, golden steppe, Turtle Rock, white gers with smoke blown to the right, blue silk on a pole
      c.fillStyle = '#7898a8'; c.beginPath(); c.moveTo(-10, 190); for (const [x, y] of [[-10, 110], [40, 88], [90, 112], [140, 82], [200, 106], [266, 86], [266, 190]]) c.lineTo(x, y); c.fill()
      c.fillStyle = '#f4f4ea'; c.beginPath(); for (const [x, y] of [[-10, 110], [40, 88], [90, 112], [140, 82], [200, 106], [266, 86], [266, 104], [236, 108], [200, 122], [160, 104], [138, 114], [90, 126], [54, 108], [30, 114], [-10, 124]]) c.lineTo(x, y); c.fill()
      c.fillStyle = '#d0b05a'; c.beginPath(); c.moveTo(0, 170); c.quadraticCurveTo(80, 138, 150, 162); c.quadraticCurveTo(210, 180, 256, 150); c.lineTo(256, 256); c.lineTo(0, 256); c.fill()
      c.fillStyle = '#b48c80'; for (const [x, y, r] of [[212, 160, 34], [188, 134, 22], [226, 130, 18], [164, 120, 14]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
      for (const [x, y] of [[44, 186], [122, 176]]) { c.fillStyle = '#fff8e8'; c.fillRect(x - 28, y - 20, 56, 24); c.beginPath(); c.moveTo(x - 31, y - 19); c.lineTo(x - 7, y - 37); c.lineTo(x + 7, y - 37); c.lineTo(x + 31, y - 19); c.fill(); c.fillStyle = '#2f74c8'; c.fillRect(x - 28, y - 21, 56, 4); c.fillStyle = '#d8602a'; c.fillRect(x - 7, y - 16, 14, 20); c.fillStyle = 'rgba(255,250,236,0.5)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 4 + k * k * 2, y - 44 - k * 9, 4 + k * 2, 0, 7); c.fill() } }
      c.fillStyle = '#7a5438'; c.fillRect(14, 60, 4, 120); c.fillStyle = '#2c78d0'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(18, 64 + k * 15); c.lineTo(58 - (k % 2) * 10, 70 + k * 15); c.lineTo(18, 76 + k * 15); c.fill() }
      c.fillStyle = '#a89a3c'; c.fillRect(0, 214, 256, 42)
    }`,
  },
  toronto: {
    sky: ['#2e2c5a', '#7a5a8a', '#f0a878'],
    light: 'rgba(255,206,140,0.5)',
    back: `(c) => {
      // the tower and the lit skyline at dusk, a red maple edge, mist from the falls
      const col = ['#5a4c78', '#6c5a80', '#4e4470']
      for (let i = 0, x = 0; x < 256; i++) { const w = 20 + ((i * 7) % 12); const h = 50 + ((i * 37) % 62); c.fillStyle = col[i % 3]; c.fillRect(x, 210 - h, w, h + 50); c.fillStyle = '#ffd48a'; for (let y = 216 - h; y < 206; y += 11) if ((y * 3 + i) % 4) c.fillRect(x + 4 + (y % 7), y, 6, 4); x += w + 2 }
      c.fillStyle = '#9a84a0'; c.beginPath(); c.moveTo(38, 256); c.lineTo(50, 74); c.lineTo(60, 74); c.lineTo(72, 256); c.fill()
      c.fillStyle = '#f0d8c0'; c.beginPath(); c.moveTo(30, 58); c.lineTo(80, 58); c.lineTo(66, 78); c.lineTo(44, 78); c.fill()
      c.fillStyle = '#5c4a74'; c.fillRect(28, 48, 54, 11); c.fillStyle = '#c4acb0'; c.fillRect(52, 10, 6, 40); c.fillStyle = '#f0563e'; c.fillRect(53, 2, 4, 12)
      for (const [x, y, r, k] of [[236, 70, 30, '#b83e3a'], [214, 96, 22, '#d8653a'], [250, 112, 26, '#e08a3a'], [224, 58, 16, '#e07a3c']]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
      c.fillStyle = 'rgba(206,220,226,0.55)'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(k * 42, 234, 30, 0, 7); c.fill() }
    }`,
  },
  osaka: {
    sky: ['#1a1840', '#56306e', '#e0705e'],
    light: 'rgba(255,190,130,0.5)',
    back: `(c) => {
      // the lattice tower, the castle's stacked roofs, neon boards of our own and lantern strings
      c.strokeStyle = '#8a6a70'; c.lineWidth = 5
      c.beginPath(); c.moveTo(24, 256); c.lineTo(50, 60); c.lineTo(62, 60); c.lineTo(88, 256); c.stroke()
      c.fillStyle = '#8a6a70'; c.fillRect(40, 44, 32, 18); c.fillRect(34, 130, 44, 10)
      c.fillStyle = '#9cdcd0'; c.beginPath(); c.arc(56, 30, 11, 0, 7); c.fill()
      for (let k = 0; k < 4; k++) { const w = 88 - k * 18; c.fillStyle = '#d8ccd0'; c.fillRect(196 - w / 2 + 8, 150 - k * 30, w - 16, 26); c.fillStyle = '#3e7a74'; c.beginPath(); c.moveTo(196 - w / 2 - 6, 152 - k * 30); c.lineTo(196 - w / 2 + 14, 138 - k * 30); c.lineTo(196 + w / 2 - 14, 138 - k * 30); c.lineTo(196 + w / 2 + 6, 152 - k * 30); c.fill() }
      c.fillStyle = '#3a2c5c'; for (let x = 0; x < 256; x += 36) c.fillRect(x, 180 - ((x * 7) % 24), 32, 90)
      for (const [col, x, y] of [['#e8566a', 6, 176], ['#3ab8c4', 118, 170], ['#f0b840', 226, 178]]) { c.fillStyle = col; c.fillRect(x, y, 16, 52) }
      for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#ffd890' : '#ee5a40'; c.beginPath(); c.arc(14 + k * 29, 162 + Math.sin(k * 0.8) * 8, 7, 0, 7); c.fill() }
    }`,
  },
  stokholm: {
    sky: ['#2c4470', '#7a94ba', '#f4c69a'],
    light: 'rgba(255,224,176,0.5)',
    back: `(c) => {
      // the City Hall tower with three crowns and Gamla Stan's tall fronts above dark water
      c.fillStyle = '#a2604e'; c.beginPath(); c.moveTo(24, 256); c.lineTo(30, 74); c.lineTo(66, 74); c.lineTo(72, 256); c.fill()
      c.fillStyle = '#6aa092'; c.fillRect(34, 50, 28, 26); c.beginPath(); c.arc(48, 50, 13, 3.14, 6.29); c.fill()
      c.fillStyle = '#f0c040'; for (const [x, y] of [[34, 28], [48, 16], [62, 28]]) { c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x - 7, y - 9); c.lineTo(x, y - 4); c.lineTo(x + 7, y - 9); c.lineTo(x + 6, y); c.fill() }
      const col = ['#d89c52', '#b85444', '#e0bc7c', '#c46a48', '#cc8840']
      for (let i = 0; i < 5; i++) { const x = 84 + i * 36; c.fillStyle = col[i]; c.fillRect(x, 116 - (i % 2) * 14, 34, 110); c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(x - 1, 118 - (i % 2) * 14); c.lineTo(x + 8, 98 - (i % 2) * 14); c.lineTo(x + 26, 98 - (i % 2) * 14); c.lineTo(x + 35, 118 - (i % 2) * 14); c.fill() }
      c.fillStyle = '#34527e'; c.fillRect(0, 214, 256, 42)
    }`,
  },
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
    .map(([k, v]) => `${JSON.stringify(k)}: { fit: ${JSON.stringify(v.fit)}, sky: ${JSON.stringify(v.sky)}, light: ${JSON.stringify(v.light)}, back: ${v.back} }`)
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
  // fit: uzun burunlu ya da kuyruklu gövde için [orta x, küçültme]
  const [mx, q] = sc.fit || [128, 1]
  const k = Math.min(150 / def.h, 170 / def.w) * q
  S.drawBoss(c, city, boss, mx, 236, k, 0.3)
  // vinyet
  const v = c.createRadialGradient(128, 128, 90, 128, 128, 190)
  v.addColorStop(0, 'rgba(20,10,30,0)'); v.addColorStop(1, 'rgba(20,10,30,0.5)')
  c.fillStyle = v; c.fillRect(0, 0, 256, 256)
  return cv
}
/** 144×144 hatıra: saydam zemin, ortada büyük; 9,4 ölçekte kareye sığmayan önce ölçülür, sonra küçültülüp ortalanır */
window.keepsake = (city) => {
  const paint = (size, x, y, k) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = size
    S.paintKeepsake(cv.getContext('2d'), city, x, y, k)
    return cv
  }
  const px = paint(432, 216, 216, 9.4).getContext('2d').getImageData(0, 0, 432, 432).data
  let x0 = 432, y0 = 432, x1 = 0, y1 = 0
  for (let i = 0; i < 432 * 432; i++) if (px[i * 4 + 3] > 60) { const x = i % 432, y = (i / 432) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1) }
  const f = Math.min(1, 138 / Math.max(x1 - x0, y1 - y0))
  const [ox, oy] = [72 - ((x0 + x1) / 2 - 216) * f, 72 - ((y0 + y1) / 2 - 216) * f]
  return paint(144, ox, oy, 9.4 * f)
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
      const boss = path.join(root, 'public/images/boss', `${city}.webp`)
      const item = path.join(root, 'public/images/keepsakes', `${city}.webp`)
      await sharp(await png(`window.portrait(${JSON.stringify(city)}).toDataURL('image/png')`)).removeAlpha().webp({ quality: 88 }).toFile(boss)
      await sharp(await png(`window.keepsake(${JSON.stringify(city)}).toDataURL('image/png')`)).ensureAlpha().webp({ quality: 90, alphaQuality: 100 }).toFile(item)
      console.log(path.relative(root, boss), path.relative(root, item))
    }
  await b.close()
})()
