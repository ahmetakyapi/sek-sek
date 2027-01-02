/**
 * Vercel derlemesinde kendiliğinden koşabilecek göç ifadesi hangisi?
 *
 * Yalnız ekleyenler: yeni tablo, yeni sütun ve onların yanındaki dizin, tip ve
 * kısıt. Silen ya da var olanı değiştiren her şey (ve tanınmayan her ifade)
 * elle ve onayla koşar: `npm run db:migrate`.
 */

/** Yorumları siler, metin ve ad içeriklerini boşaltır; içlerindeki `;` ve `,` yanıltmasın. */
function normalize(statement: string): string {
  return statement
    .replace(
      /'(?:[^']|'')*'|"(?:[^"]|"")*"|--[^\n]*|\/\*[\s\S]*?\*\/|\$([A-Za-z_]*)\$[\s\S]*?\$\1\$/g,
      (m) => (m.startsWith("'") ? "''" : m.startsWith('"') ? 'x' : m.startsWith('$') ? '$$' : ' '),
    )
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/;$/, '')
    .trim()
    .toLowerCase()
}

/** Parantez dışındaki virgüllerden böler: `ADD a int, DROP b` iki eylemdir. */
function actions(text: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++
    else if (text[i] === ')') depth--
    else if (text[i] === ',' && depth === 0) {
      out.push(text.slice(start, i))
      start = i + 1
    }
  }
  out.push(text.slice(start))
  return out.map((a) => a.trim())
}

export function isAdditive(statement: string): boolean {
  const sql = normalize(statement)
  if (sql === '') return true // yalnız yorum
  if (sql.includes(';')) return false // tek parçada birden çok ifade
  if (/^create (table|(unique )?index|type|sequence|schema|extension)\b/.test(sql)) return true
  if (/^alter type \S+ add value\b/.test(sql)) return true
  const alter = /^alter table (?:if exists )?(?:only )?\S+ (.+)$/.exec(sql)
  return alter ? actions(alter[1] ?? '').every((a) => a.startsWith('add ')) : false
}
