import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import { metadata as duzenle } from '@/app/editor/page'
import { metadata as destek } from '@/app/support/page'
import { metadata as gizlilik } from '@/app/privacy/page'
import { metadata as hakkinda } from '@/app/about/page'
import { metadata as haritalar } from '@/app/maps/page'
import { metadata as kosullar } from '@/app/terms/page'
import { metadata as siralama } from '@/app/leaderboard/page'
import { generateMetadata as skor } from '@/app/score/page.web'
import { ALL_LEVELS } from '@/game/levels'
import { jsonLdText } from '@/lib/pageMeta'
import { parseShare, shareQuery } from '@/lib/share'
import { telemetryUrl } from '@/lib/telemetryUrl'

/** Paylaşım ve arama motoru: her sayfa kendi kartını taşır, skor kartı bütün defterlerde açılır, ölçüme ad gitmez. */
describe('sayfa bilgileri', () => {
  it('tanıtım sayfaları kendi başlığını, adresini ve görselini verir (ana sayfanınki sızmaz)', () => {
    for (const [path, m] of Object.entries({ '/support': destek, '/editor': duzenle, '/privacy': gizlilik, '/about': hakkinda, '/maps': haritalar, '/terms': kosullar, '/leaderboard': siralama })) {
      expect(m.openGraph, path).toMatchObject({ title: m.title, description: m.description, url: path, images: ['/opengraph-image.png'] })
      expect(m.twitter, path).toMatchObject({ title: m.title, description: m.description })
      expect(m.alternates?.canonical).toBe(path)
    }
  })

  it('skor kartı bağlantısı her defterin şehrinde açılır; sayfa taranabilir ama dizine girmez', async () => {
    for (const l of ALL_LEVELS) expect(parseShare(Object.fromEntries(new URLSearchParams(shareQuery({ level: l.id, timeMs: 90000, deaths: 1, items: 2, character: 'lina', name: 'Defne' }))))?.level).toBe(l.id)
    expect(robots().rules).toMatchObject({ disallow: ['/api/', '/player/'] })
    for (const q of [{ s: 'paris', t: '90000', d: '1', i: '2', c: 'lina' }, {}]) expect((await skor({ searchParams: Promise.resolve(q as Record<string, string>) })).robots).toEqual({ index: false })
  })

  it('yapılandırılmış veri betik etiketini kapatamaz', () => {
    const text = jsonLdText({ name: '</script><script>alert(1)</script>' })
    expect(text).not.toContain('<')
    expect(JSON.parse(text)).toMatchObject({ '@context': 'https://schema.org', name: '</script><script>alert(1)</script>' })
  })

  it('ölçüme yolcu adı, sorgu ve çapa gitmez', () => {
    expect(telemetryUrl('https://x.app/player/Ay%C5%9Fe?a=1')).toBe('https://x.app/player/[name]')
    expect(telemetryUrl('https://x.app/?yaris=konya~Defne#x')).toBe('https://x.app/')
    expect(telemetryUrl('https://x.app/city/paris')).toBe('https://x.app/city/paris')
  })
})

it('eski Türkçe adresler kalıcı olarak yenisine gider ve hedefleri gerçekten var', async () => {
  const { compile, match } = createRequire(import.meta.url)('next/dist/compiled/path-to-regexp') as { compile: (p: string) => (v: object) => string; match: (p: string) => (u: string) => false | { params: object } }
  const { default: config } = await import('../next.config')
  const list = await (await config('test')).redirects!()
  for (const r of list) expect('permanent' in r && r.permanent, r.source).toBe(true)
  const to = (url: string) => {
    for (const r of list) {
      const hit = match(r.source)(url)
      if (hit) return compile(r.destination)(hit.params)
    }
    return url
  }
  expect(to('/sehir/paris')).toBe('/city/paris')
  expect(to('/oyuncu/Ada')).toBe('/player/Ada')
  expect(to('/oyna')).toBe('/')
  for (const [from, page] of [['/duzenle', 'editor/page.tsx'], ['/gizlilik', 'privacy/page.tsx'], ['/destek', 'support/page.tsx'], ['/hakkinda', 'about/page.tsx'], ['/siralama', 'leaderboard/page.tsx'], ['/haritalar', 'maps/page.tsx'], ['/kosullar', 'terms/page.tsx'], ['/skor', 'score/page.web.tsx'], ['/skor/kart', 'score/card/route.web.tsx']])
    expect(existsSync(`app${to(from)}/${page.split('/').at(-1)}`), from).toBe(true)
  // görseller: açık kalmış sekme eski adı ister; adı değişen her dosya ve her klasörden bir örnek
  const names = (dir: string, list: string) => list.split(' ').map((n) => `/${dir}/${n}.webp`)
  const old = [
    ...names('resimler', 'atolye defter dokular gok modlar seyir sozluk teras istanbul lina boss/oslo hatira/oslo kart/oslo'),
    ...names('resimler/esya', 'atki kese kupa nazar pusula sandik'),
    ...names('resimler/yenilik', 'dans gunluk hareket kamera manzara mekanik spor oslo oslo-klip chiangmai-klip'),
    ...names('atlas', 'amerika anadolu asya avrupa'),
    '/images/news/oslo-clip.webp', '/sehirler/oslo.webp', '/portreler/lina-cini.png', '/portreler/buyuk/lina.png',
  ]
  for (const u of old) expect(existsSync(`public${to(u)}`), `${u} → ${to(u)}`).toBe(true)
})

it('her şehir yeniliğinin filmi ve kapak resmi var', async () => {
  const { RELEASE_NOTES } = await import('../lib/releaseNotes')
  const lost = Object.values(RELEASE_NOTES).flat().filter(([, , , go]) => go?.startsWith('sehir:')).flatMap(([, , art]) => [`${art}-clip.mp4`, `${art}.webp`]).filter((f) => !existsSync(`public/images/news/${f}`))
  expect(lost).toEqual([])
})
