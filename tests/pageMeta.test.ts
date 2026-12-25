import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import { metadata as duzenle } from '@/app/duzenle/page'
import { metadata as destek } from '@/app/destek/page'
import { metadata as gizlilik } from '@/app/gizlilik/page'
import { metadata as hakkinda } from '@/app/hakkinda/page'
import { metadata as haritalar } from '@/app/haritalar/page'
import { metadata as kosullar } from '@/app/kosullar/page'
import { metadata as siralama } from '@/app/siralama/page'
import { generateMetadata as skor } from '@/app/skor/page.web'
import { ALL_LEVELS } from '@/game/levels'
import { jsonLdText } from '@/lib/pageMeta'
import { parseShare, shareQuery } from '@/lib/share'
import { telemetryUrl } from '@/lib/telemetryUrl'

/** Paylaşım ve arama motoru: her sayfa kendi kartını taşır, skor kartı bütün defterlerde açılır, ölçüme ad gitmez. */
describe('sayfa bilgileri', () => {
  it('tanıtım sayfaları kendi başlığını, adresini ve görselini verir (ana sayfanınki sızmaz)', () => {
    for (const [path, m] of Object.entries({ '/destek': destek, '/duzenle': duzenle, '/gizlilik': gizlilik, '/hakkinda': hakkinda, '/haritalar': haritalar, '/kosullar': kosullar, '/siralama': siralama })) {
      expect(m.openGraph, path).toMatchObject({ title: m.title, description: m.description, url: path, images: ['/opengraph-image.png'] })
      expect(m.twitter, path).toMatchObject({ title: m.title, description: m.description })
      expect(m.alternates?.canonical).toBe(path)
    }
  })

  it('skor kartı bağlantısı her defterin şehrinde açılır; sayfa taranabilir ama dizine girmez', async () => {
    for (const l of ALL_LEVELS) expect(parseShare(Object.fromEntries(new URLSearchParams(shareQuery({ level: l.id, timeMs: 90000, deaths: 1, items: 2, character: 'lina', name: 'Defne' }))))?.level).toBe(l.id)
    expect(robots().rules).toMatchObject({ disallow: ['/api/', '/oyuncu/'] })
    for (const q of [{ s: 'paris', t: '90000', d: '1', i: '2', c: 'lina' }, {}]) expect((await skor({ searchParams: Promise.resolve(q as Record<string, string>) })).robots).toEqual({ index: false })
  })

  it('yapılandırılmış veri betik etiketini kapatamaz', () => {
    const text = jsonLdText({ name: '</script><script>alert(1)</script>' })
    expect(text).not.toContain('<')
    expect(JSON.parse(text)).toMatchObject({ '@context': 'https://schema.org', name: '</script><script>alert(1)</script>' })
  })

  it('ölçüme yolcu adı, sorgu ve çapa gitmez', () => {
    expect(telemetryUrl('https://x.app/oyuncu/Ay%C5%9Fe?a=1')).toBe('https://x.app/oyuncu/[ad]')
    expect(telemetryUrl('https://x.app/?yaris=konya~Defne#x')).toBe('https://x.app/')
    expect(telemetryUrl('https://x.app/sehir/paris')).toBe('https://x.app/sehir/paris')
  })
})
