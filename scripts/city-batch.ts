/**
 * Batch file of `new-city.ts --toplu`: one city per entry, keys are new-city.ts flags without the dashes.
 *
 * JSON (array):
 *   [{ "id": "floransa", "defter": "avrupa", "ad": "Floransa", "ad-en": "Florence", "plaka": 39, "ulke": "İtalya",
 *      "ulke-en": "Italy", "kod": "IT", "konum": "11.25,43.77" }, …]
 * TSV (first line is the header, same keys; empty cell = flag not given):
 *   id	defter	ad	ad-en	plaka	ulke	ulke-en	kod	konum
 *   floransa	avrupa	Floransa	Florence	39	İtalya	Italy	IT	11.25,43.77
 */
export const WAVE_KEYS = ['id', 'defter', 'ad', 'ad-en', 'plaka', 'ulke', 'ulke-en', 'kod', 'konum', 'yon', 'zorluk', 'surum', 'sonra'] as const
export type WaveEntry = Partial<Record<(typeof WAVE_KEYS)[number], string>> & { id: string }

export function parseWave(text: string, name: string): WaveEntry[] {
  let rows: Record<string, unknown>[]
  if (/\.json$/i.test(name)) {
    const data = JSON.parse(text) as unknown
    if (!Array.isArray(data)) throw new Error('JSON dosyası bir dizi olmalı: [{ "id": … }, …]')
    rows = data as Record<string, unknown>[]
  } else {
    const lines = text.split('\n').map((l) => l.replace(/\r$/, '')).filter((l) => l.trim() && !l.startsWith('#'))
    const head = lines.shift()?.split('\t').map((h) => h.trim()) ?? []
    rows = lines.map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v.trim()])))
  }
  const seen = new Set<string>()
  return rows.map((r, i) => {
    const unknown = Object.keys(r).filter((k) => !(WAVE_KEYS as readonly string[]).includes(k))
    if (unknown.length) throw new Error(`${i + 1}. şehir: bilinmeyen alan ${unknown.join(', ')} (geçerli: ${WAVE_KEYS.join(', ')})`)
    const e = Object.fromEntries(Object.entries(r).filter(([, v]) => v !== '' && v !== null && v !== undefined).map(([k, v]) => [k, String(v)])) as WaveEntry
    if (!e.id || !/^[a-z]+$/.test(e.id)) throw new Error(`${i + 1}. şehir: id yalnız ASCII küçük harf olmalı ("${e.id ?? ''}")`)
    if (seen.has(e.id)) throw new Error(`${e.id} dosyada iki kez var`)
    seen.add(e.id)
    return e
  })
}

/** new-city.ts arguments for one entry */
export const waveArgs = (e: WaveEntry): string[] => [e.id, ...Object.entries(e).flatMap(([k, v]) => (k === 'id' ? [] : [`--${k}`, v!]))]
