import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { medalFor } from '@/components/medal'
import { BOSSES } from '@/game/boss'
import { CHARACTERS } from '@/game/characters'
import { CHARACTERS_EN, LEVELS_EN } from '@/game/content.en'
import { ALL_LEVELS, LEVELS, bookPlace, plateOf } from '@/game/levels'
import { UI_EN } from '@/lib/ui.en'
import { SCARVES } from '@/lib/extras'
import { parseShare } from '@/lib/share'
import { formatTime } from '@/lib/storage'

export const runtime = 'nodejs'

const dataUrl = (b: Buffer, type = 'image/png') => `data:${type};base64,${b.toString('base64')}`

const SEAL = {
  altin: { label: 'ALTIN', bg: '#e3a92c', ring: '#9a6a12', ink: '#3a2408' },
  gumus: { label: 'GÜMÜŞ', bg: '#c9d0da', ring: '#7c8696', ink: '#232a36' },
  bronz: { label: 'BRONZ', bg: '#c97a44', ring: '#7a4220', ink: '#2a1408' },
} as const

const INK = '#3a2a1e'
const RED = '#8a3a24'

export async function GET(req: NextRequest) {
  const d = parseShare(Object.fromEntries(req.nextUrl.searchParams))
  const level = ALL_LEVELS.find((l) => l.id === d?.level) ?? LEVELS[0]
  // sayfa numarası şehrin kendi defterinden: Türkiye rotası ya da yurt dışı defteri
  const place = bookPlace(level.id)
  const [page, pages] = place ? [place.index + 1, place.book.levels.length] : [LEVELS.indexOf(level) + 1, LEVELS.length]
  const ch = CHARACTERS[d?.character ?? 'uktun']
  // atkı: dosya adı bağlantıdaki değerden değil, SCARVES içinde bulunan kimlikten kurulur; ilk atkı adsız dosyadır
  const scarf = SCARVES.find((s) => s.id === d?.scarf) ?? SCARVES[0]
  const portraitFile = scarf === SCARVES[0] ? `${ch.id}.png` : `${ch.id}-${scarf.id}.png`
  const packed = process.env.NODE_ENV === 'production'
  const [pixel, bold, semi, scene, paper, stamp, kh, kv, portrait] = await Promise.all([
    readFile(join(process.cwd(), 'assets', 'fonts/Rubik-Bold.ttf')),
    readFile(join(process.cwd(), 'assets', 'fonts/Figtree-Bold.ttf')),
    readFile(join(process.cwd(), 'assets', 'fonts/Figtree-SemiBold.ttf')),
    packed
      ? readFile(join(process.cwd(), '.score-card/cities', `${level.id}.jpg`))
      : readFile(join(process.cwd(), 'assets/cities', `${level.id}.png`)),
    readFile(join(process.cwd(), 'assets', 'card/paper.png')),
    readFile(join(process.cwd(), 'assets', 'card/stamp.png')),
    readFile(join(process.cwd(), 'assets', 'card/kilim-h.png')),
    readFile(join(process.cwd(), 'assets', 'card/kilim-v.png')),
    // Varsayılan görünümde boyalı portre, değişik atkılarda scripts/art/portraits.cjs çıktısı
    packed
      ? readFile(join(process.cwd(), '.score-card/portraits', portraitFile))
      : readFile(join(process.cwd(), 'public/portreler', portraitFile)),
  ])
  const medal = d ? medalFor(level, d.timeMs) : null
  const seal = medal ? SEAL[medal] : null
  const plate = plateOf(level).text
  const en = d?.lang === 'en'
  const T = (s: string) => (en ? (UI_EN[s] ?? s) : s)
  const lv = en && LEVELS_EN[level.id] ? { ...level, ...LEVELS_EN[level.id] } : level
  const upper = (s: string) => s.toLocaleUpperCase(en ? 'en' : 'tr')
  /** uzun şehir adı (Rio de Janeiro) kutusuna sığsın: `fit` harften uzunsa yazı orantılı küçülür */
  const nameSize = (size: number, fit: number) => Math.round(size * Math.min(1, fit / lv.name.length))
  const role = en ? CHARACTERS_EN[ch.id].role : ch.role
  const sceneUrl = dataUrl(scene, packed ? 'image/jpeg' : 'image/png')
  const who = d?.name || ch.short
  const host = req.nextUrl.host.replace(/^www\./, '')

  const boss = BOSSES[level.city]
  const bossName = en ? boss.nameEn : boss.name
  const stats: [string, string][] = d
    ? [
        [T('Süre'), formatTime(d.timeMs)],
        [T('Düşüş'), String(d.deaths)],
        [T('Hatıra'), `${d.items} / 3 ${en ? lv.item : lv.item.toLocaleLowerCase('tr')}`],
        ['Boss', bossName],
      ]
    : // skorsuz kart bir davettir: şehirde ne var, kim bekliyor
      [
        [T('Hatıra'), `3 × ${en ? lv.item : lv.item.toLocaleLowerCase('tr')}`],
        [en ? 'Hidden' : 'Saklı', en ? 'a stamp, a bead' : 'bir pul, bir nazar'],
        [en ? 'Level' : 'Zorluk', T(level.difficulty)],
        ['Boss', bossName],
      ]
  // defterin kenarına düşülmüş not: madalya süreleri
  const medals: [string, string, string][] = [
    [T('Altın'), `${level.medals[0]} ${en ? 's' : 'sn'}`, SEAL.altin.bg],
    [T('Gümüş'), `${level.medals[1]} ${en ? 's' : 'sn'}`, '#8a93a3'],
    [T('Bronz'), `${level.medals[2]} ${en ? 's' : 'sn'}`, SEAL.bronz.bg],
  ]

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', background: '#0c142b', fontFamily: 'Plex' }}>
        {/* ── illüstrasyon levhası: şehrin piksel sahnesi */}
        <div style={{ position: 'absolute', left: 20, top: 20, width: 720, height: 590, display: 'flex' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sceneUrl} width={720} height={590} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: 720, height: 590, display: 'flex', background: 'linear-gradient(180deg, rgba(14,13,34,0.55) 0%, rgba(14,13,34,0) 28%, rgba(14,13,34,0) 48%, rgba(14,13,34,0.92) 100%)' }} />
          <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', color: '#c1dcff', fontSize: 20, letterSpacing: 5, fontWeight: 700 }}>
            {`${place ? upper(T(place.book.name)) : en ? 'THE ROAD NOTEBOOK' : 'YOL DEFTERİ'} · ${en ? 'PAGE' : 'SAYFA'} ${String(page).padStart(2, '0')} / ${String(pages).padStart(2, '0')}`}
          </div>
          {/* posta damgası */}
          <div style={{ position: 'absolute', left: 520, top: 70, width: 150, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 75, border: '4px solid rgba(244,234,216,0.55)', transform: 'rotate(-14deg)' }}>
            <div style={{ width: 124, height: 124, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 62, border: '2px solid rgba(244,234,216,0.55)', color: 'rgba(244,234,216,0.8)' }}>
              <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 22 }}>SEK-SEK</div>
              <div style={{ display: 'flex', width: 96, height: 2, background: 'rgba(244,234,216,0.55)', margin: '6px 0' }} />
              <div style={{ display: 'flex', fontSize: nameSize(15, 6), letterSpacing: 2, whiteSpace: 'nowrap' }}>{`${plate} · ${upper(lv.name)}`}</div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: 36, bottom: 34, display: 'flex', flexDirection: 'column' }}>
            {lv.nickname ? <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 34, color: '#c1dcff', textShadow: '0 4px 0 #0c142b', marginBottom: 4 }}>{`(${lv.nickname})`}</div> : null}
            <div style={{ display: 'flex', color: '#fff9ee', fontFamily: 'Pixel', fontSize: nameSize(104, 9), lineHeight: 1, textShadow: '0 6px 0 #0c142b', whiteSpace: 'nowrap' }}>{lv.name}</div>
            <div style={{ display: 'flex', marginTop: 10, color: '#becfe5', fontSize: 24, fontWeight: 600 }}>{`${lv.subtitle} · ${T(level.difficulty)}`}</div>
          </div>
        </div>

        {/* ── defter sayfası */}
        <div style={{ position: 'absolute', left: 740, top: 20, width: 440, height: 590, display: 'flex' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl(paper)} width={440} height={590} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: 10, height: 590, display: 'flex', background: 'linear-gradient(90deg, rgba(0,0,0,0.28), rgba(0,0,0,0))' }} />

          {/* yolcu */}
          <div style={{ position: 'absolute', left: 60, top: 34, display: 'flex', flexDirection: 'column', color: INK }}>
            <div style={{ display: 'flex', fontSize: 15, letterSpacing: 4, color: RED, fontWeight: 700 }}>{en ? 'TRAVELLER' : 'YOLCU'}</div>
            <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 40, lineHeight: 1.05, marginTop: 4 }}>{who}</div>
            <div style={{ display: 'flex', fontSize: 17, fontWeight: 600, marginTop: 2 }}>{who === ch.short ? role : en ? `with ${ch.name}` : `${ch.name} ile`}</div>
          </div>

          {/* pul */}
          <div style={{ position: 'absolute', left: 246, top: 26, width: 168, height: 188, display: 'flex', transform: 'rotate(5deg)' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl(stamp)} width={168} height={188} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />
            <div style={{ position: 'absolute', left: 20, top: 20, width: 128, height: 92, display: 'flex', overflow: 'hidden' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sceneUrl} width={420} height={344} alt="" style={{ position: 'absolute', left: -150, top: -150 }} />
            </div>
            <div style={{ position: 'absolute', left: 20, top: 116, width: 128, display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#0c142b' }}>
              <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 42, lineHeight: 1 }}>{plate}</div>
              <div style={{ display: 'flex', fontSize: nameSize(13, 10), letterSpacing: 2, fontWeight: 700, whiteSpace: 'nowrap' }}>{upper(lv.name)}</div>
            </div>
          </div>

          {/* sonuçlar: defter satırlarına yazılmış */}
          <div style={{ position: 'absolute', left: 60, top: 226, width: 340, display: 'flex', flexDirection: 'column' }}>
            {stats.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'flex-end', height: 31, color: INK }}>
                <div style={{ display: 'flex', fontSize: 17, fontWeight: 600, color: RED, width: en ? 96 : 88, flexShrink: 0 }}>{k}</div>
                <div style={{ display: 'flex', fontSize: v.length > 16 ? 19 : 24, fontWeight: 700, whiteSpace: 'nowrap' }}>{v}</div>
              </div>
            ))}
          </div>

          {/* madalya süreleri: portre ile mührün arasında, kenar notu gibi */}
          <div style={{ position: 'absolute', left: 134, top: 372, width: 150, display: 'flex', flexDirection: 'column', color: INK }}>
            <div style={{ display: 'flex', fontSize: 13, letterSpacing: 3, fontWeight: 700, color: RED, marginBottom: 4 }}>{en ? 'MEDALS' : 'MADALYALAR'}</div>
            {medals.map(([k, v, c]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', height: 27 }}>
                <div style={{ display: 'flex', width: 14, height: 14, borderRadius: 7, background: c, border: '2px solid rgba(58,42,30,0.55)', marginRight: 8 }} />
                <div style={{ display: 'flex', fontSize: 16, fontWeight: 600, width: 62 }}>{k}</div>
                <div style={{ display: 'flex', fontSize: 17, fontWeight: 700, whiteSpace: 'nowrap' }}>{v}</div>
              </div>
            ))}
          </div>

          {/* mühür madalya */}
          {seal ? (
            <div style={{ position: 'absolute', left: 290, top: 372, width: 124, height: 124, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 62, background: seal.bg, border: `6px solid ${seal.ring}`, boxShadow: '0 6px 0 rgba(0,0,0,0.25)', transform: 'rotate(-10deg)' }}>
              <div style={{ width: 92, height: 92, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 46, border: `2px dashed ${seal.ring}`, color: seal.ink }}>
                <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 25 }}>{T(seal.label)}</div>
                <div style={{ display: 'flex', fontSize: 12, letterSpacing: 2, fontWeight: 700 }}>{en ? 'MEDAL' : 'MADALYA'}</div>
              </div>
            </div>
          ) : (
            // henüz madalya yok: kesik çizgili boş mühür
            <div style={{ position: 'absolute', left: 296, top: 378, width: 112, height: 112, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 56, border: `3px dashed ${RED}`, color: RED, transform: 'rotate(-10deg)' }}>
              <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 34, lineHeight: 1 }}>?</div>
              <div style={{ display: 'flex', fontSize: 11, letterSpacing: 2, fontWeight: 700 }}>{en ? 'MEDAL' : 'MADALYA'}</div>
            </div>
          )}

          <div style={{ position: 'absolute', left: 230, bottom: 28, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', width: 190, color: INK }}>
            <div style={{ display: 'flex', fontFamily: 'Pixel', fontSize: 24, color: RED, whiteSpace: 'nowrap' }}>{en ? 'Your turn →' : 'Sıra sende →'}</div>
            <div style={{ display: 'flex', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{host}</div>
          </div>
        </div>

        {/* ── bantlı portre: levha ile sayfanın arasında; kare bütün basılır ki atkı rengi görünsün */}
        <div style={{ position: 'absolute', left: 682, top: 370, width: 176, height: 236, display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#f8f4ec', padding: 12, boxShadow: '0 10px 18px rgba(0,0,0,0.45)', transform: 'rotate(-6deg)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl(portrait)} width={152} height={180} alt="" />
          <div style={{ display: 'flex', marginTop: 8, fontFamily: 'Pixel', fontSize: 20, color: INK, whiteSpace: 'nowrap' }}>{ch.name}</div>
          <div style={{ position: 'absolute', left: 50, top: -14, width: 76, height: 26, display: 'flex', background: 'rgba(242,193,78,0.6)', transform: 'rotate(4deg)' }} />
        </div>

        {/* ── kilim çerçeve */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl(kh)} width={1200} height={20} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl(kh)} width={1200} height={20} alt="" style={{ position: 'absolute', left: 0, top: 610 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl(kv)} width={20} height={630} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl(kv)} width={20} height={630} alt="" style={{ position: 'absolute', left: 1180, top: 0 }} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Pixel', data: pixel, weight: 700, style: 'normal' },
        { name: 'Plex', data: bold, weight: 700, style: 'normal' },
        { name: 'Plex', data: semi, weight: 600, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Robots-Tag': 'noindex' },
    },
  )
}
