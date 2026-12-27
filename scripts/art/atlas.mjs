/**
 * Şehir haritasının yazısız coğrafi altlığı. Oyun yalnız yerel WebP dosyasını okur.
 * Natural Earth 1:10m, kamu malı. https://www.naturalearthdata.com/about/terms-of-use/
 * Açılmış ne_10m_{admin_1_states_provinces,land,rivers_lake_centerlines,lakes} ve
 * SR_LR.tif dosyalarının olduğu dizinle, depo kökünde çalıştırılır.
 * uv run --with pyshp --with shapely scripts/art/atlas-data.py /tmp/earth
 * node scripts/art/atlas.mjs /tmp/earth
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const dir = process.argv[2]
const geo = JSON.parse(await readFile(join(dir, 'turkiye.json'), 'utf8'))
// 24–46° D, 35–43° K. Enlem çarpanı TurkeyMap'in geniş görünümüne göre.
const width = 2200
const height = 1024
const line = (key) => geo[key].map((chain) => chain.map(([lon, lat], i) =>
  `${i ? 'L' : 'M'}${((lon - 24) * 100).toFixed(1)} ${((43 - lat) * 128).toFixed(1)}`
).join('') + (key === 'rivers' ? '' : 'Z')).join('')
const svg = (content) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`)
const land = line('land')
const home = line('home')
const tiles = svg(`
  <defs>
    <linearGradient id="sea" x2=".26" y2="1">
      <stop stop-color="#9ccdc6"/><stop offset="1" stop-color="#b6d9ca"/>
    </linearGradient>
    <linearGradient id="paper" x2=".1" y2="1">
      <stop stop-color="#c6d4ac"/><stop offset=".21" stop-color="#dddfbc"/>
      <stop offset=".50" stop-color="#f2e7c9"/><stop offset=".78" stop-color="#e6d6b0"/>
      <stop offset="1" stop-color="#d1d6ae"/>
    </linearGradient>
    <radialGradient id="valley"><stop stop-color="#b6cd9a"/><stop offset="1" stop-color="#b6cd9a" stop-opacity="0"/></radialGradient>
    <radialGradient id="upland"><stop stop-color="#ddb489"/><stop offset="1" stop-color="#ddb489" stop-opacity="0"/></radialGradient>
    <clipPath id="inland"><path d="${home}"/></clipPath>
  </defs>
  <rect width="100%" height="100%" fill="url(#sea)"/>
  <path d="${land}" fill="none" stroke="#f4f6db" stroke-width="30" opacity=".21"/>
  <path d="${land}" fill="none" stroke="#fffee7" stroke-width="13" opacity=".50"/>
  <path d="${land}" fill="#d9cdaf" stroke="#788c74" stroke-width="2.2"/>
  <path d="${home}" fill="url(#paper)"/>
  <g clip-path="url(#inland)">
    <ellipse cx="430" cy="602" rx="343" ry="457" fill="url(#valley)"/>
    <ellipse cx="970" cy="775" rx="496" ry="145" fill="url(#valley)"/>
    <ellipse cx="1578" cy="272" rx="475" ry="172" fill="url(#valley)"/>
    <ellipse cx="1798" cy="438" rx="440" ry="242" fill="url(#upland)"/>
    <ellipse cx="1360" cy="746" rx="540" ry="210" fill="url(#upland)"/>
  </g>`)
// SR_LR'nin coğrafi örnek aralığı derece başına 45 hücre, kuzeyden güneye.
// Gölgeyi kıyı, akarsu ve sınırlardan önce uygula. Yazılar ve seçim her zaman canlı SVG.
const field = await sharp(join(dir, 'SR_LR.tif'))
  .extract({ left: 204 * 45, top: 47 * 45, width: 22 * 45, height: 8 * 45 })
  .resize(width, height, { fit: 'fill' }).greyscale().raw().toBuffer()
const rgb = await sharp(tiles).removeAlpha().raw().toBuffer()
for (let i = 0; i < field.length; i++) {
  const shade = (field[i] - 205) * .43
  for (let k = i * 3; k < i * 3 + 3; k++) rgb[k] = Math.max(0, Math.min(255, rgb[k] + shade))
}
const ink = svg(`
  <path d="${line('provinces')}" fill="none" stroke="#8d8164" stroke-width="1.75" opacity=".55"/>
  <path d="${line('rivers')}" fill="none" stroke="#5f9f9d" stroke-width="2.4" opacity=".84"/>
  <path d="${line('lakes')}" fill="#92c4bd" stroke="#568887" stroke-width="2"/>
  <path d="${home}" fill="none" stroke="#775f45" stroke-width="3" opacity=".88"/>`)
await sharp(rgb, { raw: { width, height, channels: 3 } }).composite([{ input: ink }])
  .webp({ quality: 88, effort: 5 }).toFile('public/atlas/anatolia.webp')

// Defterlerin mevcut izdüşümlerine arazi gölgesi düşür. Renk ve sınırları SVG belirler.
const rad = Math.PI / 180
async function relief(name, w, h, west, east, north, k = 1) {
  const scale = (east - west) * rad / w
  const zero = Math.asinh(Math.tan(north * rad * k))
  const latitude = (y) => Math.atan(Math.sinh(zero - y * scale * k)) / (rad * k)
  const left = Math.floor((180 + west) * 45)
  const top = Math.floor((90 - north) * 45)
  const cols = Math.ceil((east + 180) * 45) - left
  const rows = Math.ceil((90 - latitude(h)) * 45) - top
  const data = await sharp(join(dir, 'SR_LR.tif')).extract({ left, top, width: cols, height: rows }).greyscale().raw().toBuffer()
  const shade = Buffer.alloc(w * h)
  for (let y = 0; y < h; y++) {
    const row = Math.floor((90 - latitude(y + .5)) * 45) - top
    for (let x = 0; x < w; x++) {
      const at = row * cols + Math.floor((x + .5) * cols / w)
      // Miller'de kutba yakın enlemlerin adımı büyür. Komşu hücreler tek piksel gürültüsünü yumuşatır.
      const value = (2 * data[at] + (data[at + 1] ?? data[at]) + (data[at + cols] ?? data[at])) / 4
      shade[y * w + x] = Math.min(255, value * 1.23)
    }
  }
  await sharp(shade, { raw: { width: w, height: h, channels: 1 } })
    .webp({ quality: 75 }).toFile(`public/atlas/${name}.webp`)
}
await relief('europe', 1000, 760, -17.67, 36.63, 61.27)
await relief('amerika', 800, 989, -126, -30, 51, .8)
await relief('asya', 1000, 751, 58, 150, 55)
