/** Türkçede özgün yazımıyla kalan şehir adları: büyük harfte noktalı İ almazlar (CHIANG MAI, RIO DE JANEIRO) */
const KEEP = new Set(['Reykjavik', 'Edinburgh', 'Rio de Janeiro', 'Buenos Aires', 'San Francisco', 'Chicago', 'Montevideo', 'Ushuaia', 'Siem Reap', 'Chongqing', 'Chiang Mai', 'Jaipur', 'Taipei'])

/** şehir adının tamamı büyük harf */
export const capsName = (name: string, lang: 'tr' | 'en' = 'tr') => name.toLocaleUpperCase(KEEP.has(name) ? 'en' : lang)
