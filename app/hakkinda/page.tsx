import { cityImage, cityThumb } from '@/game/paintings'
import Link from 'next/link'
import Logo from '@/components/Logo'
import SiteHeader from '@/components/SiteHeader'
import TravellerStage from '@/components/TravellerStage'
import TurkeyMap from '@/components/TurkeyMap'
import { cityCount, keepsakeCount, gameDescription } from '@/lib/game-description'
import { FEATURES as FEATURE_TEXT } from '@/game/features'
import { LEVELS, WORLD_BOOKS, plateOf } from '@/game/levels'
import type { LevelDef } from '@/game/types'
import { pageMeta } from '@/lib/pageMeta'
import BtnIcon from '@/components/BtnIcon'

const FEATURES = Object.fromEntries(Object.entries(FEATURE_TEXT).map(([k, v]) => [k, v.tr]))

const DIFF_COLOR: Record<string, string> = { Kolay: '#7fc97a', Orta: '#ffcc66', Zor: '#f08a4a', 'Çok Zor': '#e5484d' }

const plate = (n: number) => String(n).padStart(2, '0')

export const metadata = pageMeta({
  title: 'Oyun Hakkında · Sek-Sek',
  description: gameDescription,
  path: '/hakkinda',
})

export default function Hakkinda() {
  return (
    <div className="landing min-h-dvh overflow-x-clip bg-ink text-cream">
      {/* ── üst bar */}
      <SiteHeader wide>
        <span className="hidden items-center gap-6 md:flex">
          <a href="#hikaye" className="hover:text-cream">Hikâye</a>
          <a href="#karakterler" className="hover:text-cream">Karakterler</a>
          <a href="#sehirler" className="hover:text-cream">Şehirler</a>
          <a href="#nasil" className="hover:text-cream">Nasıl Oynanır</a>
          <Link href="/siralama" className="hover:text-cream">Sıralama</Link>
        </span>
      </SiteHeader>

      {/* ── kahraman: tam genişlik illüstrasyon levhası */}
      <section className="relative isolate overflow-hidden border-b-2 border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cityImage('istanbul')} alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover object-[60%_40%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0e0d22_0%,rgba(14,13,34,0.92)_38%,rgba(14,13,34,0.35)_70%,rgba(14,13,34,0.15)_100%)] max-md:bg-[linear-gradient(180deg,rgba(14,13,34,0.35)_0%,rgba(14,13,34,0.82)_45%,#0e0d22_100%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-ink to-transparent" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-[34vh] lg:min-h-[640px] lg:grid-cols-[1.1fr_1fr] md:pt-16">
          <div>
            <h1 className="font-display leading-[0.95] text-cream [text-shadow:0_5px_0_#0e0d22]">
              <span className="block whitespace-nowrap text-[clamp(44px,9vw,88px)]">Şehir Şehir</span>
              <span className="block whitespace-nowrap text-[clamp(52px,11vw,112px)] text-accent-2">Anadolu</span>
            </h1>
            <ul className="mt-6 grid max-w-md grid-cols-3 gap-3" aria-label="Oyunda neler yaparsın">
              {[
                ['▲', 'Zıpla'],
                ['⇡', 'Tırman'],
                ['◆', 'Keşfet'],
              ].map(([icon, word]) => (
                <li key={word} className="pixel-btn pointer-events-none justify-center gap-1.5 whitespace-nowrap px-2 py-2 font-display text-base sm:gap-2 sm:text-xl">
                  <span className="text-accent-2">{icon}</span>
                  {word}
                </li>
              ))}
            </ul>
            <p className="mt-7 max-w-md text-[17px] leading-relaxed text-cream/85">
              Gezgin’in yarım kalmış defterini tamamla.
              <br />
              <span className="text-muted">{cityCount} şehirde {keepsakeCount} hatıra seni bekliyor.</span>
            </p>
            <div className="mt-8 flex flex-wrap gap-4 max-sm:[&>a]:w-full max-sm:[&>a]:justify-center">
              <Link href="/" className="pixel-btn primary px-7 py-3.5 text-lg">
                ▶ Hemen Oyna
              </Link>
              <a href="#sehirler" className="pixel-btn px-6 py-3.5 text-lg">
                <BtnIcon kind="map" />Şehirleri Gör
              </a>
            </div>
          </div>

        </div>
        <div className="kilim absolute inset-x-0 bottom-0" />
      </section>

      {/* ── hikâye */}
      <section id="hikaye" className="scroll-mt-20 border-y-2 border-line bg-panel">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 md:grid-cols-[1fr_1.2fr]">
          <div className="notebook p-3 sm:p-6">
            <p className="flex items-baseline justify-between gap-3 font-display text-2xl">Memleket <span className="text-[12px] font-bold opacity-60">□□□ × {LEVELS.length}</span></p>
            <p className="mt-1 text-[12px] opacity-70">Gezgin’in Yol Defteri</p>
            {/* defterin sayfaları: her genişlikte üç sütun, 81 ad 27 sıraya sığar */}
            <ul className="mt-4 grid grid-cols-3 gap-1 text-[12px] max-sm:text-[11px]">
              {LEVELS.map((l) => (
                <li key={l.id} className="flex min-w-0 items-center gap-1.5 border border-[#5a3c26]/30 px-1.5 max-sm:gap-1 max-sm:px-1 py-0.5" title={l.name}>
                  <span className="shrink-0 font-bold">{plate(l.plate)}</span>
                  <span className="leading-tight [overflow-wrap:anywhere]">{l.name}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] italic">“Yolun sonu, başladığım yer.”</p>
          </div>
          <div className="flex flex-col">
            <h2 className="font-display text-4xl text-cream">Sahaftaki Defter</h2>
            <p className="mt-4 leading-relaxed text-muted">
              Sahafta bulduğun defterin ilk sayfasında tek kelimelik bir imza var. Gezgin. Her şehre bir sayfa ayırmış, her sayfada üç kutuyu boş bırakmış.
              İlk sayfayı doldurmak için İstanbul’un çatılarına çıkıyorsun. Yolun bir ucu Şırnak’a, öbürü Semerkant’a uzanıyor.
            </p>
            <p className="mt-3 leading-relaxed text-muted">Bulduğun her hatıra o şehirle ilgili bir bilgi kartı açıyor. Divriği’nin taş kapısına biraz daha yakından bakmak için üç kutuyu da doldur.</p>
            {/* resim kalan boyu doldurur: defterle aynı hizada biter */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cityImage('sivas')} alt="Sivas, Divriği Ulu Camii’nin taş kapısı" loading="lazy" className="mt-6 min-h-52 w-full flex-1 rounded-xl border-2 border-line object-cover md:h-0" />
          </div>
        </div>
      </section>

      {/* ── karakterler */}
      <section id="karakterler" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-10 sm:py-16">
        <h2 className="font-display text-4xl text-cream">Yedi Yolcu <span className="text-accent-2">Tek Defter</span></h2>
        <div className="mt-8">
          <TravellerStage links />
        </div>
      </section>

      {/* ── şehirler */}
      <section id="sehirler" className="scroll-mt-20 border-y-2 border-line bg-panel">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
          <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:gap-8">
            <div className="flex flex-col">
              <h2 className="font-display text-4xl text-cream">Türkiye’nin {LEVELS.length} İli</h2>
              <p className="mt-3 leading-relaxed text-muted">
                Nevşehir’de bir balonun sepetine bin, Gaziantep’te bakırcıların ritmini dinle, Mardin’de damdan dama atla.
                Türkiye’nin ardından Avrupa, Amerika ve Asya defterlerinde {cityCount - LEVELS.length} şehir daha keşfedebilirsin.
              </p>
              <dl className="mt-auto grid grid-cols-4 gap-2 pt-6">
                {Object.entries(DIFF_COLOR).map(([d, color]) => (
                  <div key={d} className="flex flex-col-reverse border-t-4 pt-2" style={{ borderColor: color }}>
                    <dt className="text-[13px] text-muted">{d}</dt>
                    <dd className="font-display text-3xl leading-none text-cream">{LEVELS.filter((l) => l.difficulty === d).length}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="pixel-panel p-3">
              <TurkeyMap unlocked={LEVELS.length - 1} selected={-1} />
            </div>
          </div>
          {/* telefonda iki, ara boyda üç, genişte dört sütun: telefonda yalnız görsel, ad ve hatıra (sayfa beş kat kısaldı) */}
          <ol className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {LEVELS.map((l, i) => (
              <CityCard key={l.id} l={l} i={i} />
            ))}
          </ol>
          {/* yurt dışı defterleri: her defter kendi başlığıyla, şehirler defterdeki sırayla (13 Aralık 2026); 19 Aralık'tan beri katlı */}
          {WORLD_BOOKS.filter((b) => b.levels.length).map((b) => (
            <details key={b.id} className="group mt-6 border-t-2 border-line pt-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                <h3 className="font-display text-3xl text-cream">
                  {b.name} <span className="text-xl text-accent-2">· {b.levels.length} Şehir</span>
                </h3>
                <span aria-hidden className="text-2xl text-accent-2 transition-transform group-open:rotate-90">›</span>
              </summary>
              <p className="mt-2 max-w-3xl leading-relaxed text-muted">{b.blurb}</p>
              <ol className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {b.levels.map((l, i) => (
                  <CityCard key={l.id} l={l} i={i} />
                ))}
              </ol>
            </details>
          ))}
        </div>
      </section>

      {/* ── nasıl oynanır */}
      <section id="nasil" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-10 sm:py-16">
        <h2 className="font-display text-4xl text-cream">Telefonda da Klavyede de Kolay</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {[
            ['Telefon', ['Sol yarıda nereye dokunursan joystick orada çıkar', 'ZIPLA: uzun basarsan daha yükseğe', 'DASH: joystick yönünde hızla fırla', 'Mola menüsünden büyük tuşlar ve tam ekran']],
            ['Klavye', ['← → ya da A D ile yürü', '↑, W ya da Z ile zıpla', 'Boşluk, X ya da F ile 8 yöne dash at', '↓ ile ince platformdan in · Esc mola · R bayrak']],
            ['Oyun Kolu', ['Sol çubuk ya da yön tuşları', 'A / Y zıpla', 'X / B / RT dash at', 'Start mola']],
          ].map(([t, items]) => (
            <div key={t as string} className="pixel-panel p-4 sm:p-5">
              <h3 className="font-display text-2xl text-cream">{t as string}</h3>
              <ul className="mt-3 grid gap-2 text-[14px] text-muted">
                {(items as string[]).map((x) => (
                  <li key={x} className="flex gap-2">
                    <span className="text-accent">▸</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {[
            ['Hatıralar', 'Her şehirde üç hatıra, her biri doğrulanmış bir bilgi kartı açar.'],
            ['Madalyalar', 'Süreye göre altın, gümüş, bronz. Skor tablosunda yerini al.'],
            ['Skor Kartları', 'Bölüm sonunda skorunu kart olarak WhatsApp’tan paylaş.'],
            ['Kurulum Yok', 'Tarayıcıda açılır; ana ekrana ekleyip uygulama gibi oynayabilirsin.'],
          ].map(([t, d]) => (
            <div key={t} className="border-2 border-line p-3 sm:p-4">
              <h3 className="font-display text-lg text-gold">{t}</h3>
              <p className="mt-1 text-[13px] leading-snug text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── son çağrı */}
      <section className="border-t-2 border-line bg-panel">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-16 text-center">
          <h2 className="font-display text-4xl text-cream sm:text-5xl">Defter Seni Bekliyor</h2>
          <p className="max-w-lg text-muted">Bir dakikada başlarsın, ilk şehir İstanbul. Simitçi Hasan Amca’ya selam söyle.</p>
          <Link href="/" className="pixel-btn primary px-8 py-3 text-lg">
            ▶ Hemen Oyna
          </Link>
        </div>
      </section>

      <footer className="border-t-2 border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-[12px] text-muted">
          <Logo size={24} />
          <p>Bütün çizimler ve müzik kodla üretildi. Bilgi kartları kaynaklarla doğrulandı.</p>
          <nav className="flex gap-4" aria-label="Alt sayfalar">
            <Link href="/destek" className="hover:text-cream">
              Destek
            </Link>
            <Link href="/kosullar" className="hover:text-cream">
              Koşullar
            </Link>
            <Link href="/gizlilik" className="hover:text-cream">
              Gizlilik
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}

/** Şehir kartı: Türkiye rotasında ve yurt dışı defterlerinde aynı; `i` kendi sırasındaki yeri */
function CityCard({ l, i }: { l: LevelDef; i: number }) {
  return (
    <li className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-accent-2/20 bg-ink shadow-md transition-colors hover:border-gold/80 focus-within:border-gold">
      <div className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cityThumb(l.id)} alt={`${l.name} manzarası`} loading="lazy" className="block aspect-[40/21] w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.04]" />
        <span className="plate absolute left-1.5 top-1.5 text-[13px] sm:left-2 sm:top-2 sm:text-base" data-code={plateOf(l).strip} data-book={plateOf(l).book}>
          <span>{plateOf(l).text}</span>
        </span>
        <span className="absolute right-1.5 top-1.5 bg-ink/80 px-1.5 py-0.5 text-[10px] font-bold sm:right-2 sm:top-2 sm:px-2 sm:text-[11px]" style={{ color: DIFF_COLOR[l.difficulty], borderRadius: 8 }}>
          <span className="max-sm:hidden">{String(i + 1).padStart(2, '0')} · </span>{l.difficulty}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <h3 className="font-display text-[16px] leading-tight text-cream sm:text-xl">
          <Link href={`/sehir/${l.id}`} className="after:absolute after:inset-0 hover:text-accent-2">
            {l.name}
            {l.nickname && <span className="text-accent-2 max-sm:hidden"> ({l.nickname})</span>}
          </Link>
        </h3>
        <p className="text-[12px] text-muted max-sm:hidden">{l.subtitle}</p>
        <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-cream/85 max-sm:hidden">{FEATURES[l.id]}</p>
        <p className="mt-auto pt-1.5 text-[11px] text-gold sm:pt-3 sm:text-[12px]">◆ {l.item}</p>
        <Link href={`/sehir/${l.id}`} className="relative mt-2 text-[12px] font-bold text-accent-2 hover:text-cream max-sm:hidden">
          Şehri Tanı →
        </Link>
      </div>
    </li>
  )
}
