/** `lib/poolOrder.ts` JOINS tablosuna şehir yazar (`new-city.ts`): son satırın günü hâlâ ilerideyse ona, değilse yeni bir pazartesiye */
const DAY = 86_400_000
/** en az üç gün sonraki pazartesi: yayın birkaç gün gecikse de yayındaki günün seçimi kaymaz */
export function joinMonday(today: string): string {
  let t = Date.parse(`${today}T00:00:00Z`) + 3 * DAY
  while (new Date(t).getUTCDay() !== 1) t += DAY
  return new Date(t).toISOString().slice(0, 10)
}

export function joinPool(src: string, id: string, today: string): string {
  const end = src.indexOf('\n]\n', src.indexOf('const JOINS'))
  const at = src.lastIndexOf('\n  [', end)
  const row = /^\n {2}\['(\d{4}-\d\d-\d\d)', \[(.*)\]\],$/.exec(src.slice(at, end))
  if (end < 0 || !row) throw new Error('lib/poolOrder.ts JOINS tablosunun son satırı okunamadı')
  if (src.slice(src.indexOf('const JOINS'), end).includes(`'${id}'`)) return src
  const day = joinMonday(today)
  return row[1] >= day
    ? src.slice(0, at) + `\n  ['${row[1]}', [${row[2]}, '${id}']],` + src.slice(end)
    : src.slice(0, end) + `\n  ['${day}', ['${id}']],` + src.slice(end)
}
