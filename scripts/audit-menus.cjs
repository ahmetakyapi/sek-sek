/**
 * "Menülerde sayfa kaymaz" kuralının kanıtı: her menü ekranı yedi boyutta açılır, panelin ekran boyunu aşıp aşmadığı
 * ölçülür (Overlay kabında scrollHeight - clientHeight; uzun listeler panelin içinde kendi alanında kayar, o sayılmaz).
 *
 * Kullanım: geliştirme ya da üretim sunucusu açıkken  node scripts/audit-menus.cjs [--goster klasör]
 *   PORT=3000 (varsayılan), ONLY=ana-menu,=mola ad parçası veya tam eşleşme, SIZE=orta,dikey yalnız o boyutlar. --goster verilirse her hücrenin ekran görüntüsü klasöre yazılır. SCALE=2 ekran görüntüsünü iki kat keskin alır. SHARD=1/3 ekranların ilk üçte birini koşar (sonra 2/3, 3/3). NOW=2026-12-23T12:00:00+03:00 sayfanın saatini o ana kaydırır (tarih kapılı ekranlar).
 * REFLOW=1 her ekranı bir kez açıp seçilen boyutlara sırayla getirir. Dokunma ve yalnız telefondaki adımlar için ayrıca SIZE=dikey,yatay ile aç.
 * SHOT_SIZE=masaustu,dikey yalnız bu boyutlarda görüntü kaydeder.
 * AUDIT_LANG=en oyunu İngilizce açar ve adım adlarını lib/ui.en.ts'ten çevirir.
 * Üç noktayla kesilen yazılar (truncate, line-clamp) satırın sonunda "kesik" diye listelenir: hata sayılmaz, gözle bakılır.
 * Skor API'si yakalanır ve örnek satırlar döner (veritabanı gerekmez). Kayan hücre varsa çıkış kodu 1.
 */
const { chromium } = require('playwright')

const PORT = process.env.PORT || 3000
const shotDir = process.argv.includes('--goster') ? process.argv[process.argv.indexOf('--goster') + 1] : null
const SIZES = { masaustu: [1280, 720], genis: [1512, 860], yuksek: [1440, 1040], orta: [1024, 640], dikey: [390, 664], yatay: [750, 342], promax: [956, 440] }
/** iPhone 16 Pro Max yatay, ana ekrandan açılmış: çentik iki yanda, ana ekran çubuğu altta. Dokunulan hiçbir şey bu payların altında kalmaz */
const SAFE = { promax: { top: 0, left: 62, right: 62, bottom: 21 } }
/** Okuma sayfası olarak tasarlanan ekranlar (bilerek kayar) */
const TOLERANCE = 2

const IDS = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay']
const best = Object.fromEntries(IDS.map((id, i) => [id, { timeMs: 60000 + i * 7000, deaths: i % 4, items: [true, i % 2 === 0, i % 3 === 0] }]))
const SAVE = { heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true }, character: 'uktun', seenStory: true, tutorial: false, unlocked: 16, best: { ...best, corum: { timeMs: 140000, deaths: 9, items: [true, true, true] } }, challenges: { 'corum-leblebi-2': 15200 }, ach: { firstCity: true }, stamps: { istanbul: true }, charms: { istanbul: true, bursa: true }, bosses: { istanbul: true, edirne: true, kocaeli: true, bursa: true }, skippedName: true, mapVersion: 8, migrated: true, accountVersion: 2, stats: { runs: 40, deaths: 120, jumps: 3000, dashes: 500, stomps: 40, playMs: 5400000 } }
/** bütün şehirlerin kimlikleri (oyunun kendisinden): final ve Ayna Yolu için hepsi bitmiş yolcu */
const LEVEL_IDS = JSON.parse(require('node:child_process').execSync(`npx tsx -e "import { LEVELS } from './game/levels'; console.log(JSON.stringify(LEVELS.map((l) => l.id)))"`, { encoding: 'utf8' }))
const ALL = { ...SAVE, unlocked: 99, best: Object.fromEntries(LEVEL_IDS.map((id, i) => [id, { timeMs: 60000 + i * 1000, deaths: 1, items: [true, true, true] }])), sawEnding: true }
/** Avrupa Defteri'nin bütün şehirleri bitmiş, hatıraları toplanmış, defter sonu görülmüş yolcu (kartpostal kazanılmış) */
const EU_IDS = JSON.parse(require('node:child_process').execSync(`npx tsx -e "import { EUROPE } from './game/levels'; console.log(JSON.stringify(EUROPE.map((l) => l.id)))"`, { encoding: 'utf8' }))
const EU_DONE = { ...SAVE, best: { ...SAVE.best, ...Object.fromEntries(EU_IDS.map((id, i) => [id, { timeMs: 90000 + i * 4000, deaths: 2, items: [true, true, true] }])) }, bookEndings: { avrupa: true }, heroSeen: { lina: true, teo: true, defne: true, ayaz: true, lale: true } }
const STORY = { ...SAVE, story: { 'Simitçi Hasan Amca': 31, 'İskele Görevlisi Selin': 19, 'Cazgır Şaban Dayı': 17, 'Sabuncu Müzeyyen Hanım': 23, 'Kozacı Feride Teyze': 31, 'Hayalî Sabri Usta': 16 } }
/** oyuncuyu ilk şehir insanının yanına götür */
const TO_NPC = "eval:(()=>{const w=window.__mk.world();const n=w.npcs[0];w.player.x=n.x+2;w.player.y=n.y+16-w.player.h;w.player.vx=0;w.player.vy=0})()"
const NEWS = { ...SAVE, best: { ...best, izmir: { ...best.izmir, v: 'eski' } }, seen: IDS.filter((id) => id !== 'kayseri') }

/** Görevler: bugünün iki görevi, bu haftanın sandığı ve ayın önceki günleri bitmiş yolcu (gün İstanbul saatiyle) */
const TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const shift = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const MONDAY = shift(TODAY, -((new Date(TODAY + 'T00:00:00Z').getUTCDay() + 6) % 7))
const GOREV = { ...SAVE, gorev: { day: TODAY, d: [2, 1, 40], week: MONDAY, w: [8, 3, 40, 5] }, odul: { [`g:${TODAY}`]: 3, [`g:${shift(TODAY, -1)}`]: 15, [`g:${shift(TODAY, -2)}`]: 15, [`h:${MONDAY}`]: 31, [`h:${shift(MONDAY, -7)}`]: 31, [`t:${shift(TODAY, -1)}`]: 1, [`t:${shift(TODAY, -2)}`]: 1 } }
/** Kum Saati: üç mücadele bitmiş (mod açık), bu haftanın rekoru olan yolcu; koşuda kum biter (süre bankayı aşar) */
const KUM = { ...SAVE, challenges: { 'corum-leblebi-2': 15200, 'sinop-kale-2': 12000, 'ordu-boztepe-2': 17000 } }
const TIME_UP = "eval:(()=>{const w=window.__mk.world();w.started=true;w.time=999})()"
const FINISH = "eval:(()=>{const w=window.__mk.world();w.started=true;w.time=73.4;w.deaths=2;if(w.pickups[0])w.pickups[0].taken=true;w.complete=true;w.events.push({type:'complete'})})()"
/** adım başına tıklama süresi; makine yüklüyken (paralel doğrulama) STEP_MS=15000 ile uzat */
const STEP_MS = Number(process.env.STEP_MS) || 4000
/** sayfanın saati (isteğe bağlı): tarih kapılı ekranları kapı açılmadan önce görmek için */
const NOW = process.env.NOW ? Date.parse(process.env.NOW) : 0
/** Bölge Kupası ayağı: koşan ayağı bitirir; kupa ekranı açıldıysa (bölgede beşten az ayak) bir şey yapmaz */
const KUPA_LEG = `eval:document.querySelector('.kupa-win')||${FINISH.slice(5)}`
// adım adı: düğmenin erişilebilir adının parçası; `^` ile başlayan ad yalnız baştan eşleşir ('^Yol Defteri': "Türkiye Defteri" kartına değil Yol Defteri'ne)
/** AUDIT_LANG=en: oyun İngilizce açılır, Türkçe yazılmış adım adları sözlükten çevrilir (parça ad: onu içeren bütün metinlerin karşılığı) */
const EN = process.env.AUDIT_LANG === 'en' ? JSON.parse(require('node:child_process').execSync(`npx tsx -e "import { UI_EN } from './lib/ui.en'; console.log(JSON.stringify(UI_EN))"`, { encoding: 'utf8', maxBuffer: 1 << 24 })) : null
// Sözlük dışında, kendi kaynağında çift dilli duran adlar: Mağaza sekmeleri, eşya türleri ve hazır kombinler aynı dosyalardan okunur
const EN_TAB = {}
if (EN) {
  const read = (f) => require('node:fs').readFileSync(f, 'utf8')
  for (const [, tr, en] of read('components/Shop.tsx').matchAll(/\['([^']+)', '([^']+)'\]/g)) EN_TAB[tr] = en
  for (const f of ['game/accessories.ts', 'game/looks.ts']) for (const [, tr, en] of read(f).matchAll(/\bname: '([^']+)', (?:nameEn|en): '([^']+)'/g)) EN_TAB[tr] ??= en
  // ekranda iki parçadan kurulan ya da erişilebilir adı farklı düğmeler
  Object.assign(EN, { 'Türkiye Defteri': `Türkiye ${EN.Defteri}`, Karakter: EN['Karakterini Seç'] })
}
/** `see:` ve `eval:` adımlarının içindeki tırnaklı oyun metni de çevrilir */
const enQuoted = (st) => (EN ? st.replace(/"([^"]+)"/g, (all, k) => (EN[k] ? `"${EN[k]}"` : all)) : st)
// çeviri düğmede simge (▶ ↻ ◉) ve {yer tutucu} olmadan aranır
const rx = (s) => s.replace(/^[^\p{L}\p{N}{]+/u, '').split(/\{\w+\}/).map((x) => x.replace(/[.*+?^$()[\]{}|\\]/g, '\\$&')).join('.*')
const enName = (n, tab) => {
  const head = n.startsWith('^')
  const key = head ? n.slice(1) : n
  if (EN_TAB[key] && (tab || !EN[key])) return new RegExp('^' + rx(EN_TAB[key]), 'i')
  const keys = Object.keys(EN)
  const same = keys.filter((k) => k === key || k.replace(/^[^\p{L}\p{N}]+/u, '') === key)
  const hits = (same.length ? same : keys.filter((k) => (head ? k.startsWith(key) : k.includes(key)))).map((k) => EN[k]).filter((v) => v.length < 60)
  return new RegExp(`${head ? '^' : ''}(${[...hits, key].map(rx).join('|')})`, 'i')
}
const enPose = (st) => (EN && EN[st]) || st
const nameOf = (st) => {
  const n = st.replace(/^tab:/, '').replace(/^[^\p{L}\p{N}^]+\s/u, '')
  if (EN) return enName(n, st.startsWith('tab:'))
  return n.startsWith('^') ? new RegExp('^' + n.slice(1).replace(/[.*+?()[\]{}|\\$]/g, '\\$&')) : n
}
/** ekran adı → [kayıt, adımlar]. Adım: düğme adı · tab:ad · key:Tuş · wait:ms · eval:js */
const SCREENS = {
  'ana-menu': [SAVE, []],
  'yeni-yolcu': [{ ...SAVE, heroSeen: {} }, []],
  'ana-menu-yeni': [null, []],
  // dolu kayıt, giriş yapmış yolcu, İngilizce: uzun etiketler ve büyük sayılarla alt şerit taşmasın
  'ana-menu-en': [{ ...ALL, stamps: Object.fromEntries(LEVEL_IDS.map((id) => [id, true])), charms: Object.fromEntries(LEVEL_IDS.map((id) => [id, true])), lang: 'en', player: { id: 'x', name: 'ahmet', token: 't' } }, []],
  'guncelleme-notu': [NEWS, []],
  sehirler: [SAVE, ['Türkiye Defteri']],
  defter: [SAVE, ['^Yol Defteri']],
  'defter-profil-yeni': [null, ['^Yol Defteri']],
  'defter-profil-tam': [{ ...ALL, best: { ...ALL.best, ...EU_DONE.best } }, ['^Yol Defteri']],
  'defter-sehirler': [SAVE, ['^Yol Defteri', 'tab:Şehirler']],
  'avrupa-defteri': [SAVE, ['Avrupa Defteri']],
  'amerika-defteri': [SAVE, ['Amerika Defteri']],
  'asya-defteri': [SAVE, ['Asya Defteri']],
  // defter sonu (yeniden izleme düğmesi sahne görülünce çıkar): harita sahnesi ve son sayfa (jenerik + kartpostal)
  'defter-sonu': [EU_DONE, ['Avrupa Defteri', 'Defter Sonunu İzle', 'wait:3600']],
  'defter-sonu-soz': [EU_DONE, ['Avrupa Defteri', 'Defter Sonunu İzle', 'Devam →', 'wait:1200']],
  'defter-sonu-jenerik': [EU_DONE, ['Avrupa Defteri', 'Defter Sonunu İzle', 'Devam →', 'Devam →', 'wait:1200']],
  karakter: [SAVE, ['Karakter']],
  modlar: [SAVE, ['Modlar']],
  'modlar-yeni-oyuncu': [null, ['Modlar']],
  'modlar-ara': [SAVE, ['Modlar', 'key:/', 'type:kangal']],
  // Kum Saati kutucuğu açık (üç mücadele bitmiş): arama onu bulur
  'modlar-kum': [KUM, ['Modlar', 'key:/', 'type:kum saati']],
  'modlar-ara-yok': [SAVE, ['Modlar', 'key:/', 'type:zzzz']],
  // çeşit sayfası: çok çeşitli kutucuk içeride açılır (Geri "← Modlar" olur); İngilizcede uzun adlar
  'modlar-sayfa': [SAVE, ['Modlar', 'Mücadeleler']],
  // kutucuğa data-tile ile basılır: "Boss Rush" adı "Sana Önerilen" şeridinde de geçer
  'modlar-sayfa-boss': [ALL, ['Modlar', "eval:document.querySelector('[data-tile=\"boss\"]').click()"]],
  'modlar-sayfa-en': [{ ...ALL, lang: 'en' }, ['Modes', 'Challenges']],
  'modlar-en': [{ ...ALL, lang: 'en' }, ['Modes']],
  'modlar-nasil': [SAVE, ['Modlar', 'Mücadeleler', 'Mücadeleler', 'wait:300']],
  // Bölge Kupası: bölge seçimi (her şehir bitmiş, yedi bölge açık), yarım yolcu (bazı bölgeler kapalı), İngilizce, ayaklar bitince kupa
  kupa: [ALL, ['Modlar', 'Bölge Kupası']],
  'kupa-yarim': [SAVE, ['Modlar', 'Bölge Kupası']],
  'kupa-en': [{ ...ALL, lang: 'en' }, ['Modes', 'Region Cup']],
  'kupa-sonu': [ALL, ['Modlar', 'Bölge Kupası', '▶ Kupaya Başla', ...Array.from({ length: 5 }, () => ['wait:900', KUPA_LEG]).flat(), 'wait:900']],
  'kural-sec': [SAVE, ['Modlar', 'Kurallı Koşu', 'Kurallı Koşu']],
  'duello-kur': [SAVE, ['Modlar', 'Düello']],
  'duello-sira': [SAVE, ['Modlar', 'Düello', 'Sırayla', 'Düelloyu Başlat']],
  // Yan Yana dokunmatikte kapalıdır: açık olduğu boyutlarda seçilir
  'duello-yan': [SAVE, ['Modlar', 'Düello', "eval:[...document.querySelectorAll('button:not([disabled])')].find((b) => /Yan Yana/.test(b.textContent))?.click()"]],
  skorlar: [SAVE, ['Skorlar']],
  'skorlar-sehir': [SAVE, ['Skorlar', 'tab:Şehirler']],
  // girişli yolcu: "Senin Sıran" şeridi, arkadaşlar sekmesi, yolcu araması
  'skorlar-ben': [{ ...SAVE, player: { id: '00000000-0000-4000-8000-000000000001', name: 'Deniz', token: 'x'.repeat(40) }, friends: ['ahmet', 'esra'] }, ['Skorlar', 'tab:Şehirler']],
  'skorlar-arkadaslar': [{ ...SAVE, player: { id: '00000000-0000-4000-8000-000000000001', name: 'Deniz', token: 'x'.repeat(40) }, friends: ['ahmet', 'esra'] }, ['Skorlar', 'tab:Arkadaşlar']],
  'skorlar-arkadas-yok': [{ ...SAVE, friends: [] }, ['Skorlar', 'tab:Arkadaşlar']],
  'skorlar-ara': [SAVE, ['Skorlar', 'tab:Şehirler', "eval:document.querySelector('.sb-search input').focus()", 'type:Del', 'wait:600']],
  // yolcu ayrıntısı: satıra basınca açılan çekmece (profil örnek veriyle)
  'skorlar-yolcu': [{ ...SAVE, player: { id: '00000000-0000-4000-8000-000000000001', name: 'Deniz', token: 'x'.repeat(40) }, friends: ['ahmet'] }, ['Skorlar', 'tab:Şehirler', "eval:document.querySelectorAll('.sb-click')[3]?.click()", 'wait:600']],
  'skorlar-gunluk': [SAVE, ['Skorlar', 'tab:Günlük']],
  'skorlar-speedrun': [SAVE, ['Skorlar', 'tab:Speedrun']],
  'skorlar-modlar': [SAVE, ['Skorlar', 'tab:Modlar']],
  'skorlar-boss-rush': [SAVE, ['Skorlar', 'tab:Modlar', 'Boss Rush']],
  'coop-kur': [SAVE, ['Modlar', 'Co-op']],
  'coop-boss': [SAVE, ['Modlar', 'Co-op', 'tab:Boss Kapışması']],
  'coop-parkur': [SAVE, ['Modlar', 'Co-op', 'tab:Parkur']],
  kovalamaca: [SAVE, ['Modlar', 'Sinir Bozucu', 'Kovalamaca']],
  'gezgin-turu': [SAVE, ['Modlar', 'Keşfet', 'Gezgin Turu']],
  // Parkur Zinciri: Usta açık, Efsane kilitli; üç Usta bitmiş (Efsane açık); can bitince "Zincir Koptu"
  zincir: [ALL, ['Modlar', 'Mücadeleler', 'Parkur Zinciri']],
  'zincir-efsane': [{ ...ALL, challenges: { 'usta-anahtar-cezaevi': 30000, 'usta-sandik-ferhat': 40000, 'usta-zindan-ishakpasa': 50000 }, chains: { usta: { ms: 312400, lives: 3, n: 10 } } }, ['Modlar', 'Mücadeleler', 'Parkur Zinciri']],
  'zincir-koptu': [ALL, ['Modlar', 'Mücadeleler', 'Parkur Zinciri', '▶ Zinciri Başlat', 'wait:900', "eval:(()=>{const w=window.__mk.world();for(let i=0;i<5;i++)w.events.push({type:'death'})})()", 'wait:900']],
  'sakin-gezi': [SAVE, ['Modlar', 'Keşfet', 'Sakin Gezi']],
  'hikaye-kur': [STORY, ['Modlar', 'Keşfet', 'Hikâye Gezisi']],
  'hikaye-konus': [STORY, ['Modlar', 'Keşfet', 'Hikâye Gezisi', '▶ Geziye Başla', 'wait:900', TO_NPC, 'wait:500', 'key:e', 'wait:2600']],
  'hikaye-tanisma': [null, ['Modlar', 'Keşfet', 'Hikâye Gezisi', '▶ Geziye Başla', 'wait:900', TO_NPC, 'wait:500', 'key:e', 'wait:2600', 'key:1', 'wait:2800']],
  'hikaye-defter': [STORY, ['^Yol Defteri', 'tab:Tanıştık']],
  'hikaye-defter-bos': [null, ['^Yol Defteri', 'tab:Tanıştık']],
  'sinir-bozucu': [SAVE, ['Modlar', 'Sinir Bozucu', 'Sinir Bozucu']],
  // Çarkıfelek: çark, çevrilmiş sonuç (dönüş biter), çarkın koşusu bitince bölüm sonu
  cark: [SAVE, ['Modlar', 'Kurallı Koşu', 'Çarkıfelek']],
  'cark-sonuc': [SAVE, ['Modlar', 'Kurallı Koşu', 'Çarkıfelek', '↻ Çarkı Çevir', 'wait:3000']],
  'cark-bitis': [SAVE, ['Modlar', 'Kurallı Koşu', 'Çarkıfelek', '↻ Çarkı Çevir', 'wait:3000', '▶ Koşuya Başla', 'wait:600', FINISH, 'wait:900']],
  // Defter Bilmecesi: giriş, yanıtlanmış soru (bilgi kartı açık), kilitli (üç şehir)
  bilmece: [SAVE, ['Modlar', 'Keşfet', 'Defter Bilmecesi']],
  'bilmece-soru': [SAVE, ['Modlar', 'Keşfet', 'Defter Bilmecesi', '▶ Başla', 'wait:300', 'key:1', 'wait:500']],
  'bilmece-en': [{ ...SAVE, lang: 'en' }, ['Modes', 'Explore', 'Notebook Quiz', '▶ Start', 'wait:300', 'key:2', 'wait:500']],
  ayarlar: [SAVE, ['Ayarlar']],
  hakkinda: [SAVE, ['Hakkında']],
  'hakkinda-yolcular': [SAVE, ['Hakkında', 'tab:Yolcular']],
  'hakkinda-rota': [SAVE, ['Hakkında', 'tab:Rota']],
  'hakkinda-sozluk': [SAVE, ['Hakkında', 'tab:Sözlük']],
  'hakkinda-kunye': [SAVE, ['Hakkında', 'tab:Künye']],
  'ayarlar-kolay': [SAVE, ['Ayarlar', 'opt:tab:Kolaylıklar']],
  'ayarlar-renk-korlugu': [{ ...SAVE, colorBlind: 'kirmizi-yesil' }, ['Ayarlar']],
  'ayarlar-tuslar': [SAVE, ['Ayarlar', 'opt:tab:Kontroller']],
  'foto-kipi': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', 'key:Escape', 'Fotoğraf Kipi', 'wait:300']],
  hesap: [SAVE, ['Giriş Yap', 'see:input[autocomplete=current-password]']],
  'hesap-uyelik': [SAVE, ['Giriş Yap', 'tab:Üye Ol', 'see:input[autocomplete=new-password]']],
  'hesap-en': [{ ...SAVE, lang: 'en' }, ['Log In', 'see:input[autocomplete=current-password]']],
  'sehir-karti': [SAVE, ['Devam Et']],
  // şehir kartının skor paneli: liste, açılmış satır (oyuncu girişli: kendi satırı vurgulu, arkadaş yıldızı)
  'sehir-skorlar': [SAVE, ['Devam Et', 'wait:300', "eval:[...document.querySelectorAll('button')].find((b) => b.textContent.includes('🏆') && b.offsetParent)?.click()", 'wait:400']],
  'sehir-skorlar-detay': [{ ...SAVE, player: { id: '00000000-0000-4000-8000-000000000001', name: 'Deniz', token: 'x'.repeat(40) }, friends: ['ahmet'] }, ['Devam Et', 'wait:300', "eval:[...document.querySelectorAll('button')].find((b) => b.textContent.includes('🏆') && b.offsetParent)?.click()", 'wait:400', "eval:document.querySelectorAll('[data-row]')[4]?.click()", 'wait:300']],
  mola: [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', 'key:ArrowRight', 'wait:400', 'key:Escape']],
  'mola-onay': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', 'eval:window.__mk.world().started = true', 'wait:500', 'key:Escape', 'wait:300', 'key:m', 'see:[role=alertdialog]']],
  'mola-sayim': [{ ...SAVE, countdown: true }, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', 'eval:window.__mk.world().started = true', 'wait:500', 'key:Escape', 'wait:300', 'key:Escape', 'see:.count-pop']],
  'mola-mod': [SAVE, ['Modlar', '▶ Oyna', 'wait:600', 'key:Enter', 'wait:600', 'key:ArrowRight', 'wait:400', 'key:Escape', 'wait:300']],
  // Rahat Mod açık: altında "Oyun Hızı" seçenekleri çıkar (1 Aralık 2026: dar sütunda panelden taşıyordu)
  'mola-rahat': [{ ...SAVE, relaxed: true }, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', 'key:ArrowRight', 'wait:400', 'key:Escape', 'wait:300', 'opt:⚙ Ayarlar']],
  'ayarlar-rahat': [{ ...SAVE, relaxed: true }, ['Ayarlar']],
  'mola-tuslar': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', 'key:ArrowRight', 'wait:400', 'key:Escape', 'wait:300', 'opt:⚙ Ayarlar', 'Tuşları Değiştir']],
  'bolum-sonu': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', FINISH, 'wait:900']],
  // girişli yolcu (skor gönderildi, sıra yazısı) ve Paylaş sekmesi (kartpostal + düğmeler)
  'bolum-sonu-giris': [{ ...SAVE, player: { id: '00000000-0000-4000-8000-000000000001', name: 'Deniz', token: 'x'.repeat(40) } }, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', FINISH, 'wait:1600']],
  'bolum-sonu-defter': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', FINISH.replace('w.pickups[0].taken=true', 'w.pickups.forEach((o)=>(o.taken=true)),w.stampTaken=w.charmTaken=true'), 'wait:900', 'opt:tab:Defter', 'wait:300']],
  // her şey toplanmış koşu: ödül çipleri, %100 çipi ve puan kutuları birlikte
  'bolum-sonu-tam': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', FINISH.replace('w.pickups[0].taken=true', 'w.pickups.forEach((o)=>(o.taken=true)),w.stampTaken=w.charmTaken=true'), 'wait:1200']],
  'bolum-sonu-paylas': [SAVE, ['Devam Et', 'wait:300', 'key:Enter', 'wait:600', FINISH, 'wait:900', 'tab:Paylaş']],
  'gunluk-sonu': [SAVE, ['Modlar', '▶ Oyna', 'wait:600', FINISH, 'wait:900']],
  'yetenek-parkurlari': [SAVE, ['Modlar', 'Mücadeleler', 'Yetenek Parkurları']],
  'mucadeleler-kesit': [SAVE, ['Modlar', 'Mücadeleler', 'Mücadeleler', 'tab:Kesitler']],
  'mucadele-sonu-siradaki': [ALL, ['Modlar', 'Mücadeleler', 'Yetenek Parkurları', 'eval:document.querySelector(".pixel-btn.primary").click()', 'wait:900', FINISH, 'wait:900']],
  'mucadele-sonu': [SAVE, ['Modlar', 'Mücadeleler', 'Mücadeleler', 'tab:Kesitler', 'Madalyaya Yakın', '▶ Yeniden Oyna', 'wait:600', FINISH, 'wait:900']],
  'defter-basarim': [SAVE, ['^Yol Defteri', 'tab:Başarımlar']],
  'defter-album': [SAVE, ['^Yol Defteri', 'tab:Albüm']],
  turnuva: [SAVE, ['Modlar', 'Turnuvaya Gir']],
  // Günün Çeşitleri (21 Aralık 2026'dan): NOW=2026-12-23T12:00:00+03:00 ile koş. `cesitler-sonu` ilk kart (parkur), Hasat bitişi: beşinci kartın (Hasat) Oyna düğmesi
  cesitler: [SAVE, ['Modlar', 'Günün Çeşitleri']],
  'cesitler-en': [{ ...SAVE, lang: 'en' }, ['Modes', 'Daily Variants']],
  'turnuva-en': [{ ...SAVE, lang: 'en' }, ['Modes', 'Enter the Tournament']],
  // locked before DAILY_PLUS_FROM (2026-12-21): run with NOW=2026-12-22 until then
  'cesitler-sonu': [SAVE, ['Modlar', 'Günün Çeşitleri', '▶ Oyna', 'wait:600', FINISH, 'wait:900']],
  'cesitler-hasat-sonu': [SAVE, ['Modlar', 'Günün Çeşitleri', "eval:[...document.querySelectorAll('section.mode-tile')][4].querySelectorAll('button')[1].click()", 'wait:600', FINISH, 'wait:900']],
  'cesitler-parkur': [SAVE, ['Modlar', 'Günün Çeşitleri', '▶ Oyna', 'wait:1200']],
  'skorlar-cesit': [SAVE, ['Skorlar', 'tab:Günlük', 'Hasat']],
  'turnuva-sonu': [SAVE, ['Modlar', 'Turnuvaya Gir', '▶ Oyna', 'wait:600', FINISH, 'wait:900']],
  // Görevler (günlük + haftalık + sandık + Sezon Yolu), Haftanın Etkinliği, Günün Vitrini, ödül atkıları, Sezon ve Etkinlik sıralamaları
  gorevler: [GOREV, ['Modlar', 'Görevler']],
  'gorevler-yeni': [null, ['Modlar', 'Görevler']],
  'gorevler-en': [{ ...GOREV, lang: 'en' }, ['Modes', 'Quests']],
  // Haftanın Şehri kartı (telefonda kaydırma alanının aşağısında): görünür yere kaydırılır
  'gorevler-haftasehir': [{ ...GOREV, odul: { ...GOREV.odul, [`s:${MONDAY}`]: 1 } }, ['Modlar', 'Görevler', "eval:document.querySelector('[data-haftasehir]')?.scrollIntoView({ block: 'center' })"]],
  etkinlik: [SAVE, ['Modlar', 'Haftanın Etkinliği']],
  'etkinlik-sonu': [SAVE, ['Modlar', 'Haftanın Etkinliği', '▶ Oyna', 'wait:600', FINISH, 'wait:900']],
  'dukkan-vitrin': [GOREV, ['Mağaza', 'tab:Vitrin']],
  'dukkan-atki-odul': [GOREV, ['Mağaza', 'tab:Kılık', 'tab:Atkı']],
  'skorlar-sezon': [SAVE, ['Skorlar', 'tab:Günlük', 'Sezon']],
  'skorlar-etkinlik': [SAVE, ['Skorlar', 'tab:Modlar', 'Etkinlik']],
  'skorlar-haftasehir': [SAVE, ['Skorlar', 'tab:Günlük', 'Haftanın Şehri']],
  'skorlar-gezgin': [SAVE, ['Skorlar', 'tab:Günlük', 'Ayın Gezgini']],
  // Kum Saati: kurulum (haftanın kesitleri + sıralama), bir kesit bitip kum bitince sonuç, İngilizce, Skor Tablosu sekmesi
  kumsaati: [KUM, ['Modlar', 'Mücadeleler', 'Kum Saati']],
  'kumsaati-en': [{ ...KUM, lang: 'en' }, ['Modes', 'Challenges', 'Hourglass']],
  'kumsaati-sonu': [KUM, ['Modlar', 'Mücadeleler', 'Kum Saati', '▶ Kum Saatini Çevir', 'wait:900', FINISH, 'wait:900', TIME_UP, 'wait:900']],
  'kumsaati-sonu-en': [{ ...KUM, lang: 'en' }, ['Modes', 'Challenges', 'Hourglass', '▶ Turn the Hourglass', 'wait:900', FINISH, 'wait:900', TIME_UP, 'wait:900']],
  'skorlar-kumsaati': [SAVE, ['Skorlar', 'tab:Modlar', 'Kum Saati']],
  dukkan: [SAVE, ['Mağaza']],
  'dukkan-dolap': [SAVE, ['Mağaza', 'tab:Dolabım']],
  'dukkan-bas': [SAVE, ['Mağaza', 'tab:Kılık', 'tab:Baş']],
  'dukkan-sac': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Saç']],
  'dukkan-ten': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Ten ve Göz']],
  // Renkler: üst + alt renk yan yana, hazır kombinler; Özel Renk kutucuğu açar seçiciyi (kilit kapalı: deneme parasız)
  'dukkan-renkler': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Renkler']],
  'dukkan-ozel-renk': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Renkler', 'Özel Renk']],
  'dukkan-hazir-kombin': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Renkler', 'Lacivert & Bej', 'wait:300']],
  // arama: Türkçe büyük harf ve aksan duyarsız
  'dukkan-arama': [SAVE, ['Mağaza', 'opt:Mağazada Ara', "eval:(()=>{const i=document.querySelector('input[aria-label=\"Mağazada Ara\"]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,'LACİVERT');i.dispatchEvent(new Event('input',{bubbles:true}))})()", 'wait:400']],
  'dukkan-onsonra': [SAVE, ['Mağaza', 'tab:Kılık', 'tab:Baş', 'eval:[...document.querySelectorAll(\'[role=tabpanel] button[aria-pressed]\')][2]?.click()', 'Karşılaştır', 'wait:300']],
  // önizleme pozları: Dash, Duvar, Selam (masaüstünde pozlar düğme grubunda; telefonda tek düğme sırayla döner)
  'dukkan-poz-dash': [SAVE, ['Mağaza', 'Dash', 'wait:500']],
  'dukkan-poz-duvar': [SAVE, ['Mağaza', 'Duvar', 'wait:500']],
  'dukkan-poz-selam': [SAVE, ['Mağaza', 'Selam', 'wait:500']],
  // yalnız yatay telefonda (SIZE=yatay) alt sekmeler açılır seçicide: menüyü aç; diğer boyutlarda şerit görünür
  'dukkan-sekme-menu': [SAVE, ['Mağaza', 'tab:Görünüm', 'opt:^Saç', 'wait:300']],
  'dukkan-ifade': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:İfade']],
  'dukkan-durus': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Duruş']],
  'dukkan-dans': [SAVE, ['Mağaza', 'tab:Görünüm', 'tab:Dans', 'wait:900']],
  'dukkan-atki': [SAVE, ['Mağaza', 'tab:Kılık', 'tab:Atkı']],
  // Yılbaşı (20 Aralık - 6 Ocak): kar ve sıcak ışık, Öne Çıkan'ın en üstünde; NOW=2026-12-23T12:00:00+03:00 ile koş
  'dukkan-yilbasi': [SAVE, ['Mağaza', 'tab:Yılbaşı', 'wait:500']],
  'dukkan-yilbasi-en': [{ ...SAVE, lang: 'en' }, ['Shop', 'tab:New Year', 'wait:500']],
  // ilk açılış rehberi (3 adım; yalnız bu senaryoda gösterilir)
  'dukkan-rehber': [SAVE, ['Mağaza', 'wait:300', 'Sonraki', 'wait:200']],
  'dukkan-renkler-en': [{ ...SAVE, lang: 'en' }, ['Shop', 'tab:Look', 'tab:Colours']],
  'ayna-yolu': [ALL, ['Modlar', 'Speedrun', 'Ayna Yolu']],
  mucadeleler: [ALL, ['Modlar', 'Mücadeleler', 'Mücadeleler']],
  'ofke-parkurlari': [ALL, ['Modlar', 'Sinir Bozucu', 'Öfke Parkurları']],
  'kacis-odalari': [ALL, ['Modlar', 'Mücadeleler', 'Kaçış Odaları']],
  topluluk: [ALL, ['Modlar', 'Atölye', 'Topluluk Haritaları', 'wait:800']],
  // final ilk kez: Bayburt'u bitiren, finali henüz görmemiş yolcu (görmüş olan Bayburt'tan sonra Rize'ye geçer)
  final: [{ ...ALL, sawEnding: false }, ['Devam Et', 'Başla', 'wait:600', FINISH, '▶ Defteri Kapat', 'see:h2:has-text("Bütün Yol, Bir Bakışta")', 'wait:600'], '?sehir=bayburt'],
  'yaris-daveti': [SAVE, [], '?yaris=konya~ahmet'],
}

/** yolcu ayrıntısının örnek profili (GET /api/players/profile) */
const PROFILE = (name) => ({ name, since: '2026-09-14T10:00:00.000Z', hero: 'memo', kit: { head: 'yok', face: 'yok', back: 'yok' }, scarf: 'erguvan', title: 'Yolcu', cities: Object.fromEntries(LEVEL_IDS.slice(0, 31).map((id, i) => [id, { id, timeMs: 60000 + i * 1300, deaths: i % 4, items: 3 - (i % 3), plays: 2, rank: 1 + ((i * 7) % 30), medal: ['altin', 'gumus', 'bronz', null][i % 4], full: i % 4 === 0, stamp: true, charm: i % 2 === 0, boss: true }])), earned: ['firstCity'], pins: ['firstCity'], totals: { keeps: 70, stamps: 31, charms: 16, bosses: 31, golds: 8, seals: 2 }, trioDays: 3, streak: 2, podium: {}, recent: [], runs: 90, playMs: 9000000 })
const rows = () => ['uzan', 'GökçeKuş', 'ahmet', 'esra', 'Deniz', 'Kaan', 'Elif Su', 'Mert', 'Zeynep', 'Baran', 'Ada'].map((name, i) => ({ name, timeMs: 52000 + i * 4300, deaths: i % 7, items: 3 - (i % 3), minDeaths: i % 5, maxItems: 3, plays: 1 + (i % 6), cities: 28 - i * 2, keeps: 84 - i * 6, stamps: 28 - i * 2, charms: 20 - i, bosses: 28 - i * 2, found: 132 - i * 9, n: 14 - i, rank: i + 1, total: 11, me: name === 'Deniz', hero: i % 2 ? 'memo' : 'uktun' }))

;(async () => {
  const [part, parts] = (process.env.SHARD || '1/1').split('/').map(Number)
  if (!Number.isInteger(parts) || !Number.isInteger(part) || part < 1 || part > parts) throw new Error('SHARD=1/3')
  const screens = Object.entries(SCREENS).filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').some((key) => key.startsWith('=') ? n === key.slice(1) : n.includes(key))).filter((_, i) => i % parts === part - 1)
  if (!screens.length) throw new Error('Bu seçimde ekran yok.')
  const browser = await chromium.launch()
  const bad = []
  // SIZE=orta,dikey: yalnız bu boyutlar (uzun koşuyu bölmek için)
  const sizes = Object.entries(SIZES).filter(([n]) => !process.env.SIZE || process.env.SIZE.split(',').includes(n))
  if (!sizes.length) throw new Error('Geçerli ekran boyutu seçilmeli.')
  const reflow = process.env.REFLOW === '1'
  for (const group of reflow ? [sizes] : sizes.map((size) => [size])) {
    const [, [w, h]] = group[0]
    for (const [name, [save, steps, query]] of screens) {
      const ctx = await browser.newContext({ locale: process.env.AUDIT_LANG === 'en' ? 'en-US' : 'tr-TR', viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.SCALE) || 1, hasTouch: w < 1000 && h < 700 })
      // her modun "nasıl oynanır" kartı görülmüş sayılır (yalnız kartın kendi ekranı hariç): menü adımları kartta takılmasın
      if (name !== 'modlar-nasil') await ctx.addInitScript(() => localStorage.setItem('seksek:modeIntro', JSON.stringify(['rules', 'plus', 'challenges', 'powers', 'mirror', 'tour', 'rush', 'tower', 'chase', 'rage', 'rageCourses', 'chain', 'rooms', 'editor', 'community', 'duel', 'coop', 'gezgin', 'calm', 'story', 'cark', 'quiz', 'event', 'kumsaati', 'kupa', 'rushKabus', 'rushCifte', 'aynaTour', 'daily', 'trio', 'tournament'])))
      // geliştirme rozeti sol alttaki düğmeyi örter ve tıklamayı yutar
      await ctx.addInitScript(() => addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>nextjs-portal{display:none!important}</style>')))
      if (name !== 'dukkan-rehber') await ctx.addInitScript(() => localStorage.setItem('seksek:shopGuide', '1'))
      if (save) await ctx.addInitScript((s) => localStorage.setItem('seksek:v1', JSON.stringify(s)), EN ? { ...save, lang: 'en' } : save)
      // NOW=2026-12-23T12:00:00+03:00: sayfanın saati o ana kaydırılır (tarih kapılı ekranlar: Turnuva 2.0, net Günlük)
      if (NOW) await ctx.addInitScript((target) => {
        const R = Date
        const off = target - R.now()
        globalThis.Date = class extends R {
          constructor(...a) { super(...(a.length ? a : [R.now() + off])) }
          static now() { return R.now() + off }
        }
      }, NOW)
      const page = await ctx.newPage()
      const cdp = await ctx.newCDPSession(page)
      const inset = async (size) => {
        const s = SAFE[size] ?? { top: 0, left: 0, right: 0, bottom: 0 }
        await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { ...s, topMax: s.top, leftMax: s.left, rightMax: s.right, bottomMax: s.bottom } })
      }
      await inset(group[0][0])
      await page.route('**/api/scores**', (r) => (r.request().method() === 'POST' ? r.fulfill({ json: { ok: true, first: true, improved: true, better: { time: true, deaths: true, items: true }, bestMs: 73400, rank: 3, total: 11 } }) : r.fulfill({ json: { scores: rows(), total: 11 } })))
      await page.route('**/api/players/**', (r) => r.fulfill({ status: 401, json: {} }))
      await page.route('**/api/players/profile**', (r) => r.fulfill({ json: { profile: PROFILE(new URL(r.request().url()).searchParams.get('name') || 'x') } }))
      let stepNote = ''
      let at = ''
      let error = ''
      page.on('pageerror', (e) => { error = e.message.slice(0, 120) })
      try {
        // ?debug güncelleme notunu susturur; notun kendisi ölçülürken parametresiz açılır
        await page.goto(`http://localhost:${PORT}/${name === 'guncelleme-notu' ? '' : `?debug${query ? `&${query.slice(1)}` : ''}`}`, { waitUntil: reflow ? 'domcontentloaded' : 'networkidle' })
        if (name !== 'guncelleme-notu') await page.waitForFunction(() => !!window.__mk?.world(), undefined, { timeout: 30000 })
        await page.locator('.game-root button:visible').first().waitFor({ timeout: 20000 })
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(reflow ? 350 : 500)
        for (const st of steps) {
          at = st
          if (st.startsWith('key:')) await page.keyboard.press(st.slice(4))
          else if (st.startsWith('see:')) await page.locator(enQuoted(st.slice(4))).first().waitFor({ state: 'visible', timeout: STEP_MS })
          else if (st.startsWith('type:')) await page.keyboard.type(st.slice(5))
          else if (st.startsWith('wait:')) await page.waitForTimeout(Number(st.slice(5)))
          else if (st.startsWith('eval:')) await page.evaluate(enQuoted(st.slice(5)))
          // opt: yalnız bazı boyutlarda olan adım (ör. geniş ekranda sekme yok, iki sütun yan yana): yoksa geçilir
          else if (st.startsWith('opt:')) {
            const s2 = st.slice(4)
            const loc = page.getByRole(s2.startsWith('tab:') ? 'tab' : 'button', { name: nameOf(s2) }).first()
            if (await loc.isVisible()) await loc.click({ timeout: STEP_MS })
          } else {
            const loc = page.getByRole(st.startsWith('tab:') ? 'tab' : 'button', { name: nameOf(st) }).first()
            // compact shop: sub-tabs sit behind a "▾" menu and the preview poses behind one cycling button
            if (!(await loc.isVisible().catch(() => false))) {
              const menu = page.locator('button[aria-haspopup="true"][aria-expanded="false"]:visible').first()
              const cycle = page.locator(`button[title="${EN ? 'Preview Pose' : 'Önizleme Pozu'}"]:visible`).first()
              if (await menu.isVisible().catch(() => false)) {
                await menu.click({ timeout: STEP_MS })
                const item = page.getByRole('button', { name: nameOf(st) }).first()
                if (await item.isVisible().catch(() => false)) { await item.click({ timeout: STEP_MS }); await page.waitForTimeout(reflow ? 180 : 350); continue }
                await page.keyboard.press('Escape')
              }
              if (await cycle.isVisible().catch(() => false)) {
                for (let k = 0; k < 8 && (await cycle.textContent())?.trim() !== enPose(st); k++) await cycle.click({ timeout: STEP_MS })
                if ((await cycle.textContent())?.trim() === enPose(st)) { await page.waitForTimeout(reflow ? 180 : 350); continue }
              }
            }
            await loc.click({ timeout: STEP_MS })
          }
          await page.waitForTimeout(reflow ? 180 : 350)
        }
        await page.waitForTimeout(400)
      } catch (e) {
        stepNote = ` (adım tamamlanamadı: ${at.slice(0, 40)} · ${String(e.message).split('\n')[0].slice(0, 60)})`
      }
      for (const [size, [width, height]] of group) {
        let note = stepNote
        if (width !== w || height !== h) {
          await page.setViewportSize({ width, height })
          await inset(size)
          await page.waitForTimeout(200)
        }
        if (error) note += ` (sayfa hatası: ${error})`
        // sayfa düzeyinde kayma: Overlay kabı ya da gövde
        const over = await page.evaluate(() => {
          const els = [...document.querySelectorAll('.overlay-scroll.absolute, [role="dialog"]')]
          // bölüm sonunun koşu kartı liste değildir: kart içinde kaydırma gerekiyorsa taşma sayılır (Tiflis, elle oynandı: Defter kesikti)
          const cards = [...document.querySelectorAll('section.lc-card.overlay-scroll')].filter((e) => e.clientHeight)
          const o = Math.max(0, ...els.map((e) => e.scrollHeight - e.clientHeight), ...cards.map((e) => e.scrollHeight - e.clientHeight), document.documentElement.scrollWidth - window.innerWidth)
          return o
        })
        // panelin kenarından yatayda taşan öğe (rozet, dil düğmesi, uzun yazı): kayan ya da kırpan bir kabın içindekiler sayılmaz
        const spill = await page.evaluate(() => {
          const bad = []
          for (const panel of document.querySelectorAll('.pixel-panel')) {
            const pr = panel.getBoundingClientRect()
            if (!pr.width) continue
            for (const el of panel.querySelectorAll('button, a, input, select, .mode-badge, h1, h2, h3, p')) {
              const r = el.getBoundingClientRect()
              if (!r.width || !r.height) continue
              let clipped = false
              for (let a = el.parentElement; a && a !== panel; a = a.parentElement) {
                const cs = getComputedStyle(a)
                // kendisi de panelden taşan bir kap kırpmış sayılmaz
                if ((cs.overflowX !== 'visible' || cs.overflowY !== 'visible') && a.getBoundingClientRect().right <= pr.right + 2) { clipped = true; break }
              }
              if (clipped) continue
              if (r.right > pr.right + 2 || r.left < pr.left - 2) bad.push((el.textContent || el.tagName).trim().slice(0, 24))
            }
          }
          // dikey kayan alanın içi eninden geniş: sağdaki kart kesilir (yatay kayması istenen şeritlerin boyu taşmaz)
          for (const el of document.querySelectorAll('.pixel-panel, .pixel-panel *')) {
            if (el.clientHeight < 120 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue
            if (el.scrollHeight > el.clientHeight + 2 && el.scrollWidth > el.clientWidth + 3) bad.push(`yana kayan: ${(el.textContent || '').trim().slice(0, 20)}`)
          }
          // yana kaymayan alanın kenarında kesilen düğme: sütun kabına sığmamış (sayfa kaymadığı için taşma ölçüsünde görünmez)
          for (const box of document.querySelectorAll('.pixel-panel .overlay-scroll, .pixel-panel.overlay-scroll')) {
            const b = box.getBoundingClientRect()
            if (box.clientHeight < 80 || getComputedStyle(box).overflowX !== 'hidden') continue
            const cut = [...box.querySelectorAll('button, a, input')].find((el) => {
              const r = el.getBoundingClientRect()
              return r.width > 24 && r.left < b.right - 12 && r.right > b.right + 6 && el.closest('.overlay-scroll') !== null
            })
            if (cut) bad.push(`sağı kesik: ${(cut.textContent || cut.tagName).trim().slice(0, 20)}`)
          }
          // ezilen kutu: içi kendinden uzun, taşan yazı alttaki kutunun üstüne biner
          for (const el of document.querySelectorAll('.pixel-panel .mode-tile')) {
            if (el.clientHeight && getComputedStyle(el).overflowY === 'visible' && el.scrollHeight > el.clientHeight + 4) bad.push(`ezik: ${(el.textContent || '').trim().slice(0, 20)}`)
          }
          // kabına sığmayan şehir listesi alttaki düğmenin altına girer
          for (const el of document.querySelectorAll('.pixel-panel [role="listbox"]')) {
            if (el.clientHeight && el.getBoundingClientRect().bottom > el.parentElement.getBoundingClientRect().bottom + 2) bad.push('liste kabından taşıyor')
          }
          // panel ve yanına iliştirilen fotoğraf ekranın yan kenarından taşmaz
          for (const el of document.querySelectorAll('.pixel-panel, .polaroid')) {
            const r = el.getBoundingClientRect()
            if (r.width && getComputedStyle(el).visibility !== 'hidden' && (r.left < -2 || r.right > innerWidth + 2)) bad.push(`ekrandan: ${el.className.split(' ')[0]}`)
          }
          return bad
        })
        if (spill.length) note += ` (panelden taşan: ${spill.slice(0, 3).join(' | ')})`
        // çentiğin ya da ana ekran çubuğunun altında kalan düğme (kayan listenin görünmeyen satırları sayılmaz)
        const under = SAFE[size] ? await page.evaluate((s) => {
          const out = []
          for (const el of document.querySelectorAll('.game-root button, .game-root a, .game-root input, .game-root select, [role="dialog"] button')) {
            // kayan listenin kırptığı satırın yalnız görünen parçası sayılır
            const b = el.getBoundingClientRect()
            const r = { left: b.left, right: b.right, top: b.top, bottom: b.bottom }
            for (let a = el.parentElement; a; a = a.parentElement) {
              if (getComputedStyle(a).overflowY === 'visible') continue
              const c = a.getBoundingClientRect()
              r.left = Math.max(r.left, c.left); r.right = Math.min(r.right, c.right); r.top = Math.max(r.top, c.top); r.bottom = Math.min(r.bottom, c.bottom)
            }
            r.width = r.right - r.left
            r.height = r.bottom - r.top
            if (r.width < 2 || r.height < 2 || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
            const cx = r.left + r.width / 2
            const cy = r.top + r.height / 2
            if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight || !el.contains(document.elementFromPoint(cx, cy))) continue
            if (r.left < s.left - 1 || r.right > innerWidth - s.right + 1 || r.top < s.top - 1 || r.bottom > innerHeight - s.bottom + 1) out.push((el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 24))
          }
          return out
        }, SAFE[size]) : []
        if (under.length) note += ` (çentik ya da alt çubuk altında: ${under.slice(0, 4).join(' | ')})`
        // üç noktayla kesilen yazı (truncate / line-clamp): hata sayılmaz ama listelenir; yer varken kesilen ad olmamalı
        // (5 Aralık 2026, kullanıcı: "hiçbir şey 3 noktayla bölünmesin, yanında boşluk varsa"). Yatay kayan şeritler sayılmaz.
        const cut = await page.evaluate(() => {
          const out = []
          for (const el of document.querySelectorAll('.pixel-panel *')) {
            const cs = getComputedStyle(el)
            const one = cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1
            const many = cs.webkitLineClamp !== 'none' && cs.webkitLineClamp !== '' && el.scrollHeight > el.clientHeight + 2
            if (!one && !many) continue
            if (!el.getClientRects().length) continue
            let strip = false
            for (let a = el.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX === 'auto' || getComputedStyle(a).overflowX === 'scroll') { strip = true; break }
            if (!strip) out.push((el.textContent || '').trim().slice(0, 28))
          }
          return out
        })
        // altın düğme komşusuyla iç içe durmaz: odak halkası 6 px'tir, arada en az 8 px kalır (26 Aralık 2026, kullanıcı: "Başla
        // butonuyla üstteki seçenekler çok iç içe giriyor"). Hata sayılmaz, listelenir.
        const tight = await page.evaluate(() => {
          const seen = (el) => {
            const r = el.getBoundingClientRect()
            return r.width > 8 && r.height > 8 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
          }
          const all = [...document.querySelectorAll('button, a, input, select, summary')].filter(seen)
          const out = []
          for (const el of all.filter((e) => e.matches('.pixel-btn.primary'))) {
            const r = el.getBoundingClientRect()
            for (const o of all) {
              if (o === el || o.contains(el) || el.contains(o)) continue
              const q = o.getBoundingClientRect()
              const dx = Math.max(q.left - r.right, r.left - q.right)
              const dy = Math.max(q.top - r.bottom, r.top - q.bottom)
              const gap = Math.max(dx, dy)
              if (gap > -2 && gap < 7.5) out.push(`${(el.textContent || '').trim().slice(0, 16)} ↔ ${(o.getAttribute('aria-label') || o.textContent || '').trim().slice(0, 16)} ${Math.round(gap)}px`)
            }
          }
          return out
        })
        if (shotDir && (!process.env.SHOT_SIZE || process.env.SHOT_SIZE.split(',').includes(size))) await page.screenshot({ path: `${shotDir}/${name}-${size}.png` })
        const ok = over <= TOLERANCE && !note
        console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(16)} ${size.padEnd(9)} taşma:${over}px${note}${cut.length ? `  · kesik ${cut.length}: ${cut.slice(0, 4).join(' | ')}` : ''}${tight.length ? `  · sıkışık: ${tight.slice(0, 3).join(' | ')}` : ''}`)
        if (!ok) bad.push(`${name}/${size}`)
      }
      await ctx.close()
    }
  }
  await browser.close()
  console.log(bad.length ? `\n${bad.length} hücre kayıyor: ${bad.join(', ')}` : '\nBütün menüler tek bakışta sığıyor.')
  process.exit(bad.length ? 1 : 0)
})()
