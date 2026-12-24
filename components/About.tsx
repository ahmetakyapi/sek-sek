'use client'

import { cityImage, cityThumb } from '@/game/paintings'
import { useEffect, useRef, useState } from 'react'
import { fitName, ic } from '@/components/ui'
import PortraitCard from '@/components/PortraitCard'
import Portrait from '@/components/Portrait'
import TurkeyMap from '@/components/TurkeyMap'
import { sprite } from '@/game/art'
import { CHARACTERS, CHARACTER_IDS, unlockNeed } from '@/game/characters'
import { FEATURES } from '@/game/features'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS } from '@/game/levels'
import { STORY } from '@/game/story'
import { characterFor, localize, storyFor, useLang, useT } from '@/lib/i18n'
import { TRAVELLER_LINES } from '@/lib/travellerLines'

const DIFF_COLOR: Record<string, string> = { Kolay: '#7fc97a', Orta: '#ffcc66', Zor: '#f08a4a', 'Çok Zor': '#e5484d' }
const DIFFS = ['Kolay', 'Orta', 'Zor', 'Çok Zor'] as const
const plate = (n: number) => String(n).padStart(2, '0')

/** Mekanik sözlüğünün küçük piksel simgeleri (10x10) */
const ICONS: Record<string, { rows: string[]; pal: Record<string, string> }> = {
  flag: { pal: { p: '#d8d8d8', r: '#e30a17', w: '#ffffff' }, rows: ['.p........', '.prrrrr...', '.prrwrrr..', '.prrrrr...', '.p........', '.p........', '.p........', '.p........', '.p........', 'ppp.......'] },
  crystal: { pal: { r: '#e5484d', k: '#2a2038', w: '#ffffff' }, rows: ['...rrrr...', '.rrkkkkrr.', '.rkkkkkkr.', 'rkwkkwkkkr', 'rkkwkkwkkr', 'rkkwkkwkkr', 'rkwkkwkkkr', '.rkkkkkkr.', '.rrkkkkrr.', '...rrrr...'] },
  key: { pal: { g: '#ffcc66', G: '#a8781c' }, rows: ['..........', '.ggg......', 'g...g.....', 'g...gggggg', 'g...g..G.G', '.ggg...G.G', '..........', '..........', '..........', '..........'] },
  plate: { pal: { o: '#e8794a', b: '#3fa8c8', k: '#5a3c26' }, rows: ['oooo..bbbb', 'o..o..b..b', 'o..o..b..b', 'oooo..bbbb', '..........', '..........', '...kkkk...', '..kkkkkk..', '..........', '..........'] },
  fake: { pal: { s: '#9aa3b5', d: '#3c4052', c: '#12112c' }, rows: ['ssssdsssss', 'ssssdsssss', 'dddddddddd', 'ssdcccccds', 'sdcccccccs', 'dccccccccd', 'scccccccsc', 'scccccccss', 'dccccccccd', 'scccccccds'] },
  stamp: { pal: { w: '#f3f1ff', r: '#c8302a', b: '#2a6ab8' }, rows: ['w.w.w.w.w.', '.wwwwwwww.', 'ww......ww', '.w.bbbb.w.', 'ww.brrb.ww', '.w.bbbb.w.', 'ww......ww', '.wwwwwwww.', 'w.w.w.w.w.', '..........'] },
  crumble: { pal: { s: '#c9a08a', d: '#6a3a30' }, rows: ['ssssdsssss', 'sss.dsss.s', 'ss..d.ss..', 'dddd.ddddd', 's.ss.s.sss', 's..s...ss.', '..........', '.s....s...', '...s.....s', '..........'] },
  orbit: { pal: { g: '#ffcc66', w: '#f3f1ff', t: '#2f9a94', T: '#7ad8cc' }, rows: ['....g.....', '....w.....', '.....w....', '......w...', '.......w..', '.....TTTTT', '.....ttttt', '..........', '..........', '..........'] },
  balloon: { pal: { r: '#e8604a', y: '#ffcc66', b: '#3fa8c8', k: '#8a5a35', l: '#5a3c26' }, rows: ['..rryybb..', '.rrryybbb.', 'rrrryybbbb', 'rrrryybbbb', '.rrryybbb.', '..rryybb..', '..l....l..', '...l..l...', '...kkkk...', '...kkkk...'] },
  hammer: { pal: { w: '#5a3c26', c: '#b8682e', C: '#e8904a', d: '#7a3a14' }, rows: ['....ww....', '....ww....', '....ww....', '....ww....', '.CCCCCCCC.', '.cccccccc.', '.cccccccc.', '.dddddddd.', '..........', '..........'] },
  horon: { pal: { k: '#1d1a22', s: '#e0a880', g: '#c8d0dc', r: '#a8302a' }, rows: ['ssssssssss', 's...s...s.', '.kk..kk..k', '.sk..sk..s', '.kg..kg..k', '.kk..kk..k', '.kk..rr..k', '.k.k.r.r.k', '.k.k.r.r.k', 'kk.kkr.rkk'] },
  wind: { pal: { w: '#e6edf7' }, rows: ['..........', 'wwwwww....', '......w...', '.wwwwww...', '..........', 'wwwwwwww..', '........w.', '..wwwwww..', '..........', '..........'] },
  portal: { pal: { t: '#5ad6c6', T: '#bff3ea', d: '#1d6a63' }, rows: ['...tttt...', '..tTddTt..', '.tTd..dTt.', '.td....dt.', '.td....dt.', '.td....dt.', '.td....dt.', '.tTd..dTt.', '..tTddTt..', '...tttt...'] },
  feather: { pal: { w: '#f3f1ff', b: '#9fd0ff', k: '#5a3c26' }, rows: ['.......ww.', '......wbw.', '.....wbww.', '....wbww..', '...wbww...', '..wbww....', '..bww.....', '.kw.......', 'k.........', '..........'] },
  belt: { pal: { k: '#3a3442', y: '#f2c66a', s: '#8a8296', g: '#c9a08a', d: '#6a3a30' }, rows: ['..........', '..........', 'skkkkkkkks', 'kky.ky.kyk', 'kkky.ky.kk', 'skkkkkkkks', 'gggggggggg', 'gdggggdggg', 'gggdggggdg', 'dddddddddd'] },
  wing: { pal: { y: '#f0c04a', w: '#fbf4e4', b: '#9fb2c8', k: '#3a2c1c' }, rows: ['..........', 'w...yy...b', 'ww.y..y.bb', 'wwwy..ybbb', '.wwy..ybb.', '..wy..yb..', '...y..y...', '....yy....', '..........', '..........'] },
  realm: { pal: { y: '#e6b45c', Y: '#fff0c0', p: '#7a62c4', P: '#cdbfff', k: '#1c1630' }, rows: ['...yypp...', '..yYkkPp..', '.yYkkkkPp.', '.ykkyykkp.', '.ykyYkkkp.', '.ykkkPpkp.', '.ykkkppkp.', '.yYkkkkPp.', '..yYkkPp..', '...yypp...'] },
  chest: { pal: { b: '#a8652e', B: '#c98a45', d: '#5a3418', y: '#ffcc66' }, rows: ['..........', '.dddddddd.', 'dBBBBBBBBd', 'dBBBBBBBBd', 'dddddyyddd', 'dbbbbyybbd', 'dbbbbbbbbd', 'dbbbbbbbbd', 'dddddddddd', '..........'] },
  heart: { pal: { p: '#ff6a8a', P: '#ffb0c0' }, rows: ['..........', '.pp...pp..', 'pPpp.pppp.', 'pppppppp..', 'pppppppp..', '.pppppp...', '..pppp....', '...pp.....', '..........', '..........'] },
}

function PixelIcon({ id }: { id: string }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    const ic = ICONS[id]
    const cv = document.createElement('canvas')
    cv.width = 10
    cv.height = 10
    sprite(cv.getContext('2d')!, ic.rows, ic.pal, 0, 0)
    setSrc(cv.toDataURL())
  }, [id])
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center bg-ink [box-shadow:inset_0_0_0_2px_#37337a]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" width={30} height={30} className="h-[30px] w-[30px]" style={{ imageRendering: 'pixelated' }} />}
    </span>
  )
}

type Cat = 'hareket' | 'bulmaca' | 'tehlike' | 'arac' | 'isaret'
const CATS: [Cat | 'hepsi', string][] = [
  ['hepsi', 'Tümü'],
  ['hareket', 'Hareket'],
  ['bulmaca', 'Bulmaca'],
  ['tehlike', 'Tehlike'],
  ['arac', 'Araç'],
  ['isaret', 'İşaret'],
]

/**
 * Mekanik sözlüğü (19 Aralık 2026, kullanıcı: "sözlük falan çok uzun"): simge, ad, tek kısa cümle; uzun açıklama karta
 * basınca açılır. Kategoriler süzgeçtir. Uzun metinlerin İngilizcesi zaten `lib/ui.en.ts`te.
 */
const MECHANICS: { icon: string; cat: Cat; title: string; short: string; long: string }[] = [
  { icon: 'flag', cat: 'isaret', title: 'Bayrak', short: 'Dokun, düşersen buradan başlarsın.', long: 'Dokununca checkpoint olur; düşersen buradan başlarsın.' },
  { icon: 'stamp', cat: 'isaret', title: 'Gizli Pul', short: 'Her şehirde bir tane, defterde gizli sayfa açar.', long: 'Her şehirde bir tane: bulunca defterine gizli bir sayfa açılır.' },
  { icon: 'fake', cat: 'isaret', title: 'Tünel Ağzı', short: 'Kayadaki karanlık aralıklardan içeri girilir.', long: 'Kayadaki karanlık aralıklardan içeri girilir. Gizli pullar ve nazar boncukları oralarda saklı.' },
  { icon: 'crystal', cat: 'hareket', title: 'Dash Halkası', short: 'İçinden geçince dash’in yenilenir.', long: 'Toplanmaz, içinden geçilir: havada dash’ini yeniler. Dash at, halkadan geç, bir daha dash at.' },
  { icon: 'wing', cat: 'hareket', title: 'Kanat Halkası', short: 'Havada bir kez daha zıplatır.', long: 'İçinden geçince havada bir kez daha zıplarsın. Yere değince hak söner, halka biraz sonra yeniden dolar.' },
  { icon: 'feather', cat: 'hareket', title: 'Uçuş Tüyü', short: 'Basılı tut yüksel, bırak süzül.', long: 'Yükselmek için zıplama tuşunu basılı tut, süzülmek için bırak. Süre azalınca halka altın rengine döner.' },
  { icon: 'portal', cat: 'hareket', title: 'Işınlanma Kapısı', short: 'Aynı renkteki iki kapı birbirine bağlı.', long: 'Aynı renkteki iki kapı birbirine bağlıdır: birinden girersen öbüründen çıkarsın, hızın da seninle gelir.' },
  { icon: 'belt', cat: 'hareket', title: 'Yürüyen Bant', short: 'Üstünde durursan seni taşır.', long: 'Üstünde durursan seni taşır. Bantla koşmak hızlı, banda karşı yavaş; banttan zıplayan hızını yanına alır.' },
  { icon: 'key', cat: 'bulmaca', title: 'Anahtar ve Kapı', short: 'Kapıyı yalnız anahtar açar.', long: 'Kapı anahtarsız açılmaz. Anahtar çoğu zaman en zor köşededir.' },
  { icon: 'plate', cat: 'bulmaca', title: 'Basınç Plakası', short: 'Bastıkça turuncu ve mavi bloklar yer değiştirir.', long: 'Bastıkça turuncu ve mavi bloklar yer değiştirir. Sıra önemlidir.' },
  { icon: 'chest', cat: 'bulmaca', title: 'Hazine Sandığı', short: 'Anahtarla açılır, gizli köprüyü çıkarır.', long: 'Anahtarla açılır; açılınca gizli köprü taşları belirir ve yol açılır.' },
  { icon: 'realm', cat: 'bulmaca', title: 'Evren Kapısı', short: 'Gün ve Gölge evrenleri yer değiştirir.', long: 'İki dünya, tek yol: kapıdan geçince Gün Evreni ile Gölge Evreni yer değiştirir; bir evrende olmayan taş öbüründe köprü olur.' },
  { icon: 'crumble', cat: 'tehlike', title: 'Çatlak Taş', short: 'Basınca dağılır, biraz sonra geri gelir.', long: 'Üstüne basınca dağılır, biraz sonra yerine gelir. Durma, sek.' },
  { icon: 'hammer', cat: 'tehlike', title: 'Bakır Tokmak', short: 'Kalkarken altından geç.', long: 'Gaziantep’te titreyip iner. Bekle, kalkarken altından geç.' },
  { icon: 'wind', cat: 'tehlike', title: 'Rüzgâr', short: 'Seni geri iter, tepede dash at.', long: 'Doğuda rüzgâr seni geri iter. Uzun boşluklarda tepede dash at.' },
  { icon: 'heart', cat: 'tehlike', title: 'Dost ve Düşman', short: 'Hayvanlar dost, kırmızı hatlılar tehlikeli.', long: 'Şehrin hayvanları dosttur: yanına git, sev. Kırmızı hatla parlayan canlılar tehlikelidir.' },
  { icon: 'orbit', cat: 'arac', title: 'Sema Halkası', short: 'Merkez etrafında döner, tepede atla.', long: 'Konya’da bir merkezin etrafında döner. Ritmini yakala, tepede atla.' },
  { icon: 'balloon', cat: 'arac', title: 'Balon', short: 'Sepete binince yükselir.', long: 'Kapadokya’da sepete binince yükselir, inince yavaşça çöker.' },
  { icon: 'horon', cat: 'arac', title: 'Horon ve Koçari', short: 'Kol kola zıplayanların ellerine bin.', long: 'Trabzon’da oyuncular kol kola zıplar; ellerine bin, en tepede atla. Koçari daha ağır vurur.' },
]

type Tab = 'hikaye' | 'yolcular' | 'rota' | 'sozluk' | 'kunye'
const TABS: [Tab, string][] = [
  ['hikaye', 'Hikâye'],
  ['yolcular', 'Yolcular'],
  ['rota', 'Rota'],
  ['sozluk', 'Sözlük'],
  ['kunye', 'Künye'],
]

/** bölüm başlığı: küçük üst yazı ve büyük başlık (her sekmede aynı) */
function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-[12px] font-bold tracking-[0.18em] text-accent">{eyebrow}</p>
      <h3 className="mt-0.5 font-display text-[26px] leading-tight text-cream short:text-[22px]">{title}</h3>
    </div>
  )
}

/** açılır satırın oku: kapalıyken sağa, açıkken aşağı bakar */
function Chevron({ open }: { open: boolean }) {
  return (
    <span aria-hidden className={`shrink-0 text-lg leading-none text-accent-2 transition-transform ${open ? 'rotate-90' : ''}`}>
      ›
    </span>
  )
}

/** sekme butonu ve açılır satırlar telefonda en az 44 px dokunma alanı taşır (`.seg-tabs` 40 px) */
const TOUCH = { minHeight: 44 }

/**
 * Oyun içi "Oyun Hakkında" (19 Aralık 2026'da kısaldı): kısa kapak, beş sekme (Hikâye, Yolcular, Rota, Sözlük, Künye), her sekmede
 * aynı kart dili (`.about-card`). Uzun metin ilk bakışta görünmez, açılır satırda durur: hikâye bölümleri, yolcunun tam biyografisi,
 * şehir listesi, sözlüğün uzun açıklamaları. Yolcular oyunun kendi önden portreleriyle (`Portrait`) görünür; yapay zekâ resmi yok.
 * Panel ekran boyunu geçmez; uzun içerik panelin içinde kayar.
 */
export default function About({ onClose, onPlay, heroName, best }: { onClose: () => void; onPlay: () => void; heroName: string; best?: Record<string, unknown> }) {
  const t = useT()
  const lang = useLang()
  const story = storyFor(lang) ?? STORY
  const [tab, setTab] = useState<Tab>('hikaye')
  const [chapter, setChapter] = useState<number | null>(0)
  const [open, setOpen] = useState<string | null>(null)
  const [cat, setCat] = useState<Cat | 'hepsi'>('hepsi')
  const [term, setTerm] = useState<string | null>(null)
  const [cities, setCities] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)
  /* kısayol sekmeyi değiştirince panel yeniden kurulur: odak body'ye düşmesin, seçilen sekme düğmesine geçsin */
  const goTab = (k: Tab) => {
    setTab(k)
    requestAnimationFrame(() => (tabsRef.current?.querySelector(`[data-tab="${k}"]`) as HTMLElement | null)?.focus())
  }
  const tabKeys = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const at = TABS.findIndex(([k]) => k === tab)
    const next = TABS[(at + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0]
    setTab(next)
    ;(e.currentTarget.querySelector(`[data-tab="${next}"]`) as HTMLElement | null)?.focus()
  }
  const stats = (
    [
      [ALL_LEVELS.length, t('Şehir{ek}', { ek: '' })],
      [ALL_LEVELS.length * 3, t('Hatıra')],
      [CHARACTER_IDS.length, t('Yolcu{ek}', { ek: '' })],
      [1 + WORLD_BOOKS.length, t('Defter{ek}', { ek: '' })],
    ] as const
  ).map(([v, k]) => (
    <div key={k} className="flex flex-col bg-panel px-2 py-2.5 text-center">
      <dt className="order-2 mt-1 text-[12px] text-muted">{k}</dt>
      <dd className="order-1 font-display text-2xl leading-none tabular-nums text-cream">{v}</dd>
    </div>
  ))
  const terms = cat === 'hepsi' ? MECHANICS : MECHANICS.filter((m) => m.cat === cat)

  return (
    <div className="about-panel rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col overflow-hidden p-0 lg:max-w-[min(1120px,100%)]" role="dialog" aria-label={t('Oyun Hakkında')}>
      {/* kapak: İstanbul resmi (yolcu resmi değil: yolcular yalnız oyundaki çizimleriyle görünür), başlık ve Geri */}
      <header className="relative h-[120px] shrink-0 overflow-hidden sm:h-[140px] sm:[@media(min-height:501px)_and_(max-height:760px)]:h-[112px] short:h-[72px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cityImage('istanbul')} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101229]/90 via-[#171538]/45 to-[#171538]/10" />
        <div className="kilim absolute inset-x-0 top-0" />
        <div className="absolute inset-x-5 bottom-3 flex items-end justify-between gap-3 sm:inset-x-7">
          <div className="min-w-0">
            <p className="text-[12px] font-bold tracking-[0.18em] text-accent-2 short:hidden">{t('Oyun Hakkında')}</p>
            <h2 className="font-display text-[clamp(28px,5vw,46px)] leading-[0.95] text-cream [text-shadow:0_3px_0_#0e0d22] short:text-[26px]">{t('Gezgin’in Yol Defteri')}</h2>
          </div>
          <button data-back className="pixel-btn back-btn shrink-0 whitespace-nowrap" onClick={onClose}>
            {ic(t('← Geri'))}
          </button>
        </div>
      </header>

      <div className="seg seg-tabs mx-5 mt-3 grid shrink-0 grid-cols-[repeat(5,auto)] sm:mx-7 short:mt-2" role="tablist" aria-label={t('Oyun Hakkında')} onKeyDown={tabKeys} ref={tabsRef}>
        {TABS.map(([k, label]) => (
          <button key={k} data-tab={k} role="tab" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)} style={TOUCH}>
            {t(label)}
          </button>
        ))}
      </div>

      <div key={tab} className="overlay-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-4 sm:px-7 short:pt-3" role="tabpanel">
        {tab === 'hikaye' && (
          <section className="grid gap-4 md:grid-cols-[1fr_1.25fr]">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="notebook rotate-[-1deg] p-4 sm:p-5">
                <p className="flex items-baseline justify-between gap-3 font-display text-2xl">
                  {t('Türkiye Defteri')}
                  <span className="text-[12px] font-bold opacity-60">{t('{n} Sayfa', { n: LEVELS.length })}</span>
                </p>
                <p className="mt-2 text-[14px] leading-relaxed">{t('Sahafta bulunan bir yol defteri. Her şehir bir sayfa, her sayfada üç boş kutu.')}</p>
                <p className="mt-2 text-[13px] italic">{t('“Yolun sonu, başladığım yer.”')}</p>
              </div>
              {/* öbür sekmelere kısa yollar: üç kare, ikonla */}
              <nav className="grid grid-cols-3 gap-2" aria-label={t('Defterin İçinden')}>
                {(
                  [
                    ['yolcular', t('Yolcular')],
                    ['rota', t('Rota')],
                    ['sozluk', t('Sözlük')],
                  ] as const
                ).map(([k, title]) => (
                  <button key={k} type="button" onClick={() => goTab(k)} className="about-card flex min-h-11 min-w-0 flex-col items-center gap-1.5 !px-1 !py-3 text-center transition-colors hover:bg-panel-2/60">
                    {k === 'yolcular' ? (
                      <span className="flex h-11 shrink-0 items-center -space-x-3" aria-hidden="true">
                        <Portrait id="uktun" className="h-11 w-[37px] border-2 border-line bg-ink" />
                        <Portrait id="memo" className="h-11 w-[37px] border-2 border-line bg-ink" />
                      </span>
                    ) : (
                      <PixelIcon id={k === 'rota' ? 'flag' : 'portal'} />
                    )}
                    <span className="block max-w-full truncate font-display text-[15px] leading-tight text-cream sm:text-[16px]">{title} <span aria-hidden="true">›</span></span>
                  </button>
                ))}
              </nav>
              <dl className="grid grid-cols-4 gap-[2px] border-2 border-line bg-line/70">{stats}</dl>
            </div>
            <div className="about-card self-start">
              <Head eyebrow={t('HİKÂYE')} title={t('Yarım Kalmış Defter')} />
              {/* bölümler: ilki açık, ötekiler başlığa basınca */}
              <ol className="mt-3 border-y border-line/70">
                {story.map((p, i) => (
                  <li key={p.title} className="border-t border-line/70 first:border-t-0">
                    <button type="button" className="flex w-full items-center gap-3 py-1.5 text-left" style={TOUCH} aria-expanded={chapter === i} onClick={() => setChapter(chapter === i ? null : i)}>
                      <span className="grid h-7 w-7 shrink-0 place-items-center bg-ink font-display text-[15px] tabular-nums text-gold [box-shadow:inset_0_0_0_2px_#37337a]">{i + 1}</span>
                      <span className="min-w-0 flex-1 font-display text-[18px] leading-tight text-cream">{p.title}</span>
                      <Chevron open={chapter === i} />
                    </button>
                    {chapter === i && <p className="pb-3 pl-10 text-[14px] leading-relaxed text-muted">{p.text.replaceAll('{name}', heroName)}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {tab === 'yolcular' && (
          <section>
            <Head eyebrow={t('YOLCULAR')} title={t('Yedi Yolcu, Tek Defter')} />
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHARACTER_IDS.map((id, k) => {
                const c = CHARACTERS[id]
                const en = characterFor(lang, id)
                const need = unlockNeed(id, best, lang === 'en')
                const shown = open === id
                return (
                  <li key={id} className={`about-card flex min-w-0 flex-col !p-3 ${shown ? 'sm:col-span-full' : ''}`}>
                    <div className="flex min-w-0 items-start gap-3">
                      <figure className={`polaroid relative w-[76px] shrink-0 !p-1.5 sm:w-[84px] ${k % 2 ? 'rotate-[2deg]' : 'rotate-[-2deg]'}`}>
                        <Portrait id={id} live={false} className="w-full bg-ink" />
                      </figure>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold tracking-[0.14em] text-accent">{(en?.role ?? c.role).toLocaleUpperCase(lang)}</p>
                        <h4 className="font-display text-[22px] leading-tight text-cream">{c.name}</h4>
                        <p className="mt-0.5 text-[13px] leading-snug text-muted">{t(TRAVELLER_LINES[id])}</p>
                        {need && <p className="mt-1 text-[12px] font-semibold text-gold">{t('Açmak için: {need}', { need: need.text })}</p>}
                      </div>
                    </div>
                    <button type="button" className="pixel-btn mt-2 min-h-11 justify-between px-3 py-2 text-sm" aria-expanded={shown} onClick={() => setOpen(shown ? null : id)}>
                      {t('Karakter Çizimi')}
                      <Chevron open={shown} />
                    </button>
                    {shown && (
                      <div className="mt-3 grid gap-3">
                        <p className="text-[14px] leading-relaxed text-muted">{en?.bio ?? c.bio}</p>
                        <PortraitCard id={id} name={c.name} />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {tab === 'rota' && (
          <section>
            <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr] lg:items-start">
              <div className="flex min-w-0 flex-col gap-3">
                <div className="about-card">
                  <Head eyebrow={t('ROTA')} title={t('{n} Şehir, Artan Zorluk', { n: ALL_LEVELS.length })} />
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{t('Her şehir yeni bir şey öğretir, bir sonraki onu sınar.')}</p>
                  {/* defterler: ad ve şehir sayısı, sayı sağa yaslı */}
                  <ul className="mt-3 grid gap-[2px] border-2 border-line bg-line/70">
                    {[{ id: 'turkiye', name: 'Türkiye Defteri', n: LEVELS.length }, ...WORLD_BOOKS.map((b) => ({ id: b.id, name: b.name, n: b.levels.length }))].map((b) => (
                      <li key={b.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-panel px-3 py-2">
                        <span className="truncate font-display text-[16px] text-cream">{t(b.name)}</span>
                        <span className="text-[13px] font-bold tabular-nums text-muted">{t('{n} Şehir', { n: b.n })}</span>
                      </li>
                    ))}
                  </ul>
                  {/* zorluk anahtarı: bütün defterlerin şehir sayılarıyla */}
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted" aria-label={t('Zorluk')}>
                    {DIFFS.map((d) => (
                      <li key={d} className="flex items-center gap-1.5">
                        <span aria-hidden className="h-2.5 w-2.5" style={{ background: DIFF_COLOR[d] }} />
                        {t(d)} <span className="tabular-nums">{ALL_LEVELS.filter((l) => l.difficulty === d).length}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="bg-ink/40 p-2 [box-shadow:inset_0_0_0_2px_#37337a]">
                <TurkeyMap unlocked={LEVELS.length - 1} selected={-1} />
              </div>
            </div>
            {/* şehir kartları katlı: istenince açılır (telefonda üç, ara boyda dört, genişte altı sütun) */}
            <button type="button" className="pixel-btn mt-4 min-h-11 w-full justify-between" aria-expanded={cities} onClick={() => setCities(!cities)}>
              {cities ? t('Şehirleri Gizle') : t('Türkiye’nin {n} Şehrini Gör', { n: LEVELS.length })}
              <Chevron open={cities} />
            </button>
            {cities && (
              <ol className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2 md:grid-cols-4 lg:grid-cols-6">
                {LEVELS.map((l0) => {
                  const l = localize(l0, lang)
                  return (
                    <li key={l.id} className="flex min-w-0 flex-col border-2 border-line bg-ink/50" title={FEATURES[l.id]?.[lang]}>
                      <span className="relative block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cityThumb(l.id)} alt="" loading="lazy" className="block aspect-[40/21] w-full object-cover" />
                        <span className="absolute left-1 top-1 bg-cream px-1 text-[11px] font-bold text-ink" style={{ boxShadow: `inset 0 -2px 0 ${DIFF_COLOR[l.difficulty]}` }}>{plate(l.plate)}</span>
                      </span>
                      <span className="block min-w-0 truncate px-1.5 py-1 font-display text-[14px] leading-tight text-cream sm:px-2 sm:text-[16px]" title={l.name}>
                        <span style={fitName(l.name)}>{l.name}</span>
                      </span>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
        )}

        {tab === 'sozluk' && (
          <section>
            <Head eyebrow={t('YOLDA NELER VAR')} title={t('Küçük Bir Sözlük')} />
            {/* kategori süzgeci */}
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={t('Kategori')}>
              {CATS.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={cat === k}
                  onClick={() => (setCat(k), setTerm(null))}
                  className="min-h-11 min-w-11 border-2 border-line px-3 text-[13px] font-semibold text-muted transition-colors hover:text-cream aria-pressed:bg-panel-2 aria-pressed:text-cream aria-pressed:[box-shadow:inset_0_-3px_0_0_var(--color-teal)]"
                >
                  {t(label)}
                </button>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {terms.map((m) => {
                const shown = term === m.icon
                return (
                  <li key={m.icon} className="about-card min-w-0 !p-0">
                    <button type="button" className="flex w-full items-center gap-3 p-2.5 text-left" aria-expanded={shown} onClick={() => setTerm(shown ? null : m.icon)}>
                      <PixelIcon id={m.icon} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[17px] leading-tight text-cream">{t(m.title)}</span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-muted">{t(m.short)}</span>
                      </span>
                      <Chevron open={shown} />
                    </button>
                    {shown && <p className="border-t border-line/70 px-3 py-2.5 text-[13px] leading-relaxed text-cream/85">{t(m.long)}</p>}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {tab === 'kunye' && (
          <section className="grid gap-4 md:grid-cols-[1.3fr_1fr] md:items-start">
            <div className="about-card">
              <Head eyebrow={t('KÜNYE')} title={t('Bu Defteri Kim Yazdı')} />
              <dl className="mt-3 grid gap-2">
                {(
                  [
                    ['hammer', t('Tasarım ve Geliştirme'), 'Ahmet Akyapı'],
                    ['horon', t('Müzik'), t('Her şehrin kendi makamında, oynarken üretilir.')],
                    ['chest', t('Bilgi Kartları'), t('Şehirlerin tarihinden ve mutfağından derlendi.')],
                  ] as const
                ).map(([icon, k, v]) => (
                  <div key={icon} className="flex items-center gap-3">
                    <PixelIcon id={icon} />
                    <div className="min-w-0">
                      <dt className="text-[12px] font-bold tracking-[0.1em] text-accent">{k}</dt>
                      <dd className="text-[14px] leading-snug text-cream">{v}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="pixel-btn primary" onClick={onPlay}>
                  {ic(t('▶ Yolculuğa Dön'))}
                </button>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-[2px] border-2 border-line bg-line/70">{stats}</dl>
          </section>
        )}
      </div>
    </div>
  )
}
