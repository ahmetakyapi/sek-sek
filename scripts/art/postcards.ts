/** Ana menü, albüm ve harita için küçük kartlar. npx tsx scripts/art/postcards.ts [şehir ...]  (şehir yazılmazsa hepsi yeniden sıkıştırılır) */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { ALL_LEVELS } from '../../game/levels'
import { cityImage, cityThumb, hasPainting } from '../../game/paintings'

const only = process.argv.slice(2)

async function thumbnails() {
  await mkdir('public/resimler/kart', { recursive: true })
  for (const { id } of ALL_LEVELS) {
    if (!hasPainting(id) || (only.length && !only.includes(id))) continue
    await sharp(`public${cityImage(id)}`).resize(416).webp({ quality: 83 }).toFile(`public${cityThumb(id)}`)
  }
}

void thumbnails()
