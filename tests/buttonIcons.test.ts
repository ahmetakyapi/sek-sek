import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/** açılış etiketinin bittiği yer (süslü parantez ve tırnak içindeki `>` sayılmaz) */
function tagEnd(s: string, i: number): number {
  let depth = 0
  let quote = ''
  for (; i < s.length; i++) {
    const c = s[i]
    if (quote) {
      if (c === quote) quote = ''
    } else if (c === '"' || (depth > 0 && (c === "'" || c === '`'))) quote = c
    else if (c === '{') depth++
    else if (c === '}') depth--
    else if (c === '>' && depth === 0) return i
  }
  return i
}

it('yazılı her düğme bir simgeyle gelir (27 Aralık 2026, kullanıcı: "butonlarımız hep ikonlu olsun")', () => {
  const bare: string[] = []
  for (const f of readdirSync('components').filter((n) => n.endsWith('.tsx'))) {
    const s = readFileSync(`components/${f}`, 'utf8')
    for (const m of s.matchAll(/<(button|a|Link)\b/g)) {
      const e = tagEnd(s, m.index + m[0].length)
      if (!s.slice(m.index, e).includes('pixel-btn') || s[e - 1] === '/') continue
      const body = s.slice(e + 1, s.indexOf(`</${m[1]}>`, e))
      // sayı, ok ya da değişken seçenek (sekme, cevap, tuş takımı) simge istemez
      if (!/\bt\(['"]/.test(body) || /<kbd/.test(body)) continue
      if (!/\bic\(|<svg|Icon|Glyph|aria-hidden|[▶←→✦✓✕×❚＋⇄★⚑♪✎⤓↻⌖↗⇋⇅⧉▤◌⚔♥]/.test(body)) bare.push(`${f}: ${body.trim().slice(0, 60)}`)
    }
  }
  expect(bare).toEqual([])
})
