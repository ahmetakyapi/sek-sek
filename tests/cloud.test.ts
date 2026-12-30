import { afterEach, describe, expect, it, vi } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { syncBests } from '../lib/cloud'
import { cityVersion } from '../lib/mapVersion'
import { travellerTitle } from '../lib/extras'
import { freshSplits, titleFacts, beatsBest, deviceLang, loadSave, kitOf, scarfIdOf, MAP_VERSION, ackMapNews, WORLD_NEWS, cleanIncoming, clearProgress, cloudPart, defaultSave, dropRetired, isRenewed, mapNews, mergeSaves, normalizeSave, wipeOldCities, type Save } from '../lib/storage'

const save = (p: Partial<Save>): Save => ({ ...defaultSave(), ...p })

describe('bulut kaydı birleştirme', () => {
  it('hiçbir ilerleme kaybolmaz: en ileri şehir, en iyi süre, bütün hatıralar, pul ve nazar birleşimi', () => {
    const local = save({ unlocked: 3, best: { istanbul: { timeMs: 90000, deaths: 1, items: [true, false, false] } }, stamps: { istanbul: true }, sfx: false })
    const cloud = save({ unlocked: 7, best: { istanbul: { timeMs: 80000, deaths: 2, items: [false, true, false] }, edirne: { timeMs: 99000, deaths: 0, items: [true, true, true] } }, charms: { edirne: true }, bosses: { istanbul: true } })
    const m = mergeSaves(local, cloud)
    expect(m.unlocked).toBe(7)
    expect(m.best.istanbul.timeMs).toBe(80000)
    expect(m.best.istanbul.items).toEqual([true, true, false])
    expect(m.best.edirne.items).toEqual([true, true, true])
    expect(m.stamps.istanbul && m.charms.edirne && m.bosses.istanbul).toBe(true)
    // cihaz ayarı yerelde kalır
    expect(m.sfx).toBe(false)
  })

  it('Rahat Mod rekoru normal rekorun yerine geçmez, normal koşu rahat rekoru yener', () => {
    const run = (timeMs: number, relaxed = false) => ({ timeMs, deaths: 0, items: [false, false, false], ...(relaxed ? { relaxed: true } : {}) })
    expect(beatsBest(run(50000, true), run(90000))).toBe(false)
    expect(beatsBest(run(90000), run(50000, true))).toBe(true)
    expect(beatsBest(run(80000), run(90000))).toBe(true)
    const m = mergeSaves(save({ best: { izmir: run(90000) } }), save({ best: { izmir: run(50000, true) } }))
    expect(m.best.izmir.timeMs).toBe(90000)
  })

  it('bozuk alan bütün kaydı düşürmez, okunamayan kayıt atılmaz, ilk açılış cihazın dilinde', () => {
    const s = normalizeSave(JSON.parse('{"unlocked":4,"charms":null,"stamps":5,"best":{"izmir":{"timeMs":90000,"deaths":1}}}'))
    expect(s.unlocked).toBeGreaterThanOrEqual(4)
    expect(s.charms).toEqual({})
    expect(s.best.izmir?.timeMs).toBe(90000)
    const box = new Map([['seksek:v1', '{"unlocked":9,']])
    vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) })
    expect(loadSave().unlocked).toBe(0)
    expect(box.get('seksek:v1:bozuk')).toBe('{"unlocked":9,')
    vi.unstubAllGlobals()
    expect(deviceLang(['de-DE', 'en'])).toBe('en')
    expect(deviceLang(['en-US', 'tr-TR'])).toBe('tr')
    expect(deviceLang([])).toBe('tr')
  })

  it('defteri bitirme unvanı yalnız Türkiye şehirleriyle gelir, Rahat Mod altını sayılmaz', () => {
    const gold = (relaxed: boolean) => ({ timeMs: 1000, deaths: 0, items: [true, true, true], relaxed })
    const title = (ids: string[], relaxed = false) => travellerTitle(titleFacts(save({ best: Object.fromEntries(ids.map((id) => [id, gold(relaxed)])) }), '2026-12-25'))
    const world = ALL_LEVELS.filter((l) => !LEVELS.includes(l)).map((l) => l.id)
    expect(title(LEVELS.map((l) => l.id))).toBe('Altın Ayak')
    expect(title([...LEVELS.slice(0, 60).map((l) => l.id), ...world.slice(0, 40)])).toBe('Rüzgâr Gibi')
    expect(title(LEVELS.slice(0, 12).map((l) => l.id), true)).not.toBe('Rüzgâr Gibi')
  })

  it('eski haritanın süresi yenisinin yerine geçmez', () => {
    const local = save({ best: { izmir: { timeMs: 120000, deaths: 0, items: [true, false, false] } } })
    const cloud = save({ best: { izmir: { timeMs: 60000, deaths: 0, items: [false, false, true], stale: true } } })
    const m = mergeSaves(local, cloud)
    expect(m.best.izmir.timeMs).toBe(120000)
    expect(m.best.izmir.stale).toBeFalsy()
    expect(m.best.izmir.items).toEqual([true, false, true])
  })

  it('Günün Üçlüsü izi birleşir; sayaç kaybolmaz ve bozuk iz düşer', () => {
    const local = save({ trio: { day: '2026-11-21', mini: 20000, days: 2, last: '2026-11-20' } })
    const cloud = save({ trio: { day: '2026-11-21', boss: 40000, days: 4, last: '2026-11-19' } })
    expect(mergeSaves(local, cloud).trio).toEqual({ day: '2026-11-21', mini: 20000, boss: 40000, days: 4, last: '2026-11-20' })
    expect(cloudPart(local).trio).toBeDefined()
    expect(cleanIncoming({ trio: { days: 'x', mini: 'y' } }).trio).toMatchObject({ days: 0, day: '' })
  })

  it('buluta oturum ve cihaz ayarı gitmez', () => {
    const part = cloudPart(save({ player: { id: 'x', name: 'y', token: 'z' }, sfx: false, unlocked: 4 }))
    expect(part.unlocked).toBe(4)
    expect('player' in part || 'sfx' in part || 'lang' in part).toBe(false)
  })
})

describe('karakter başına kılık', () => {
  it('eski ortak kombin ve atkı ilk geçişte iki karaktere kopyalanır; yolcuya uymayan parça boş kalır', () => {
    const old = normalizeSave({ kit: { head: 'papatya', face: 'gunes', back: 'pelerin' }, scarf: 'camgobegi', owned: { papatya: true, gunes: true }, character: 'memo' })
    expect(old.kits?.uktun).toEqual({ head: 'papatya', face: 'gunes', back: 'pelerin' })
    expect(old.kits?.memo).toEqual({ head: 'yok', face: 'gunes', back: 'pelerin' })
    expect(kitOf(old, 'memo').face).toBe('gunes')
    expect(scarfIdOf(old, 'uktun')).toBe('camgobegi')
    expect(scarfIdOf(old, 'memo')).toBe('camgobegi')
    // eski sahiplik iki yolcuya da açık kalır (düz kimlik)
    expect(old.owned).toEqual({ papatya: true, gunes: true })
  })
  it('tek aksesuarlı çok eski kayıt kendi yuvasına geçer', () => {
    expect(kitOf(normalizeSave({ accessory: 'heybe' }), 'uktun')).toEqual({ head: 'yok', face: 'yok', back: 'heybe' })
  })
  it('bulut birleşmesi karakter başına: biri öbürünü ezmez, sahiplik birleşir', () => {
    const local = save({ kits: { uktun: { head: 'fiyonk' } }, scarfs: { uktun: 'a' }, owned: { 'uktun:fiyonk': true } })
    const cloud = save({ kits: { memo: { head: 'bandana' }, uktun: { head: 'tac' } }, scarfs: { memo: 'b' }, owned: { 'memo:bandana': true } })
    const m = mergeSaves(local, cloud)
    expect(m.kits?.uktun?.head).toBe('fiyonk')
    expect(m.kits?.memo?.head).toBe('bandana')
    expect(m.scarfs).toEqual({ uktun: 'a', memo: 'b' })
    expect(m.owned).toEqual({ 'memo:bandana': true, 'uktun:fiyonk': true })
    // buluta gider
    const part = cloudPart(m)
    expect(part.kits && part.scarfs).toBeTruthy()
  })
  it('başka yolcuya özgü parça kombinde düşer', () => {
    expect(kitOf(save({ kits: { memo: { head: 'fiyonk', face: 'tek', back: 'sal' } } }), 'memo')).toEqual({ head: 'yok', face: 'tek', back: 'yok' })
  })
})

describe('şehir başına harita sürümü', () => {
  it('haritası yenilenen şehirde rekor ve hatıralar silinmez; yalnız "yenilendi" diye işaretlenir', () => {
    const s = normalizeSave({ mapVersion: 8, unlocked: 10, best: { izmir: { timeMs: 60000, deaths: 1, items: [true, false, false], v: 'eski' }, ankara: { timeMs: 70000, deaths: 0, items: [false, false, false], v: cityVersion('ankara') } } })
    expect(s.best.izmir.stale).toBeFalsy()
    expect(s.best.izmir.timeMs).toBe(60000)
    expect(isRenewed(s.best.izmir, 'izmir')).toBe(true)
    expect(isRenewed(s.best.ankara, 'ankara')).toBe(false)
    expect(mapNews(s).renewed).toEqual(['izmir'])
    const ack = ackMapNews(s)
    expect(mapNews(ack).renewed).toEqual([])
    expect(mapNews(normalizeSave(ack)).renewed).toEqual([])
    // not kapansa da listede rozet kalır (şehir yeniden oynanana dek) ve rekor durur
    expect(isRenewed(ack.best.izmir, 'izmir')).toBe(true)
    expect(ack.best.izmir.timeMs).toBe(60000)
  })

  it('yolu yenilenen dünya şehri de notta görünür; ara süre yeni yolun koşusundan yazılır', () => {
    const s = normalizeSave({ mapVersion: 8, unlocked: 10, best: { atina: { timeMs: 60000, deaths: 1, items: [true, false, false], v: 'eski' } } })
    expect(mapNews(s).renewed).toEqual(['atina'])
    expect(freshSplits({ v: 'eski', t: [10, 20] }, 'atina')).toBe(true)
    expect(freshSplits({ v: cityVersion('atina'), t: [10, 20] }, 'atina')).toBe(false)
    expect(freshSplits(undefined, 'atina')).toBe(false)
  })

  it('kısa süre yayında kalan sürümün eskittiği rekor geri gelir', () => {
    const s = normalizeSave({ mapVersion: 8, unlocked: 10, best: { bursa: { timeMs: 55000, deaths: 2, items: [true, true, false], v: 'eski', stale: true, renew: true } } })
    expect(s.best.bursa.stale).toBe(false)
    expect(s.best.bursa.timeMs).toBe(55000)
  })

  it('sürümsüz eski rekor kaydın sürümündeki haritaya bağlanır', () => {
    const s = normalizeSave({ mapVersion: 7, migrated: true, unlocked: 5, best: { izmir: { timeMs: 60000, deaths: 1, items: [true, false, false] } } })
    expect(s.best.izmir.v).toBe(cityVersion('izmir'))
    expect(s.best.izmir.stale).toBeFalsy()
    expect(s.mapVersion).toBe(MAP_VERSION)
  })

  it('defterlere eklenen şehirler eski oyuncuya bir kez duyurulur, yeni oyuncuya duyurulmaz', () => {
    const best = { izmir: { timeMs: 60000, deaths: 1, items: [true, false, false] } }
    const old = normalizeSave({ unlocked: 20, best, seen: LEVELS.map((l) => l.id) })
    expect(mapNews(old).world).toEqual(WORLD_NEWS)
    expect(WORLD_NEWS.every((id) => ALL_LEVELS.some((l) => l.id === id && l.book))).toBe(true)
    expect(mapNews(normalizeSave(ackMapNews(old))).world).toEqual([])
    expect(mapNews({ ...defaultSave(), unlocked: 1 }).world).toEqual([])
    // yeni cihazda giriş duyuruyu yutmaz
    expect(mapNews(mergeSaves(defaultSave(), old)).world).toEqual(WORLD_NEWS)
  })

  it('sonradan eklenen şehirler yeni şehir olarak listelenir', () => {
    const s = normalizeSave({ mapVersion: 7, migrated: true, unlocked: 20, best: { izmir: { timeMs: 60000, deaths: 1, items: [true, false, false] } } })
    expect(mapNews(s).added.sort()).toEqual(['adiyaman', 'afyon', 'agri', 'aksaray', 'amasya', 'artvin', 'aydin', 'balikesir', 'bartin', 'batman', 'bilecik', 'bingol', 'bitlis', 'bolu', 'burdur', 'cankiri', 'denizli', 'duzce', 'elazig', 'erzincan', 'eskisehir', 'giresun', 'gumushane', 'hakkari', 'hatay', 'igdir', 'isparta', 'kahramanmaras', 'karabuk', 'karaman', 'kars', 'kastamonu', 'kayseri', 'kilis', 'kirikkale', 'kirklareli', 'kirsehir', 'kutahya', 'manisa', 'mersin', 'mugla', 'mus', 'nigde', 'osmaniye', 'rize', 'sakarya', 'samsun', 'siirt', 'sirnak', 'tekirdag', 'tokat', 'tunceli', 'usak', 'yalova', 'yozgat', 'zonguldak'])
    // sürüm 8'den gelen oyuncuya yalnız son eklenen iki şehir yenidir
    const s8 = normalizeSave({ mapVersion: 8, unlocked: 27, best: { izmir: { timeMs: 60000, deaths: 1, items: [true, false, false] } } })
    expect(mapNews(s8).added.sort()).toEqual(['adiyaman', 'afyon', 'agri', 'aksaray', 'amasya', 'artvin', 'aydin', 'balikesir', 'bartin', 'batman', 'bilecik', 'bingol', 'bitlis', 'bolu', 'burdur', 'cankiri', 'denizli', 'duzce', 'elazig', 'erzincan', 'giresun', 'gumushane', 'hakkari', 'igdir', 'isparta', 'kahramanmaras', 'karabuk', 'karaman', 'kars', 'kastamonu', 'kilis', 'kirikkale', 'kirklareli', 'kirsehir', 'kutahya', 'manisa', 'mersin', 'mugla', 'mus', 'nigde', 'osmaniye', 'rize', 'sakarya', 'samsun', 'siirt', 'sirnak', 'tekirdag', 'tokat', 'tunceli', 'usak', 'yalova', 'yozgat', 'zonguldak'])
    // eski sırada son şehir (Bayburt) açıktı: kimliğiyle yeni sıradaki yerine taşınır
    expect(LEVELS[s8.unlocked].id).toBe('bayburt')
    // sürüm 9'dan gelen, Bayburt'u bitirmiş oyuncuya ikinci defterin ilk şehri açılır
    const s9 = normalizeSave({ mapVersion: 9, unlocked: 29, best: { bayburt: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s9).added.sort()).toEqual(['adiyaman', 'afyon', 'agri', 'aksaray', 'artvin', 'aydin', 'balikesir', 'bartin', 'batman', 'bilecik', 'bingol', 'bitlis', 'bolu', 'burdur', 'cankiri', 'denizli', 'duzce', 'elazig', 'erzincan', 'giresun', 'gumushane', 'hakkari', 'igdir', 'isparta', 'kahramanmaras', 'karabuk', 'karaman', 'kars', 'kastamonu', 'kilis', 'kirikkale', 'kirklareli', 'kirsehir', 'kutahya', 'manisa', 'mersin', 'mus', 'nigde', 'osmaniye', 'rize', 'sakarya', 'samsun', 'siirt', 'sirnak', 'tekirdag', 'tokat', 'tunceli', 'usak', 'yalova', 'yozgat', 'zonguldak'])
    expect(LEVELS[s9.unlocked].id).toBe('rize')
    // sürüm 10'dan gelen, Ağrı'yı bitirmiş oyuncuya dönüş yolunun ilk şehri (Giresun) açılır
    const s10 = normalizeSave({ mapVersion: 10, unlocked: 34, best: { agri: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s10).added.sort()).toEqual(['adiyaman', 'afyon', 'aksaray', 'aydin', 'balikesir', 'bartin', 'batman', 'bilecik', 'bingol', 'bolu', 'burdur', 'cankiri', 'denizli', 'duzce', 'elazig', 'erzincan', 'giresun', 'gumushane', 'hakkari', 'igdir', 'isparta', 'kahramanmaras', 'karabuk', 'karaman', 'kastamonu', 'kilis', 'kirikkale', 'kirklareli', 'kirsehir', 'kutahya', 'manisa', 'mersin', 'mus', 'nigde', 'osmaniye', 'sakarya', 'samsun', 'siirt', 'sirnak', 'tekirdag', 'tokat', 'tunceli', 'usak', 'yalova', 'yozgat', 'zonguldak'])
    // sürüm 11'den gelen, Denizli'yi bitirmiş oyuncuya Zonguldak açılır
    const s11 = normalizeSave({ mapVersion: 11, unlocked: 37, best: { denizli: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s11).added).toEqual(['zonguldak', 'mersin', 'karabuk', 'aydin', 'balikesir', 'elazig', 'afyon', 'bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s11.unlocked].id).toBe('zonguldak')
    // sürüm 12'den gelen, Zonguldak'ı bitirmiş oyuncuya Mersin açılır
    const s12 = normalizeSave({ mapVersion: 12, unlocked: 38, best: { zonguldak: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s12).added).toEqual(['mersin', 'karabuk', 'aydin', 'balikesir', 'elazig', 'afyon', 'bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s12.unlocked].id).toBe('mersin')
    // sürüm 13'ten gelen, Mersin'i bitirmiş oyuncuya Karabük açılır
    const s13 = normalizeSave({ mapVersion: 13, unlocked: 39, best: { mersin: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s13).added).toEqual(['karabuk', 'aydin', 'balikesir', 'elazig', 'afyon', 'bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s13.unlocked].id).toBe('karabuk')
    // sürüm 14'ten gelen, Aydın'ı bitirmiş oyuncuya Balıkesir açılır
    const s14 = normalizeSave({ mapVersion: 14, unlocked: 41, best: { aydin: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s14).added).toEqual(['balikesir', 'elazig', 'afyon', 'bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s14.unlocked].id).toBe('balikesir')
    // sürüm 15'ten gelen, Elazığ'ı bitirmiş oyuncuya Afyon açılır
    const s15 = normalizeSave({ mapVersion: 15, unlocked: 43, best: { elazig: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s15).added).toEqual(['afyon', 'bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s15.unlocked].id).toBe('afyon')
    // sürüm 16'dan gelen, Afyon'u bitirmiş oyuncuya Bingöl açılır
    const s16 = normalizeSave({ mapVersion: 16, unlocked: 44, best: { afyon: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s16).added).toEqual(['bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s16.unlocked].id).toBe('bingol')
    // sürüm 17'den gelen, Bingöl'ü bitirmiş oyuncuya Adıyaman açılır
    const s17 = normalizeSave({ mapVersion: 17, unlocked: 45, best: { bingol: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s17).added).toEqual(['adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s17.unlocked].id).toBe('adiyaman')
    // sürüm 18 kaydıyla gelen, Kastamonu şehrini bitirmiş oyuncuya Kütahya açılır
    const s18 = normalizeSave({ mapVersion: 18, unlocked: 47, best: { kastamonu: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s18).added).toEqual(['kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s18.unlocked].id).toBe('kutahya')
    // sürüm 19 kaydıyla gelen, Samsun şehrini bitirmiş oyuncuya Isparta açılır
    const s19 = normalizeSave({ mapVersion: 19, unlocked: 49, best: { samsun: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s19).added).toEqual(['isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s19.unlocked].id).toBe('isparta')
    // sürüm 20 kaydıyla gelen, Kahramanmaraş şehrini bitirmiş oyuncuya Manisa açılır
    const s20 = normalizeSave({ mapVersion: 20, unlocked: 51, best: { kahramanmaras: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s20).added).toEqual(['manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s20.unlocked].id).toBe('manisa')
    // sürüm 21 kaydıyla gelen, Erzincan şehrini bitirmiş oyuncuya Tekirdağ açılır
    const s21 = normalizeSave({ mapVersion: 21, unlocked: 54, best: { erzincan: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s21).added).toEqual(['tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s21.unlocked].id).toBe('tekirdag')
    // sürüm 22 kaydıyla gelen, Tunceli şehrini bitirmiş oyuncuya Burdur açılır
    const s22 = normalizeSave({ mapVersion: 22, unlocked: 57, best: { tunceli: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s22).added).toEqual(['burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s22.unlocked].id).toBe('burdur')
    // sürüm 23 kaydıyla gelen, Hakkari şehrini bitirmiş oyuncuya Sakarya açılır
    const s23 = normalizeSave({ mapVersion: 23, unlocked: 60, best: { hakkari: { timeMs: 90000, deaths: 0, items: [true, true, true] } } })
    expect(mapNews(s23).added).toEqual(['sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'batman', 'bilecik', 'cankiri', 'igdir', 'osmaniye', 'duzce', 'kirsehir', 'mus', 'kilis', 'yalova', 'bartin', 'kirikkale', 'sirnak'])
    expect(LEVELS[s23.unlocked].id).toBe('sakarya')
    expect(LEVELS[s10.unlocked].id).toBe('giresun')
    expect(mapNews(defaultSave())).toEqual({ renewed: [], added: [], world: [] })
  })

  it('not bir kez görülür: onay bulut gidiş dönüşünde kaybolmaz (sunucu da birleştirir)', () => {
    const raw = { mapVersion: 8, unlocked: 10, best: { izmir: { timeMs: 60000, deaths: 1, items: [true, false, false], v: 'eski' } } }
    let cloud = cloudPart(normalizeSave(raw))
    const acked = ackMapNews(normalizeSave(raw))
    for (let session = 0; session < 3; session++) {
      cloud = cloudPart(mergeSaves(normalizeSave(cloudPart(acked)), normalizeSave(cloud)))
      const next = mergeSaves(normalizeSave(JSON.parse(JSON.stringify(acked))), normalizeSave(cloud))
      expect(mapNews(next).renewed).toEqual([])
      expect(next.best.izmir.timeMs).toBe(60000)
    }
    expect(mapNews(mergeSaves(normalizeSave(raw), normalizeSave(cloud))).renewed).toEqual([])
  })

  it('bozuk tipli bulut kaydı beklenen biçime zorlanır', () => {
    const c = cleanIncoming({ best: { izmir: { items: 5 }, ankara: { timeMs: 1, deaths: 0, items: [true, 'x'] }, x: null }, stamps: 'x', charms: null, bosses: { izmir: true, a: 1 }, unlocked: 999 })
    expect(c.best).toEqual({ ankara: { timeMs: 1, deaths: 0, items: [true, false, false] } })
    expect(c.stamps).toEqual({})
    expect(c.bosses).toEqual({ izmir: true })
    expect(c.unlocked).toBeLessThan(100)
    expect(cleanIncoming({ best: null }).best).toEqual({})
  })

  it('Hikâye Gezisi kaydı buluta gider ve bitler birleşir', () => {
    const a = { ...defaultSave(), story: { 'Simitçi Hasan Amca': 17 } }
    const b = { ...defaultSave(), story: { 'Simitçi Hasan Amca': 2, 'Cazgır Şaban Dayı': 16 } }
    expect(cloudPart(a).story).toEqual({ 'Simitçi Hasan Amca': 17 })
    expect(mergeSaves(a, b).story).toEqual({ 'Simitçi Hasan Amca': 19, 'Cazgır Şaban Dayı': 16 })
    expect(cleanIncoming({ story: { x: 1, y: 'bozuk' } }).story).toEqual({ x: 1 })
  })
})

describe('karakter başına görünüm (saç, ten, kıyafet, ifade, duruş)', () => {
  it('eski kayıtta görünüm yoktur: kombin aynen çalışır, varsayılan görünüm bozulmaz', () => {
    const old = normalizeSave({ kits: { uktun: { head: 'fes' } }, owned: { 'uktun:fes': true } })
    expect(old.looks).toBeUndefined()
    expect(kitOf(old, 'uktun')).toEqual({ head: 'fes', face: 'yok', back: 'yok' })
    expect(kitOf(old, 'uktun').look).toBeUndefined()
    expect(cloudPart(old).looks).toBeUndefined()
  })
  it('kitOf görünümü kombinle birlikte verir; bilinmeyen seçim düşer', () => {
    const s = save({ looks: { uktun: { hs: 'orgu', hc: 'mavi' }, memo: { hs: 'orgu', hc: 'siyah' } } })
    expect(kitOf(s, 'uktun').look).toEqual({ hs: 'orgu', hc: 'mavi' })
    // örgü Uktun'a özgü: Memo'da düşer
    expect(kitOf(s, 'memo').look).toEqual({ hc: 'siyah' })
  })
  it('bulut birleşmesi yolcu başına ve eksen başına: biri öbürünü ezmez, bu cihazın seçimi önce gelir, açık "kendi" seçimi eskiyi ezer', () => {
    const local = save({ looks: { uktun: { hs: 'at', st: 'bel' } }, owned: { 'uktun:hs:at': true } })
    const cloud = save({ looks: { uktun: { hs: 'topuz', hc: 'pembe' }, memo: { oc: 'mor' } }, owned: { 'memo:hs:kazima': true } })
    const m = mergeSaves(local, cloud)
    expect(m.looks?.uktun).toEqual({ hs: 'at', hc: 'pembe', st: 'bel' })
    expect(m.looks?.memo).toEqual({ oc: 'mor' })
    expect(m.owned).toEqual({ 'uktun:hs:at': true, 'memo:hs:kazima': true })
    // saçı yeniden kendi saçına çeviren cihaz, bulutun eski seçimini ezer
    const back = mergeSaves(save({ looks: { uktun: { hs: 'ozgun' } } }), cloud)
    expect(back.looks?.uktun).toMatchObject({ hs: 'ozgun', hc: 'pembe' })
    expect(mergeSaves(save({}), save({})).looks).toBeUndefined()
    expect(cloudPart(m).looks).toEqual(m.looks)
  })
  it('bozuk bulut gövdesi temizlenir; sıfırlamada görünüm silinir; kayıt boyutu şişmez', () => {
    expect(cleanIncoming({ looks: 'x' }).looks).toBeUndefined()
    expect(cleanIncoming({ looks: { uktun: { hs: 5, hc: 'pembe', zz: 'y' }, __proto__: { x: 1 }, memo: null } }).looks).toEqual({ uktun: { hc: 'pembe' } })
    const s = save({ looks: { uktun: { hs: 'at', hc: 'mavi', sk: 'bal', oc: 'mor', op: 'yildiz', ey: 'yesil', ex: 'neseli', st: 'bel', rs: 'tirisa' }, memo: { hs: 'topuz', hc: 'siyah', sk: 'esmer', oc: 'krem', op: 'ekose', ey: 'altin', ex: 'kurnaz', st: 'bagli', rs: 'omuz' } } })
    expect(JSON.stringify(cloudPart(s).looks).length).toBeLessThan(400)
    expect(clearProgress(s).looks).toBeUndefined()
  })
})

describe('kaldırılan modların kayıtları', () => {
  const old = () => ({ ...defaultSave(), ayna: { oslo: 1 }, aynaTur: { timeMs: 1, deaths: 0 }, chains: { usta: { ms: 1, lives: 1, n: 1 } }, gezgin: { 'YOL:4': 90000 }, trio: { day: '2026-12-23', ayna: 5000, hasat: 6000, plus: 2, days: 1, last: '' }, challenges: { x: 9000 }, tur: { timeMs: 5, deaths: 1 } }) as unknown as Save

  it('yerelde, buluttan gelirken ve birleşirken silinir; öteki kayıtlar ve Gezgin ile kazanılan başarım kalır', () => {
    for (const s of [normalizeSave(old()), mergeSaves(defaultSave(), old()), mergeSaves(old(), defaultSave()), normalizeSave(cleanIncoming(old() as unknown as Record<string, unknown>))]) {
      for (const k of ['ayna', 'aynaTur', 'chains', 'gezgin']) expect(k in s, k).toBe(false)
      expect('ayna' in s.trio!).toBe(false)
      expect(s.trio).toMatchObject({ hasat: 6000, plus: 2, days: 1 })
      expect(s.ach?.marathon).toBe(true)
      expect(s.challenges).toEqual({ x: 9000 })
      expect(s.tur).toEqual({ timeMs: 5, deaths: 1 })
    }
    const clean = normalizeSave(defaultSave())
    expect(dropRetired(clean)).toBe(clean)
    expect(clean.ach?.marathon).toBeUndefined()
  })
})

describe('baştan kurulan şehirler (Chicago, Hong Kong)', () => {
  const old = (): Save => ({
    ...defaultSave(),
    best: { chicago: { timeMs: 90000, deaths: 1, items: [true, true, false], v: 'eski' }, istanbul: { timeMs: 80000, deaths: 0, items: [true, true, true], v: cityVersion('istanbul') } },
    stamps: { chicago: true, istanbul: true },
    charms: { hongkong: true },
    bosses: { chicago: true },
    full: { chicago: 99000 },
    rules: { 'chicago:tekcan': 100000, 'istanbul:tekcan': 90000 },
  })

  it('eski haritadaki ilerleme bir kez silinir, öteki şehirler kalır', () => {
    const s = normalizeSave(old())
    expect(s.best.chicago).toBeUndefined()
    expect(s.best.istanbul).toBeDefined()
    expect(s.stamps).toEqual({ istanbul: true })
    expect(s.charms).toEqual({})
    expect(s.bosses).toEqual({})
    expect(s.full).toEqual({})
    expect(s.rules).toEqual({ 'istanbul:tekcan': 90000 })
    expect(s.wiped).toEqual(['chicago', 'hongkong'])
  })

  it('yeni oyuncunun ilk oturumda aldıkları yenilemede silinmez', () => {
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), get length() { return data.size }, key: () => null })
    const first = loadSave()
    data.set('seksek:v1', JSON.stringify({ ...first, stamps: { chicago: true }, charms: { hongkong: true } }))
    const next = loadSave()
    vi.unstubAllGlobals()
    expect([next.stamps, next.charms]).toEqual([{ chicago: true }, { hongkong: true }])
  })

  it('yeni haritadaki rekor silinmez, işaretli kayıt yeniden silinmez', () => {
    const fresh = { ...old(), best: { chicago: { timeMs: 120000, deaths: 0, items: [true, false, false], v: cityVersion('chicago') } } }
    expect(wipeOldCities(fresh).best.chicago?.timeMs).toBe(120000)
    expect(wipeOldCities(fresh).stamps.chicago).toBe(true)
    const done = { ...old(), wiped: ['chicago', 'hongkong'] }
    expect(wipeOldCities(done)).toBe(done)
  })

  it('eski bulut kaydı birleşince silinen ilerleme geri gelmez', () => {
    const local = normalizeSave(old())
    const m = mergeSaves(local, old())
    expect(m.best.chicago).toBeUndefined()
    expect(m.stamps.chicago).toBeUndefined()
    expect(m.wiped).toEqual(['chicago', 'hongkong'])
  })
})

describe('cihazdaki rekorların tabloya aktarılması (syncBests)', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('sunucunun yazmadığı satır gönderildi sayılmaz; eski iz yok sayılır, yazılan satır yeniden gitmez', async () => {
    const store = new Map<string, string>([['seksek:tablo:p1', 'eski imza']])
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
    const sent: string[][] = []
    let refuse = ['paris']
    vi.stubGlobal('fetch', async (_url: string, init: { body: string }) => {
      const ids = (JSON.parse(init.body) as { batch: { level: string }[] }).batch.map((b) => b.level)
      sent.push(ids)
      return Response.json({ ok: true, written: ids.filter((id) => !refuse.includes(id)) })
    })
    const run = { timeMs: 90000, deaths: 1, items: [true, false, false] as [boolean, boolean, boolean] }
    const s = save({ player: { id: 'p1', name: 'Ayşe', token: 't' }, best: { izmir: run, paris: run } })
    await syncBests(s)
    await syncBests(s)
    refuse = []
    await syncBests(s)
    await syncBests(s)
    expect(sent).toEqual([['izmir', 'paris'], ['paris'], ['paris']])
    // rekor değişince yalnız o şehir gider
    await syncBests({ ...s, best: { ...s.best, izmir: { ...run, timeMs: 80000 } } })
    expect(sent.at(-1)).toEqual(['izmir'])
    expect([...store.keys()]).toEqual(['seksek:tablo2:p1'])
  })
})
