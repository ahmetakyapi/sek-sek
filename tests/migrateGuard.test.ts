import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isAdditive } from '../scripts/migrate-guard'

const dir = join(__dirname, '../drizzle')
const skipped = (f: string) => readFileSync(join(dir, f), 'utf8').split(';').map((s) => s.trim()).filter(Boolean).filter((s) => !isAdditive(s))

describe('derleme göçü koruması', () => {
  it('mevcut dosyalarda yalnız silen ve değiştiren ifadeleri atlar', () => {
    const found = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.sql')).map((f) => [f.slice(0, 4), skipped(f).length]).filter(([, n]) => n))
    expect(found).toEqual({ '0002': 1, '0004': 2, '0005': 1, '0006': 1, '0013': 2 })
  })
  it('karışık ALTER ifadesini durdurur', () => {
    expect(isAdditive('ALTER TABLE "s" ADD COLUMN "y" int, DROP COLUMN "x"')).toBe(false)
    expect(isAdditive('ALTER TABLE "s" ADD COLUMN IF NOT EXISTS "y" int')).toBe(true)
  })
})
