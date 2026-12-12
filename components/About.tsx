'use client'

import { cityThumb } from '@/game/paintings'
import { useEffect, useState } from 'react'
import { fitName, ic } from '@/components/ui'
import TravellerArt from '@/components/TravellerArt'
import ArtPortrait from '@/components/ArtPortrait'
import Portrait from '@/components/Portrait'
import TurkeyMap from '@/components/TurkeyMap'
import { sprite } from '@/game/art'
import { CHARACTERS, CHARACTER_IDS, unlockNeed } from '@/game/characters'
import { FEATURES } from '@/game/features'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS } from '@/game/levels'
import { STORY } from '@/game/story'
import { characterFor, localize, storyFor, useLang, useT } from '@/lib/i18n'

const DIFF_COLOR: Record<string, string> = { Kolay: '#7fc97a', Orta: '#ffcc66', Zor: '#f08a4a', 'Çok Zor': '#e5484d' }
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

const MECHANICS: [string, string, string][] = [
  ['flag', 'Bayrak', 'Dokununca kontrol noktası olur; düşersen buradan başlarsın.'],
  ['crystal', 'Dash Halkası', 'Toplanmaz, içinden geçilir: havada dash’ini yeniler. Dash at, halkadan geç, bir daha dash at.'],
  ['key', 'Anahtar ve Kapı', 'Kapı anahtarsız açılmaz. Anahtar çoğu zaman en zor köşededir.'],
  ['plate', 'Basınç Plakası', 'Bastıkça turuncu ve mavi bloklar yer değiştirir. Sıra önemlidir.'],
  ['crumble', 'Çatlak Taş', 'Üstüne basınca dağılır, biraz sonra yerine gelir. Durma, sek.'],
  ['fake', 'Tünel Ağzı', 'Kayadaki karanlık aralıklardan içeri girilir. Gizli pullar ve nazar boncukları oralarda saklı.'],
  ['stamp', 'Gizli Pul', 'Her şehirde bir tane: bulunca defterine gizli bir sayfa açılır.'],
  ['orbit', 'Sema Halkası', 'Konya’da bir merkezin etrafında döner. Ritmini yakala, tepede atla.'],
  ['balloon', 'Balon', 'Kapadokya’da sepete binince yükselir, inince yavaşça çöker.'],
  ['hammer', 'Bakır Tokmak', 'Gaziantep’te titreyip iner. Bekle, kalkarken altından geç.'],
  ['horon', 'Horon ve Koçari', 'Trabzon’da oyuncular kol kola zıplar; ellerine bin, en tepede atla. Koçari daha ağır vurur.'],
  ['wind', 'Rüzgâr', 'Doğuda rüzgâr seni geri iter. Uzun boşluklarda tepede dash at.'],
  ['portal', 'Işınlanma Kapısı', 'Aynı renkteki iki kapı birbirine bağlıdır: birinden girersen öbüründen çıkarsın, hızın da seninle gelir.'],
  ['feather', 'Uçuş Tüyü', 'Yükselmek için zıplama tuşunu basılı tut, süzülmek için bırak. Süre azalınca halka altın rengine döner.'],
  ['belt', 'Yürüyen Bant', 'Üstünde durursan seni taşır. Bantla koşmak hızlı, banda karşı yavaş; banttan zıplayan hızını yanına alır.'],
  ['wing', 'Kanat Halkası', 'İçinden geçince havada bir kez daha zıplarsın. Yere değince hak söner, halka biraz sonra yeniden dolar.'],
  ['realm', 'Evren Kapısı', 'İki dünya, tek yol: kapıdan geçince Gün Evreni ile Gölge Evreni yer değiştirir; bir evrende olmayan taş öbüründe köprü olur.'],
  ['chest', 'Hazine Sandığı', 'Anahtarla açılır; açılınca gizli köprü taşları belirir ve yol açılır.'],
  ['heart', 'Dost ve Düşman', 'Şehrin hayvanları dosttur: yanına git, sev. Kırmızı hatla parlayan canlılar tehlikelidir.'],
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

/**
 * Oyun içi "Oyun Hakkında" (5 Aralık 2026'da yenilendi): kısa kapak, beş sekme (Hikâye, Yolcular, Rota, Sözlük, Künye) ve
 * her sekmede aynı kart dili (`.about-card`). Panel ekran boyunu geçmez; uzun içerik (şehirler, sözlük) panelin içinde kayar.
 */
export default function About({ onClose, onPlay, heroName }: { onClose: () => void; onPlay: () => void; heroName: string }) {
  const t = useT()
  const lang = useLang()
  const story = storyFor(lang) ?? STORY
  const [art, setArt] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('hikaye')
  const tabKeys = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const at = TABS.findIndex(([k]) => k === tab)
    const next = TABS[(at + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0]
    setTab(next)
    ;(e.currentTarget.querySelector(`[data-tab="${next}"]`) as HTMLElement | null)?.focus()
  }
  const stats = (
    [
      [ALL_LEVELS.length, t('Şehir')],
      [ALL_LEVELS.length * 3, t('Hatıra')],
      [CHARACTER_IDS.length, t('Yolcu')],
      [1 + WORLD_BOOKS.length, t('Defter')],
    ] as const
  ).map(([v, k]) => (
    <div key={k} className="bg-panel px-2 py-2.5 text-center">
      <dd className="font-display text-2xl leading-none tabular-nums text-cream">{v}</dd>
      <dt className="mt-1 text-[12px] text-muted">{k}</dt>
    </div>
  ))

  return (
    <div className="about-panel rise pixel-panel flex max-h-[calc(100dvh-32px)] w-full max-w-3xl flex-col overflow-hidden p-0 lg:max-w-[min(1120px,100%)]" role="dialog" aria-label={t('Oyun Hakkında')}>
      {/* kapak: kısa şerit, başlık ve Geri */}
      <header className="relative h-[136px] shrink-0 overflow-hidden sm:h-[156px] sm:[@media(max-height:760px)]:h-[118px] short:h-[78px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/resimler/uktun.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[62%_18%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101229]/90 via-[#171538]/35 to-[#171538]/5" />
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

      <div className="seg seg-tabs mx-5 mt-3 grid shrink-0 grid-cols-5 sm:mx-7 short:mt-2" role="tablist" aria-label={t('Oyun Hakkında')} onKeyDown={tabKeys}>
        {TABS.map(([k, label]) => (
          <button key={k} data-tab={k} role="tab" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>
            {t(label)}
          </button>
        ))}
      </div>

      <div key={tab} className="overlay-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-4 sm:px-7 short:pt-3" role="tabpanel">
        {tab === 'hikaye' && (
          <section className="grid gap-5 md:grid-cols-[1fr_1.25fr]">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="notebook rotate-[-1deg] p-4 sm:p-5">
                <p className="flex items-baseline justify-between gap-3 font-display text-2xl">
                  {t('Türkiye Defteri')}
                  <span className="text-[12px] font-bold opacity-60">{t('{n} Sayfa', { n: LEVELS.length })}</span>
                </p>
                <p className="mt-0.5 text-[13px] opacity-70">{t('Gezgin’in Yol Defteri')}</p>
                <p className="mt-3 text-[14px] leading-relaxed">{t('Yolculuk İstanbul’da başlar. Türkiye’nin {n} şehrini gez, hatıraları topla ve defterin eksik sayfalarını tamamla.', { n: LEVELS.length })}</p>
                <p className="mt-3 text-[13px] italic">{t('“Yolun sonu, başladığım yer.”')}</p>
              </div>
              {/* defterin içinden: öbür sekmelere kısa yollar (ilk sayfa boş kalmasın, nereden başlanacağı görünsün) */}
              <nav className="about-card flex flex-1 flex-col !p-0" aria-label={t('Defterin İçinden')}>
                <p className="px-4 pb-1 pt-3 text-[12px] font-bold tracking-[0.18em] text-accent">{t('DEFTERİN İÇİNDEN')}</p>
                {(
                  [
                    ['yolcular', t('Yolcular'), t('Yolcuları ve nasıl açıldıklarını gör.')],
                    ['rota', t('Rota'), t('Türkiye’deki {n} şehri haritada incele.', { n: LEVELS.length })],
                    ['sozluk', t('Sözlük'), t('Bayraktan ışınlanma kapısına, yolda ne varsa.')],
                  ] as const
                ).map(([k, title, text]) => (
                  <button key={k} type="button" onClick={() => setTab(k)} className="group flex flex-1 items-center gap-3 border-t border-line/70 px-4 py-2 text-left transition-colors hover:bg-panel-2/60">
                    {k === 'yolcular' ? (
                      <span className="flex shrink-0 -space-x-3">
                        <Portrait id="uktun" className="h-10 w-10 border-2 border-line bg-ink" />
                        <Portrait id="memo" className="h-10 w-10 border-2 border-line bg-ink" />
                      </span>
                    ) : (
                      <PixelIcon id={k === 'rota' ? 'flag' : 'portal'} />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[17px] leading-tight text-cream">{title}</span>
                      <span className="block text-[13px] leading-snug text-muted">{text}</span>
                    </span>
                    <span className="shrink-0 text-accent-2 transition-transform group-hover:translate-x-0.5" aria-hidden>
                      ›
                    </span>
                  </button>
                ))}
              </nav>
            </div>
            <div className="about-card flex flex-col">
              <Head eyebrow={t('HİKÂYE')} title={t('Yarım Kalmış Defter')} />
              {story.map((p) => (
                <div key={p.title} className="mt-3">
                  <h4 className="font-display text-xl text-cream">{p.title}</h4>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">{p.text.replaceAll('{name}', heroName)}</p>
                </div>
              ))}
              <div className="min-h-4 flex-1" />
              <dl className="grid grid-cols-4 gap-[2px] border-2 border-line bg-line/70">{stats}</dl>
            </div>
          </section>
        )}

        {tab === 'yolcular' && (
          <section>
            <Head eyebrow={t('YOLCULAR')} title={t('Yedi Yolcu, Tek Defter')} />
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {CHARACTER_IDS.map((id, k) => {
                const c = CHARACTERS[id]
                const en = characterFor(lang, id)
                const need = unlockNeed(id, undefined, lang === 'en')
                return (
                  <article key={id} className="about-card flex flex-wrap items-start gap-4">
                    <figure className={`polaroid w-[104px] shrink-0 self-start sm:w-[124px] ${k % 2 ? 'rotate-[3deg]' : 'rotate-[-3deg]'}`}>
                      <span className="tape" />
                      <ArtPortrait id={id} />
                      <figcaption>{c.short}</figcaption>
                    </figure>
                    <div className="min-w-[min(145px,100%)] flex-1">
                      <p className="text-[12px] font-bold tracking-[0.14em] text-accent">{(en?.role ?? c.role).toLocaleUpperCase(lang)}</p>
                      <h4 className="font-display text-2xl text-cream">{c.name}</h4>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">{en?.bio ?? c.bio}</p>
                      {need && <p className="mt-1 text-[12px] font-semibold text-gold">{t('Açmak için: {need}', { need: need.text })}</p>}
                      <button className="pixel-btn mt-2 px-3 py-2 text-sm" aria-expanded={art === id} onClick={() => setArt(art === id ? null : id)}>
                        {t('Karakter Çizimi')}
                      </button>
                    </div>
                    {art === id && <div className="w-full"><TravellerArt id={id} name={c.name} /></div>}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {tab === 'rota' && (
          <section>
            <div className="grid gap-4 lg:grid-cols-[1fr_1.5fr] lg:items-center">
              <div className="about-card">
                <Head eyebrow={t('ROTA')} title={t('{n} Şehir, Artan Zorluk', { n: LEVELS.length })} />
                <p className="mt-2 text-[14px] leading-relaxed text-muted">
                  {t('Her şehir yeni bir şey öğretir, bir sonraki onu sınar. Her şehirde üç hatıra, bir gizli pul, süre madalyaları ve konuşmayı seven insanlar var.')}
                </p>
                <dl className="mt-3 grid grid-cols-4 gap-[2px] border-2 border-line bg-line/70">{stats}</dl>
              </div>
              <div className="bg-ink/40 p-2 [box-shadow:inset_0_0_0_2px_#37337a]">
                <TurkeyMap unlocked={LEVELS.length - 1} selected={-1} />
              </div>
            </div>
            {/* şehir kartları: telefonda üç (alt başlıksız), ara boyda dört, genişte altı sütun; şehrin özelliği üstüne gelince (title) */}
            <ol className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2 md:grid-cols-4 lg:grid-cols-6">
              {LEVELS.map((l0) => {
                const l = localize(l0, lang)
                return (
                  <li key={l.id} className="flex min-w-0 flex-col border-2 border-line bg-ink/50" title={FEATURES[l.id]?.[lang]}>
                    <span className="relative block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={cityThumb(l.id)} alt="" loading="lazy" className="block aspect-[40/21] w-full object-cover" />
                      <span className="absolute left-1 top-1 bg-cream px-1 text-[11px] font-bold text-ink" style={{ boxShadow: `inset 0 -2px 0 ${DIFF_COLOR[l.difficulty]}` }}>{plate(l.plate)}</span>
                      <span className="absolute right-1 top-1 bg-ink/85 px-1 text-[11px] font-bold max-sm:hidden" style={{ color: DIFF_COLOR[l.difficulty] }}>
                        {t(l.difficulty).toLocaleUpperCase(lang)}
                      </span>
                    </span>
                    <span className="min-w-0 px-1.5 py-1 sm:px-2 sm:py-1.5">
                      <span className="block truncate font-display text-[14px] leading-tight text-cream sm:text-[16px]" title={l.name}>
                        <span style={fitName(l.name)}>{l.name}</span>
                      </span>
                      <span className="block text-[12px] leading-snug text-muted max-sm:hidden">{l.subtitle}</span>
                    </span>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {tab === 'sozluk' && (
          <section>
            <Head eyebrow={t('YOLDA NELER VAR')} title={t('Küçük Bir Sözlük')} />
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {MECHANICS.map(([icon, title, text]) => (
                <li key={icon} className="about-card flex items-start gap-3 !p-3">
                  <PixelIcon id={icon} />
                  <span className="min-w-0">
                    <span className="block font-display text-[17px] leading-tight text-cream">{t(title)}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted">{t(text)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'kunye' && (
          <section className="grid gap-4 md:grid-cols-[1.3fr_1fr] md:items-start">
            <div className="about-card">
              <Head eyebrow={t('KÜNYE')} title={t('Bu Defteri Kim Yazdı')} />
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                {t('Tasarım ve geliştirme: Ahmet Akyapı. Her şehrin müziği kendi makamında, oyun oynanırken üretilir. Bilgi kartları şehirlerin tarihinden ve mutfağından derlendi.')}
              </p>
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
